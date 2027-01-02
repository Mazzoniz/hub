package br.mazoni.hub;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.RenderProcessGoneDetail;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import org.json.JSONException;
import org.json.JSONObject;

/** O HUB inteiro mora dentro do app (pasta assets/hub) e abre neste endereço de mentira, que nunca vai à internet. */
public class Tela extends Activity {
  static final String CASA = "https://hub.local/";
  private WebView w;
  private TextToSpeech voz;
  private boolean vozPronta;
  private ValueCallback<Uri[]> escolha;
  private byte[] salvar;
  private final Gravador som = new Gravador();
  private volatile Montador monta;
  private volatile boolean montando;
  private Uri filme;
  private String[] periodo;

  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    monta(getIntent().getStringExtra("tela"));
  }

  private void monta(String tela) {
    w = new WebView(this);
    w.setBackgroundColor(0xff101815);
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setSupportMultipleWindows(false);
    w.addJavascriptInterface(new Ponte(), "Cel");
    w.setWebViewClient(new Cliente());
    w.setWebChromeClient(new WebChromeClient() {
      @Override
      public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> r, FileChooserParams p) {
        if (escolha != null) escolha.onReceiveValue(null);
        escolha = r;
        try {
          // todo tipo de arquivo: muitos celulares não reconhecem a cópia pelo tipo e a deixariam apagada na lista
          startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 1);
        } catch (ActivityNotFoundException e) {
          escolha = null;
          return false;
        }
        return true;
      }
    });
    setContentView(w);
    w.loadUrl(CASA + "index.html" + (tela == null ? "" : "#" + tela));
  }

  @Override
  protected void onNewIntent(Intent i) {
    super.onNewIntent(i);
    String t = i.getStringExtra("tela");
    if (t != null) w.evaluateJavascript("location.hash=" + JSONObject.quote(t), null);
  }

  @Override
  public void onBackPressed() {
    w.evaluateJavascript("!!(window.__volta&&window.__volta())", new ValueCallback<String>() {
      @Override
      public void onReceiveValue(String v) {
        if (!"true".equals(v)) moveTaskToBack(true);
      }
    });
  }

  @Override
  protected void onStop() {
    // fora da tela o Android corta o microfone: guarda o que já foi gravado
    if (som.gravando()) {
      som.para(this);
      acesa(false);
      w.evaluateJavascript("window.dispatchEvent(new Event('audio-parou'))", null);
    }
    super.onStop();
  }

  @Override
  public void onRequestPermissionsResult(int q, String[] p, int[] r) {
    if (q == 3 && r.length > 0 && r[0] != PackageManager.PERMISSION_GRANTED && !shouldShowRequestPermissionRationale("android.permission.POST_NOTIFICATIONS") && !Videos.hoje().equals(Guarda.le(this, "avisei.txt"))) {
      // o Android não pergunta de novo: diz onde ligar, no máximo uma vez por dia
      Guarda.grava(this, "avisei.txt", Videos.hoje());
      diz("Os avisos do HUB estão desligados. Ligue em Configurações > Aplicativos > HUB 2027 > Notificações.");
    }
    if (q == 6) {
      if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) leAgenda();
      else {
        if (!shouldShowRequestPermissionRationale("android.permission.READ_CALENDAR")) diz("Para ver sua agenda, libere o calendário em Configurações > Aplicativos > HUB 2027 > Permissões.");
        agenda("declined");
      }
    }
    if (q != 4) return;
    if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) grava();
    else {
      if (!shouldShowRequestPermissionRationale("android.permission.RECORD_AUDIO")) diz("Para gravar, libere o microfone em Configurações > Apps > HUB 2027 > Permissões.");
      audio("declined");
    }
  }

  private void agenda(String r) {
    w.evaluateJavascript("window.__agenda&&window.__agenda(" + JSONObject.quote(r) + ")", null);
  }

  private void leAgenda() {
    final String[] p = periodo;
    if (p == null) return;
    new Thread() {
      @Override
      public void run() {
        String r;
        try {
          r = Calendario.le(Tela.this, p[0], p[1]);
        } catch (JSONException | RuntimeException e) {
          android.util.Log.w("HUB", "agenda", e);
          r = "unavailable";
        }
        final String x = r;
        runOnUiThread(new Runnable() {
          @Override
          public void run() {
            if (!isDestroyed()) agenda(x);
          }
        });
      }
    }.start();
  }

  @Override
  protected void onRestart() {
    super.onRestart();
    w.evaluateJavascript("window.dispatchEvent(new Event('agenda-mudou'))", null);
  }

  private void ano(String r) {
    w.evaluateJavascript("window.__ano&&window.__ano(" + JSONObject.quote(r) + ")", null);
  }

  private static final String[] MESES = {"janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"};

  /** Junta os dias de um período em um vídeo, na galeria. Só um por vez. */
  private void montaAno(final String de, final String ate) {
    final android.content.Context app = getApplicationContext();
    montando = true;
    acesa(true);
    new Thread() {
      @Override
      public void run() {
        String r = "unavailable";
        java.io.File f = new java.io.File(getCacheDir(), "ano.mp4");
        try {
          java.util.List<Montador.Trecho> l = new java.util.ArrayList<>();
          for (Map.Entry<String, Uri> e : Videos.lista(app).subMap(de, true, ate, true).entrySet()) {
            String[] p = e.getKey().split("-");
            l.add(new Montador.Trecho(e.getValue(), 0, Integer.parseInt(p[2]) + " de " + MESES[Integer.parseInt(p[1]) - 1]));
          }
          if (!l.isEmpty()) {
            Montador.junta(app, l, f, new Montador.Ouvinte() {
              @Override
              public void andou(final int feito, final int total) {
                runOnUiThread(new Runnable() {
                  @Override
                  public void run() {
                    if (!isDestroyed()) w.evaluateJavascript("window.dispatchEvent(new CustomEvent('ano-progresso',{detail:{feito:" + feito + ",total:" + total + "}}))", null);
                  }
                });
              }
            }, new Montador.Posse() {
              @Override
              public void e(Montador m) {
                monta = m;
              }
            });
            boolean todo = de.endsWith("-01-01") && ate.endsWith("-12-31");
            filme = Videos.guarda(app, f, todo ? "Meu ano " + de.substring(0, 4) : "Meu ano " + de + " a " + ate, false);
            r = "filme:" + (monta == null ? 0 : monta.pulados) + ":" + Videos.nome(app, filme);
          }
        } catch (IOException | RuntimeException e) {
          r = monta != null && monta.parar ? "declined" : "unavailable";
        }
        f.delete();
        monta = null;
        montando = false;
        final String x = r;
        runOnUiThread(new Runnable() {
          @Override
          public void run() {
            if (isDestroyed()) return;
            acesa(false);
            ano(x);
          }
        });
      }
    }.start();
  }

  private void grava() {
    boolean ok = som.comeca(this);
    if (ok) acesa(true);
    audio(ok ? "ok" : "unavailable");
  }

  private void audio(String r) {
    w.evaluateJavascript("window.__audio&&window.__audio(" + JSONObject.quote(r) + ")", null);
  }

  private void acesa(boolean sim) {
    if (sim) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  }

  @Override
  protected void onDestroy() {
    if (voz != null) voz.shutdown();
    w.destroy();
    super.onDestroy();
  }

  @Override
  protected void onActivityResult(int q, int ok, Intent d) {
    Uri u = ok == RESULT_OK && d != null ? d.getData() : null;
    if (q == 1 && escolha != null) {
      escolha.onReceiveValue(u == null ? null : new Uri[] {u});
      escolha = null;
    }
    if (q == 5) ano(ok == RESULT_OK && d != null ? d.getStringExtra("dia") : ok == RESULT_FIRST_USER ? "unavailable" : "declined");
    if (q == 2) {
      byte[] b = salvar;
      salvar = null;
      if (u == null || b == null) {
        salvou("desistiu");
        return;
      }
      try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) {
        o.write(b);
      } catch (IOException | RuntimeException e) {
        diz("Não consegui salvar o arquivo.");
        salvou("erro");
        return;
      }
      diz("Arquivo salvo.");
      salvou("ok");
    }
  }

  private void salvou(String r) {
    w.evaluateJavascript("window.__salvou&&window.__salvou('" + r + "')", null);
  }

  private void diz(String t) {
    Toast.makeText(this, t, Toast.LENGTH_LONG).show();
  }

  private void fora(Uri u) {
    if (!"https".equals(u.getScheme()) && !"http".equals(u.getScheme())) return;
    try {
      startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
    } catch (ActivityNotFoundException e) {
      diz("Não achei um navegador neste celular.");
    }
  }

  private class Cliente extends WebViewClient {
    @Override
    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      if (r.getUrl().toString().startsWith(CASA)) return false;
      fora(r.getUrl());
      return true;
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      Uri u = r.getUrl();
      String f = u.getPath();
      if (!u.toString().startsWith(CASA) || f == null || f.contains("..")) return responde(404, "Not Found", "text/plain", new byte[0], null);
      if (f.endsWith("/")) f += "index.html";
      byte[] b;
      try {
        if (f.startsWith("/audio/")) {
          java.io.File a = Gravador.arquivo(Tela.this, f.substring(7));
          if (a == null) throw new IOException();
          b = Guarda.tudo(new java.io.FileInputStream(a));
          f = "a.m4a";
        } else if (f.startsWith("/ano/")) {
          String n = f.substring(5), d = n.length() > 4 ? n.substring(0, n.length() - 4) : "";
          Uri a = Videos.dia(d) ? Videos.lista(Tela.this).get(d) : null;
          if (a == null) throw new IOException();
          if (n.endsWith(".jpg")) {
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
            getContentResolver().loadThumbnail(a, new android.util.Size(270, 480), null).compress(android.graphics.Bitmap.CompressFormat.JPEG, 82, o);
            b = o.toByteArray();
          } else b = Guarda.tudo(getContentResolver().openInputStream(a));
        } else b = Guarda.tudo(getAssets().open("hub" + f));
      } catch (IOException | RuntimeException e) {
        return responde(404, "Not Found", "text/plain", new byte[0], null);
      }
      String pede = null;
      for (Map.Entry<String, String> h : r.getRequestHeaders().entrySet()) if ("range".equalsIgnoreCase(h.getKey())) pede = h.getValue();
      int[] t = Agenda.trecho(pede, b.length);
      if (t == null) return responde(200, "OK", Agenda.tipo(f), b, null);
      byte[] p = new byte[t[1] - t[0] + 1];
      System.arraycopy(b, t[0], p, 0, p.length);
      return responde(206, "Partial Content", Agenda.tipo(f), p, "bytes " + t[0] + "-" + t[1] + "/" + b.length);
    }

    private WebResourceResponse responde(int n, String m, String tipo, byte[] b, String trecho) {
      Map<String, String> h = new HashMap<>();
      h.put("Accept-Ranges", "bytes");
      h.put("Cache-Control", "no-store");
      h.put("Content-Length", String.valueOf(b.length));
      if (trecho != null) h.put("Content-Range", trecho);
      boolean texto = tipo.startsWith("text/") || tipo.endsWith("json");
      return new WebResourceResponse(tipo, texto ? "utf-8" : null, n, m, h, new ByteArrayInputStream(b));
    }

    @Override
    public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
      // faltou memória no celular: monta a tela de novo em vez de fechar o app. Os dados já estão no arquivo.
      if (v == w) {
        v.destroy();
        monta(null);
      }
      return true;
    }
  }

  /** O que a página pode pedir ao celular. Só as páginas de dentro do app chegam aqui. */
  private class Ponte {
    @JavascriptInterface
    public String ler() {
      return Guarda.le(Tela.this, "dados.json");
    }

    @JavascriptInterface
    public boolean gravar(String t) {
      Guarda.copiaDoDia(Tela.this);
      return Guarda.grava(Tela.this, "dados.json", t);
    }

    @JavascriptInterface
    public void lembretes(final String l) {
      try {
        Aviso.troca(Tela.this, l);
      } catch (JSONException e) {
        return;
      }
      if (l.length() > 2) pedeAviso();
    }

    private void pedeAviso() {
      if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED)
        runOnUiThread(new Runnable() {
          @Override
          public void run() {
            requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, 3);
          }
        });
    }

    @JavascriptInterface
    public void salvar(final String nome, final String tipo, final String base64) {
      final byte[] b = Base64.decode(base64, Base64.DEFAULT);
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          salvar = b;
          try {
            startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(tipo).putExtra(Intent.EXTRA_TITLE, nome), 2);
          } catch (ActivityNotFoundException e) {
            salvar = null;
            salvou("erro");
            diz("Este celular não deixou escolher onde salvar.");
          }
        }
      });
    }

    @JavascriptInterface
    public void acesa(final boolean sim) {
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          Tela.this.acesa(sim);
        }
      });
    }

    /** acao: grava, para ou cancela. A resposta chega em window.__audio. */
    @JavascriptInterface
    public void audio(final String acao) {
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          if ("grava".equals(acao)) {
            if (checkSelfPermission("android.permission.RECORD_AUDIO") == PackageManager.PERMISSION_GRANTED) grava();
            else requestPermissions(new String[] {"android.permission.RECORD_AUDIO"}, 4);
            return;
          }
          Tela.this.acesa(false);
          if ("cancela".equals(acao)) {
            som.cancela(Tela.this);
            Tela.this.audio("ok");
            return;
          }
          String p = som.para(Tela.this);
          som.entregue();
          Tela.this.audio(p == null ? "unavailable" : p);
        }
      });
    }

    @JavascriptInterface
    public boolean agendaPode() {
      return checkSelfPermission("android.permission.READ_CALENDAR") == PackageManager.PERMISSION_GRANTED;
    }

    /** A resposta chega em window.__agenda: a lista, "declined" ou "unavailable". */
    @JavascriptInterface
    public void agendaLe(final String de, final String ate) {
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          if (!Videos.dia(de) || !Videos.dia(ate)) {
            agenda("unavailable");
            return;
          }
          periodo = new String[] {de, ate};
          if (agendaPode()) leAgenda();
          else requestPermissions(new String[] {"android.permission.READ_CALENDAR"}, 6);
        }
      });
    }

    /** Abre o calendário do celular: um evento novo já preenchido, ou um que existe. */
    @JavascriptInterface
    public void agendaTela(final String nova, final double id, final double ini, final double fim) {
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          try {
            startActivity(nova.isEmpty() ? Calendario.abre((long) id, (long) ini, (long) fim) : Calendario.nova(nova));
          } catch (ActivityNotFoundException | JSONException e) {
            diz("Não achei um calendário neste celular.");
          }
        }
      });
    }

    /** Dias que já têm vídeo, ou null neste celular se o Android for antigo demais (antes do 10). */
    @JavascriptInterface
    public String anoLista() {
      return Build.VERSION.SDK_INT < 29 ? null : new org.json.JSONArray(Videos.lista(Tela.this).keySet()).toString();
    }

    /** acao: grava, traz ou monta. A resposta chega em window.__ano. */
    @JavascriptInterface
    public void ano(final String acao, final String a, final String b) {
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          if ("monta".equals(acao)) {
            if (montando || !Videos.dia(a) || !Videos.dia(b) || a.compareTo(b) > 0) Tela.this.ano("unavailable");
            else montaAno(a, b);
          } else if (Videos.dia(a)) startActivityForResult(new Intent(Tela.this, Segundo.class).putExtra("dia", a).putExtra("galeria", "traz".equals(acao)), 5);
          else Tela.this.ano("unavailable");
        }
      });
    }

    /** Abre o último vídeo montado no aplicativo de vídeos do celular. */
    @JavascriptInterface
    public void anoVe() {
      if (filme == null) return;
      try {
        startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(filme, "video/mp4").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
      } catch (ActivityNotFoundException e) {
        runOnUiThread(new Runnable() {
          @Override
          public void run() {
            diz("O vídeo está na galeria, no álbum HUB 2027.");
          }
        });
      }
    }

    @JavascriptInterface
    public void anoPara() {
      Montador m = monta;
      if (m != null) m.parar = true;
    }

    @JavascriptInterface
    public boolean anoApaga(String dia) {
      Uri u = Videos.lista(Tela.this).get(dia);
      return u == null || getContentResolver().delete(u, null, null) > 0;
    }

    @JavascriptInterface
    public void marca(String id, double quando, String titulo, String texto, String tela) {
      Aviso.marcaUnico(Tela.this, id, (long) quando, titulo, texto, tela);
      pedeAviso();
    }

    @JavascriptInterface
    public void tira(String id) {
      Aviso.tiraUnico(Tela.this, id);
    }

    @JavascriptInterface
    public void apagaAudio(String id) {
      java.io.File a = Gravador.arquivo(Tela.this, id);
      if (a != null) a.delete();
    }

    @JavascriptInterface
    public void cor(final int fundo, final boolean clara) {
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          getWindow().setStatusBarColor(0xff000000 | fundo);
          getWindow().setNavigationBarColor(0xff000000 | fundo);
          getWindow().getDecorView().setSystemUiVisibility(clara ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
        }
      });
    }

    @JavascriptInterface
    public void falar(final String id, final String texto, final String lingua, final float ritmo) {
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          if (voz != null && vozPronta) {
            fala(id, texto, lingua, ritmo);
            return;
          }
          if (voz != null) voz.shutdown();
          voz = new TextToSpeech(Tela.this, new TextToSpeech.OnInitListener() {
            @Override
            public void onInit(int s) {
              vozPronta = s == TextToSpeech.SUCCESS;
              if (!vozPronta) {
                diz("Este celular está sem voz. Instale “Serviços de fala do Google”.");
                falou(id, false);
                return;
              }
              voz.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String i) {}
                @Override public void onDone(String i) { falou(i, true); }
                @Override public void onError(String i) { falou(i, false); }
                @Override public void onStop(String i, boolean x) { falou(i, false); }
              });
              fala(id, texto, lingua, ritmo);
            }
          });
        }
      });
    }

    private void fala(String id, String texto, String lingua, float ritmo) {
      Locale l = "ja".equals(lingua) ? Locale.JAPAN : "pt".equals(lingua) ? new Locale("pt", "BR") : Locale.US;
      if (voz.setLanguage(l) < TextToSpeech.LANG_AVAILABLE) {
        diz("Falta a voz em " + l.getDisplayLanguage(new Locale("pt", "BR")) + ". Baixe nas configurações do celular, em Conversão de texto em voz.");
        falou(id, false);
        return;
      }
      voz.setSpeechRate(ritmo);
      if (voz.speak(texto, TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) falou(id, false);
    }

    private void falou(final String id, final boolean ok) {
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          if (!isDestroyed()) w.evaluateJavascript("window.__falou&&window.__falou(" + JSONObject.quote(id) + "," + ok + ")", null);
        }
      });
    }

    @JavascriptInterface
    public void calar() {
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          if (voz != null && vozPronta) voz.stop();
        }
      });
    }
  }
}
