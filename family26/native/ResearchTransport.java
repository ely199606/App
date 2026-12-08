package com.ritmocasa.appdemo;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import com.google.android.gms.tasks.Tasks;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.auth.GetTokenResult;
import org.json.JSONException;
import org.json.JSONObject;
import javax.net.ssl.HttpsURLConnection;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

/**
 * Sends only optional, allowlisted aggregate counters. The authenticated collector
 * has its own public ingress; no panel/admin credential is embedded in the app.
 * Durable consent revisions and batch receipts prevent retries from regranting a
 * withdrawn permission or adding a count twice.
 */
final class ResearchTransport {
    private static final String ORIGIN =
        "https://colegio-virtual-estadisticas-app.elizabethzapata1996.chatgpt.site";
    private static final int MAX_BODY = 8192;
    private static final int MAX_RESPONSE = 16384;
    private static final long MAX_AGE_MS = TimeUnit.DAYS.toMillis(90);
    private static final Object SCHEDULER_LOCK = new Object();
    private static final ScheduledExecutorService WORK = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread thread = new Thread(r, "school-research-sync");
        thread.setDaemon(true);
        return thread;
    });
    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    private static ScheduledFuture<?> next;
    private static int failures;
    private static WeakReference<Runnable> statusListener = new WeakReference<>(null);

    private ResearchTransport() { }

    static void initialize(Context context) {
        SchoolPrivacy.setSyncListener(ResearchTransport::schedule);
        schedule(context);
    }

    static void setStatusListener(Runnable listener) {
        statusListener = new WeakReference<>(listener);
    }

    static void schedule(Context context) {
        FirebaseUser user;
        try { user = FirebaseAuth.getInstance().getCurrentUser(); }
        catch (RuntimeException unavailable) { return; }
        if (user == null) return;
        // Capture now: declinePrivacy may sign out immediately after queuing a revocation.
        enqueue(context.getApplicationContext(), user, 800L, false);
    }

    private static void enqueue(Context context, FirebaseUser user, long delay, boolean retry) {
        synchronized (SCHEDULER_LOCK) {
            if (retry && next != null && !next.isDone()) return;
            if (next != null && !next.isDone()) next.cancel(false);
            next = WORK.schedule(() -> {
                synchronized (SCHEDULER_LOCK) { next = null; }
                flush(context, user);
            }, delay, TimeUnit.MILLISECONDS);
        }
    }

    private static void changed() {
        Runnable listener = statusListener.get();
        if (listener != null) MAIN.post(listener);
    }

    private static final class State {
        final String uid;
        final String key;
        final String installation;
        final long revision;
        final boolean optedIn;
        final boolean consentPending;
        final String consentId;
        State(String uid, String key, String installation, long revision,
              boolean optedIn, boolean consentPending, String consentId) {
            this.uid = uid; this.key = key; this.installation = installation;
            this.revision = revision; this.optedIn = optedIn;
            this.consentPending = consentPending; this.consentId = consentId;
        }
    }

    private static State snapshot(Context context, String uid) {
        synchronized (SchoolPrivacy.class) {
            String key = SchoolPrivacy.accountKey(uid);
            if (key.isEmpty()) return null;
            SharedPreferences values = SchoolPrivacy.prefs(context);
            boolean accepted = SchoolPrivacy.VERSION.equals(values.getString(key + "version", ""));
            boolean research = accepted && values.getBoolean(key + "research", false);
            boolean pending = values.getBoolean(key + "syncNeeded", false);
            String receipt = values.getString(key + "consentId", "");
            // Core access alone never creates a research record.
            if (!research && !pending) return null;
            // Resuming an idle app does not need a token refresh or a research request.
            if (research && !pending && !receipt.isEmpty()
                    && values.getString(key + "batch", "").isEmpty()
                    && "{}".equals(values.getString(key + "counts", "{}"))) return null;
            return new State(uid, key, SchoolPrivacy.installationId(context),
                values.getLong(key + "revision", 0L), research, pending,
                receipt);
        }
    }

    private static boolean unchanged(Context context, State state) {
        SharedPreferences values = SchoolPrivacy.prefs(context);
        boolean accepted = SchoolPrivacy.VERSION.equals(values.getString(state.key + "version", ""));
        return values.getLong(state.key + "revision", 0L) == state.revision
            && (accepted && values.getBoolean(state.key + "research", false)) == state.optedIn;
    }

    private static boolean identityEligible(State state) {
        String current = SchoolPrivacy.currentUid();
        // A captured signed-in user can finish an opt-out after signOut. Counts cannot.
        return current.equals(state.uid) || (!state.optedIn && current.isEmpty());
    }

    private static void flush(Context context, FirebaseUser user) {
        State state = snapshot(context, user.getUid());
        if (state == null || state.revision < 1 || !identityEligible(state)) return;
        try {
            GetTokenResult result = Tasks.await(user.getIdToken(true), 12, TimeUnit.SECONDS);
            String token = result.getToken();
            if (token == null || token.isEmpty()
                    || !Boolean.TRUE.equals(result.getClaims().get("schoolFamily"))) return;
            if (!identityEligible(state)) return;
            if (state.consentPending || (state.optedIn && state.consentId.isEmpty())) {
                JSONObject consent = new JSONObject().put("version", SchoolPrivacy.VERSION)
                    .put("installationId", state.installation).put("accepted", state.optedIn)
                    .put("revision", state.revision);
                Reply response = post("/api/research/consent", token, consent);
                if (response.code == 409) {
                    reconcileRevision(context, state, response.json);
                    retry(context, user);
                    return;
                }
                if (response.code != 200) { retry(context, user); return; }
                if (!acknowledgeConsent(context, state, response.json)) return;
                changed();
                state = snapshot(context, user.getUid());
                if (state == null || !state.optedIn) { succeeded(); return; }
            }
            for (int attempt = 0; attempt < 3; attempt++) {
                if (!identityEligible(state)) return;
                JSONObject batch = nextBatch(context, state);
                if (batch == null) { succeeded(); return; }
                Reply response = post("/api/research/counts", token, batch);
                if (response.code == 403) {
                    // A deleted/expired/withdrawn receipt requires a new explicit choice.
                    disableAfterRemoteWithdrawal(context, state);
                    changed();
                    return;
                }
                if (response.code != 200 || !response.json.optBoolean("accepted", false)) {
                    retry(context, user); return;
                }
                acknowledgeBatch(context, state, batch.optString("batchId", ""));
                changed();
            }
            succeeded();
            enqueue(context, user, 15_000L, true);
        } catch (Exception unavailable) {
            // Tokens, identifiers, response bodies and network exceptions are never logged.
            retry(context, user);
        }
    }

    private static boolean acknowledgeConsent(Context context, State state, JSONObject response) {
        synchronized (SchoolPrivacy.class) {
            if (!unchanged(context, state)) return false;
            if (response.optLong("revision", -1) != state.revision
                    || !SchoolPrivacy.VERSION.equals(response.optString("version", ""))
                    || response.optBoolean("accepted", !state.optedIn) != state.optedIn) return false;
            String receipt = response.optString("consentId", "");
            if (state.optedIn && !validUuid(receipt)) return false;
            SharedPreferences.Editor edit = SchoolPrivacy.prefs(context).edit()
                .putBoolean(state.key + "syncNeeded", false);
            if (state.optedIn) edit.putString(state.key + "consentId", receipt);
            else edit.remove(state.key + "consentId").remove(state.key + "counts")
                .remove(state.key + "batch").remove(state.key + "batchQueuedAt").remove(state.key + "countsQueuedAt");
            edit.apply();
            return true;
        }
    }

    private static void reconcileRevision(Context context, State state, JSONObject response) {
        synchronized (SchoolPrivacy.class) {
            if (!unchanged(context, state)) return;
            long remote = response.optLong("revision", -1);
            if (remote < 1 || remote >= Long.MAX_VALUE - 1) return;
            SharedPreferences.Editor edit = SchoolPrivacy.prefs(context).edit();
            if (!state.optedIn) {
                // A local withdrawal always supersedes a stale permission sent earlier.
                edit.putLong(state.key + "revision", Math.max(remote, state.revision) + 1L)
                    .putBoolean(state.key + "syncNeeded", true);
            } else {
                // Never silently regrant after a newer server-side withdrawal/revision.
                edit.putBoolean(state.key + "research", false)
                    .putLong(state.key + "revision", Math.max(remote, state.revision) + 1L)
                    .putBoolean(state.key + "syncNeeded", true);
            }
            edit.remove(state.key + "consentId").remove(state.key + "counts")
                .remove(state.key + "batch").remove(state.key + "batchQueuedAt").remove(state.key + "countsQueuedAt").apply();
        }
        changed();
    }

    private static void disableAfterRemoteWithdrawal(Context context, State state) {
        synchronized (SchoolPrivacy.class) {
            if (!unchanged(context, state)) return;
            SchoolPrivacy.prefs(context).edit().putBoolean(state.key + "research", false)
                .putBoolean(state.key + "syncNeeded", true)
                .putLong(state.key + "revision", state.revision + 1L)
                .remove(state.key + "consentId").remove(state.key + "counts")
                .remove(state.key + "batch").remove(state.key + "batchQueuedAt").remove(state.key + "countsQueuedAt").apply();
        }
    }

    private static JSONObject nextBatch(Context context, State state) throws JSONException {
        synchronized (SchoolPrivacy.class) {
            if (!state.optedIn || !unchanged(context, state) || !identityEligible(state)
                    || !validUuid(state.consentId)) return null;
            SharedPreferences values = SchoolPrivacy.prefs(context);
            String reserved = values.getString(state.key + "batch", "");
            long now = System.currentTimeMillis();
            if (!reserved.isEmpty()) {
                long reservedAt = values.getLong(state.key + "batchQueuedAt", 0L);
                if (reservedAt == 0L || now - reservedAt > MAX_AGE_MS
                        || reservedAt > now + TimeUnit.DAYS.toMillis(1)) {
                    values.edit().remove(state.key + "batch").remove(state.key + "batchQueuedAt").apply();
                    reserved = "";
                }
            }
            if (!reserved.isEmpty()) {
                try {
                    JSONObject prior = new JSONObject(reserved);
                    if (validBatch(prior, state)) {
                        // Also covers a previous local disk-write failure: never send
                        // an in-memory-only batch identifier after a retry.
                        return values.edit().putString(state.key + "batch", reserved).commit() ? prior : null;
                    }
                } catch (JSONException invalid) { /* Drop corrupt local data, never transmit it. */ }
                values.edit().remove(state.key + "batch").remove(state.key + "batchQueuedAt").apply();
            }
            long queuedAt = values.getLong(state.key + "countsQueuedAt", 0L);
            if (queuedAt != 0L && (now - queuedAt > MAX_AGE_MS || queuedAt > now + TimeUnit.DAYS.toMillis(1))) {
                values.edit().remove(state.key + "counts").remove(state.key + "countsQueuedAt").apply();
                return null;
            }
            JSONObject pending;
            try { pending = new JSONObject(values.getString(state.key + "counts", "{}")); }
            catch (JSONException invalid) {
                values.edit().remove(state.key + "counts").remove(state.key + "countsQueuedAt").apply();
                return null;
            }
            JSONObject outgoing = new JSONObject(), remaining = new JSONObject();
            Iterator<String> keys = pending.keys();
            while (keys.hasNext()) {
                String code = keys.next();
                if (!SchoolPrivacy.allowedCode(code)) continue;
                Object value = pending.opt(code);
                if (!(value instanceof Integer) && !(value instanceof Long)) continue;
                long count = ((Number) value).longValue();
                if (count < 1 || count > 10000) continue;
                int sent = (int) Math.min(100L, count);
                outgoing.put(code, sent);
                if (count > sent) remaining.put(code, count - sent);
            }
            if (outgoing.length() == 0) return null;
            JSONObject batch = new JSONObject().put("version", SchoolPrivacy.VERSION)
                .put("installationId", state.installation).put("consentId", state.consentId)
                .put("batchId", UUID.randomUUID().toString()).put("counts", outgoing);
            SharedPreferences.Editor edit = values.edit().putString(state.key + "batch", batch.toString())
                .putString(state.key + "counts", remaining.toString())
                .putLong(state.key + "batchQueuedAt", queuedAt == 0 ? now : queuedAt);
            if (remaining.length() > 0) edit.putLong(state.key + "countsQueuedAt", queuedAt == 0 ? now : queuedAt);
            else edit.remove(state.key + "countsQueuedAt");
            // Persist the UUID and removed counters before any network send. A process
            // death must replay the same batch, rather than reserve the counters again.
            if (!edit.commit()) return null;
            return batch;
        }
    }

    private static boolean validBatch(JSONObject batch, State state) {
        if (!SchoolPrivacy.VERSION.equals(batch.optString("version", ""))
                || !state.installation.equals(batch.optString("installationId", ""))
                || !state.consentId.equals(batch.optString("consentId", ""))
                || !validUuid(batch.optString("batchId", "")) || batch.length() != 5) return false;
        JSONObject counts = batch.optJSONObject("counts");
        if (counts == null || counts.length() < 1 || counts.length() > 11) return false;
        Iterator<String> keys = counts.keys();
        while (keys.hasNext()) {
            String code = keys.next(); Object value = counts.opt(code);
            if (!SchoolPrivacy.allowedCode(code) || !(value instanceof Integer)
                    || (Integer) value < 1 || (Integer) value > 100) return false;
        }
        return true;
    }

    private static void acknowledgeBatch(Context context, State state, String batchId) {
        synchronized (SchoolPrivacy.class) {
            if (!unchanged(context, state)) return;
            SharedPreferences values = SchoolPrivacy.prefs(context);
            try {
                JSONObject pending = new JSONObject(values.getString(state.key + "batch", "{}"));
                if (batchId.equals(pending.optString("batchId", "")))
                    values.edit().remove(state.key + "batch").remove(state.key + "batchQueuedAt").apply();
            } catch (JSONException ignored) { }
        }
    }

    private static boolean validUuid(String value) {
        try { return value != null && UUID.fromString(value).toString().equals(value); }
        catch (IllegalArgumentException malformed) { return false; }
    }

    private static final class Reply {
        final int code;
        final JSONObject json;
        Reply(int code, JSONObject json) { this.code = code; this.json = json; }
    }

    private static Reply post(String path, String token, JSONObject data) throws Exception {
        if (!"/api/research/consent".equals(path) && !"/api/research/counts".equals(path))
            throw new IllegalArgumentException("Unsupported research endpoint");
        byte[] body = data.toString().getBytes(StandardCharsets.UTF_8);
        if (body.length > MAX_BODY) throw new IllegalArgumentException("Research request too large");
        HttpsURLConnection connection = (HttpsURLConnection) new URL(ORIGIN + path).openConnection();
        try {
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(7000);
            connection.setReadTimeout(7000);
            connection.setUseCaches(false);
            connection.setRequestMethod("POST");
            connection.setRequestProperty("Authorization", "Bearer " + token);
            connection.setRequestProperty("Content-Type", "application/json; charset=utf-8");
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("Cache-Control", "no-store");
            connection.setDoOutput(true);
            connection.setFixedLengthStreamingMode(body.length);
            try (OutputStream stream = connection.getOutputStream()) { stream.write(body); }
            int code = connection.getResponseCode();
            InputStream source = code >= 400 ? connection.getErrorStream() : connection.getInputStream();
            if (source == null) return new Reply(code, new JSONObject());
            try (InputStream stream = source; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[2048]; int read;
                while ((read = stream.read(buffer)) != -1) {
                    if (out.size() + read > MAX_RESPONSE) throw new IllegalStateException("Research response too large");
                    out.write(buffer, 0, read);
                }
                JSONObject json;
                try { json = new JSONObject(out.toString(StandardCharsets.UTF_8.name())); }
                catch (JSONException notJson) { json = new JSONObject(); }
                return new Reply(code, json);
            }
        } finally { connection.disconnect(); }
    }

    private static void retry(Context context, FirebaseUser user) {
        if (snapshot(context, user.getUid()) == null) return;
        failures = Math.min(6, failures + 1);
        long delay = Math.min(900_000L, 15_000L * (1L << failures));
        enqueue(context, user, delay, true);
    }

    private static void succeeded() { failures = 0; }
}
