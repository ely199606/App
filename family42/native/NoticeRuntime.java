package com.ritmocasa.appdemo;

import android.content.Context;
import android.content.SharedPreferences;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Account-aware opt-in topic registration. The WebView never receives a device token. */
final class NoticeRuntime {
    private static final String PREF = "manzanin_notice_registration_v1";
    private static WeakReference<Listener> listener = new WeakReference<>(null);
    private static volatile boolean foreground;
    private static boolean registering;
    private static int generation;
    interface Listener { void onNoticeChanged(String id); void onNoticeStatusChanged(); }
    private NoticeRuntime() { }
    private static SharedPreferences prefs(Context c) { return c.getApplicationContext().getSharedPreferences(PREF,Context.MODE_PRIVATE); }
    static void attach(Listener value) { listener=new WeakReference<>(value); }
    static void detach(Listener value) { if(listener.get()==value)listener.clear(); }
    static void setForeground(boolean value) { foreground=value; }
    static boolean foreground() { return foreground; }
    static boolean optedIn(Context c) { return prefs(c).getBoolean("optIn",false); }
    static void noticeChanged(String id) { Listener value=listener.get();if(value!=null)value.onNoticeChanged(id); }
    static void statusChanged() { Listener value=listener.get();if(value!=null)value.onNoticeStatusChanged(); }
    static boolean configured(Context c) {
        try {
            FirebaseApp app=FirebaseApp.initializeApp(c.getApplicationContext());if(app==null)return false;
            FirebaseOptions options=app.getOptions();
            return nonEmpty(options.getApplicationId())&&nonEmpty(options.getApiKey())&&nonEmpty(options.getProjectId())&&nonEmpty(options.getGcmSenderId());
        }catch(RuntimeException unavailable){return false;}
    }
    private static boolean eligible(Context c) {
        return SchoolAccess.cachedFamilyAccess(c)&&SchoolPrivacy.accepted(c)&&optedIn(c)
            &&NoticeNotifier.permissionGranted(c)&&configured(c);
    }
    static void initialize(Context c) {
        NoticeNotifier.ensureChannel(c);
        if(!eligible(c)){suspend(c);return;}
        NoticeDeliveryJob.schedule(c);
        register(c);
    }
    static void setOptIn(Context c) { prefs(c).edit().putBoolean("optIn",true).apply(); }
    static void permissionAsked(Context c) { prefs(c).edit().putBoolean("permissionAsked",true).apply(); }
    static JSONObject status(Context c) {
        JSONObject result=new JSONObject();boolean config=configured(c),permission=NoticeNotifier.permissionGranted(c);
        String owner=SchoolPrivacy.currentUid(),registeredOwner=prefs(c).getString("topicOwner29","");
        String state=config?prefs(c).getString("registration","inactive"):"inactive";
        if(!eligible(c))state="inactive";else if(!owner.equals(registeredOwner)&&"ready".equals(state))state="pending";
        try {
            result.put("configured",config).put("permission",permission?"granted":prefs(c).getBoolean("permissionAsked",false)?"denied":"notDetermined")
                .put("registration",state).put("enabled",config&&permission&&NoticeNotifier.enabled(c)&&"ready".equals(state))
                .put("levels",new JSONArray(SchoolAccess.cachedLevels(c)))
                .put("students",SchoolAccess.studentsJson(c))
                .put("studentsKnown",SchoolAccess.studentsKnown(c));
        }catch(JSONException ignored){ }
        return result;
    }
    /** Serialize SDK topic operations. In-flight callbacks are reconciled even after a logout. */
    static synchronized void register(Context context) {
        Context c=context.getApplicationContext();
        if(!eligible(c)){suspend(c);return;}
        if(registering){try{FirebaseMessaging.getInstance().setAutoInitEnabled(true);}catch(RuntimeException ignored){ }return;}
        registering=true;int operation=++generation;setRegistration(c,"pending");
        try {
            FirebaseMessaging messaging=FirebaseMessaging.getInstance();messaging.setAutoInitEnabled(true);
            messaging.getToken().addOnSuccessListener(token->{
                synchronized(NoticeRuntime.class){
                    if(operation!=generation)return;
                    String old=prefs(c).getString("token","");
                    if(!nonEmpty(token)){finish(c,"error");return;}
                    SharedPreferences.Editor edit=prefs(c).edit().putString("token",token);
                    // Keep the prior topic ledger: the SDK replays it for new tokens, including removals still owed.
                    edit.commit();reconcile(c,messaging);
                }
            }).addOnFailureListener(error->{synchronized(NoticeRuntime.class){if(operation==generation)finish(c,eligible(c)?"error":"inactive");}});
        }catch(RuntimeException failure){finish(c,eligible(c)?"error":"inactive");}
    }
    private static List<String> observed(Context c) {
        SharedPreferences values=prefs(c);
        if(!values.contains("observedTopics29")){
            List<String> legacy=new ArrayList<>();
            if(nonEmpty(values.getString("token",""))&&!values.getBoolean("topicSuspended",false))legacy.add(NoticeTopicPlan.GENERAL);
            saveObserved(c,legacy);return legacy;
        }
        List<String> result=new ArrayList<>();
        try{JSONArray array=new JSONArray(values.getString("observedTopics29","[]"));for(int i=0;i<array.length();i++){String value=array.optString(i,"");if(NoticeTopicPlan.validTopic(value)&&!result.contains(value))result.add(value);}}
        catch(JSONException ignored){ }
        return result;
    }
    private static void saveObserved(Context c,List<String> topics){prefs(c).edit().putString("observedTopics29",new JSONArray(topics).toString()).commit();}
    private static void reconcile(Context c,FirebaseMessaging messaging){
        List<String> wanted=NoticeTopicPlan.desired(eligible(c),SchoolAccess.cachedLevels(c),SchoolAccess.cachedStudents(c));
        List<String> actual=observed(c);String removal=NoticeTopicPlan.firstRemoval(actual,wanted);
        String addition=removal==null?NoticeTopicPlan.firstAddition(actual,wanted):null;
        if(removal==null&&addition==null){
            prefs(c).edit().putString("topicOwner29",eligible(c)?SchoolPrivacy.currentUid():"").putBoolean("topicSuspended",wanted.isEmpty()).commit();
            finish(c,wanted.isEmpty()?"inactive":"ready");return;
        }
        final String topic=removal==null?addition:removal;final boolean subscribe=removal==null;
        try {
            com.google.android.gms.tasks.Task<Void> task=subscribe?messaging.subscribeToTopic(topic):messaging.unsubscribeFromTopic(topic);
            task.addOnSuccessListener(unused->{synchronized(NoticeRuntime.class){
                List<String> latest=observed(c);if(subscribe&&!latest.contains(topic))latest.add(topic);else if(!subscribe)latest.remove(topic);
                saveObserved(c,latest);
                // Re-read the current account instead of continuing an obsolete captured plan.
                reconcile(c,messaging);
            }}).addOnFailureListener(error->{synchronized(NoticeRuntime.class){finish(c,eligible(c)?"error":"inactive");}});
        }catch(RuntimeException unavailable){finish(c,eligible(c)?"error":"inactive");}
    }
    private static void finish(Context c,String state){registering=false;setRegistration(c,state);}
    private static void setRegistration(Context c,String state){prefs(c).edit().putString("registration",state).apply();statusChanged();}
    static synchronized void refreshToken(Context c,String token){
        if(!nonEmpty(token))return;
        String old=prefs(c).getString("token","");SharedPreferences.Editor edit=prefs(c).edit().putString("token",token);
        edit.commit();
        if(eligible(c))register(c);
    }
    static synchronized void suspend(Context context){
        Context c=context.getApplicationContext();
        prefs(c).edit().putString("registration","inactive").putString("topicOwner29","").apply();
        try {
            FirebaseMessaging messaging=FirebaseMessaging.getInstance();messaging.setAutoInitEnabled(false);
            // Initial privacy rejection must not create an FCM installation just to unsubscribe.
            if(!registering&&nonEmpty(prefs(c).getString("token",""))&&!observed(c).isEmpty()){
                registering=true;++generation;reconcile(c,messaging);
            }
        }catch(RuntimeException ignored){registering=false;}
        android.app.NotificationManager manager=c.getSystemService(android.app.NotificationManager.class);
        if(manager!=null)manager.cancelAll();statusChanged();
    }
    private static boolean nonEmpty(String value){return value!=null&&!value.trim().isEmpty();}
}
