package com.ritmocasa.appdemo;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseNetworkException;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseUser;
import org.json.JSONObject;
import org.json.JSONArray;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Locale;
import java.util.concurrent.TimeUnit;
import com.google.android.gms.tasks.Tasks;

/** Firebase owns passwords and session tokens; only an administrator may grant schoolFamily. */
final class SchoolAccess {
    interface Listener { void onAccessChanged(); }
    private final Context context;
    private final Listener listener;
    private final Handler main = new Handler(Looper.getMainLooper());
    private FirebaseAuth auth;
    private volatile boolean authorized;
    private volatile boolean enrollment;
    private volatile String enrollmentUid = "";
    private volatile boolean busy;
    private volatile String error = "";
    private volatile String email = "";
    private int generation;
    private boolean destroyed;
    private long verifiedAt;
    private long membershipRefreshAt;
    static final Object NOTICE_ACCOUNT_LOCK = new Object();
    private static final String ACCESS_PREF = "school_access_v20";

    /** Only a claim previously verified by Firebase for this exact user can enable registration. */
    static boolean cachedFamilyAccess(Context context) {
        try {
            FirebaseApp.initializeApp(context.getApplicationContext());
            FirebaseUser user = FirebaseAuth.getInstance().getCurrentUser();
            return user != null && user.getUid().equals(context.getSharedPreferences(ACCESS_PREF,
                Context.MODE_PRIVATE).getString("approvedUid", ""));
        } catch (RuntimeException unavailable) { return false; }
    }

    static List<String> cachedLevels(Context context) {
        if (!cachedFamilyAccess(context)) return Collections.emptyList();
        android.content.SharedPreferences preferences = context.getSharedPreferences(ACCESS_PREF, Context.MODE_PRIVATE);
        String uid = SchoolPrivacy.currentUid();
        if (!uid.equals(preferences.getString("levelsUid", ""))) return Collections.emptyList();
        String raw = preferences.getString("schoolLevels", "[]");
        if ("[]".equals(raw)) return Collections.emptyList();
        List<String> levels = SchoolLevels.parseData(raw);
        return levels == null ? Collections.emptyList() : levels;
    }
    static boolean levelsKnown(Context context) {
        android.content.SharedPreferences values=context.getSharedPreferences(ACCESS_PREF,Context.MODE_PRIVATE);
        return cachedFamilyAccess(context) && SchoolPrivacy.currentUid().equals(values.getString("levelsUid",""))
            && values.getBoolean("levelsKnown",false);
    }

    static List<SchoolStudents.Student> cachedStudents(Context context) {
        if(!cachedFamilyAccess(context))return null;
        android.content.SharedPreferences values=context.getSharedPreferences(ACCESS_PREF,Context.MODE_PRIVATE);
        String uid=SchoolPrivacy.currentUid();
        if(uid.isEmpty()||!uid.equals(values.getString("studentsUid",""))||!values.getBoolean("studentsKnown",false))return null;
        List<SchoolStudents.Student> students=SchoolStudents.parseData(values.getString("schoolStudents",""));
        return students==null||!uid.equals(SchoolPrivacy.currentUid())?null:students;
    }
    static JSONArray studentsJson(Context context) throws org.json.JSONException {
        List<SchoolStudents.Student> students=cachedStudents(context);
        return new JSONArray(students==null?"[]":SchoolStudents.toData(students));
    }
    static boolean studentsKnown(Context context) {
        android.content.SharedPreferences values=context.getSharedPreferences(ACCESS_PREF,Context.MODE_PRIVATE);
        String uid=SchoolPrivacy.currentUid();
        return cachedFamilyAccess(context)&&!uid.isEmpty()&&uid.equals(values.getString("studentsUid",""))
            &&values.getBoolean("studentsKnown",false)&&SchoolStudents.parseData(values.getString("schoolStudents",""))!=null;
    }

