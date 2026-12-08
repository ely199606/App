package com.ritmocasa.appdemo;

import android.app.Activity;
import android.app.Dialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.view.Gravity;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.util.Locale;

/** A remote audiovisual viewer isolated from the local application's privileged bridge. */
final class SchoolVideoDialog {
    private final Activity owner;
    private Dialog dialog;
    private WebView player;
    SchoolVideoDialog(Activity owner) { this.owner = owner; }
    static boolean allowedId(String id) {
        return "cjkmDOE5pm8".equals(id) || "fb506ebswb8".equals(id);
    }
    boolean showing() { return dialog != null && dialog.isShowing(); }
    void show(String id) {
        if (!allowedId(id) || owner.isFinishing() || owner.isDestroyed()) return;
        close();
        Dialog window = new Dialog(owner); window.requestWindowFeature(Window.FEATURE_NO_TITLE);
        LinearLayout content = new LinearLayout(owner); content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(16), dp(16), dp(16), dp(12)); content.setBackgroundColor(Color.WHITE);
        TextView title = new TextView(owner); title.setText("Recurso audiovisual");
        title.setTextColor(0xff30333e); title.setTextSize(20); title.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        content.addView(title, new LinearLayout.LayoutParams(-1, -2));
        TextView identity = new TextView(owner); identity.setText("APP Colegio Virtual de Chile");
        identity.setTextColor(0xff8f1721); identity.setTextSize(14); identity.setPadding(0, dp(5), 0, dp(12));
        content.addView(identity, new LinearLayout.LayoutParams(-1, -2));
        WebView isolated = new WebView(owner);
        player = isolated;
        WebSettings settings = isolated.getSettings();
        settings.setJavaScriptEnabled(true); settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false); settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false); settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setGeolocationEnabled(false); settings.setSaveFormData(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(isolated, false);
        // This WebView deliberately has no JavaScript interface and never loads the local app.
        isolated.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !allowedRemote(request.getUrl());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (allowedRemote(request.getUrl())) return null;
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden",
                    java.util.Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
            @Override public void onReceivedSslError(WebView view, android.webkit.SslErrorHandler handler,
                    android.net.http.SslError error) { handler.cancel(); }
        });
        isolated.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest request) { request.deny(); }
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                callback.invoke(origin, false, false);
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                callback.onReceiveValue(null); return true;
            }
            @Override public void onShowCustomView(android.view.View view, CustomViewCallback callback) {
                // The resource remains in this safe dialog instead of adding a view over app controls.
                callback.onCustomViewHidden();
            }
        });
        int width = Math.max(dp(240), owner.getResources().getDisplayMetrics().widthPixels - dp(64));
        int available = owner.getResources().getDisplayMetrics().heightPixels - dp(200);
        int height = Math.max(dp(140), Math.min(width * 9 / 16, Math.max(dp(140), available)));
        content.addView(isolated, new LinearLayout.LayoutParams(-1, height));
        TextView help = new TextView(owner);
        help.setText("Requiere conexión a internet. El reproductor es proporcionado por YouTube.");
        help.setTextColor(0xff565b64); help.setTextSize(14); help.setPadding(0, dp(10), 0, dp(8));
        content.addView(help, new LinearLayout.LayoutParams(-1, -2));
        LinearLayout actions = new LinearLayout(owner); actions.setGravity(Gravity.END);
        Button external = new Button(owner); external.setText("Abrir en YouTube");
        external.setAllCaps(false); external.setTextColor(0xff0054ac);
        external.setOnClickListener(view -> {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("https://www.youtube.com/watch?v=" + id));
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            try { owner.startActivity(intent); }
            catch (ActivityNotFoundException unavailable) { Toast.makeText(owner, "No hay una aplicación disponible para abrir el video.", Toast.LENGTH_LONG).show(); }
        });
        Button done = new Button(owner); done.setText("Cerrar"); done.setAllCaps(false); done.setTextColor(0xffa51e24);
        done.setOnClickListener(view -> close());
        actions.addView(external, new LinearLayout.LayoutParams(0, -2, 1));
        actions.addView(done, new LinearLayout.LayoutParams(-2, -2)); content.addView(actions);
        android.widget.ScrollView scroll = new android.widget.ScrollView(owner);
        scroll.addView(content);
        window.setContentView(scroll); dialog = window;
        window.setOnDismissListener(ignored -> destroyPlayer(isolated));
        window.show();
        if (window.getWindow() != null) window.getWindow().setLayout(
            Math.min(owner.getResources().getDisplayMetrics().widthPixels - dp(24), dp(680)), ViewGroup.LayoutParams.WRAP_CONTENT);
        String source = "https://www.youtube-nocookie.com/embed/" + id
            + "?playsinline=1&rel=0&autoplay=1&enablejsapi=1&origin=https%3A%2F%2Fappassets.androidplatform.net";
        String html = "<!doctype html><html><head><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
            + "<meta name=\"referrer\" content=\"strict-origin-when-cross-origin\"><style>html,body{margin:0;width:100%;height:100%;background:#111}iframe{border:0;width:100%;height:100%}</style></head>"
            + "<body><iframe title=\"Recurso audiovisual\" src=\"" + source
            + "\" allow=\"autoplay; encrypted-media; picture-in-picture\" allowfullscreen></iframe></body></html>";
        isolated.loadDataWithBaseURL("https://appassets.androidplatform.net/", html, "text/html", "UTF-8", null);
    }
    private static boolean allowedRemote(Uri uri) {
        if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getUserInfo() != null
                || (uri.getPort() != -1 && uri.getPort() != 443)) return false;
        String host = uri.getHost(); if (host == null) return false; host = host.toLowerCase(Locale.ROOT);
        for (String domain : new String[]{"youtube-nocookie.com", "youtube.com", "ytimg.com", "googlevideo.com", "googleapis.com", "gstatic.com"})
            if (host.equals(domain) || host.endsWith("." + domain)) return true;
        return false;
    }
    void close() {
        Dialog old = dialog; dialog = null;
        if (old != null) old.dismiss();
        WebView oldPlayer = player;
        if (oldPlayer != null) destroyPlayer(oldPlayer);
    }
    void resume() { if (player != null) player.onResume(); }
    void pause() {
        WebView view = player;
        if (view == null) return;
        view.evaluateJavascript("(function(){var f=document.querySelector('iframe');if(f&&f.contentWindow)f.contentWindow.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}),'https://www.youtube-nocookie.com');})()", null);
        view.onPause();
    }
    private void destroyPlayer(WebView view) {
        if (player != view) return;
        player = null;
        view.stopLoading(); view.onPause(); view.setWebChromeClient(null); view.setWebViewClient(new WebViewClient());
        if (view.getParent() instanceof ViewGroup) ((ViewGroup)view.getParent()).removeView(view);
        view.removeAllViews(); view.destroy();
    }
    private int dp(int value) { return Math.round(value * owner.getResources().getDisplayMetrics().density); }
}
