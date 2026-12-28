package br.cidadedalua;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.nio.charset.Charset;

/** Casca do Android: abre uma tela cheia e pede tudo para a parte em Rust. Não usa internet. */
public class Jogo extends Activity {
    static { System.loadLibrary("cidade"); }

    static final Charset U = Charset.forName("UTF-8");
    static final String CASA = "cidade.local";
    WebView web;

    static native byte[] arquivo(byte[] caminho);
    static native byte[] tipo(byte[] caminho);
    static native boolean guarda(byte[] pasta, byte[] dados);
    static native byte[] le(byte[] pasta);

    /** O que a página enxerga: salvar e ler o progresso. */
    static class Nativo {
        final byte[] pasta;
        Nativo(byte[] p) { pasta = p; }
        @JavascriptInterface public synchronized boolean guarda(String s) { return Jogo.guarda(pasta, s.getBytes(U)); }
        @JavascriptInterface public synchronized String le() { return new String(Jogo.le(pasta), U); }
    }

    static class Entrega extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            byte[] b = null;
            byte[] c = (u.getPath() == null ? "/" : u.getPath()).getBytes(U);
            if (CASA.equals(u.getHost())) b = arquivo(c);
            if (b == null) return new WebResourceResponse("text/plain", "UTF-8", 404, "Nao existe", null, new ByteArrayInputStream(new byte[0]));
            return new WebResourceResponse(new String(tipo(c), U), "UTF-8", new ByteArrayInputStream(b));
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith("https://" + CASA + "/"); }
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(13, 11, 28));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.setWebViewClient(new Entrega());
        web.addJavascriptInterface(new Nativo(getFilesDir().getAbsolutePath().getBytes(U)), "Nativo");
        setContentView(web);
        cheia();
        web.loadUrl("https://" + CASA + "/index.html");
    }

    void cheia() {
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) cheia(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    /** O botão voltar fecha a janela aberta no jogo. Na rua, sai do aplicativo sem perder nada. */
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.voltar?window.voltar():false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String r) { if (!"true".equals(r)) moveTaskToBack(true); }
        });
    }
}
