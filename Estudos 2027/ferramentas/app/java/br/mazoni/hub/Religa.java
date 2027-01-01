package br.mazoni.hub;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** O Android esquece os alarmes quando desliga, atualiza o app ou muda a hora: marca todos de novo. */
public class Religa extends BroadcastReceiver {
  @Override
  public void onReceive(Context c, Intent i) {
    Aviso.todos(c);
  }
}
