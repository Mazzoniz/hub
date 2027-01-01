package br.mazoni.hub;

import android.content.Context;
import android.media.MediaRecorder;
import android.os.SystemClock;
import java.io.File;
import java.io.IOException;

/** Grava os áudios das anotações. Ficam fora da cópia automática do Android, que recusa tudo quando passa de 25 MB. */
final class Gravador {
  private MediaRecorder m;
  private String id;
  private long desde;
  private String pronto;

  static File arquivo(Context c, String id) {
    if (!id.matches("[a-z0-9]{1,40}")) return null;
    File d = new File(c.getNoBackupFilesDir(), "audios");
    d.mkdirs();
    return new File(d, id + ".m4a");
  }

  boolean gravando() {
    return m != null;
  }

  boolean comeca(Context c) {
    if (m != null) return false;
    pronto = null;
    id = Long.toString(System.currentTimeMillis(), 36) + Integer.toString((int) (Math.random() * 46656), 36);
    MediaRecorder r = new MediaRecorder();
    try {
      r.setAudioSource(MediaRecorder.AudioSource.MIC);
      r.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
      r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
      r.setAudioChannels(1);
      r.setAudioSamplingRate(44100);
      r.setAudioEncodingBitRate(64000);
      r.setOutputFile(arquivo(c, id).getPath());
      r.prepare();
      r.start();
    } catch (IOException | RuntimeException e) {
      r.release();
      arquivo(c, id).delete();
      return false;
    }
    m = r;
    desde = SystemClock.elapsedRealtime();
    return true;
  }

  /** Encerra e guarda. Devolve "id segundos", também quando o app já tinha encerrado sozinho, ou null se não há áudio. */
  String para(Context c) {
    if (m != null) {
      long seg = Math.max(1, Math.round((SystemClock.elapsedRealtime() - desde) / 1000.0));
      try {
        m.stop();
        pronto = id + " " + seg;
      } catch (RuntimeException e) {
        // curto demais: o Android não deixa arquivo que preste
        arquivo(c, id).delete();
        pronto = null;
      }
      m.release();
      m = null;
    }
    return pronto;
  }

  void cancela(Context c) {
    String p = para(c);
    pronto = null;
    if (p != null) arquivo(c, p.split(" ")[0]).delete();
  }

  /** A página já pegou o áudio: o próximo para() não devolve o mesmo. */
  void entregue() {
    pronto = null;
  }
}
