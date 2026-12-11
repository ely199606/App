package com.ritmocasa.appdemo;

import android.content.Context;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.util.Collections;
import java.util.concurrent.TimeUnit;

/** Bounded private pending inbox. Only the account present when FCM arrived may consume it. */
final class NoticeDeliveryQueue {
    private static final String PREF="school_notice_delivery_v29",KEY="pending";
    private static final int MAX=200;
    private NoticeDeliveryQueue(){ }
    static final class Item {
        final String ownerKey;final NoticeRecord notice;
        Item(String ownerKey,NoticeRecord notice){this.ownerKey=ownerKey;this.notice=notice;}
    }
    private static JSONArray read(Context c){try{return new JSONArray(c.getSharedPreferences(PREF,Context.MODE_PRIVATE).getString(KEY,"[]"));}catch(JSONException|ClassCastException invalid){return new JSONArray();}}
    private static boolean save(Context c,JSONArray rows){return c.getSharedPreferences(PREF,Context.MODE_PRIVATE).edit().putString(KEY,rows.toString()).commit();}
    static boolean enqueue(Context c,NoticeRecord notice){
        synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){
            String uid=SchoolPrivacy.currentUid();
            if(notice==null||notice.isExpired(System.currentTimeMillis())||uid.isEmpty()||!SchoolAccess.cachedFamilyAccess(c)||!SchoolPrivacy.accepted(c)||!NoticeRuntime.optedIn(c))return false;
            JSONObject stored=NoticeStore.find(c,notice.id);if(stored!=null&&stored.optInt("revision",0)>=notice.revision)return false;
            String owner=SchoolPrivacy.accountKey(uid);JSONArray old=read(c),rows=new JSONArray();
            for(int i=0;i<old.length();i++){
                JSONObject row=old.optJSONObject(i);if(row==null||!owner.equals(row.optString("owner")))continue;
                JSONObject body=row.optJSONObject("notice");if(body==null)continue;
                if(notice.id.equals(body.optString("id"))){if(body.optInt("revision",0)>=notice.revision)return true;continue;}
                if(rows.length()<MAX-1)rows.put(row);
            }
            JSONObject row=new JSONObject();try{row.put("owner",owner).put("queuedAt",System.currentTimeMillis()).put("notice",NoticeStore.json(notice));}catch(JSONException invalid){return false;}
            rows.put(row);return save(c,rows);
        }
    }
    static Item peek(Context c){
        synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){
            String uid=SchoolPrivacy.currentUid();if(uid.isEmpty()||!SchoolAccess.cachedFamilyAccess(c)||!SchoolPrivacy.accepted(c)||!NoticeRuntime.optedIn(c))return null;
            String owner=SchoolPrivacy.accountKey(uid);JSONArray old=read(c),clean=new JSONArray();Item first=null;long now=System.currentTimeMillis();
            for(int i=0;i<old.length();i++){
                JSONObject row=old.optJSONObject(i);if(row==null||!owner.equals(row.optString("owner"))||now-row.optLong("queuedAt",0)>TimeUnit.DAYS.toMillis(28))continue;
                JSONObject body=row.optJSONObject("notice");if(body==null)continue;
                NoticeRecord notice=NoticeStore.fromData(Collections.singletonMap("payload",body.toString()));
                if(notice==null||notice.isExpired(now))continue;
                clean.put(row);if(first==null)first=new Item(owner,notice);
            }
            if(clean.length()!=old.length())save(c,clean);return first;
        }
    }
    static void remove(Context c,Item completed){
        synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){
            JSONArray old=read(c),rows=new JSONArray();
            for(int i=0;i<old.length();i++){JSONObject row=old.optJSONObject(i);JSONObject body=row==null?null:row.optJSONObject("notice");
                if(row==null||body==null)continue;
                if(completed.ownerKey.equals(row.optString("owner"))&&completed.notice.id.equals(body.optString("id"))&&body.optInt("revision",0)<=completed.notice.revision)continue;
                rows.put(row);
            }
            save(c,rows);
        }
    }
    static void clear(Context c){synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){c.getSharedPreferences(PREF,Context.MODE_PRIVATE).edit().remove(KEY).commit();}}
}
