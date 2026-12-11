package com.ritmocasa.appdemo;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent){
        if(intent != null && Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())
                && SchoolAccess.cachedFamilyAccess(context) && SchoolPrivacy.accepted(context)) {
            ReminderScheduler.reschedule(context);
            StudyReminderScheduler.reschedule(context);
            NoticeDeliveryJob.schedule(context);
        }
    }
}
