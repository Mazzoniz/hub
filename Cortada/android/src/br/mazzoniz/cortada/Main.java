package br.mazzoniz.cortada;
import android.app.Activity; import android.graphics.Color; import android.os.Build; import android.os.Bundle; import android.view.View; import android.view.WindowManager; import android.webkit.WebSettings; import android.webkit.WebView; import android.widget.Toast;
/** Casca mínima: abre em tela cheia o jogo compilado de Rust. */
public class Main extends Activity {
  WebView w; long back;
  @Override public void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) try { WindowManager.LayoutParams p = getWindow().getAttributes(); p.getClass().getField("layoutInDisplayCutoutMode").setInt(p, 1); getWindow().setAttributes(p); } catch (Exception e) { }
    w = new WebView(this); w.setBackgroundColor(Color.rgb(58, 31, 77));
    WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setTextZoom(100);
    w.setOverScrollMode(View.OVER_SCROLL_NEVER); setContentView(w); full(); w.loadUrl("file:///android_asset/cortada.html");
  }
  void full() { w.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION); }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) full(); }
  @Override protected void onPause() { super.onPause(); w.onPause(); w.pauseTimers(); }
  @Override protected void onResume() { super.onResume(); w.resumeTimers(); w.onResume(); }
  @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() {
    long n = System.currentTimeMillis(); if (n - back < 2000) { finish(); return; } back = n;
    w.evaluateJavascript("{const c=document.getElementById('glcanvas'),k=t=>c.dispatchEvent(new KeyboardEvent(t,{code:'Escape',key:'Escape'}));k('keydown');setTimeout(()=>k('keyup'),60)}", null);
    Toast.makeText(this, "Toque em voltar de novo para sair", Toast.LENGTH_SHORT).show();
  }
}