    private static boolean cacheVerifiedClaims(Context context, FirebaseUser user, Map<String,Object> claims) {
        synchronized (NOTICE_ACCOUNT_LOCK) {
            if (!user.getUid().equals(SchoolPrivacy.currentUid()) || !Boolean.TRUE.equals(claims.get("schoolFamily"))) return false;
            List<SchoolStudents.Student> students=SchoolStudents.fromClaims(claims.get("schoolStudents"));
            List<String> levels=SchoolStudents.levelsFor(SchoolLevels.fromClaims(claims.get("schoolLevels")),students);
            boolean saved=context.getSharedPreferences(ACCESS_PREF, Context.MODE_PRIVATE).edit()
                .putString("approvedUid", user.getUid()).putString("levelsUid", user.getUid())
                .putString("schoolLevels", SchoolLevels.toData(levels == null ? Collections.emptyList() : levels))
                .putBoolean("levelsKnown",levels != null)
                .putString("studentsUid",user.getUid()).putBoolean("studentsKnown",students!=null)
                .putString("schoolStudents",SchoolStudents.toData(students==null?Collections.emptyList():students)).commit();
            if(saved)NoticeStore.pruneCurrentAccount(context);
            return saved;
        }
    }

    enum NoticeAccess { ALLOW, DENY, RETRY }
    /** Only a background delivery job may wait for Firebase; targeted content always forces fresh claims. */
    static NoticeAccess verifyNotice(Context context,String expectedUid,NoticeRecord notice) {
        if(notice==null||expectedUid==null||expectedUid.isEmpty()||!expectedUid.equals(SchoolPrivacy.currentUid())
                ||!cachedFamilyAccess(context)||!SchoolPrivacy.accepted(context)||!NoticeRuntime.optedIn(context))return NoticeAccess.DENY;
        try {
            FirebaseUser user=FirebaseAuth.getInstance().getCurrentUser();if(user==null||!expectedUid.equals(user.getUid()))return NoticeAccess.DENY;
            boolean targeted=notice.isTargeted();
            Map<String,Object> claims=Tasks.await(user.getIdToken(targeted),8,TimeUnit.SECONDS).getClaims();
            if(!expectedUid.equals(SchoolPrivacy.currentUid())||!SchoolPrivacy.accepted(context))return NoticeAccess.DENY;
            if(!Boolean.TRUE.equals(claims.get("schoolFamily"))){clearApprovalIfCurrent(context,expectedUid);return NoticeAccess.DENY;}
            if(!cacheVerifiedClaims(context,user,claims))return expectedUid.equals(SchoolPrivacy.currentUid())?NoticeAccess.RETRY:NoticeAccess.DENY;
            if(targeted)NoticeRuntime.register(context);
            return notice.matches(SchoolLevels.fromClaims(claims.get("schoolLevels")),SchoolStudents.fromClaims(claims.get("schoolStudents")))?NoticeAccess.ALLOW:NoticeAccess.DENY;
        }catch(InterruptedException interrupted){Thread.currentThread().interrupt();return NoticeAccess.RETRY;}
        catch(Exception unavailable){
            Throwable cause=unavailable instanceof java.util.concurrent.ExecutionException?unavailable.getCause():unavailable;
            if(cause instanceof FirebaseAuthException){
                String code=((FirebaseAuthException)cause).getErrorCode();
                if("ERROR_USER_DISABLED".equals(code)||"ERROR_USER_NOT_FOUND".equals(code)||"ERROR_USER_TOKEN_EXPIRED".equals(code)||"ERROR_INVALID_USER_TOKEN".equals(code)){
                    clearApprovalIfCurrent(context,expectedUid);return NoticeAccess.DENY;
                }
            }
            return expectedUid.equals(SchoolPrivacy.currentUid())?NoticeAccess.RETRY:NoticeAccess.DENY;
        }
    }
    static boolean canReceiveNotice(Context context){return canReceiveNotice(context,null);}
    static boolean canReceiveNotice(Context context,NoticeRecord notice){
        if(notice==null)return cachedFamilyAccess(context)&&SchoolPrivacy.accepted(context)&&NoticeRuntime.optedIn(context);
        return verifyNotice(context,SchoolPrivacy.currentUid(),notice)==NoticeAccess.ALLOW;
    }
    private static void clearApprovalIfCurrent(Context context,String uid){synchronized(NOTICE_ACCOUNT_LOCK){if(uid.equals(SchoolPrivacy.currentUid()))clearApproval(context);}}

