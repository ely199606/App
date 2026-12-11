package com.ritmocasa.appdemo;

import android.os.Handler;
import android.os.Looper;
import com.google.android.gms.tasks.Tasks;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.auth.GetTokenResult;
import org.json.JSONObject;
import javax.net.ssl.HttpsURLConnection;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/** Passwords go only to Firebase. The school endpoint receives an ID token and an empty JSON body. */
final class SchoolEnrollment {
    interface Listener { void onStatus(JSONObject value); }
    private static final String ENDPOINT = "https://colegio-virtual-estadisticas-app.elizabethzapata1996.chatgpt.site/api/access/complete-enrollment";
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService work = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "school-enrollment"); t.setDaemon(true); return t;
    });
    private final Listener listener;
    private final Runnable activated;
    private volatile boolean busy;
    private boolean destroyed;
    private int generation;
    private boolean passwordSaved;
    private String autoCheckedUid = "";
    private String lastError = "";
    private boolean success;

    SchoolEnrollment(Listener listener, Runnable activated) {
        this.listener = listener; this.activated = activated;
    }
    synchronized JSONObject status() {
        JSONObject value = new JSONObject();
        try { value.put("busy", busy).put("success", success).put("error", lastError).put("passwordSaved", passwordSaved); }
        catch (org.json.JSONException ignored) { }
        return value;
    }
    void resetAutoCheck() { autoCheckedUid = ""; }
    void maybeAutoActivate() {
        FirebaseUser user = user();
        if (user == null || busy || destroyed || user.getUid().equals(autoCheckedUid)) return;
        autoCheckedUid = user.getUid();
        start(null, false);
    }
    void changePassword(String password) { start(password, true); }
    void checkPasswordChange() { start(null, false); }

    private FirebaseUser user() {
        try { return FirebaseAuth.getInstance().getCurrentUser(); }
        catch (RuntimeException unavailable) { return null; }
    }
    private boolean current(int operation, String uid) {
        FirebaseUser current = user();
        return !destroyed && operation == generation && current != null && uid.equals(current.getUid());
    }
    private void start(String password, boolean change) {
        if (destroyed || busy) return;
        FirebaseUser user = user();
        if (user == null) { report(false, false, "Vuelva a ingresar para confirmar su acceso."); return; }
        if (change && (password == null || password.length() < 8 || password.length() > 128)) {
            report(false, false, "Use una contraseña nueva de 8 a 128 caracteres."); return;
        }
        int operation = ++generation;
        String uid = user.getUid();
        report(true, false, "");
        if (!change) { confirm(user, operation, uid); return; }
        // Firebase SDK updates the password directly. It is never written to preferences, logs or our endpoint.
        user.updatePassword(password).addOnCompleteListener(task -> {
            if (!current(operation, uid)) return;
            if (!task.isSuccessful()) {
                Exception failure = task.getException();
                String code = failure instanceof FirebaseAuthException
                    ? ((FirebaseAuthException) failure).getErrorCode() : "";
                String message = "ERROR_REQUIRES_RECENT_LOGIN".equals(code)
                    ? "Vuelva a ingresar con su contraseña actual y repita el cambio."
                    : "No se pudo confirmar el cambio. Revise la conexión o utilice el enlace de recuperación del ingreso.";
                report(false, false, message); return;
            }
            passwordSaved = true;
            report(true, false, "");
            confirm(user, operation, uid);
        });
    }
    private void confirm(FirebaseUser user, int operation, String uid) {
        work.execute(() -> {
            try {
                GetTokenResult token = Tasks.await(user.getIdToken(true), 12, TimeUnit.SECONDS);
                if (!current(operation, uid)) return;
                boolean pending = Boolean.TRUE.equals(token.getClaims().get("schoolEnrollment"))
                    && Boolean.TRUE.equals(token.getClaims().get("schoolPasswordChangeRequired"));
                boolean family = Boolean.TRUE.equals(token.getClaims().get("schoolFamily"));
                if ((!pending && !family) || token.getToken() == null) {
                    complete(operation, uid, false, "El colegio debe revisar la autorización de esta cuenta."); return;
                }
                Reply reply = post(token.getToken());
                if (!current(operation, uid)) return;
                if (reply.code == 200 && reply.json.optBoolean("activated", false)) {
                    complete(operation, uid, true, "");
                } else if (reply.code == 409 && "password_change_required".equals(reply.json.optJSONObject("error") == null ? "" : reply.json.optJSONObject("error").optString("code"))) {
                    complete(operation, uid, false, "Cambie la contraseña inicial para activar su acceso. Si utilizó el enlace de recuperación, vuelva a pulsar Comprobar acceso.");
                } else if (reply.code == 401 || reply.code == 403) {
                    complete(operation, uid, false, "No pudimos confirmar la autorización. Vuelva a ingresar o contacte al colegio.");
                } else {
                    complete(operation, uid, false, pendingMessage());
                }
            } catch (Exception unavailable) {
                // Do not expose or log provider errors, tokens, account identifiers or password data.
                complete(operation, uid, false, pendingMessage());
            }
        });
    }
    private String pendingMessage() {
        return passwordSaved
            ? "Contraseña actualizada; falta confirmar el acceso. Conéctese y pulse Comprobar acceso."
            : "No pudimos comprobar el acceso. Revise su conexión y pulse Comprobar acceso.";
    }
    private void complete(int operation, String uid, boolean ok, String error) {
        main.post(() -> {
            if (!current(operation, uid)) return;
            report(false, ok, error);
            if (ok) activated.run();
        });
    }
    private synchronized void report(boolean pending, boolean ok, String error) {
        busy = pending; success = ok; lastError = error;
        listener.onStatus(status());
    }
    void cancel() {
        ++generation; busy = false; success = false; passwordSaved = false;
        autoCheckedUid = ""; lastError = "";
    }
    void destroy() { destroyed = true; cancel(); work.shutdownNow(); }

    private static final class Reply {
        final int code; final JSONObject json;
        Reply(int code, JSONObject json) { this.code = code; this.json = json; }
    }
    private static Reply post(String token) throws Exception {
        HttpsURLConnection c = (HttpsURLConnection) new URL(ENDPOINT).openConnection();
        try {
            c.setInstanceFollowRedirects(false); c.setConnectTimeout(8000); c.setReadTimeout(8000);
            c.setUseCaches(false); c.setRequestMethod("POST"); c.setDoOutput(true);
            c.setRequestProperty("Authorization", "Bearer " + token);
            c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
            c.setRequestProperty("Accept", "application/json"); c.setRequestProperty("Cache-Control", "no-store");
            byte[] body = "{}".getBytes(StandardCharsets.UTF_8); c.setFixedLengthStreamingMode(body.length);
            try (OutputStream out = c.getOutputStream()) { out.write(body); }
            int code = c.getResponseCode(); InputStream response = code >= 400 ? c.getErrorStream() : c.getInputStream();
            if (response == null) return new Reply(code, new JSONObject());
            try (InputStream in = response; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[1024]; int read;
                while ((read = in.read(buffer)) != -1) {
                    if (out.size() + read > 16384) throw new IllegalStateException("Response too large");
                    out.write(buffer, 0, read);
                }
                JSONObject json;
                try { json = new JSONObject(out.toString(StandardCharsets.UTF_8.name())); }
                catch (org.json.JSONException invalid) { json = new JSONObject(); }
                return new Reply(code, json);
            }
        } finally { c.disconnect(); }
    }
}
