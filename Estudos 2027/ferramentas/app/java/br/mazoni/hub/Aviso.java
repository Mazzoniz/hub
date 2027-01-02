package br.mazoni.hub;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Toca os lembretes do HUB na hora marcada, mesmo com o app fechado. */
public class Aviso extends BroadcastReceiver {
  static final String LISTA = "lembretes.json";

  private static PendingIntent alarme(Context c, String id) {
    Intent i = new Intent(c, Aviso.class).setData(Uri.fromParts("lembrete", id, null));
    return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  /** Aviso de uma vez só, como o fim do Pomodoro. Não volta se o celular for desligado no meio. */
  private static PendingIntent unico(Context c, String id, String titulo, String texto, String tela) {
    Intent i = new Intent(c, Aviso.class).setData(Uri.fromParts("unico", id, null)).putExtra("titulo", titulo).putExtra("texto", texto).putExtra("tela", tela);
    return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  static void marcaUnico(Context c, String id, long quando, String titulo, String texto, String tela) {
    acorda(c, quando, unico(c, id, titulo, texto, tela));
  }

  static void tiraUnico(Context c, String id) {
    ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(unico(c, id, "", "", ""));
    ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(id, 1);
  }

  private static JSONArray lista(Context c) {
    String t = Guarda.le(c, LISTA);
    try {
      return t == null ? new JSONArray() : new JSONArray(t);
    } catch (JSONException e) {
      return new JSONArray();
    }
  }

  static synchronized void troca(Context c, String nova) throws JSONException {
    JSONArray n = new JSONArray(nova), v = lista(c);
    AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    for (int i = 0; i < v.length(); i++) a.cancel(alarme(c, v.getJSONObject(i).getString("id")));
    Guarda.grava(c, LISTA, nova);
    for (int i = 0; i < n.length(); i++) marca(c, n.getJSONObject(i));
  }

  static void todos(Context c) {
    JSONArray l = lista(c);
    for (int i = 0; i < l.length(); i++) if (l.optJSONObject(i) != null) marca(c, l.optJSONObject(i));
  }

  private static void marca(Context c, JSONObject l) {
    long t = Agenda.proxima(l.optString("dia"), l.optString("hora"), l.optString("repete"), System.currentTimeMillis());
    if (t == 0) return;
    acorda(c, t, alarme(c, l.optString("id")));
  }

  private static void acorda(Context c, long t, PendingIntent p) {
    AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    if (Build.VERSION.SDK_INT >= 31 && !a.canScheduleExactAlarms()) a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
    else a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
  }

  @Override
  public void onReceive(Context c, Intent i) {
    if (i.getData() == null) return;
    String id = i.getData().getSchemeSpecificPart();
    if ("unico".equals(i.getData().getScheme())) {
      mostra(c, id, i.getStringExtra("titulo"), i.getStringExtra("texto"), i.getStringExtra("tela"));
      return;
    }
    JSONArray l = lista(c);
    for (int k = 0; k < l.length(); k++) {
      JSONObject x = l.optJSONObject(k);
      if (x == null || !id.equals(x.optString("id"))) continue;
      // o dia já tem vídeo: fica quieto e volta amanhã
      if (!"ano".equals(id) || !Videos.lista(c).containsKey(Videos.hoje()))
        mostra(c, id, x.optString("texto"), x.optString("sub", "Lembrete do HUB"), x.optString("tela", "lembretes"));
      marca(c, x);
    }
  }

  private static void mostra(Context c, String id, String titulo, String texto, String tela) {
    NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    m.createNotificationChannel(new NotificationChannel("lembretes", "Lembretes", NotificationManager.IMPORTANCE_HIGH));
    Intent abre = new Intent(c, Tela.class).putExtra("tela", tela).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    m.notify(id, 1, new Notification.Builder(c, "lembretes")
        .setSmallIcon(R.drawable.aviso).setColor(0xff2f8f6e)
        .setContentTitle(titulo).setContentText(texto)
        .setAutoCancel(true).setCategory(Notification.CATEGORY_REMINDER)
        .setContentIntent(PendingIntent.getActivity(c, String.valueOf(tela).hashCode(), abre, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
        .build());
  }
}
