package com.ritmocasa.appdemo;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.text.Layout;
import android.widget.TextView;
import org.json.JSONObject;

/** One explanatory invitation per account; the Android permission remains a separate choice. */
final class SchoolNoticeOnboarding {
    private final Activity owner;
    private final Handler main=new Handler(Looper.getMainLooper());
    private AlertDialog dialog;
    private boolean scheduled;
    private volatile boolean resumed;
    SchoolNoticeOnboarding(Activity activity) { owner=activity; }
    private boolean eligible() {
        return resumed && !owner.isFinishing() && !owner.isDestroyed()
            && SchoolAccess.cachedFamilyAccess(owner) && SchoolPrivacy.accepted(owner)
            && !SchoolPrivacy.currentKey().isEmpty();
    }
    private boolean seen() {
        String key=SchoolPrivacy.currentKey();
        return !key.isEmpty() && SchoolPrivacy.prefs(owner).getBoolean(key+"noticeIntroSeen",false);
    }
    private void markSeen(String key) { SchoolPrivacy.prefs(owner).edit().putBoolean(key+"noticeIntroSeen",true).apply(); }
    private boolean existingChoice(JSONObject state) {
        if(NoticeRuntime.optedIn(owner) || "denied".equals(state.optString("permission")))return true;
        NotificationManager manager=owner.getSystemService(NotificationManager.class);
        // Before Android 13 a fresh installation starts enabled. A disabled app or
        // channel therefore reflects a previous system choice, not an unasked runtime permission.
        if(manager!=null) {
            if(Build.VERSION.SDK_INT<33 && !manager.areNotificationsEnabled())return true;
            NotificationChannel channel=manager.getNotificationChannel(NoticeNotifier.CHANNEL);
            if(channel!=null && channel.getImportance()==NotificationManager.IMPORTANCE_NONE)return true;
        }
        return false;
    }
    JSONObject status() {
        JSONObject value=new JSONObject();
        try {value.put("seen",seen()).put("eligible",eligible()).put("optedIn",NoticeRuntime.optedIn(owner));}
        catch(org.json.JSONException ignored) { }
        return value;
    }
    void offer(Runnable activate) {
        if(!eligible() || seen() || scheduled || dialog!=null)return;
        String key=SchoolPrivacy.currentKey();
        JSONObject state=NoticeRuntime.status(owner);
        // Existing choices are respected during an upgrade; the notice page can change them later.
        if(existingChoice(state)) {markSeen(key);return;}
        if(!state.optBoolean("configured"))return;
        scheduled=true;
        main.postDelayed(()->{
            scheduled=false;
            if(!eligible() || !key.equals(SchoolPrivacy.currentKey()) || seen())return;
            JSONObject current=NoticeRuntime.status(owner);
            if(existingChoice(current)) {markSeen(key);return;}
            if(!current.optBoolean("configured"))return;
            AlertDialog invitation=new AlertDialog.Builder(owner)
                .setIcon(R.drawable.colegio_logo)
                .setTitle("Avisos del colegio")
                .setMessage("Active las notificaciones de APP Colegio Virtual de Chile para recibir avisos de evaluaciones, materiales y fechas importantes. También podrá consultarlos en Mis avisos. Puede elegir Más tarde y activarlos después desde esa sección.")
                .setPositiveButton("Activar",(window,which)->{if(eligible()&&key.equals(SchoolPrivacy.currentKey()))activate.run();})
                .setNegativeButton("Más tarde",(window,which)->{})
                .create();
            dialog=invitation;
            invitation.setOnDismissListener(window->{if(dialog==invitation)dialog=null;});
            invitation.setOnShowListener(window->{TextView text=invitation.findViewById(android.R.id.message);if(text!=null)text.setJustificationMode(Layout.JUSTIFICATION_MODE_INTER_WORD);});
            try {
                invitation.show();
                markSeen(key);
            } catch(RuntimeException unavailableWindow) {
                if(dialog==invitation)dialog=null;
                if(invitation.isShowing())invitation.dismiss();
                // Do not consume the one invitation when the Activity cannot show it.
            }
        },350L);
    }
    void resume() {resumed=true;}
    void pause() {resumed=false;close();}
    void close() {main.removeCallbacksAndMessages(null);scheduled=false;AlertDialog current=dialog;dialog=null;if(current!=null)current.dismiss();}
}
