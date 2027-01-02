package br.mazoni.hub;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.SurfaceTexture;
import android.graphics.Typeface;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.net.Uri;
import android.opengl.EGL14;
import android.opengl.EGLConfig;
import android.opengl.EGLContext;
import android.opengl.EGLDisplay;
import android.opengl.EGLExt;
import android.opengl.EGLSurface;
import android.opengl.GLES11Ext;
import android.opengl.GLES20;
import android.opengl.GLUtils;
import android.opengl.Matrix;
import android.os.Handler;
import android.os.HandlerThread;
import android.view.Surface;
import java.io.File;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.nio.ShortBuffer;
import java.util.ArrayList;
import java.util.List;

/**
 * Junta um segundo de cada vídeo em um só, em pé, com a data na tela. Cada vídeo é aberto, girado, encaixado e gravado de novo:
 * assim entram juntos os da câmera da frente, os de trás e os que vieram da galeria, cada um com seu formato.
 */
final class Montador {
  static final long SEG = 1000000L;
  private static final int HZ = 48000;
  private static final long ESPERA = 10000;

  static final class Trecho {
    final Uri uri;
    final long inicio;
    final String legenda;

    Trecho(Uri uri, long inicio, String legenda) {
      this.uri = uri;
      this.inicio = inicio;
      this.legenda = legenda;
    }
  }

  interface Ouvinte {
    void andou(int feito, int total);
  }

  private static final class Pedaco {
    final boolean video;
    final ByteBuffer dados;
    final MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();

    Pedaco(boolean video, ByteBuffer b, MediaCodec.BufferInfo i) {
      this.video = video;
      dados = ByteBuffer.allocate(i.size);
      b.position(i.offset).limit(i.offset + i.size);
      dados.put(b).flip();
      info.set(0, i.size, i.presentationTimeUs, i.flags);
    }
  }

  volatile boolean parar;
  int pulados;
  private int quadros;
  private final Context c;
  private final int larg, alt;
  private MediaCodec ev, ea;
  private MediaMuxer mux;
  private int tv = -1, ta = -1;
  private boolean ligado;
  private final List<Pedaco> fila = new ArrayList<>();
  private EGLDisplay tela = EGL14.EGL_NO_DISPLAY;
  private EGLContext ctx = EGL14.EGL_NO_CONTEXT;
  private EGLSurface sup = EGL14.EGL_NO_SURFACE;
  private Surface entrada;
  private SurfaceTexture st;
  private Surface saidaDec;
  private HandlerThread fio;
  private int texVideo, texLetra, progVideo, progLetra;
  private final Object trava = new Object();
  private boolean chegou;

  private Montador(Context c, int larg, int alt) {
    this.c = c;
    this.larg = larg;
    this.alt = alt;
  }

  /** Guarda quem está trabalhando, para o botão de cancelar. */
  interface Posse {
    void e(Montador m);
  }

  static void junta(Context c, List<Trecho> l, File f, Ouvinte o, Posse p) throws IOException {
    Montador m = new Montador(c, 1080, 1920);
    if (p != null) p.e(m);
    try {
      m.faz(l, f, o);
    } catch (Exception e) {
      if (m.parar) throw new IOException("cancelado", e);
      // celular que não grava Full HD em pé: tenta uma vez menor
      android.util.Log.w("HUB", "1080p falhou, tentando 720p", e);
      m = new Montador(c, 720, 1280);
      if (p != null) p.e(m);
      try {
        m.faz(l, f, o);
      } catch (Exception e2) {
        android.util.Log.e("HUB", "montagem falhou", e2);
        throw new IOException(m.parar ? "cancelado" : "falhou", e2);
      }
    }
  }

