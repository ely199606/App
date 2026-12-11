package com.ritmocasa.appdemo;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.app.job.JobWorkItem;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicBoolean;

/** FCM returns promptly; Android owns the network-bound authorization and retry lifetime. */
public final class NoticeDeliveryJob extends JobService {
    private static final int JOB_ID=190029;
    private static final ExecutorService WORK=Executors.newSingleThreadExecutor(r->new Thread(r,"school-notice-delivery"));
    private volatile AtomicBoolean stopped;
    private Future<?> work;
    static void schedule(Context context){
        Context c=context.getApplicationContext();if(NoticeDeliveryQueue.peek(c)==null)return;
        JobScheduler scheduler=c.getSystemService(JobScheduler.class);if(scheduler==null)return;
        JobInfo.Builder builder=new JobInfo.Builder(JOB_ID,new ComponentName(c,NoticeDeliveryJob.class))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setBackoffCriteria(30000L,JobInfo.BACKOFF_POLICY_EXPONENTIAL);
        try{
            if(Build.VERSION.SDK_INT>=31)builder.setExpedited(true);
            int result=scheduler.enqueue(builder.build(),new JobWorkItem(new Intent().setAction("school.notice.DRAIN")));
            if(result!=JobScheduler.RESULT_SUCCESS&&Build.VERSION.SDK_INT>=31){builder.setExpedited(false);scheduler.enqueue(builder.build(),new JobWorkItem(new Intent().setAction("school.notice.DRAIN")));}
        }catch(RuntimeException unavailable){
            // The private queue remains durable; the next access, FCM message or boot retries scheduling.
            try{if(Build.VERSION.SDK_INT>=31)builder.setExpedited(false);scheduler.enqueue(builder.build(),new JobWorkItem(new Intent().setAction("school.notice.DRAIN")));}catch(RuntimeException ignored){ }
        }
    }
    @Override public boolean onStartJob(JobParameters params){
        AtomicBoolean stop=new AtomicBoolean(false);stopped=stop;
        work=WORK.submit(()->{
            boolean retry=false;int processed=0;
            try{
                JobWorkItem item;
                while(!stop.get()&&(item=params.dequeueWork())!=null){
                    while(!stop.get()&&processed<20){
                        NoticeDeliveryQueue.Item pending=NoticeDeliveryQueue.peek(this);if(pending==null)break;
                        String uid=SchoolPrivacy.currentUid();
                        if(!pending.ownerKey.equals(SchoolPrivacy.accountKey(uid))){NoticeDeliveryQueue.remove(this,pending);continue;}
                        SchoolAccess.NoticeAccess access=SchoolAccess.verifyNotice(this,uid,pending.notice);
                        if(stop.get())break;
                        if(access==SchoolAccess.NoticeAccess.RETRY){retry=true;break;}
                        synchronized(SchoolAccess.NOTICE_ACCOUNT_LOCK){
                            if(stop.get())break;
                            if(access==SchoolAccess.NoticeAccess.ALLOW&&uid.equals(SchoolPrivacy.currentUid())
                                    &&pending.ownerKey.equals(SchoolPrivacy.currentKey())&&NoticeRuntime.optedIn(this)){
                                NoticeStore.Write saved=NoticeStore.storeFor(this,uid,pending.notice);
                                if(saved==NoticeStore.Write.RETRY){retry=true;break;}
                                if(saved==NoticeStore.Write.ADDED){
                                    NoticeRuntime.noticeChanged(pending.notice.id);
                                    if(!NoticeRuntime.foreground())NoticeNotifier.show(this,pending.notice);
                                }
                            }
                            NoticeDeliveryQueue.remove(this,pending);
                        }
                        processed++;
                    }
                    if(stop.get())break;
                    boolean pending=NoticeDeliveryQueue.peek(this)!=null;
                    if(pending&&(retry||processed>=20)){
                        // Keep this work item in flight. Android redelivers unfinished
                        // items when jobFinished(...,true) reschedules the job; a bare
                        // reschedule with every item completed cannot drain our queue.
                        retry=true;break;
                    }
                    retry=false;
                    params.completeWork(item);
                    if(processed>=20)break;
                }
                retry=retry||NoticeDeliveryQueue.peek(this)!=null;
            }catch(RuntimeException unavailable){retry=true;}
            if(!stop.get())jobFinished(params,retry);
        });
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){AtomicBoolean stop=stopped;if(stop!=null)stop.set(true);if(work!=null)work.cancel(true);return true;}
}
