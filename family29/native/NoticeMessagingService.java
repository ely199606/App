package com.ritmocasa.appdemo;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

/** Internal SDK entry point. Firebase authorization runs in a durable Android background job. */
public final class NoticeMessagingService extends FirebaseMessagingService {
    @Override public void onMessageReceived(RemoteMessage message){
        if(!NoticeRuntime.optedIn(this))return;
        NoticeRecord notice=NoticeStore.fromData(message.getData());
        if(notice!=null&&NoticeDeliveryQueue.enqueue(this,notice))NoticeDeliveryJob.schedule(this);
    }
    @Override public void onNewToken(String token){NoticeRuntime.refreshToken(this,token);}
}
