package com.ritmocasa.appdemo;

import android.content.Context;
import android.content.SharedPreferences;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import org.json.JSONException;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/** Versioned, account-scoped acknowledgement and strictly allowlisted optional usage counts. */
final class SchoolPrivacy {
    static final String VERSION = "2026-12-08.1";
    private static final String PREF = "school_privacy_v26";
    private static final Set<String> CODES = new HashSet<>(Arrays.asList(
        "section_examenes", "section_avisos", "section_academia", "section_boletines",
        "section_planner", "section_recursos", "section_estrategias", "section_familia",
        "section_ajustes", "strategy_open", "bulletin_open"));
    interface SyncListener { void onResearchChanged(Context context); }
    private static volatile SyncListener syncListener;
    private SchoolPrivacy() { }
    static void setSyncListener(SyncListener value) { syncListener = value; }
    static void requestSync(Context context) {
        SyncListener value = syncListener;
        if (value != null) value.onResearchChanged(context.getApplicationContext());
    }
    static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREF, Context.MODE_PRIVATE);
    }
    static String currentUid() {
        try {
            FirebaseUser user = FirebaseAuth.getInstance().getCurrentUser();
            return user == null ? "" : user.getUid();
        } catch (RuntimeException unavailable) { return ""; }
    }
    static String accountKey(String uid) {
        if (uid == null || uid.isEmpty()) return "";
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(uid.getBytes(StandardCharsets.UTF_8));
            StringBuilder result = new StringBuilder("a_");
            for (byte value : digest) result.append(String.format(java.util.Locale.ROOT, "%02x", value & 255));
            return result.append('_').toString();
        } catch (java.security.NoSuchAlgorithmException unavailable) { throw new IllegalStateException(unavailable); }
    }
    static String currentKey() { return accountKey(currentUid()); }
    static boolean accepted(Context context) {
        String key = currentKey();
        return !key.isEmpty() && VERSION.equals(prefs(context).getString(key + "version", ""));
    }
    static boolean researchOptIn(Context context) {
        String key = currentKey();
        return !key.isEmpty() && accepted(context) && prefs(context).getBoolean(key + "research", false);
    }
    static synchronized String installationId(Context context) {
        SharedPreferences values = prefs(context);
        String id = values.getString("installationId", "");
        if (id == null || id.isEmpty()) {
            id = UUID.randomUUID().toString();
            values.edit().putString("installationId", id).apply();
        }
        return id;
    }
    static synchronized JSONObject status(Context context) {
        JSONObject result = new JSONObject();
        String key = currentKey();
        boolean accepted = accepted(context);
        try {
            result.put("version", VERSION).put("accepted", accepted)
                .put("researchOptIn", accepted && researchOptIn(context))
                .put("researchCollection", "automatic_panel")
                .put("researchPending", !key.isEmpty() && (prefs(context).getBoolean(key + "syncNeeded", false)
                    || !prefs(context).getString(key + "batch", "").isEmpty()
                    || !"{}".equals(prefs(context).getString(key + "counts", "{}"))));
        } catch (JSONException ignored) { }
        return result;
    }
    static synchronized boolean accept(Context context, String version, boolean research) {
        String key = currentKey();
        if (!VERSION.equals(version) || key.isEmpty() || !SchoolAccess.cachedFamilyAccess(context)) return false;
        SharedPreferences values = prefs(context);
        boolean previous = values.getBoolean(key + "research", false);
        long revision = values.getLong(key + "revision", 0L) + 1L;
        values.edit().putString(key + "version", VERSION).putLong(key + "acceptedAt", System.currentTimeMillis())
            .putBoolean(key + "research", research).putLong(key + "revision", revision)
            .putBoolean(key + "syncNeeded", previous || research || values.getBoolean(key + "syncNeeded", false))
            .remove(key + "consentId").remove(key + "batch").remove(key + "counts").remove(key + "countsQueuedAt").remove(key + "batchQueuedAt").apply();
        requestSync(context);
        return true;
    }
    static synchronized boolean setResearchConsent(Context context, boolean research) {
        String key = currentKey();
        if (key.isEmpty() || !accepted(context) || !SchoolAccess.cachedFamilyAccess(context)) return false;
        SharedPreferences values = prefs(context);
        if (values.getBoolean(key + "research", false) == research) return true;
        values.edit().putBoolean(key + "research", research)
            .putLong(key + "revision", values.getLong(key + "revision", 0L) + 1L)
            .putBoolean(key + "syncNeeded", true).remove(key + "consentId")
            .remove(key + "batch").remove(key + "counts").remove(key + "countsQueuedAt").remove(key + "batchQueuedAt").apply();
        requestSync(context);
        return true;
    }
    static synchronized void decline(Context context) {
        String key = currentKey();
        if (key.isEmpty()) return;
        SharedPreferences values = prefs(context);
        boolean previous = values.getBoolean(key + "research", false);
        values.edit().remove(key + "version").remove(key + "acceptedAt")
            .putBoolean(key + "research", false)
            .putLong(key + "revision", values.getLong(key + "revision", 0L) + 1L)
            .putBoolean(key + "syncNeeded", previous || values.getBoolean(key + "syncNeeded", false))
            .remove(key + "consentId").remove(key + "batch").remove(key + "counts").remove(key + "countsQueuedAt").remove(key + "batchQueuedAt").apply();
        requestSync(context);
    }
    static synchronized void recordUsage(Context context, String code) {
        if (code == null || !CODES.contains(code) || !researchOptIn(context)
                || !SchoolAccess.cachedFamilyAccess(context)) return;
        String key = currentKey();
        SharedPreferences values = prefs(context);
        long now = System.currentTimeMillis();
        long queuedAt = values.getLong(key + "countsQueuedAt", 0L);
        boolean expired = queuedAt <= 0L
            || now - queuedAt > java.util.concurrent.TimeUnit.DAYS.toMillis(90)
            || queuedAt > now + java.util.concurrent.TimeUnit.DAYS.toMillis(1);
        JSONObject counts;
        try { counts = expired ? new JSONObject() : new JSONObject(values.getString(key + "counts", "{}")); }
        catch (JSONException invalidLocalData) { counts = new JSONObject(); expired = true; }
        try {
            counts.put(code, (int) (Math.min(9999L, Math.max(0L, counts.optLong(code, 0L))) + 1L));
            SharedPreferences.Editor editor = values.edit().putString(key + "counts", counts.toString());
            if (expired) editor.putLong(key + "countsQueuedAt", now);
            editor.apply();
        } catch (JSONException invalidLocalData) { return; }
        requestSync(context);
    }
    static boolean allowedCode(String code) { return CODES.contains(code); }
}
