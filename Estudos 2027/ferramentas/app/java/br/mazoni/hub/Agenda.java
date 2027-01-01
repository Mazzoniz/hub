package br.mazoni.hub;

import java.util.Calendar;
import java.util.GregorianCalendar;

/** Contas dos lembretes, sem nada do Android, para poderem ser testadas no computador. */
final class Agenda {
  private Agenda() {}

  /** Próxima vez que o lembrete toca depois de agora, ou 0 se não toca mais. Sem hora, toca às 9h. */
  static long proxima(String dia, String hora, String repete, long agora) {
    try {
      String[] d = dia.split("-"), h = (hora == null || hora.isEmpty() ? "09:00" : hora).split(":");
      Calendar c = new GregorianCalendar(Integer.parseInt(d[0]), Integer.parseInt(d[1]) - 1, Integer.parseInt(d[2]),
          Integer.parseInt(h[0]), Integer.parseInt(h[1]), 0);
      int passo = "dia".equals(repete) ? 1 : "semana".equals(repete) ? 7 : 0;
      if (passo == 0) return c.getTimeInMillis() > agora ? c.getTimeInMillis() : 0;
      long dias = (agora - c.getTimeInMillis()) / 86400000L - passo;
      if (dias > 0) c.add(Calendar.DATE, (int) (dias / passo * passo));
      while (c.getTimeInMillis() <= agora) c.add(Calendar.DATE, passo);
      return c.getTimeInMillis();
    } catch (RuntimeException e) {
      return 0;
    }
  }

  /** Trecho pedido de um arquivo ("bytes=10-20"), como {inicio, fim}, ou null se for o arquivo todo. */
  static int[] trecho(String range, int total) {
    if (range == null || !range.startsWith("bytes=") || range.contains(",")) return null;
    try {
      String[] p = range.substring(6).split("-", -1);
      int a, b;
      if (p[0].isEmpty()) { a = Math.max(0, total - Integer.parseInt(p[1])); b = total - 1; }
      else { a = Integer.parseInt(p[0]); b = p[1].isEmpty() ? total - 1 : Math.min(total - 1, Integer.parseInt(p[1])); }
      return a < 0 || a > b ? null : new int[] {a, b};
    } catch (RuntimeException e) {
      return null;
    }
  }

  static String tipo(String f) {
    String e = f.substring(f.lastIndexOf('.') + 1);
    switch (e) {
      case "html": return "text/html";
      case "js": return "text/javascript";
      case "css": return "text/css";
      case "json": return "application/json";
      case "svg": return "image/svg+xml";
      case "webp": return "image/webp";
      case "jpg": return "image/jpeg";
      case "png": return "image/png";
      case "mp3": return "audio/mpeg";
      case "m4a": return "audio/mp4";
      case "woff2": return "font/woff2";
      case "txt": return "text/plain";
      default: return "application/octet-stream";
    }
  }
}
