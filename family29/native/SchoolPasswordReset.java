package com.ritmocasa.appdemo;

import android.content.Context;
import android.os.SystemClock;
import android.util.Patterns;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import org.json.JSONObject;
import java.util.Locale;

/** Firebase handles the reset email; no password or reset token passes through the school panel. */
final class SchoolPasswordReset {
    interface Listener { void onStatus(JSONObject value); }
    private static boolean busy;
    private static long lastAttempt;
    private SchoolPasswordReset() { }
    private static void report(Listener listener, boolean pending, boolean success, String message) {
        JSONObject value = new JSONObject();
        try { value.put("busy",pending).put("success",success).put("message",message); }
        catch (org.json.JSONException ignored) { }
        listener.onStatus(value);
    }
    static void request(Context context, String raw, Listener listener) {
        String email = raw == null ? "" : raw.trim().toLowerCase(Locale.ROOT);
        if (email.length() > 254 || !Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            report(listener,false,false,"Escriba un correo electrónico válido."); return;
        }
        long now = SystemClock.elapsedRealtime();
        if (busy || (lastAttempt > 0 && now - lastAttempt < 30000)) {
            report(listener,false,false,"Espere unos momentos antes de volver a solicitar el enlace."); return;
        }
        busy=true;lastAttempt=now;
        report(listener,true,false,"Enviando la solicitud…");
        try {
            FirebaseAuth auth=FirebaseAuth.getInstance();auth.setLanguageCode("es");
            auth.sendPasswordResetEmail(email).addOnCompleteListener(task -> {
                busy=false;
                Exception error=task.getException();
                String code=error instanceof FirebaseAuthException ? ((FirebaseAuthException)error).getErrorCode() : "";
                if (task.isSuccessful() || "ERROR_USER_NOT_FOUND".equals(code) || "ERROR_USER_DISABLED".equals(code)) {
                    report(listener,false,true,"Si el correo corresponde a una cuenta registrada, recibirá un enlace para crear una contraseña nueva. Revise también la carpeta de correo no deseado.");
                } else if (error instanceof com.google.firebase.FirebaseNetworkException) {
                    report(listener,false,false,"No pudimos conectar. Revise su conexión y vuelva a intentarlo.");
                } else if (error instanceof com.google.firebase.FirebaseTooManyRequestsException || "ERROR_TOO_MANY_REQUESTS".equals(code)) {
                    report(listener,false,false,"Se han realizado varias solicitudes. Espere antes de volver a intentarlo.");
                } else {
                    report(listener,false,false,"No fue posible gestionar la solicitud. Inténtelo más tarde o contacte al colegio.");
                }
            });
        } catch (RuntimeException unavailable) {
            busy=false;report(listener,false,false,"No fue posible iniciar la recuperación. Contacte al colegio si el problema continúa.");
        }
    }
}