    private static void clearApproval(Context context) {
        synchronized (NOTICE_ACCOUNT_LOCK) {
            context.getSharedPreferences(ACCESS_PREF, Context.MODE_PRIVATE).edit()
                .remove("approvedUid").remove("levelsUid").remove("schoolLevels").remove("levelsKnown")
                .remove("studentsUid").remove("schoolStudents").remove("studentsKnown").commit();
            NoticeDeliveryQueue.clear(context);
            NoticeRuntime.suspend(context);
        }
    }
    private void clearApproval() { clearApproval(context); }

    SchoolAccess(Context context, Listener listener) {
        this.context = context.getApplicationContext();
        this.listener = listener;
        try {
            FirebaseApp.initializeApp(this.context);
            auth = FirebaseAuth.getInstance();
            NoticeStore.migrateLegacy(this.context);
        } catch (RuntimeException unavailable) {
            error = "El acceso del colegio todavía no está disponible. Comunícate con el colegio.";
        }
    }

    boolean authorized() { return authorized && auth != null && cachedFamilyAccess(context); }
    boolean passwordChangeRequired() {
        FirebaseUser user = auth == null ? null : auth.getCurrentUser();
        return enrollment && user != null && user.getUid().equals(enrollmentUid);
    }

    synchronized JSONObject status() {
        JSONObject result = new JSONObject();
        try {
            result.put("configured", auth != null).put("authorized", authorized() || passwordChangeRequired())
                .put("passwordChangeRequired", passwordChangeRequired())
                .put("busy", busy).put("error", error).put("email", authorized() || passwordChangeRequired() ? email : "")
                .put("usable", authorized() && SchoolPrivacy.accepted(context))
                .put("privacyRequired", authorized() && !SchoolPrivacy.accepted(context))
                .put("privacyVersion", SchoolPrivacy.VERSION)
                .put("researchOptIn", authorized() && SchoolPrivacy.researchOptIn(context))
                .put("levels", new JSONArray(authorized() ? cachedLevels(context) : Collections.emptyList()))
                .put("levelsKnown", authorized() && levelsKnown(context))
                .put("students",authorized()?studentsJson(context):new JSONArray())
                .put("studentsKnown",authorized()&&studentsKnown(context));
        } catch (org.json.JSONException ignored) { }
        return result;
    }

    void restore() {
        if (destroyed || busy || auth == null) return;
        FirebaseUser user = auth.getCurrentUser();
        if (user == null) { authorized = false; enrollment = false; enrollmentUid = ""; clearApproval(); notifyChange(); return; }
        // Dialogs, dialer and file picker returns must not reset the family's current page.
        // Cold launches always start locked; a live session is rechecked after one minute.
        if ((authorized() || passwordChangeRequired()) && SystemClock.elapsedRealtime() - verifiedAt < 60_000L) { if(authorized())refreshMemberships();return; }
        busy = true;
        error = "";
        int operation = ++generation;
        notifyChange();
        verify(user, operation);
    }

    private void refreshMemberships(){
        long now=SystemClock.elapsedRealtime();if(now-membershipRefreshAt<3000L)return;membershipRefreshAt=now;
        FirebaseUser user=auth==null?null:auth.getCurrentUser();if(user==null)return;
        int operation=generation;String uid=user.getUid();
        user.getIdToken(true).addOnCompleteListener(token->{
            if(!current(operation)||!authorized||!uid.equals(SchoolPrivacy.currentUid()))return;
            if(!token.isSuccessful()||token.getResult()==null)return;
            if(!Boolean.TRUE.equals(token.getResult().getClaims().get("schoolFamily"))){clearApproval();authorized=false;error="El colegio debe revisar el acceso de esta cuenta.";notifyChange();return;}
            if(cacheVerifiedClaims(context,user,token.getResult().getClaims())){NoticeRuntime.register(context);notifyChange();}
        });
    }

    void signIn(String rawEmail, String password) {
        if (destroyed || busy || auth == null) return;
        String normalized = rawEmail == null ? "" : rawEmail.trim().toLowerCase(Locale.ROOT);
        if (normalized.length() > 254 || !android.util.Patterns.EMAIL_ADDRESS.matcher(normalized).matches()
                || password == null || password.isEmpty() || password.length() > 4096) {
            error = "Escribe tu correo y contraseña para ingresar.";
            notifyChange();
            return;
        }
        clearApproval();
        busy = true;
        authorized = false;
        enrollment = false;
        enrollmentUid = "";
        error = "";
        int operation = ++generation;
        notifyChange();
        auth.signInWithEmailAndPassword(normalized, password).addOnCompleteListener(task -> {
            if (!current(operation)) return;
            if (!task.isSuccessful() || task.getResult() == null || task.getResult().getUser() == null) {
                fail(operation, task.getException());
                return;
            }
            verify(task.getResult().getUser(), operation);
        });
    }

