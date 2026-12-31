package com.duo.kalptenkalbe;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Servisi uyandıran küçük olaylar: telefon açıldı, uygulama güncellendi, nabız alarmı, bildirimdeki “Şimdi değil”. Servisle aynı süreçte (:zil) çalışır. */
public class ZilAlici extends BroadcastReceiver {
    static final String NABIZ = "com.duo.kalptenkalbe.ZIL_NABIZ";
    @Override public void onReceive(Context c, Intent i) {
        String a = i.getAction(); ZilServis s = ZilServis.canli;
        if (Haberci.SONRA.equals(a)) { String d = String.valueOf(i.getStringExtra("defter")); Haberci.kaldir(c, "davet", d); if (s != null) s.sonra(d, String.valueOf(i.getStringExtra("id"))); else ZilServis.baslat(c); return; }
        if (NABIZ.equals(a) && s != null) s.nabiz(); else if (!ZilServis.baslat(c) && NABIZ.equals(a)) ZilServis.kisa(c.getApplicationContext(), goAsync()); // alarm geldi ama servis yok: sistem öldürmüş, yeniden dene
    }
}
