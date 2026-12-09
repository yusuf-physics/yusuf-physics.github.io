package tr.yusufphysics.periyodik;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Periyodik Tablo: assets/www içindeki web uygulamasını çevrimdışı gösteren WebView kabuğu. */
public class MainActivity extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        renkler();
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(14, 17, 22));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setUserAgentString(s.getUserAgentString() + " PeriyodikTabloApp/1.0");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (url.startsWith("file://")) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Exception e) { /* tarayıcı yok */ }
                return true;
            }
        });
        setContentView(web);
        if (state != null) web.restoreState(state);
        else web.loadUrl("file:///android_asset/www/index.html");
    }

    private void renkler() {
        if (Build.VERSION.SDK_INT >= 21) {
            try {
                Window w = getWindow();
                Window.class.getMethod("setStatusBarColor", int.class).invoke(w, Color.rgb(18, 22, 28));
                Window.class.getMethod("setNavigationBarColor", int.class).invoke(w, Color.rgb(14, 17, 22));
            } catch (Exception e) { /* eski sürüm */ }
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}
