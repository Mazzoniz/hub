package br.mazoni.hub;

import android.content.ContentUris;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.CalendarContract;
import java.util.Calendar;
import java.util.GregorianCalendar;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Só lê a agenda do celular. Criar evento passa pela tela do próprio calendário, onde a pessoa confirma. */
final class Calendario {
  private Calendario() {}

  private static long meiaNoite(String dia, int mais, TimeZone z) {
    String[] p = dia.split("-");
    Calendar c = new GregorianCalendar(z);
    c.clear();
    c.set(Integer.parseInt(p[0]), Integer.parseInt(p[1]) - 1, Integer.parseInt(p[2]) + mais);
    return c.getTimeInMillis();
  }

  static String le(Context c, String de, String ate) throws JSONException {
    TimeZone aqui = TimeZone.getDefault(), utc = TimeZone.getTimeZone("UTC");
    long a = meiaNoite(de, 0, aqui), b = meiaNoite(ate, 1, aqui), ua = meiaNoite(de, 0, utc), ub = meiaNoite(ate, 1, utc);
    Uri.Builder u = CalendarContract.Instances.CONTENT_URI.buildUpon();
    ContentUris.appendId(u, Math.min(a, ua));
    ContentUris.appendId(u, Math.max(b, ub));
    JSONArray r = new JSONArray();
    try (Cursor q = c.getContentResolver().query(u.build(), new String[] {"event_id", "title", "begin", "end", "allDay", "eventLocation", "displayColor", "calendar_displayName"}, "visible=1", null, "begin ASC")) {
      while (q != null && q.moveToNext() && r.length() < 2000) {
        long i = q.getLong(2), f = q.getLong(3);
        boolean todo = q.getInt(4) != 0;
        // dia todo é guardado em UTC: comparado na hora daqui, cairia também no dia vizinho
        if (todo ? i >= ub || f <= ua : i >= b || f <= a && i < a) continue;
        r.put(new JSONObject().put("id", q.getLong(0)).put("titulo", q.isNull(1) ? "" : q.getString(1)).put("ini", i).put("fim", f).put("diaTodo", todo)
            .put("local", q.isNull(5) ? "" : q.getString(5)).put("cor", String.format("#%06x", q.getInt(6) & 0xffffff)).put("agenda", q.isNull(7) ? "" : q.getString(7)));
      }
    }
    return r.toString();
  }

  static Intent nova(String json) throws JSONException {
    JSONObject e = new JSONObject(json);
    Intent i = new Intent(Intent.ACTION_INSERT, CalendarContract.Events.CONTENT_URI).putExtra("title", e.optString("titulo")).putExtra("description", e.optString("texto")).putExtra("allDay", e.optBoolean("diaTodo"));
    long ini = e.optLong("ini"), fim = e.optLong("fim");
    if (ini > 0) i.putExtra("beginTime", ini).putExtra("endTime", fim > ini ? fim : ini + 1800000);
    String r = e.optString("repete");
    if ("dia".equals(r)) i.putExtra("rrule", "FREQ=DAILY");
    if ("semana".equals(r)) i.putExtra("rrule", "FREQ=WEEKLY");
    return i;
  }

  static Intent abre(long id, long ini, long fim) {
    return new Intent(Intent.ACTION_VIEW, ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, id)).putExtra("beginTime", ini).putExtra("endTime", fim);
  }
}
