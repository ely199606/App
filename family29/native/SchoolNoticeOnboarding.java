package com.ritmocasa.appdemo;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.net.Uri;
import android.text.Layout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import org.json.JSONObject;

/** An account-scoped invitation; the operating system always owns its notification permission. */
final class SchoolNoticeOnboarding {
    private static final String DECISION_KEY = "noticeIntroDecision29";
    private final Activity owner;
    private final Handler main = new Handler(Looper.getMainLooper());
    private AlertDialog dialog;
    private boolean scheduled;
    private volatile boolean resumed;
    SchoolNoticeOnboarding(Activity activity) { owner = activity; }
    private boolean eligible() {
        return resumed && !owner.isFinishing() && !owner.isDestroyed()
            && SchoolAccess.cachedFamilyAccess(owner) && SchoolPrivacy.accepted(owner)
            && !SchoolPrivacy.currentKey().isEmpty();
    }
    private boolean seen() {
        String key = SchoolPrivacy.currentKey();
        return !key.isEmpty() && SchoolPrivacy.prefs(owner).getBoolean(key + DECISION_KEY, false);
    }
    private void decide(String key) {
        if (!key.isEmpty()) SchoolPrivacy.prefs(owner).edit().putBoolean(key + DECISION_KEY, true).apply();
    }
    private boolean notificationsActive() {
        return NoticeRuntime.optedIn(owner) && NoticeNotifier.enabled(owner);
    }
    private boolean needsSettings(JSONObject state) {
        if ("denied".equals(state.optString("permission"))) return true;
        NotificationManager manager = owner.getSystemService(NotificationManager.class);
        if (manager != null) {
            if (Build.VERSION.SDK_INT < 33 && !manager.areNotificationsEnabled()) return true;
            NotificationChannel channel = manager.getNotificationChannel(NoticeNotifier.CHANNEL);
            if (channel != null && channel.getImportance() == NotificationManager.IMPORTANCE_NONE) return true;
        }
        return false;
    }
    JSONObject status() {
        JSONObject value = new JSONObject();
        try {
            value.put("seen", seen()).put("eligible", eligible()).put("optedIn", NoticeRuntime.optedIn(owner))
                .put("invitationVersion", 29).put("needsInvitation", eligible() && !seen())
                .put("notificationsActive", notificationsActive());
        } catch (org.json.JSONException ignored) { }
        return value;
    }
    void offer(Runnable activate) {
        if (!eligible() || seen() || scheduled || dialog != null) return;
        String key = SchoolPrivacy.currentKey();
        if (!NoticeRuntime.status(owner).optBoolean("configured")) return;
        scheduled = true;
        main.postDelayed(() -> {
            scheduled = false;
            if (!eligible() || !key.equals(SchoolPrivacy.currentKey()) || seen()) return;
            JSONObject current = NoticeRuntime.status(owner);
            if (!current.optBoolean("configured")) return;
            boolean active = notificationsActive();
            boolean settings = needsSettings(current);
            String message = active
                ? "Las notificaciones de Colegio Virtual de Chile ya están activadas en este teléfono. Los avisos que reciba también estarán disponibles en Mis avisos. Puede continuar o revisar esta configuración en los ajustes del teléfono."
                : settings
                    ? "Las notificaciones de Colegio Virtual de Chile están desactivadas en este teléfono. Puede revisar los ajustes para recibir avisos de evaluaciones, materiales y fechas importantes. También podrá consultar los mensajes en Mis avisos. Activarlas es su decisión."
                    : "Active las notificaciones de Colegio Virtual de Chile para recibir avisos de evaluaciones, materiales y fechas importantes. También podrá consultarlos en Mis avisos. Puede elegir Más tarde y activarlos después desde esa sección.";
            AlertDialog invitation = new AlertDialog.Builder(owner)
                .setCustomTitle(titleView())
                .setMessage(message)
                .setPositiveButton(active ? "Continuar" : settings ? "Revisar ajustes" : "Activar", (window, which) -> {
                    if (!eligible() || !key.equals(SchoolPrivacy.currentKey())) return;
                    decide(key);
                    // Confirmation of an already active setting never requests or changes permission.
                    if (active) return;
                    // Recheck immediately: permission or channel may have changed since the invitation appeared.
                    if (needsSettings(NoticeRuntime.status(owner))) {
                        NoticeRuntime.setOptIn(owner);
                        openSettings();
                    } else activate.run();
                })
                .setNegativeButton(active ? "Revisar ajustes" : "Más tarde", (window, which) -> {
                    if (!eligible() || !key.equals(SchoolPrivacy.currentKey())) return;
                    decide(key);
                    if (active) openSettings();
                })
                .create();
            dialog = invitation;
            invitation.setCanceledOnTouchOutside(false);
            invitation.setOnCancelListener(window -> {
                if (key.equals(SchoolPrivacy.currentKey())) decide(key);
            });
            invitation.setOnDismissListener(window -> { if (dialog == invitation) dialog = null; });
            invitation.setOnShowListener(window -> {
                TextView text = invitation.findViewById(android.R.id.message);
                if (text != null) {
                    SchoolBrand.formalText(text, false);
                    text.setJustificationMode(Layout.JUSTIFICATION_MODE_INTER_WORD);
                }
                for (int button : new int[]{AlertDialog.BUTTON_POSITIVE, AlertDialog.BUTTON_NEGATIVE}) {
                    android.widget.Button control = invitation.getButton(button);
                    if (control != null) {
                        control.setAllCaps(false);
                        SchoolBrand.formalText(control, true);
                        control.setTextSize(16);
                    }
                }
            });
            try {
                invitation.show();
                // A lifecycle pause before a decision must not consume the first-use invitation.
            } catch (RuntimeException unavailableWindow) {
                if (dialog == invitation) dialog = null;
                if (invitation.isShowing()) invitation.dismiss();
            }
        }, 350L);
    }
    private LinearLayout titleView() {
        LinearLayout title = new LinearLayout(owner);
        title.setGravity(android.view.Gravity.CENTER_VERTICAL);
        title.setPadding(dp(24), dp(20), dp(24), 0);
        ImageView logo = new ImageView(owner);
        logo.setImageResource(R.drawable.colegio_logo);
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
        logo.setContentDescription("Colegio Virtual de Chile");
        title.addView(logo, new LinearLayout.LayoutParams(dp(56), dp(40)));
        TextView heading = new TextView(owner);
        heading.setText("Avisos del colegio");
        SchoolBrand.formalText(heading, true);
        LinearLayout.LayoutParams layout = new LinearLayout.LayoutParams(0, -2, 1);
        layout.setMarginStart(dp(14));
        title.addView(heading, layout);
        return title;
    }
    private void openSettings() {
        Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
            .putExtra(Settings.EXTRA_APP_PACKAGE, owner.getPackageName());
        try { owner.startActivity(intent); }
        catch (ActivityNotFoundException unavailable) {
            try {
                owner.startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:" + owner.getPackageName())));
            } catch (ActivityNotFoundException missing) {
                Toast.makeText(owner, "Abra los ajustes del teléfono y revise las notificaciones de Colegio Virtual de Chile.", Toast.LENGTH_LONG).show();
            }
        }
    }
    private int dp(int value) { return Math.round(value * owner.getResources().getDisplayMetrics().density); }
    void resume() { resumed = true; }
    void pause() { resumed = false; close(); }
    void close() {
        main.removeCallbacksAndMessages(null);
        scheduled = false;
        AlertDialog current = dialog;
        dialog = null;
        if (current != null) current.dismiss();
    }
}
