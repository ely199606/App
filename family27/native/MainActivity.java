package com.ritmocasa.appdemo;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.WindowInsets;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import androidx.webkit.WebViewAssetLoader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Local UI with an opt-in, native notification transport. Remote pages never receive its bridge. */
public class MainActivity extends Activity implements NoticeRuntime.Listener {
    private static final String BASE = "https://appassets.androidplatform.net/assets/www/";
    private static final int PICK_FILE = 300;
    private static final int SAVE_FILE = 301;
    private static final int NOTIFY_PERMISSION = 302;
    private WebView web;
    private SchoolAccess schoolAccess;
    private SchoolEnrollment schoolEnrollment;
    private SchoolVideoDialog schoolVideo;
    private SchoolNoticeOnboarding noticeOnboarding;
    private ValueCallback<Uri[]> fileCallback;
    private String backupContent;
    private boolean webReady;
    private String pendingNoticeId;
    private Runnable unregisterBackHandler;
    private Runnable researchStatusListener;

    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        schoolAccess = new SchoolAccess(this, this::onSchoolAccessChanged);
        schoolEnrollment = new SchoolEnrollment(
            status -> dispatch("appschooling:initial-password-status", status),
            () -> { if (schoolAccess != null) schoolAccess.refreshAuthorization(); });
        schoolVideo = new SchoolVideoDialog(this);
        noticeOnboarding = new SchoolNoticeOnboarding(this);
        researchStatusListener = () -> dispatch("appschooling:privacy-status", SchoolPrivacy.status(this));
        ResearchTransport.setStatusListener(researchStatusListener);
        ResearchTransport.initialize(this);
        ReminderScheduler.ensureChannel(this);
        NoticeRuntime.attach(this);
        NoticeRuntime.initialize(this);
        StudyReminderScheduler.reschedule(this);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web = new WebView(this);
        // Insets belong to a native parent, never to WebView padding: the web
        // viewport must be the visible rectangle used by fixed CSS navigation.
        FrameLayout safeRoot = new FrameLayout(this);
        safeRoot.setBackgroundColor(0xfff7f8f3);
        safeRoot.addView(web, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(safeRoot);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
        } else {
            safeRoot.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
        if (Build.VERSION.SDK_INT >= 33) {
            unregisterBackHandler = BackApi33.install(this, this::goBackInsideApp);
        }
        safeRoot.setOnApplyWindowInsetsListener((view, insets) -> {
            final int left, top, right, bottom;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                android.graphics.Insets keyboard = insets.getInsets(WindowInsets.Type.ime());
                left = bars.left;
                top = bars.top;
                right = bars.right;
                bottom = Math.max(bars.bottom, keyboard.bottom);
            } else {
                left = insets.getSystemWindowInsetLeft();
                top = insets.getSystemWindowInsetTop();
                right = insets.getSystemWindowInsetRight();
                bottom = insets.getSystemWindowInsetBottom();
            }
            FrameLayout.LayoutParams bounds = (FrameLayout.LayoutParams) web.getLayoutParams();
            if (bounds.leftMargin != left || bounds.topMargin != top
                    || bounds.rightMargin != right || bounds.bottomMargin != bottom) {
                bounds.setMargins(left, top, right, bottom);
                web.setLayoutParams(bounds);
            }
            // The child is physically inside this safe rectangle. Consuming here
            // prevents a second inset/padding from reducing the same area twice.
            return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED
                : insets.consumeSystemWindowInsets();
        });
        safeRoot.requestApplyInsets();
        WebSettings cfg = web.getSettings();
        cfg.setJavaScriptEnabled(true);
        cfg.setDomStorageEnabled(true);
        cfg.setUseWideViewPort(true);
        cfg.setLoadWithOverviewMode(false);
        cfg.setTextZoom(100);
        cfg.setAllowFileAccess(false);
        cfg.setAllowContentAccess(false);
        cfg.setBlockNetworkLoads(true);
        cfg.setJavaScriptCanOpenWindowsAutomatically(false);
        cfg.setSupportMultipleWindows(false);
        cfg.setMediaPlaybackRequiresUserGesture(true);
        cfg.setUserAgentString(cfg.getUserAgentString() + " AppSchoolingAndroid/2.6");
        web.addJavascriptInterface(new NativeBridge(), "AppSchoolingNative");
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
                webReady = false;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return handleNavigation(req.getUrl(), req.isForMainFrame(), req.hasGesture());
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (url == null || !url.startsWith(BASE)) return;
                webReady = true;
                onSchoolAccessChanged();
                // A message may arrive while the local scripts are still loading.
                view.evaluateJavascript("if(window.AppSchoolingAvisos){window.AppSchoolingAvisos.syncNative();}", null);
                onNoticeStatusChanged();
                deliverPendingNotice();
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                    FileChooserParams params) {
                if (!hasSchoolAccess()) { callback.onReceiveValue(null); return true; }
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                String[] accept=params.getAcceptTypes();
                i.setType(accept!=null && accept.length>0 && accept[0]!=null && !accept[0].isEmpty() ? accept[0] : "*/*");
                try { startActivityForResult(Intent.createChooser(i,"Seleccionar copia de APP Colegio Virtual de Chile"), PICK_FILE); }
                catch (Exception e) {fileCallback.onReceiveValue(null); fileCallback=null;return false;}
                return true;
            }
        });
        web.clearCache(true); // Cache only; local profiles and notices are retained.
        cfg.setCacheMode(WebSettings.LOAD_NO_CACHE);
        captureNoticeIntent(getIntent());
        web.loadUrl(BASE + "index.html?build=26");
    }

    private boolean handleNavigation(Uri uri, boolean mainFrame, boolean userGesture) {
        if (uri.toString().startsWith(BASE)) return false;
        // Official help and dialing leave the local WebView only after a tap.
        // Remote pages never receive the app's JavaScript bridge.
        if (!mainFrame || !userGesture) return true;
        Intent intent;
        String host = uri.getHost();
        if ("https".equalsIgnoreCase(uri.getScheme())
                && ("ayudamineduc.cl".equalsIgnoreCase(host)
                    || "www.ayudamineduc.cl".equalsIgnoreCase(host)
                    || "inscripcionexameneslibres.mineduc.cl".equalsIgnoreCase(host)
                    || "ref.mineduc.cl".equalsIgnoreCase(host)
                    || "certificados.mineduc.cl".equalsIgnoreCase(host)
                    || "catalogotextos.mineduc.cl".equalsIgnoreCase(host)
                    || "epja.mineduc.cl".equalsIgnoreCase(host)
                    || "mineduc.cl".equalsIgnoreCase(host)
                    || "www.mineduc.cl".equalsIgnoreCase(host)
                    || "colegiovirtualdechile.cl".equalsIgnoreCase(host)
                    || "www.colegiovirtualdechile.cl".equalsIgnoreCase(host)
                    || "academiahomeschool.cl".equalsIgnoreCase(host)
                    || "www.academiahomeschool.cl".equalsIgnoreCase(host)
                    || "www.youtube.com".equalsIgnoreCase(host)
                    || "youtube.com".equalsIgnoreCase(host)
                    || "youtu.be".equalsIgnoreCase(host))
                && uri.getUserInfo() == null
                && (uri.getPort() == -1 || uri.getPort() == 443)) {
            intent = new Intent(Intent.ACTION_VIEW, uri);
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
        } else if ("mailto:investigacion@colegiovirtualdechile.cl".equals(uri.toString())) {
            intent = new Intent(Intent.ACTION_SENDTO, uri);
        } else if ("tel:6006002626".equals(uri.toString())
                || "tel:+56223536750".equals(uri.toString())
                || "tel:6006560060".equals(uri.toString())) {
            intent = new Intent(Intent.ACTION_DIAL, uri);
        } else {
            return true;
        }
        try {
            startActivity(intent);
        } catch (ActivityNotFoundException ex) {
            Toast.makeText(this, "No hay una aplicación disponible para abrir este enlace.",
                    Toast.LENGTH_LONG).show();
        }
        return true;
    }

    private boolean hasSchoolAccess() {
        return schoolAccess != null && schoolAccess.authorized() && SchoolPrivacy.accepted(this);
    }
    private void onSchoolAccessChanged() {
        if (!hasSchoolAccess() && noticeOnboarding != null) noticeOnboarding.close();
        if (schoolAccess == null) return;
        dispatch("appschooling:access-status", schoolAccess.status());
        if (schoolAccess.passwordChangeRequired() && schoolEnrollment != null)
            schoolEnrollment.maybeAutoActivate();
        dispatch("appschooling:privacy-status", SchoolPrivacy.status(this));
        ResearchTransport.schedule(this);
        if (hasSchoolAccess()) NoticeRuntime.initialize(this);
        if (hasSchoolAccess() && webReady) {
            web.evaluateJavascript("if(window.AppSchoolingAvisos){window.AppSchoolingAvisos.syncNative();}", null);
            deliverPendingNotice();
            if (!schoolAccess.status().optBoolean("busy") && noticeOnboarding != null)
                noticeOnboarding.offer(() -> new NativeBridge().requestNoticePermission());
        }
    }

    public final class NativeBridge {
        @JavascriptInterface public String getAccessStatus() {
            return schoolAccess == null ? "{}" : schoolAccess.status().toString();
        }
        @JavascriptInterface public String getPrivacyStatus() {
            return SchoolPrivacy.status(MainActivity.this).toString();
        }
        @JavascriptInterface public void acceptPrivacy(String version, boolean researchOptIn) {
            runOnUiThread(() -> {
                if (schoolAccess != null && schoolAccess.authorized()
                        && SchoolPrivacy.accept(MainActivity.this, version, researchOptIn)) onSchoolAccessChanged();
            });
        }
        @JavascriptInterface public void declinePrivacy() {
            runOnUiThread(() -> {
                SchoolPrivacy.decline(MainActivity.this);
                if (schoolAccess != null) schoolAccess.signOut();
            });
        }
        @JavascriptInterface public void setResearchConsent(boolean accepted) {
            runOnUiThread(() -> {
                if (hasSchoolAccess() && SchoolPrivacy.setResearchConsent(MainActivity.this, accepted))
                    onSchoolAccessChanged();
            });
        }
        @JavascriptInterface public void recordUsage(String code) {
            if (hasSchoolAccess()) SchoolPrivacy.recordUsage(MainActivity.this, code);
        }
        @JavascriptInterface public void signIn(String email, String password) {
            runOnUiThread(() -> {
                if (schoolEnrollment != null) schoolEnrollment.cancel();
                if (schoolAccess != null) schoolAccess.signIn(email, password);
            });
        }
        @JavascriptInterface public String getInitialPasswordStatus() {
            return schoolEnrollment == null ? "{}" : schoolEnrollment.status().toString();
        }
        @JavascriptInterface public void completeInitialPassword(String newPassword) {
            runOnUiThread(() -> {
                if (schoolAccess != null && schoolAccess.passwordChangeRequired() && schoolEnrollment != null)
                    schoolEnrollment.changePassword(newPassword);
            });
        }
        @JavascriptInterface public void refreshInitialPasswordStatus() {
            runOnUiThread(() -> {
                if (schoolAccess != null && schoolAccess.passwordChangeRequired() && schoolEnrollment != null)
                    schoolEnrollment.checkPasswordChange();
            });
        }
        @JavascriptInterface public void openSchoolVideo(String videoId) {
            if (!SchoolVideoDialog.allowedId(videoId)) return;
            runOnUiThread(() -> {
                if (hasSchoolAccess() && schoolVideo != null) schoolVideo.show(videoId);
            });
        }
        @JavascriptInterface public void requestPasswordReset(String email) {
            runOnUiThread(() -> SchoolPasswordReset.request(MainActivity.this, email,
                status -> dispatch("appschooling:password-reset-status", status)));
        }
        @JavascriptInterface public void signOut() {
            runOnUiThread(() -> {
                if (schoolEnrollment != null) schoolEnrollment.cancel();
                if (schoolVideo != null) schoolVideo.close();
                if (schoolAccess != null) schoolAccess.signOut();
            });
        }
        @JavascriptInterface public String getNotices() {
            return hasSchoolAccess() ? NoticeStore.all(MainActivity.this).toString() : "[]";
        }
        @JavascriptInterface public String getNoticeStatus() {
            return NoticeRuntime.status(MainActivity.this).toString();
        }
        @JavascriptInterface public String getNoticeOnboardingStatus() { return noticeOnboarding == null ? "{}" : noticeOnboarding.status().toString(); }
        @JavascriptInterface public void offerNoticePermission() {
            runOnUiThread(() -> { if(hasSchoolAccess() && noticeOnboarding != null)noticeOnboarding.offer(() -> new NativeBridge().requestNoticePermission()); });
        }
        @JavascriptInterface public void requestNoticePermission() {
            if (!hasSchoolAccess()) return;
            runOnUiThread(() -> {
                if (!NoticeRuntime.configured(MainActivity.this)) {
                    onNoticeStatusChanged();
                    return;
                }
                NoticeRuntime.setOptIn(MainActivity.this);
                if (NoticeNotifier.permissionGranted(MainActivity.this)) NoticeRuntime.register(MainActivity.this);
                else if (Build.VERSION.SDK_INT >= 33) askNotificationPermission();
                else openNoticeSettings();
            });
        }
        @JavascriptInterface public void openNoticeSettings() {
            if (!hasSchoolAccess()) return;
            runOnUiThread(() -> {
                Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                try { startActivity(intent); }
                catch (ActivityNotFoundException unavailable) {
                    startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.parse("package:" + getPackageName())));
                }
            });
        }
        @JavascriptInterface public void markNoticeRead(String id) {
            if (!hasSchoolAccess()) return;
            NoticeStore.markRead(MainActivity.this, id);
        }
        @JavascriptInterface public void markAllNoticesRead() {
            if (!hasSchoolAccess()) return;
            NoticeStore.markAllRead(MainActivity.this);
        }
        @JavascriptInterface public void openNoticeLink(String id) {
            if (!hasSchoolAccess()) return;
            JSONObject stored = NoticeStore.find(MainActivity.this, id);
            if (stored == null) return;
            NoticeRecord notice = NoticeStore.fromData(java.util.Collections.singletonMap("payload", stored.toString()));
            if (notice == null || notice.url == null) return;
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(notice.url));
                intent.addCategory(Intent.CATEGORY_BROWSABLE);
                try { startActivity(intent); }
                catch (ActivityNotFoundException unavailable) {
                    Toast.makeText(MainActivity.this, "No hay una aplicación disponible para abrir este enlace.", Toast.LENGTH_LONG).show();
                }
            });
        }
        @JavascriptInterface public void syncStudyReminders(String json) {
            if (!hasSchoolAccess()) return;
            if (json == null || json.length() > 200_000) return;
            runOnUiThread(() -> {
                if (StudyReminderScheduler.save(MainActivity.this, json)) askNotificationPermission();
            });
        }
        @JavascriptInterface public void applyReminders(boolean enabled, String study, String water, String rest) {
            if (!hasSchoolAccess()) return;
            runOnUiThread(() -> {
                ReminderScheduler.saveAndSchedule(MainActivity.this,enabled,study,water,rest);
                if (enabled) askNotificationPermission();
            });
        }
        @JavascriptInterface public void testReminder() {
            if (!hasSchoolAccess()) return;
            runOnUiThread(() -> {
                askNotificationPermission();
                if (Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)
                    ReminderScheduler.show(MainActivity.this,"Un momento para ti","Este es un aviso de prueba de APP Colegio Virtual de Chile.",900);
            });
        }
        @JavascriptInterface public void exportJson(String content) {
            if (!hasSchoolAccess()) return;
            if (content == null || content.length()>2_000_000) return;
            runOnUiThread(() -> {
                backupContent=content;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.setType("application/json");
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.putExtra(Intent.EXTRA_TITLE,"APP-Colegio-Virtual-de-Chile-copia.json");
                try {startActivityForResult(i,SAVE_FILE);} catch(Exception ex){backupContent=null;}
            });
        }
    }
    private void askNotificationPermission(){
        if(Build.VERSION.SDK_INT>=33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED) {
            NoticeRuntime.permissionAsked(this);
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},NOTIFY_PERMISSION);
        }
    }
    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == NOTIFY_PERMISSION) {
            NoticeRuntime.permissionAsked(this);
            if (NoticeNotifier.permissionGranted(this)) NoticeRuntime.initialize(this);
            onNoticeStatusChanged();
        }
    }
    @Override protected void onResume() {
        super.onResume();
        if (noticeOnboarding != null) noticeOnboarding.resume();
        if (schoolVideo != null) schoolVideo.resume();
        if (schoolAccess != null) schoolAccess.restore();
        ResearchTransport.schedule(this);
        NoticeRuntime.setForeground(true);
        NoticeRuntime.initialize(this);
        onNoticeStatusChanged();
        if (hasSchoolAccess() && webReady && !schoolAccess.status().optBoolean("busy") && noticeOnboarding != null)
            noticeOnboarding.offer(() -> new NativeBridge().requestNoticePermission());
    }
    @Override protected void onPause() {
        if (noticeOnboarding != null) noticeOnboarding.pause();
        if (schoolVideo != null) schoolVideo.pause();
        NoticeRuntime.setForeground(false);
        super.onPause();
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureNoticeIntent(intent);
        deliverPendingNotice();
    }
    private void captureNoticeIntent(Intent intent) {
        if (intent == null) return;
        // MainActivity is a public launcher, so Intent extras must never create inbox content.
        // Only identifiers already persisted by the non-exported SDK service can be opened.
        try {
            String id = intent.getStringExtra(NoticeNotifier.EXTRA_ID);
            if (id != null && NoticeStore.find(this, id) != null) pendingNoticeId = id;
        } catch (RuntimeException invalidExtra) { /* Ignore untrusted launcher extras. */ }
    }
    private void deliverPendingNotice() {
        if (!hasSchoolAccess() || !webReady || pendingNoticeId == null) return;
        JSONObject detail = new JSONObject();
        try { detail.put("id", pendingNoticeId); }
        catch (org.json.JSONException impossible) { return; }
        pendingNoticeId = null;
        dispatch("appschooling:notice-open", detail);
    }
    @Override public void onNoticeChanged(String id) {
        runOnUiThread(() -> {
            if (!hasSchoolAccess()) return;
            JSONObject notice = NoticeStore.find(this, id);
            if (notice != null) dispatch("appschooling:notice", notice);
        });
    }
    @Override public void onNoticeStatusChanged() {
        runOnUiThread(() -> dispatch("appschooling:notice-status", NoticeRuntime.status(this)));
    }
    private void dispatch(String event, JSONObject detail) {
        if (!webReady || web == null) return;
        String json = detail.toString().replace("\u2028", "\\u2028").replace("\u2029", "\\u2029");
        web.evaluateJavascript("document.dispatchEvent(new CustomEvent(" + JSONObject.quote(event)
            + ",{detail:" + json + "}));", null);
    }
    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data){
        super.onActivityResult(requestCode,resultCode,data);
        if(requestCode==PICK_FILE){
            if(fileCallback!=null)fileCallback.onReceiveValue(resultCode==RESULT_OK && data!=null && data.getData()!=null ? new Uri[]{data.getData()}:null);
            fileCallback=null;
        } else if(requestCode==SAVE_FILE){
            if(resultCode==RESULT_OK && data!=null && data.getData()!=null && backupContent!=null){
                try(OutputStream out=getContentResolver().openOutputStream(data.getData())){
                    if(out!=null){out.write(backupContent.getBytes(StandardCharsets.UTF_8));Toast.makeText(this,"Copia guardada",Toast.LENGTH_SHORT).show();}
                } catch(Exception ex){Toast.makeText(this,"No se pudo guardar la copia",Toast.LENGTH_SHORT).show();}
            }
            backupContent=null;
        }
    }
    /** Android Back stays inside the local app, including at its home screen. */
    @Override public void onBackPressed(){
        goBackInsideApp();
    }

    private void goBackInsideApp() {
        if (schoolVideo != null && schoolVideo.showing()) { schoolVideo.close(); return; }
        if (web == null) return;
        // Preserve keyboard-first Back behavior while a family edits a form.
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsets insets = web.getRootWindowInsets();
            if (insets != null && insets.isVisible(WindowInsets.Type.ime())) {
                android.view.WindowInsetsController controller = web.getWindowInsetsController();
                if (controller != null) {
                    controller.hide(WindowInsets.Type.ime());
                    return;
                }
            }
        } else {
            android.graphics.Rect visible = new android.graphics.Rect();
            web.getWindowVisibleDisplayFrame(visible);
            int rootHeight = web.getRootView().getHeight();
            if (rootHeight > 0 && rootHeight - visible.bottom > rootHeight / 5) {
                android.view.inputmethod.InputMethodManager keyboard =
                    (android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
                if (keyboard != null && keyboard.hideSoftInputFromWindow(web.getWindowToken(), 0)) return;
            }
        }
        if (!webReady) return;
        if (!hasSchoolAccess()) {
            web.evaluateJavascript("if(window.AppSchoolingAccess){window.AppSchoolingAccess.back();}", null);
            return;
        }
        web.evaluateJavascript("(function(){try{if(window.AppSchoolingNavigation && "
                + "typeof window.AppSchoolingNavigation.back==='function'){"
                + "return window.AppSchoolingNavigation.back();}}catch(ignored){}return true;})()", null);
    }

    /** Kept in a nested class so Android 8-12 never load API 33 window classes. */
    private static final class BackApi33 {
        static Runnable install(Activity owner, Runnable action) {
            android.window.OnBackInvokedCallback callback = action::run;
            owner.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, callback);
            return () -> owner.getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(callback);
        }
    }
    @Override protected void onDestroy(){
        if (unregisterBackHandler != null) {
            unregisterBackHandler.run();
            unregisterBackHandler = null;
        }
        if (schoolAccess != null) schoolAccess.destroy();
        if (schoolEnrollment != null) schoolEnrollment.destroy();
        if (schoolVideo != null) schoolVideo.close();
        researchStatusListener = null;
        NoticeRuntime.detach(this);
        webReady = false;
        if(web!=null){web.destroy();web=null;}
        if (noticeOnboarding != null) noticeOnboarding.close();
        super.onDestroy();
    }
}
