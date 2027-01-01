package br.mazoni.hub;

import android.content.Context;
import android.util.AtomicFile;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.Locale;

/** Arquivos do app no celular. Troca um arquivo só depois de o novo estar inteiro no disco. */
final class Guarda {
  private Guarda() {}

  static byte[] tudo(InputStream i) throws IOException {
    try {
      ByteArrayOutputStream o = new ByteArrayOutputStream();
      byte[] b = new byte[65536];
      for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
      return o.toByteArray();
    } finally {
      i.close();
    }
  }

  static synchronized String le(Context c, String nome) {
    File f = new File(c.getFilesDir(), nome);
    try {
      return new String(new AtomicFile(f).readFully(), "UTF-8");
    } catch (IOException e) {
      return null;
    }
  }

  static synchronized boolean grava(Context c, String nome, String texto) {
    AtomicFile f = new AtomicFile(new File(c.getFilesDir(), nome));
    FileOutputStream o = null;
    try {
      o = f.startWrite();
      o.write(texto.getBytes("UTF-8"));
      f.finishWrite(o);
      return true;
    } catch (IOException e) {
      if (o != null) f.failWrite(o);
      return false;
    }
  }

  /** Uma cópia por dia de uso, do jeito que estava antes da primeira mudança do dia. Ficam as 10 últimas. */
  static synchronized void copiaDoDia(Context c) {
    File d = new File(c.getFilesDir(), "copias");
    d.mkdirs();
    String nome = new SimpleDateFormat("yyyyMMdd", Locale.ROOT).format(new Date()) + ".json";
    if (new File(d, nome).exists()) return;
    String t = le(c, "dados.json");
    if (t == null || !grava(c, "copias/" + nome, t)) return;
    String[] l = d.list();
    if (l == null) return;
    Arrays.sort(l);
    for (int i = 0; i < l.length - 10; i++) new File(d, l[i]).delete();
  }
}
