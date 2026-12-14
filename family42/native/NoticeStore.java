package com.ritmocasa.appdemo;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Private inbox per authorized parent account; a topic overlap never creates a duplicate notice. */
final class NoticeStore {
    private static final String PREF="school_notices_v29",KEY="notices",LEGACY_PREF="manzanin_notices_v1";
    private static final int MAX_NOTICES=500;
    private NoticeStore(){ }
    private static SharedPreferences prefs(Context c){return c.getApplicationContext().getSharedPreferences(PREF,Context.MODE_PRIVATE);}
    private static String key(Context c){String uid=SchoolPrivacy.currentUid();return SchoolAccess.cachedFamilyAccess(c)&&!uid.isEmpty()?SchoolPrivacy.accountKey(uid)+KEY:"";}
    static void migrateLegacy(Context c){
        synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){
            SharedPreferences values=prefs(c);if(values.getBoolean("legacyMigration29",false))return;
            String account=key(c);JSONArray rows=new JSONArray();
            if(!account.isEmpty()){
                try{
                    JSONArray legacy=new JSONArray(c.getSharedPreferences(LEGACY_PREF,Context.MODE_PRIVATE).getString(KEY,"[]"));
                    for(int i=0;i<legacy.length()&&rows.length()<MAX_NOTICES;i++){
                        JSONObject row=legacy.optJSONObject(i);if(row==null)continue;
                        NoticeRecord notice=fromData(Collections.singletonMap("payload",row.toString()));
                        if(notice!=null&&!notice.isTargeted())rows.put(row);
                    }
                }catch(JSONException|ClassCastException invalid){ }
            }
            SharedPreferences.Editor edit=values.edit().putBoolean("legacyMigration29",true);
            if(!account.isEmpty()&&!values.contains(account)&&rows.length()>0)edit.putString(account,rows.toString());
            edit.commit();
        }
    }
    static JSONArray all(Context c){synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){return read(c,key(c));}}
    /** Recheck every row after a signed membership refresh, including notices delivered before a revocation. */
    static void pruneCurrentAccount(Context c){
        synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){read(c,key(c));}
    }
    private static JSONArray read(Context c,String account){
        if(account.isEmpty())return new JSONArray();
        try{
            JSONArray old=new JSONArray(prefs(c).getString(account,"[]")),allowed=new JSONArray();
            List<String> levels=SchoolAccess.cachedLevels(c);List<SchoolStudents.Student> students=SchoolAccess.cachedStudents(c);
            for(int i=0;i<old.length();i++){
                JSONObject row=old.optJSONObject(i);if(row==null)continue;
                NoticeRecord notice=fromData(Collections.singletonMap("payload",row.toString()));
                if(notice!=null&&notice.matches(levels,students))allowed.put(row);
            }
            if(allowed.length()!=old.length()){
                prefs(c).edit().putString(account,allowed.toString()).commit();
                android.app.NotificationManager manager=c.getSystemService(android.app.NotificationManager.class);
                if(manager!=null)manager.cancelAll();
            }
            return allowed;
        }catch(JSONException|ClassCastException invalid){return new JSONArray();}
    }
    static JSONObject find(Context c,String id){
        if(id==null)return null;
        synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){JSONArray rows=read(c,key(c));for(int i=0;i<rows.length();i++){JSONObject row=rows.optJSONObject(i);if(row!=null&&id.equals(row.optString("id","")))return row;}return null;}
    }
    enum Write { ADDED, DUPLICATE, REJECTED, RETRY }
    static boolean upsert(Context c,NoticeRecord notice){return upsert(c,SchoolPrivacy.currentUid(),notice);}
    /** Commit before notifying. The expected UID is captured when the FCM work is enqueued. */
    static boolean upsert(Context c,String expectedUid,NoticeRecord notice){return storeFor(c,expectedUid,notice)==Write.ADDED;}
    static Write storeFor(Context c,String expectedUid,NoticeRecord notice){
        synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){
            if(notice==null||expectedUid==null||expectedUid.isEmpty()||!expectedUid.equals(SchoolPrivacy.currentUid())
                    ||!SchoolAccess.cachedFamilyAccess(c)||!SchoolPrivacy.accepted(c)
                    ||!notice.matches(SchoolAccess.cachedLevels(c),SchoolAccess.cachedStudents(c)))return Write.REJECTED;
            String account=key(c);if(account.isEmpty())return Write.REJECTED;
            JSONArray old=read(c,account);List<JSONObject> rows=new ArrayList<>();
            for(int i=0;i<old.length();i++){JSONObject row=old.optJSONObject(i);if(row==null)continue;
                if(notice.id.equals(row.optString("id",""))){if(row.optInt("revision",0)>=notice.revision)return Write.DUPLICATE;}
                else rows.add(row);
            }
            rows.add(json(notice));Collections.sort(rows,(a,b)->Long.compare(epoch(b.optString("publishedAt")),epoch(a.optString("publishedAt"))));
            JSONArray result=new JSONArray();for(int i=0;i<Math.min(MAX_NOTICES,rows.size());i++)result.put(rows.get(i));
            if(prefs(c).edit().putString(account,result.toString()).commit())return Write.ADDED;
            // SharedPreferences updates memory before a failed disk commit; restore the old view for a real retry.
            prefs(c).edit().putString(account,old.toString()).commit();return Write.RETRY;
        }
    }
    static void markRead(Context c,String id){updateRead(c,id,false);}
    static void markAllRead(Context c){updateRead(c,null,true);}
    private static void updateRead(Context c,String id,boolean all){
        synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){String account=key(c);if(account.isEmpty())return;JSONArray rows=read(c,account);boolean changed=false;
            for(int i=0;i<rows.length();i++){JSONObject row=rows.optJSONObject(i);if(row==null||!(all||(id!=null&&id.equals(row.optString("id")))))continue;
                if(row.isNull("readAt")||row.optString("readAt","").isEmpty()){try{row.put("readAt",Instant.now().toString());changed=true;}catch(JSONException ignored){ }}
            }
            if(changed)prefs(c).edit().putString(account,rows.toString()).commit();
        }
    }
    static JSONObject json(NoticeRecord n){
        JSONObject row=new JSONObject();
        try{row.put("schemaVersion",1).put("id",n.id).put("revision",n.revision).put("category",n.category).put("title",n.title).put("body",n.body)
            .put("publishedAt",n.publishedAt).put("eventAt",n.eventAt==null?JSONObject.NULL:n.eventAt).put("expiresAt",n.expiresAt==null?JSONObject.NULL:n.expiresAt)
            .put("url",n.url==null?JSONObject.NULL:n.url).put("readAt",JSONObject.NULL);
            if(n.audienceStudents!=null)row.put("audience","students").put("audienceStudents",new JSONArray(n.audienceStudents.toData()));
            else if(!n.audienceLevels.isEmpty())row.put("audience","levels").put("audienceLevels",new JSONArray(n.audienceLevels));
        }catch(JSONException impossible){ }
        return row;
    }
    static NoticeRecord fromData(Map<String,String> data){
        if(data==null)return null;String payload=data.get("payload");if(payload==null)return NoticeRecord.fromMap(data);if(payload.length()>20000)return null;
        try{
            JSONObject input=new JSONObject(payload);Map<String,String> fields=new HashMap<>();
            for(String name:new String[]{"schemaVersion","revision"}){Object value=input.opt(name);if(!(value instanceof Integer||value instanceof Long))return null;fields.put(name,value.toString());}
            for(String name:new String[]{"id","category","title","body","publishedAt","eventAt","expiresAt","url","audience"}){
                Object value=input.opt(name);if(value==null||value==JSONObject.NULL)fields.put(name,null);else if(value instanceof String)fields.put(name,(String)value);else return null;
            }
            for(String name:new String[]{"audienceLevels","audienceStudents"}){
                if(!input.has(name))continue;Object selector=input.opt(name);
                if(selector instanceof JSONArray)fields.put(name,selector.toString());else if(selector instanceof String)fields.put(name,(String)selector);
                else if(selector==null||selector==JSONObject.NULL)fields.put(name,null);else return null;
            }
            return NoticeRecord.fromMap(fields);
        }catch(JSONException invalid){return null;}
    }
    private static long epoch(String value){try{return java.time.OffsetDateTime.parse(value).toInstant().toEpochMilli();}catch(RuntimeException invalid){return Long.MIN_VALUE;}}
}
