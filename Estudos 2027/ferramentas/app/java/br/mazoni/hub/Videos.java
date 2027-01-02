package br.mazoni.hub;

import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TreeMap;

/** Os vídeos de 1 segundo ficam na galeria, em Movies/HUB 2027, um por dia, com a data no nome. Desinstalar o app não os apaga. */
final class Videos {
  static final String PASTA = "Movies/HUB 2027/";
  private static final Uri TODOS = MediaStore.Video.Media.EXTERNAL_CONTENT_URI;

  private Videos() {}

  static String hoje() {
    return new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(new Date());
  }

  static boolean dia(String d) {
    return d != null && d.matches("\\d{4}-\\d{2}-\\d{2}");
  }

  /** Dia -> endereço do vídeo, em ordem de data. */
  static TreeMap<String, Uri> lista(Context c) {
    TreeMap<String, Uri> r = new TreeMap<>();
    if (Build.VERSION.SDK_INT < 29) return r;
    try (Cursor q = c.getContentResolver().query(TODOS, new String[] {"_id", "_display_name"}, "relative_path=?", new String[] {PASTA}, "_id")) {
      while (q != null && q.moveToNext()) {
        String n = q.getString(1);
        if (n != null && n.endsWith(".mp4") && dia(n.substring(0, n.length() - 4))) r.put(n.substring(0, n.length() - 4), ContentUris.withAppendedId(TODOS, q.getLong(0)));
      }
    }
    return r;
  }

  /** Guarda na galeria. Refazer um dia escreve por cima do vídeo que já existe. Devolve o endereço. */
  static Uri guarda(Context c, File f, String nome, boolean porCima) throws IOException {
    ContentResolver r = c.getContentResolver();
    Uri velho = porCima ? lista(c).get(nome) : null, u = velho;
    if (u == null) {
      ContentValues v = new ContentValues();
      v.put("_display_name", nome + ".mp4");
      v.put("mime_type", "video/mp4");
      v.put("relative_path", PASTA);
      v.put("is_pending", 1);
      u = r.insert(TODOS, v);
      if (u == null) throw new IOException("galeria recusou");
    }
    try (InputStream i = new FileInputStream(f); OutputStream o = r.openOutputStream(u, "wt")) {
      byte[] b = new byte[1 << 16];
      for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
    } catch (IOException | RuntimeException e) {
      if (velho == null) r.delete(u, null, null);
      throw new IOException(e);
    }
    ContentValues v = new ContentValues();
    if (velho == null) v.put("is_pending", 0);
    else v.put("date_modified", System.currentTimeMillis() / 1000);
    r.update(u, v, null, null);
    return u;
  }

  static String nome(Context c, Uri u) {
    try (Cursor q = c.getContentResolver().query(u, new String[] {"_display_name"}, null, null, null)) {
      return q != null && q.moveToFirst() ? q.getString(0) : "";
    }
  }
}
