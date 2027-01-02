package br.mazoni.hub;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.SurfaceTexture;
import android.graphics.drawable.GradientDrawable;
import android.hardware.camera2.CameraAccessException;
import android.hardware.camera2.CameraCaptureSession;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraDevice;
import android.hardware.camera2.CameraManager;
import android.hardware.camera2.CaptureRequest;
import android.media.MediaMetadataRetriever;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.provider.MediaStore;
import android.util.Size;
import android.view.Gravity;
import android.view.Surface;
import android.view.TextureView;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;
import android.widget.VideoView;
import java.io.File;
import java.io.IOException;
import java.util.Arrays;
import java.util.Collections;

/** Tela do vídeo do dia: grava 1 segundo na câmera, ou escolhe 1 segundo de um vídeo da galeria. */
public class Segundo extends Activity {
  private static final int DURA = 1150;
  private static boolean frente;
  private final Handler h = new Handler();
  private String dia;
  private File arq;
  private FrameLayout raiz;
  private TextureView vista;
  private VideoView filme;
  private TextView texto;
  private Button grava, usa, outro;
  private View fecha;
  private SeekBar barra;
  private CameraDevice cam;
  private CameraCaptureSession ses;
  private MediaRecorder rec;
  private Size tam;
  private boolean gravando, revendo, aberta, abrindo;
  private Uri vindo;
  private int volta;

  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    dia = getIntent().getStringExtra("dia");
    if (!Videos.dia(dia)) {
      finish();
      return;
    }
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    getWindow().setStatusBarColor(Color.BLACK);
    getWindow().setNavigationBarColor(Color.BLACK);
    arq = new File(getCacheDir(), "segundo.mp4");
    desenha();
    if (getIntent().getBooleanExtra("galeria", false)) {
      modo(false);
      Intent i = Build.VERSION.SDK_INT >= 33 ? new Intent(MediaStore.ACTION_PICK_IMAGES) : new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE);
      try {
        if (b == null) startActivityForResult(i.setType("video/*"), 1);
        else finish();
      } catch (ActivityNotFoundException e) {
        erro("Não achei a galeria neste celular.");
      }
      return;
    }
    vista.setSurfaceTextureListener(new TextureView.SurfaceTextureListener() {
      @Override public void onSurfaceTextureAvailable(SurfaceTexture s, int w, int a) { abre(); }
      @Override public void onSurfaceTextureSizeChanged(SurfaceTexture s, int w, int a) { encaixa(); }
      @Override public boolean onSurfaceTextureDestroyed(SurfaceTexture s) { return true; }
      @Override public void onSurfaceTextureUpdated(SurfaceTexture s) {}
    });
    String[] p = {"android.permission.CAMERA", "android.permission.RECORD_AUDIO"};
    if (!pode()) requestPermissions(p, 1);
  }

  private boolean pode() {
    return checkSelfPermission("android.permission.CAMERA") == PackageManager.PERMISSION_GRANTED && checkSelfPermission("android.permission.RECORD_AUDIO") == PackageManager.PERMISSION_GRANTED;
  }

  @Override
  public void onRequestPermissionsResult(int q, String[] p, int[] r) {
    if (r.length == 0) return;
    if (pode()) abre();
    else erro("Para gravar, libere a câmera e o microfone em Configurações > Apps > HUB 2027 > Permissões.");
  }

  // ---------- tela ----------

  private int dp(int v) {
    return Math.round(v * getResources().getDisplayMetrics().density);
  }

  private Button botao(String t, int cor, int letra) {
    Button b = new Button(this);
    b.setText(t);
    b.setAllCaps(false);
    b.setTextSize(17);
    b.setTextColor(letra);
    b.setStateListAnimator(null);
    GradientDrawable g = new GradientDrawable();
    g.setColor(cor);
    g.setCornerRadius(dp(14));
    b.setBackground(g);
    b.setPadding(dp(20), 0, dp(20), 0);
    b.setMinHeight(dp(52));
    return b;
  }

  private void desenha() {
    raiz = new FrameLayout(this);
    raiz.setBackgroundColor(Color.BLACK);
    vista = new TextureView(this);
    raiz.addView(vista, -1, -1);
    filme = new VideoView(this);
    filme.setVisibility(View.GONE);
    raiz.addView(filme, new FrameLayout.LayoutParams(-1, -1, Gravity.CENTER));

    LinearLayout pe = new LinearLayout(this);
    pe.setOrientation(LinearLayout.VERTICAL);
    pe.setGravity(Gravity.CENTER_HORIZONTAL);
    pe.setPadding(dp(20), dp(16), dp(20), dp(28));
    texto = new TextView(this);
    texto.setTextColor(Color.WHITE);
    texto.setTextSize(17);
    texto.setGravity(Gravity.CENTER);
    texto.setShadowLayer(dp(4), 0, 1, Color.BLACK);
    pe.addView(texto, -1, -2);
    barra = new SeekBar(this);
    barra.setVisibility(View.GONE);
    barra.setContentDescription("Escolher o segundo do vídeo");
    pe.addView(barra, new LinearLayout.LayoutParams(-1, dp(56)));
    LinearLayout l = new LinearLayout(this);
    l.setGravity(Gravity.CENTER);
    LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
    lp.topMargin = dp(14);
    pe.addView(l, lp);
    outro = botao("Virar câmera", 0xcc26322d, Color.WHITE);
    grava = botao("Gravar 1 segundo", 0xffd9363e, Color.WHITE);
    usa = botao("Usar este", 0xff46c799, 0xff08130f);
    for (Button b : new Button[] {outro, grava, usa}) {
      LinearLayout.LayoutParams q = new LinearLayout.LayoutParams(-2, dp(52));
      q.setMargins(dp(5), 0, dp(5), 0);
      l.addView(b, q);
    }
    raiz.addView(pe, new FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM));
    Button x = botao("Fechar", 0xcc26322d, Color.WHITE);
    fecha = x;
    FrameLayout.LayoutParams xp = new FrameLayout.LayoutParams(-2, dp(48), Gravity.TOP | Gravity.START);
    xp.setMargins(dp(16), dp(16), 0, 0);
    raiz.addView(x, xp);
    setContentView(raiz);

    x.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { finish(); }
    });
    grava.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { comeca(); }
    });
    outro.setOnClickListener(new View.OnClickListener() {
      @Override
      public void onClick(View v) {
        if (gravando) return;
        if (revendo) {
          modo(false);
          filme.stopPlayback();
          filme.setVisibility(View.GONE);
          vista.setVisibility(View.VISIBLE);
          if (vista.isAvailable()) abre();
        } else {
          frente = !frente;
          solta();
          abre();
        }
      }
    });
    usa.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) { guarda(); }
    });
    barra.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
      @Override public void onProgressChanged(SeekBar s, int p, boolean u) { if (u) conta(); }
      @Override public void onStartTrackingTouch(SeekBar s) {}
      @Override public void onStopTrackingTouch(SeekBar s) { repete(); }
    });
    modo(false);
  }

  private void modo(boolean revisa) {
    revendo = revisa;
    boolean gal = getIntent().getBooleanExtra("galeria", false);
    grava.setVisibility(revisa || gal ? View.GONE : View.VISIBLE);
    usa.setVisibility(revisa ? View.VISIBLE : View.GONE);
    outro.setVisibility(gal ? View.GONE : View.VISIBLE);
    outro.setText(revisa ? "Gravar de novo" : "Virar câmera");
    texto.setText(revisa ? "Ficou bom?" : "Segure o celular em pé");
  }

  private void erro(String t) {
    Toast.makeText(this, t, Toast.LENGTH_LONG).show();
    setResult(RESULT_FIRST_USER);
    finish();
  }

  // ---------- câmera ----------

  private void encaixa() {
    if (tam == null || vista.getWidth() == 0) return;
    float vw = vista.getWidth(), vh = vista.getHeight(), w = tam.getHeight(), a = tam.getWidth(), e = Math.min(vw / w, vh / a);
    Matrix m = new Matrix();
    m.setScale(w * e / vw, a * e / vh, vw / 2, vh / 2);
    vista.setTransform(m);
  }

  private void abre() {
    if (!aberta || abrindo || cam != null || revendo || !vista.isAvailable() || !pode()) return;
    CameraManager m = (CameraManager) getSystemService(Context.CAMERA_SERVICE);
    try {
      String id = null;
      int quer = frente ? CameraCharacteristics.LENS_FACING_FRONT : CameraCharacteristics.LENS_FACING_BACK;
      for (String k : m.getCameraIdList()) {
        Integer f = m.getCameraCharacteristics(k).get(CameraCharacteristics.LENS_FACING);
        if (f != null && f == quer) {
          id = k;
          break;
        }
      }
      if (id == null) {
        if (m.getCameraIdList().length == 0) {
          erro("Não achei a câmera deste celular.");
          return;
        }
        id = m.getCameraIdList()[0];
      }
      CameraCharacteristics c = m.getCameraCharacteristics(id);
      volta = c.get(CameraCharacteristics.SENSOR_ORIENTATION);
      tam = null;
      for (Size s : c.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP).getOutputSizes(MediaRecorder.class))
        if (s.getWidth() * 9 == s.getHeight() * 16 && s.getWidth() <= 1920 && (tam == null || s.getWidth() > tam.getWidth())) tam = s;
      if (tam == null) tam = new Size(1280, 720);
      encaixa();
      abrindo = true;
      m.openCamera(id, new CameraDevice.StateCallback() {
        @Override
        public void onOpened(CameraDevice d) {
          abrindo = false;
          if (!aberta || revendo) {
            d.close();
            return;
          }
          cam = d;
          prepara();
        }

        @Override
        public void onDisconnected(CameraDevice d) {
          abrindo = false;
          d.close();
          cam = null;
        }

        @Override
        public void onError(CameraDevice d, int e) {
          abrindo = false;
          d.close();
          cam = null;
          erro("A câmera não abriu. Feche outros apps que usam a câmera e tente de novo.");
        }
      }, h);
    } catch (CameraAccessException | SecurityException | IllegalArgumentException e) {
      abrindo = false;
      erro("A câmera não está disponível agora.");
    }
  }

  private void prepara() {
    try {
      rec = new MediaRecorder();
      rec.setAudioSource(MediaRecorder.AudioSource.CAMCORDER);
      rec.setVideoSource(MediaRecorder.VideoSource.SURFACE);
      rec.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
      rec.setVideoEncoder(MediaRecorder.VideoEncoder.H264);
      rec.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
      rec.setVideoSize(tam.getWidth(), tam.getHeight());
      rec.setVideoFrameRate(30);
      rec.setVideoEncodingBitRate(16000000);
      rec.setAudioSamplingRate(48000);
      rec.setAudioEncodingBitRate(128000);
      rec.setOrientationHint(volta);
      rec.setOutputFile(arq.getPath());
      rec.prepare();
      SurfaceTexture t = vista.getSurfaceTexture();
      t.setDefaultBufferSize(tam.getWidth(), tam.getHeight());
      final Surface s = new Surface(t), r = rec.getSurface();
      final CameraDevice d = cam;
      d.createCaptureSession(Arrays.asList(s, r), new CameraCaptureSession.StateCallback() {
        @Override
        public void onConfigured(CameraCaptureSession k) {
          if (cam != d) return;
          ses = k;
          try {
            CaptureRequest.Builder q = d.createCaptureRequest(CameraDevice.TEMPLATE_RECORD);
            q.addTarget(s);
            q.addTarget(r);
            k.setRepeatingRequest(q.build(), null, h);
            grava.setEnabled(true);
          } catch (CameraAccessException | IllegalStateException e) {
            erro("A câmera não está disponível agora.");
          }
        }

        @Override
        public void onConfigureFailed(CameraCaptureSession k) {
          erro("Esta câmera não conseguiu gravar.");
        }
      }, h);
    } catch (IOException | CameraAccessException | RuntimeException e) {
      android.util.Log.e("HUB", "câmera", e);
      erro("A câmera não está disponível agora.");
    }
  }

  private void comeca() {
    if (gravando || ses == null || rec == null) return;
    try {
      rec.start();
    } catch (RuntimeException e) {
      erro("Não consegui gravar.");
      return;
    }
    gravando = true;
    texto.setText("Gravando");
    grava.setAlpha(.5f);
    h.postDelayed(new Runnable() {
      @Override public void run() { termina(); }
    }, DURA);
  }

  private void termina() {
    if (!gravando) return;
    gravando = false;
    grava.setAlpha(1);
    boolean ok = true;
    try {
      rec.stop();
    } catch (RuntimeException e) {
      ok = false;
    }
    solta();
    if (!aberta) return;
    if (!ok) {
      Toast.makeText(this, "Não gravou. Tente de novo.", Toast.LENGTH_SHORT).show();
      modo(false);
      abre();
      return;
    }
    modo(true);
    vista.setVisibility(View.INVISIBLE);
    mostra(Uri.fromFile(arq));
  }

  private void solta() {
    grava.setEnabled(false);
    if (ses != null) ses.close();
    ses = null;
    if (cam != null) cam.close();
    cam = null;
    if (rec != null) rec.release();
    rec = null;
  }

  @Override
  protected void onStart() {
    super.onStart();
    aberta = true;
    if (Videos.dia(dia) && !getIntent().getBooleanExtra("galeria", false)) abre();
    if (revendo) filme.start();
  }

  @Override
  protected void onStop() {
    aberta = false;
    h.removeCallbacksAndMessages(null);
    if (gravando) {
      gravando = false;
      grava.setAlpha(1);
      texto.setText("Segure o celular em pé");
    }
    if (grava != null) solta();
    super.onStop();
  }

  // ---------- rever e escolher ----------

  private void mostra(Uri u) {
    filme.setVisibility(View.VISIBLE);
    filme.setVideoURI(u);
    filme.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
      @Override
      public void onPrepared(MediaPlayer p) {
        p.setLooping(vindo == null);
        filme.start();
        if (vindo != null) repete();
      }
    });
    filme.setOnErrorListener(new MediaPlayer.OnErrorListener() {
      @Override
      public boolean onError(MediaPlayer p, int a, int b) {
        texto.setText("Não consegui mostrar o vídeo, mas dá para usar.");
        return true;
      }
    });
  }

  private final Runnable vez = new Runnable() {
    @Override public void run() { repete(); }
  };

  /** Toca sem parar só o segundo escolhido na barra. */
  private void repete() {
    h.removeCallbacks(vez);
    if (vindo == null || isFinishing()) return;
    filme.seekTo(barra.getProgress() * 100);
    filme.start();
    h.postDelayed(vez, 1100);
  }

  private void conta() {
    int d = barra.getProgress();
    texto.setText("Arraste para escolher o segundo: " + d / 600 + ":" + (d / 10 % 60 < 10 ? "0" : "") + d / 10 % 60 + "," + d % 10);
  }

  @Override
  protected void onActivityResult(int q, int ok, Intent d) {
    vindo = ok == RESULT_OK && d != null ? d.getData() : null;
    if (vindo == null) {
      finish();
      return;
    }
    MediaMetadataRetriever m = new MediaMetadataRetriever();
    long dura = 0;
    try {
      m.setDataSource(this, vindo);
      dura = Long.parseLong(m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION));
    } catch (RuntimeException e) {
      erro("Não consegui abrir esse vídeo.");
      return;
    } finally {
      try {
        m.release();
      } catch (Exception e) {
        // nada a fazer
      }
    }
    modo(true);
    vista.setVisibility(View.GONE);
    barra.setMax((int) Math.max(0, (dura - 1000) / 100));
    barra.setVisibility(dura > 1200 ? View.VISIBLE : View.GONE);
    if (dura > 1200) conta();
    mostra(vindo);
  }

  private void guarda() {
    usa.setEnabled(false);
    outro.setEnabled(false);
    barra.setEnabled(false);
    fecha.setEnabled(false);
    texto.setText("Guardando…");
    final long de = barra.getProgress() * 100000L;
    final Context app = getApplicationContext();
    new Thread() {
      @Override
      public void run() {
        String falha = null;
        File f = arq;
        try {
          if (vindo != null) Montador.junta(app, Collections.singletonList(new Montador.Trecho(vindo, de, null)), f, null, null);
          Videos.guarda(app, f, dia, true);
          f.delete();
        } catch (IOException | RuntimeException e) {
          android.util.Log.e("HUB", "guardar o dia", e);
          falha = "Não consegui guardar. Veja se o celular tem espaço e tente de novo.";
        }
        final String r = falha;
        runOnUiThread(new Runnable() {
          @Override
          public void run() {
            if (r == null) {
              setResult(RESULT_OK, new Intent().putExtra("dia", dia));
              finish();
              return;
            }
            Toast.makeText(Segundo.this, r, Toast.LENGTH_LONG).show();
            usa.setEnabled(true);
            outro.setEnabled(true);
            barra.setEnabled(true);
            fecha.setEnabled(true);
            texto.setText("Ficou bom?");
          }
        });
      }
    }.start();
  }
}