    private void verify(FirebaseUser user, int operation) {
        // reload rejects a disabled/deleted account; forced refresh checks current administrator claims.
        user.reload().addOnCompleteListener(reloaded -> {
            if (!current(operation)) return;
            if (!reloaded.isSuccessful()) { fail(operation, reloaded.getException()); return; }
            user.getIdToken(true).addOnCompleteListener(token -> {
                if (!current(operation)) return;
                if (!token.isSuccessful() || token.getResult() == null) {
                    fail(operation, token.getException());
                    return;
                }
                boolean family = Boolean.TRUE.equals(token.getResult().getClaims().get("schoolFamily"));
                boolean pending = !family
                    && Boolean.TRUE.equals(token.getResult().getClaims().get("schoolEnrollment"))
                    && Boolean.TRUE.equals(token.getResult().getClaims().get("schoolPasswordChangeRequired"));
                if (pending) {
                    // Enrollment is a verified identity, never permission to read app data or receive notices.
                    clearApproval();
                    authorized = false;
                    enrollment = true;
                    enrollmentUid = user.getUid();
                    email = user.getEmail() == null ? "" : user.getEmail();
                    verifiedAt = SystemClock.elapsedRealtime();
                    busy = false;
                    error = "";
                    notifyChange();
                    return;
                }
                if (!family) {
                    auth.signOut();
                    clearApproval();
                    authorized = false;
                    enrollment = false;
                    enrollmentUid = "";
                    busy = false;
                    error = "Este correo todavía no tiene acceso. Solicita al colegio que lo autorice.";
                    notifyChange();
                    return;
                }
                email = user.getEmail() == null ? "" : user.getEmail();
                if (!cacheVerifiedClaims(context,user,token.getResult().getClaims())) { fail(operation,null); return; }
                authorized = true;
                enrollment = false;
                enrollmentUid = "";
                verifiedAt = SystemClock.elapsedRealtime();
                busy = false;
                error = "";
                notifyChange();
            });
        });
    }

    private boolean current(int operation) { return !destroyed && operation == generation; }

    private void fail(int operation, Exception failure) {
        if (!current(operation)) return;
        authorized = false;
        enrollment = false;
        enrollmentUid = "";
        busy = false;
        clearApproval();
        if (failure instanceof FirebaseNetworkException) {
            error = "No pudimos verificar tu acceso. Revisa tu conexión e intenta nuevamente.";
        } else {
            String code = failure instanceof FirebaseAuthException
                ? ((FirebaseAuthException) failure).getErrorCode() : "";
            if ("ERROR_TOO_MANY_REQUESTS".equals(code)) {
                error = "Hubo varios intentos. Espera un momento y vuelve a ingresar.";
            } else if ("ERROR_OPERATION_NOT_ALLOWED".equals(code)) {
                error = "El colegio está preparando el acceso. Comunícate con el colegio.";
            } else {
                if (auth != null) auth.signOut();
                error = "No pudimos ingresar. Revisa tus datos o consulta al colegio por tu acceso.";
            }
        }
        notifyChange();
    }

    void signOut() {
        ++generation;
        authorized = false;
        enrollment = false;
        enrollmentUid = "";
        busy = false;
        email = "";
        error = "";
        synchronized (NOTICE_ACCOUNT_LOCK) {
            if (auth != null) auth.signOut();
            clearApproval();
        }
        notifyChange();
    }

    void destroy() { destroyed = true; ++generation; }

    void refreshAuthorization() {
        if (destroyed || auth == null) return;
        FirebaseUser user = auth.getCurrentUser();
        if (user == null) { signOut(); return; }
        busy = true;
        error = "";
        int operation = ++generation;
        notifyChange();
        verify(user, operation);
    }

    private void notifyChange() {
        main.post(() -> { if (!destroyed) listener.onAccessChanged(); });
    }
}