  private void faz(List<Trecho> l, File f, Ouvinte o) throws Exception {
    try {
      mux = new MediaMuxer(f.getPath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
      MediaFormat v = MediaFormat.createVideoFormat("video/avc", larg, alt);
      v.setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
      v.setInteger(MediaFormat.KEY_BIT_RATE, larg == 1080 ? 12000000 : 6000000);
      v.setInteger(MediaFormat.KEY_FRAME_RATE, 30);
      v.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1);
      ev = MediaCodec.createEncoderByType("video/avc");
      ev.configure(v, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
      entrada = ev.createInputSurface();
      ev.start();
      MediaFormat a = MediaFormat.createAudioFormat("audio/mp4a-latm", HZ, 1);
      a.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
      a.setInteger(MediaFormat.KEY_BIT_RATE, 128000);
      ea = MediaCodec.createEncoderByType("audio/mp4a-latm");
      ea.configure(a, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
      ea.start();
      ligaGl();
      for (int i = 0; i < l.size(); i++) {
        if (parar) throw new IOException("cancelado");
        // um vídeo estragado não pode derrubar o ano inteiro: fica de fora e é contado
        try {
          imagem(l.get(i), (i - pulados) * SEG);
          som(l.get(i), (i - pulados) * SEG);
        } catch (Exception e) {
          if (parar || quadros > 0) throw e;
          android.util.Log.w("HUB", "pulei um vídeo", e);
          pulados++;
        }
        if (o != null) o.andou(i + 1, l.size());
      }
      if (pulados == l.size()) throw new IOException("nenhum vídeo serviu");
      ev.signalEndOfInputStream();
      tira(ev, true, true);
      fimDoSom((l.size() - pulados) * SEG);
      tira(ea, false, true);
      if (!ligado) throw new IOException("sem imagem");
      mux.stop();
    } finally {
      solta();
    }
  }

  // ---------- imagem ----------

  private void imagem(Trecho t, long base) throws Exception {
    MediaExtractor x = new MediaExtractor();
    MediaCodec d = null;
    quadros = 0;
    try {
      x.setDataSource(c, t.uri, null);
      int k = trilha(x, "video/");
      if (k < 0) throw new IOException("sem imagem");
      x.selectTrack(k);
      MediaFormat f = x.getTrackFormat(k);
      int w = f.getInteger(MediaFormat.KEY_WIDTH), h = f.getInteger(MediaFormat.KEY_HEIGHT), gira = f.containsKey(MediaFormat.KEY_ROTATION) ? f.getInteger(MediaFormat.KEY_ROTATION) : 0;
      // o giro é feito aqui; se o decodificador também girasse, sairia deitado
      f.setInteger(MediaFormat.KEY_ROTATION, 0);
      boolean emPe = gira % 180 != 0;
      float dw = emPe ? h : w, dh = emPe ? w : h, e = Math.min(larg / dw, alt / dh);
      float[] pos = new float[16];
      Matrix.setIdentityM(pos, 0);
      Matrix.scaleM(pos, 0, dw * e / larg, dh * e / alt, 1);
      Matrix.rotateM(pos, 0, -gira, 0, 0, 1);
      legenda(t.legenda);
      x.seekTo(t.inicio, MediaExtractor.SEEK_TO_PREVIOUS_SYNC);
      st.setDefaultBufferSize(w, h);
      d = MediaCodec.createDecoderByType(f.getString(MediaFormat.KEY_MIME));
      d.configure(f, saidaDec, null, 0);
      d.start();
      MediaCodec.BufferInfo i = new MediaCodec.BufferInfo();
      boolean leu = false, fim = false;
      long ultimo = -SEG, zero = -1;
      long limite = System.nanoTime() + 20000000000L;
      while (!fim) {
        if (parar) throw new IOException("cancelado");
        if (System.nanoTime() > limite) throw new IOException("vídeo travou");
        if (!leu) leu = poe(x, d);
        int s = d.dequeueOutputBuffer(i, ESPERA);
        if (s < 0) continue;
        long p = i.presentationTimeUs;
        if (zero < 0 && p >= t.inicio) zero = p;
        boolean acabou = (i.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0, passou = zero >= 0 && p - zero >= SEG;
        boolean usa = i.size > 0 && zero >= 0 && !passou && p - ultimo >= 25000;
        synchronized (trava) {
          chegou = false;
        }
        d.releaseOutputBuffer(s, usa);
        if (usa) {
          espera();
          desenha(pos, t.legenda != null);
          EGLExt.eglPresentationTimeANDROID(tela, sup, (base + p - zero) * 1000);
          if (!EGL14.eglSwapBuffers(tela, sup)) throw new IOException("tela de gravação");
          ultimo = p;
          quadros++;
          tira(ev, true, false);
        }
        fim = acabou || passou;
      }
      if (quadros == 0) throw new IOException("nenhum quadro");
    } finally {
      if (d != null) {
        try {
          d.stop();
        } catch (RuntimeException e) {
          // já tinha parado
        }
        d.release();
      }
      x.release();
    }
  }

  private static int trilha(MediaExtractor x, String tipo) {
    for (int i = 0; i < x.getTrackCount(); i++) {
      String m = x.getTrackFormat(i).getString(MediaFormat.KEY_MIME);
      if (m != null && m.startsWith(tipo)) return i;
    }
    return -1;
  }

  /** Entrega um pedaço do arquivo ao decodificador. Devolve true quando o arquivo acabou. */
  private static boolean poe(MediaExtractor x, MediaCodec d) {
    int b = d.dequeueInputBuffer(ESPERA);
    if (b < 0) return false;
    int n = x.readSampleData(d.getInputBuffer(b), 0);
    if (n < 0) {
      d.queueInputBuffer(b, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
      return true;
    }
    d.queueInputBuffer(b, 0, n, x.getSampleTime(), 0);
    x.advance();
    return false;
  }

  private void espera() throws Exception {
    synchronized (trava) {
      long ate = System.nanoTime() + 3000000000L;
      while (!chegou) {
        long falta = (ate - System.nanoTime()) / 1000000;
        if (falta <= 0) throw new IOException("quadro não chegou");
        trava.wait(falta);
      }
    }
    st.updateTexImage();
  }

  // ---------- som ----------

  /** Um segundo certo de som por vídeo: sem trilha, entra silêncio, para imagem e som não desencontrarem. */
  private void som(Trecho t, long base) throws Exception {
    short[] s = new short[HZ];
    try {
      leSom(t, s);
    } catch (IOException | RuntimeException e) {
      if (parar) throw e;
      android.util.Log.w("HUB", "sem som neste dia", e);
    }
    int m = HZ / 60;
    for (int i = 0; i < m; i++) {
      s[i] = (short) (s[i] * i / m);
      s[HZ - 1 - i] = (short) (s[HZ - 1 - i] * i / m);
    }
    for (int i = 0; i < HZ; ) {
      int b = ea.dequeueInputBuffer(ESPERA);
      tira(ea, false, false);
      if (b < 0) continue;
      ByteBuffer q = ea.getInputBuffer(b);
      q.clear();
      int n = Math.min(HZ - i, q.remaining() / 2);
      q.order(ByteOrder.nativeOrder()).asShortBuffer().put(s, i, n);
      ea.queueInputBuffer(b, 0, n * 2, base + i * SEG / HZ, 0);
      i += n;
    }
  }

  private void leSom(Trecho t, short[] s) throws IOException {
    MediaExtractor x = new MediaExtractor();
    MediaCodec d = null;
    try {
      x.setDataSource(c, t.uri, null);
      int k = trilha(x, "audio/");
      if (k < 0) return;
      x.selectTrack(k);
      MediaFormat f = x.getTrackFormat(k);
      int hz = f.getInteger(MediaFormat.KEY_SAMPLE_RATE), ca = f.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
      x.seekTo(t.inicio, MediaExtractor.SEEK_TO_PREVIOUS_SYNC);
      d = MediaCodec.createDecoderByType(f.getString(MediaFormat.KEY_MIME));
      d.configure(f, null, null, 0);
      d.start();
      MediaCodec.BufferInfo i = new MediaCodec.BufferInfo();
      boolean leu = false;
      long limite = System.nanoTime() + 10000000000L;
      while (System.nanoTime() < limite && !parar) {
        if (!leu) leu = poe(x, d);
        int b = d.dequeueOutputBuffer(i, ESPERA);
        if (b == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
          MediaFormat g = d.getOutputFormat();
          hz = g.getInteger(MediaFormat.KEY_SAMPLE_RATE);
          ca = g.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
        }
        if (b < 0) continue;
        long p = i.presentationTimeUs - t.inicio;
        if (i.size > 0) {
          ByteBuffer q = d.getOutputBuffer(b);
          q.position(i.offset).limit(i.offset + i.size);
          ShortBuffer z = q.slice().order(ByteOrder.nativeOrder()).asShortBuffer();
          int n = z.remaining() / ca, de = (int) Math.max(0, p * HZ / SEG), ate = (int) Math.min(HZ, (p + n * SEG / hz) * HZ / SEG);
          for (int j = de; j < ate; j++) {
            int o = (int) ((j * SEG / HZ - p) * hz / SEG), soma = 0;
            if (o < 0 || o >= n) continue;
            for (int w = 0; w < ca; w++) soma += z.get(o * ca + w);
            s[j] = (short) (soma / ca);
          }
        }
        d.releaseOutputBuffer(b, false);
        if (p >= SEG || (i.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) return;
      }
    } finally {
      if (d != null) d.release();
      x.release();
    }
  }

  private void fimDoSom(long em) throws IOException {
    for (int t = 0; t < 500; t++) {
      int b = ea.dequeueInputBuffer(ESPERA);
      if (b >= 0) {
        ea.queueInputBuffer(b, 0, 0, em, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
        return;
      }
      tira(ea, false, false);
    }
    throw new IOException("som travou");
  }

  // ---------- arquivo ----------

  private void tira(MediaCodec e, boolean video, boolean ateOFim) throws IOException {
    MediaCodec.BufferInfo i = new MediaCodec.BufferInfo();
    long limite = System.nanoTime() + 20000000000L;
    while (true) {
      int s = e.dequeueOutputBuffer(i, ateOFim ? ESPERA : 0);
      if (s == MediaCodec.INFO_TRY_AGAIN_LATER) {
        if (!ateOFim) return;
        if (System.nanoTime() > limite) throw new IOException("gravação travou");
        continue;
      }
      if (s == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
        if (video) tv = mux.addTrack(e.getOutputFormat());
        else ta = mux.addTrack(e.getOutputFormat());
        if (tv >= 0 && ta >= 0) {
          mux.start();
          ligado = true;
          for (Pedaco p : fila) mux.writeSampleData(p.video ? tv : ta, p.dados, p.info);
          fila.clear();
        }
        continue;
      }
      if (s < 0) continue;
      if (i.size > 0 && (i.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) == 0) {
        ByteBuffer b = e.getOutputBuffer(s);
        if (ligado) {
          b.position(i.offset).limit(i.offset + i.size);
          mux.writeSampleData(video ? tv : ta, b, i);
        } else fila.add(new Pedaco(video, b, i));
      }
      e.releaseOutputBuffer(s, false);
      if ((i.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) return;
    }
  }

  // ---------- desenho ----------

  private static final FloatBuffer QUAD = flutua(-1, -1, 0, 0, 1, -1, 1, 0, -1, 1, 0, 1, 1, 1, 1, 1);

  private static FloatBuffer flutua(float... v) {
    FloatBuffer b = ByteBuffer.allocateDirect(v.length * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
    b.put(v).position(0);
    return b;
  }

  private void ligaGl() throws IOException {
    tela = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY);
    int[] v = new int[2];
    if (!EGL14.eglInitialize(tela, v, 0, v, 1)) throw new IOException("egl");
    EGLConfig[] g = new EGLConfig[1];
    int[] n = new int[1];
    int[] pede = {EGL14.EGL_RED_SIZE, 8, EGL14.EGL_GREEN_SIZE, 8, EGL14.EGL_BLUE_SIZE, 8, EGL14.EGL_ALPHA_SIZE, 8, EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT, EGLExt.EGL_RECORDABLE_ANDROID, 1, EGL14.EGL_NONE};
    if (!EGL14.eglChooseConfig(tela, pede, 0, g, 0, 1, n, 0) || n[0] < 1) throw new IOException("egl config");
    ctx = EGL14.eglCreateContext(tela, g[0], EGL14.EGL_NO_CONTEXT, new int[] {EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE}, 0);
    sup = EGL14.eglCreateWindowSurface(tela, g[0], entrada, new int[] {EGL14.EGL_NONE}, 0);
    if (!EGL14.eglMakeCurrent(tela, sup, sup, ctx)) throw new IOException("egl contexto");
    String vs = "uniform mat4 p;uniform mat4 t;attribute vec2 a;attribute vec2 b;varying vec2 u;void main(){gl_Position=p*vec4(a,0.,1.);u=(t*vec4(b,0.,1.)).xy;}";
    progVideo = programa(vs, "#extension GL_OES_EGL_image_external : require\nprecision mediump float;varying vec2 u;uniform samplerExternalOES s;void main(){gl_FragColor=texture2D(s,u);}");
    progLetra = programa(vs, "precision mediump float;varying vec2 u;uniform sampler2D s;void main(){gl_FragColor=texture2D(s,u);}");
    int[] t = new int[2];
    GLES20.glGenTextures(2, t, 0);
    texVideo = t[0];
    texLetra = t[1];
    lisa(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, texVideo);
    lisa(GLES20.GL_TEXTURE_2D, texLetra);
    st = new SurfaceTexture(texVideo);
    fio = new HandlerThread("quadros");
    fio.start();
    st.setOnFrameAvailableListener(new SurfaceTexture.OnFrameAvailableListener() {
      @Override
      public void onFrameAvailable(SurfaceTexture s) {
        synchronized (trava) {
          chegou = true;
          trava.notifyAll();
        }
      }
    }, new Handler(fio.getLooper()));
    saidaDec = new Surface(st);
  }

  private static void lisa(int alvo, int t) {
    GLES20.glBindTexture(alvo, t);
    GLES20.glTexParameteri(alvo, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR);
    GLES20.glTexParameteri(alvo, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR);
    GLES20.glTexParameteri(alvo, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE);
    GLES20.glTexParameteri(alvo, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE);
  }

  private static int programa(String v, String f) throws IOException {
    int p = GLES20.glCreateProgram();
    String[] s = {v, f};
    for (int i = 0; i < 2; i++) {
      int k = GLES20.glCreateShader(i == 0 ? GLES20.GL_VERTEX_SHADER : GLES20.GL_FRAGMENT_SHADER);
      GLES20.glShaderSource(k, s[i]);
      GLES20.glCompileShader(k);
      GLES20.glAttachShader(p, k);
    }
    GLES20.glLinkProgram(p);
    int[] ok = new int[1];
    GLES20.glGetProgramiv(p, GLES20.GL_LINK_STATUS, ok, 0);
    if (ok[0] == 0) throw new IOException("desenho: " + GLES20.glGetProgramInfoLog(p));
    return p;
  }

  private void legenda(String t) {
    if (t == null) return;
    Bitmap b = Bitmap.createBitmap(larg, larg / 6, Bitmap.Config.ARGB_8888);
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setColor(0xffffffff);
    p.setTextSize(larg / 15f);
    p.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
    p.setShadowLayer(larg / 90f, 0, larg / 360f, 0xb0000000);
    new Canvas(b).drawText(t, larg / 18f, b.getHeight() * .62f, p);
    GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, texLetra);
    GLUtils.texImage2D(GLES20.GL_TEXTURE_2D, 0, b, 0);
    b.recycle();
  }

  private void desenha(float[] pos, boolean letra) {
    GLES20.glViewport(0, 0, larg, alt);
    GLES20.glDisable(GLES20.GL_BLEND);
    GLES20.glClearColor(0, 0, 0, 1);
    GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT);
    float[] t = new float[16];
    st.getTransformMatrix(t);
    quad(progVideo, GLES11Ext.GL_TEXTURE_EXTERNAL_OES, texVideo, pos, t);
    if (!letra) return;
    // faixa da data embaixo; o desenho do Android vem de cabeça para baixo para o GL
    float h = larg / 6f / alt;
    float[] m = new float[16], f = new float[16];
    Matrix.setIdentityM(m, 0);
    Matrix.translateM(m, 0, 0, -1 + h * 1.6f, 0);
    Matrix.scaleM(m, 0, 1, h, 1);
    Matrix.setIdentityM(f, 0);
    Matrix.translateM(f, 0, 0, 1, 0);
    Matrix.scaleM(f, 0, 1, -1, 1);
    GLES20.glEnable(GLES20.GL_BLEND);
    GLES20.glBlendFunc(GLES20.GL_ONE, GLES20.GL_ONE_MINUS_SRC_ALPHA);
    quad(progLetra, GLES20.GL_TEXTURE_2D, texLetra, m, f);
  }

  private static void quad(int p, int alvo, int tex, float[] pos, float[] t) {
    GLES20.glUseProgram(p);
    GLES20.glActiveTexture(GLES20.GL_TEXTURE0);
    GLES20.glBindTexture(alvo, tex);
    GLES20.glUniform1i(GLES20.glGetUniformLocation(p, "s"), 0);
    GLES20.glUniformMatrix4fv(GLES20.glGetUniformLocation(p, "p"), 1, false, pos, 0);
    GLES20.glUniformMatrix4fv(GLES20.glGetUniformLocation(p, "t"), 1, false, t, 0);
    int a = GLES20.glGetAttribLocation(p, "a"), b = GLES20.glGetAttribLocation(p, "b");
    FloatBuffer q = QUAD.duplicate();
    q.position(0);
    GLES20.glVertexAttribPointer(a, 2, GLES20.GL_FLOAT, false, 16, q);
    GLES20.glEnableVertexAttribArray(a);
    q = QUAD.duplicate();
    q.position(2);
    GLES20.glVertexAttribPointer(b, 2, GLES20.GL_FLOAT, false, 16, q);
    GLES20.glEnableVertexAttribArray(b);
    GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4);
  }

  private void solta() {
    for (MediaCodec m : new MediaCodec[] {ev, ea}) if (m != null) m.release();
    if (saidaDec != null) saidaDec.release();
    if (st != null) st.release();
    if (fio != null) fio.quitSafely();
    if (tela != EGL14.EGL_NO_DISPLAY) {
      EGL14.eglMakeCurrent(tela, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT);
      if (sup != EGL14.EGL_NO_SURFACE) EGL14.eglDestroySurface(tela, sup);
      if (ctx != EGL14.EGL_NO_CONTEXT) EGL14.eglDestroyContext(tela, ctx);
      EGL14.eglReleaseThread();
    }
    if (entrada != null) entrada.release();
    if (mux != null) try {
      mux.release();
    } catch (RuntimeException e) {
      // arquivo pela metade: quem chamou apaga
    }
  }
}
