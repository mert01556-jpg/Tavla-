package com.duo.kalptenkalbe;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.content.pm.ServiceInfo;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.Looper;
import android.os.Binder;
import android.os.PowerManager;
import android.os.SystemClock;
import android.util.Log;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONObject;

/**
 * DUO kapalıyken davetleri dinleyen tek hafif bağlantı. Kendi sürecinde (:zil) çalışır: WebView yüklenmez, oyun süreci kapanınca ya da donunca etkilenmez.
 *  * Uygulama öndeyken (MainActivity bağlıyken) hat kapalıdır; davetleri sayfa kendisi alır, aynı haber iki kez çıkmaz.
 *  * Boşta tek iş: birkaç dakikada bir 2 baytlık yoklama. Aralık kendini ayarlar: bağ sağlam kaldıkça uzar (en çok 20 dk), ağ sessiz bağları koparıyorsa kısalır.
 *  * Ağ yokken hiç denemez; ağ gelince sistem haber verir. Aracı yanıt vermezse bekleme 3 sn'den 15 dakikaya uzar ve sıradaki aracıya geçilir.
 *  * Firebase gelince bu sınıf ve MqttHat kalkar, Zil ile Haberci olduğu gibi kalır (docs/BILDIRIM.md).
 */
public class ZilServis extends Service implements MqttHat.Dinleyici, Zil.Cikis {
    static volatile ZilServis canli;
    private static final long DK = 60000, EN_AZ = 4 * DK, ILK = 9 * DK, EN_COK = 20 * DK; private static final int CANLI_SN = 1500, KISA = 25000; private static final String KISACA = "kisa";
    private static final long[] BEKLE = {3000, 8000, 20000, DK, 2 * DK, 5 * DK, 10 * DK, 15 * DK};
    private HandlerThread ip; private Handler el; private PowerManager.WakeLock kilit; private AlarmManager alarm; private PendingIntent nabizNiyeti; private ConnectivityManager ag;
    private final Zil zil = new Zil(this); private JSONObject ayar = new JSONObject(); private String ayarMetni = "";
    private MqttHat hat; private Network sebeke; private boolean hucresel, onde, bitti; private volatile boolean onPlanda; private int deneme, sira; private long acilis, sonIs; private String durum = "bekliyor", hata = "";
    private final long[] aralik = {ILK, ILK}, tavan = {EN_COK, EN_COK}; // [wifi, hücresel]
    private final List<String[]> bekleyen = new ArrayList<>();

    /** Gerekliyse çalıştır, değilse durdur. Her yerden çağrılabilir. */
    static boolean baslat(Context c) {
        Intent i = new Intent(c, ZilServis.class); if (!ZilAyar.gerekli(c)) { c.stopService(i); return true; }
        // Önce süresiz yol: startForegroundService, servis birkaç saniyede bildirimini göstermezse süreci çökertir (yavaş telefonda ilk açılış). Uygulama ekrandayken startService yeter.
        try { c.startService(i); } catch (RuntimeException e) { try { c.startForegroundService(i); } catch (RuntimeException x) { Log.w("DUO", "zil başlamadı: " + x.getMessage()); return false; } } return true; // Android 12+: arkadayken izin verilmeyebilir (alarmda kisa() devreye girer)
    }
    /** Telefon servisi öldürmüş, alarmdan da yeniden başlatılamıyor (Android 12+). Bağlanmak (bind) yasak değildir: alarm yayını açık tutulurken bir kez bağlan, saklı davetleri al, kapan; sonraki alarmda yine. Uygulama açılınca ya da telefon yeniden başlayınca sürekli hâline döner. */
    static void kisa(Context c, BroadcastReceiver.PendingResult p) {
        planla(c, ILK); ServiceConnection b = new ServiceConnection() { @Override public void onServiceConnected(ComponentName n, IBinder i) { } @Override public void onServiceDisconnected(ComponentName n) { } }; Handler h = new Handler(Looper.getMainLooper());
        boolean oldu = false; try { oldu = c.bindService(new Intent(c, ZilServis.class).setAction(KISACA), b, Context.BIND_AUTO_CREATE); } catch (RuntimeException e) { Log.w("DUO", "kısa bağ: " + e.getMessage()); }
        if (!oldu) { p.finish(); return; } h.postDelayed(() -> { try { c.unbindService(b); } catch (RuntimeException ignored) { } h.postDelayed(p::finish, 700); }, KISA);
    }
    private static PendingIntent nabizNiyeti(Context c) { return PendingIntent.getBroadcast(c, 0, new Intent(c, ZilAlici.class).setAction(ZilAlici.NABIZ), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
    private static void planla(Context c, long ms) { try { ((AlarmManager) c.getSystemService(ALARM_SERVICE)).setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + ms, nabizNiyeti(c)); } catch (RuntimeException ignored) { } }

    private boolean onPlan() {
        try { if (Build.VERSION.SDK_INT >= 34) startForeground(Haberci.SERVIS, Haberci.servis(this), ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(Haberci.SERVIS, Haberci.servis(this)); return true; }
        catch (RuntimeException e) { Log.w("DUO", "zil ön plana geçemedi: " + e.getMessage()); return false; }
    }
    @Override public void onCreate() {
        super.onCreate(); onPlanda = onPlan(); canli = this; ip = new HandlerThread("zil"); ip.start(); el = new Handler(ip.getLooper()); alarm = (AlarmManager) getSystemService(ALARM_SERVICE);
        kilit = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "duo:zil"); kilit.setReferenceCounted(false);
        nabizNiyeti = nabizNiyeti(this);
        ag = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        el.post(() -> { String[] g = ZilAyar.oku(this, "zil-gor").split("\n"); zil.gorulenler(java.util.Arrays.asList(g)); JSONObject d = ZilAyar.nesne(ZilAyar.oku(this, "zil-durum.json")); for (int i = 0; i < 2; i++) { long v = d.optLong("aralik" + i); if (v >= EN_AZ && v <= EN_COK) aralik[i] = v; } sira = d.optInt("sira"); });
        try { ag.registerDefaultNetworkCallback(sebekeDinle, el); } catch (RuntimeException e) { hata = String.valueOf(e.getMessage()); }
    }
    @Override public int onStartCommand(Intent i, int f, int no) {
        onPlanda = onPlan(); el.post(this::yukle); if (onPlanda) return START_STICKY;
        // başladı ama ön plana geçemedi: bir kez bağlan, kapan, sonra yeniden bak
        el.postDelayed(() -> { if (!onPlanda && !onde) stopSelf(no); }, KISA); return START_NOT_STICKY;
    }
    private final IBinder bag = new Binder();
    @Override public IBinder onBind(Intent i) { if (KISACA.equals(i.getAction())) el.post(() -> { if (hat == null) yukle(); }); else el.post(() -> { onde = true; uyu("onde"); }); return bag; }
    @Override public void onRebind(Intent i) { onBind(i); }
    @Override public boolean onUnbind(Intent i) { if (KISACA.equals(i.getAction())) return true; kilit.acquire(6000); /* çoğu zaman ekran kapandığı için çağrılır: kilitsiz, işlemci bağlanamadan uyur ve davetler telefon uyanana dek gelmez */ el.post(() -> onde = false); el.postDelayed(() -> { if (!onde) yukle(); }, 1200); return true; } // kısa sekme değişiminde boşuna bağlanma
    @Override public void onDestroy() {
        canli = null; try { ag.unregisterNetworkCallback(sebekeDinle); } catch (RuntimeException ignored) { }
        el.post(() -> { bitti = true; uyu("kapali"); if (!onPlanda && ZilAyar.gerekli(this)) planla(ILK); if (kilit.isHeld()) kilit.release(); }); ip.quitSafely(); super.onDestroy();
    }
    @Override public void onTaskRemoved(Intent i) { el.post(() -> planla(DK)); } // bazı telefonlar “son kullanılanlar”dan atınca servisi de öldürür: bir dakika sonra kendini yoklasın

    // ---------- bağlantı (hepsi “zil” iş parçacığında) ----------
    private void yukle() {
        String s = ZilAyar.oku(this, "zil.json"); boolean degisti = !s.equals(ayarMetni); if (degisti) { kilit.acquire(15000); ayarMetni = s; ayar = ZilAyar.nesne(s); List<String> eski = zil.konular(); zil.kisiler(ZilAyar.kisiler(this, ayar)); degisti = !eski.equals(zil.konular()); }
        if (!ZilAyar.gerekli(this)) { uyu("kapali"); stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); return; }
        if (onde) return; if (hat == null || degisti || !hat.hazir()) { deneme = 0; baglan(); }
    }
    private void uyu(String neden) { if (hat != null) { hat.kapat(); hat = null; } alarm.cancel(nabizNiyeti); el.removeCallbacksAndMessages(DENE); durum = neden; durumYaz(); if (kilit.isHeld()) kilit.release(); }
    private static final Object DENE = new Object();
    private void sonraDene(long ms) { el.removeCallbacksAndMessages(DENE); el.postAtTime(() -> { if (hat == null || !hat.hazir()) baglan(); }, DENE, SystemClock.uptimeMillis() + ms); planla(Math.max(ms, 5000)); /* uykuda Handler durur; alarm uyandırır */ }
    private void baglan() {
        if (onde || bitti) return; el.removeCallbacksAndMessages(DENE); if (hat != null) { hat.kapat(); hat = null; } List<String> l = ZilAyar.aracilar(ayar), k = zil.konular(); if (l.isEmpty() || k.isEmpty()) return; if (sebeke == null) { durum = "agyok"; durumYaz(); planla(15 * DK); return; }
        kilit.acquire(35000); acilis = 0; MqttHat h = hat = new MqttHat(l.get(sira % l.size()), CANLI_SN, k, this); h.baslat(); planla(DK); el.postDelayed(() -> { if (hat == h && !h.hazir()) h.kes(); }, 32000);
    }
    private void planla(long ms) { planla(this, ms); }
    private int tasima() { return hucresel ? 1 : 0; }

    /** Alarm çaldı: bağ sağlam mı bak, değilse yeniden kur */
    void nabiz() {
        kilit.acquire(16000); el.post(() -> {
            if (onde || bitti) { if (kilit.isHeld()) kilit.release(); return; } MqttHat h = hat; if (h == null || !h.hazir()) { baglan(); return; }
            long t = System.nanoTime(), bosta = SystemClock.elapsedRealtime() - sonIs; h.yokla(); el.postDelayed(() -> bak(h, t, bosta, 0), 900);
        });
    }
    private void bak(MqttHat h, long t, long bosta, int n) {
        if (hat != h) return; int g = tasima();
        if (h.duyulan() - t > 0) { sonIs = SystemClock.elapsedRealtime(); if (bosta >= aralik[g] - 30000) aralik[g] = Math.min(tavan[g], aralik[g] + 2 * DK); planla(aralik[g]); durumYaz(); if (kilit.isHeld()) kilit.release(); return; }
        if (n < 5) { el.postDelayed(() -> bak(h, t, bosta, n + 1), 2200); return; }
        kisalt(bosta); hata = "yoklama yanıtsız"; h.kapat(); hat = null; deneme = 0; baglan(); // ağ bu kadar sessizliği kaldırmıyor: sessizce ölmüş, hemen yenisi (saklı davetler gelir)
    }
    private void kisalt(long bosta) { int g = tasima(); if (bosta < 3 * DK) return; tavan[g] = Math.max(EN_AZ, bosta * 8 / 10); aralik[g] = Math.max(EN_AZ, Math.min(aralik[g], tavan[g])); }

    @Override public void acildi(MqttHat h) { el.post(() -> {
        if (hat != h) return; acilis = sonIs = SystemClock.elapsedRealtime(); durum = "bagli"; hata = ""; durumYaz(); planla(aralik[tasima()]); long t = simdi(); for (String[] b : bekleyen) if (t - Long.parseLong(b[2]) < 3 * DK) h.yayinla(b[0], b[1], false); bekleyen.clear();
        el.postDelayed(() -> { if (hat == h && kilit.isHeld()) kilit.release(); }, 4000); // saklı davetler bu arada gelir
    }); }
    @Override public void kapandi(MqttHat h, String neden) { kilit.acquire(8000); el.post(() -> {
        if (hat != h) return; hat = null; long t = SystemClock.elapsedRealtime(); hata = neden; durum = sebeke == null ? "agyok" : "bekliyor"; Network n = sebeke; long bosta = t - sonIs; if (acilis > 0 && n != null) el.postDelayed(() -> { if (n.equals(sebeke)) { kisalt(bosta); durumYaz(); } }, 2500); /* ağ değiştiği için koptuysa sayılmaz */ if (acilis > 0 && t - acilis > DK) deneme = 0; else { deneme++; sira++; } durumYaz();
        if (sebeke != null) { long b = BEKLE[Math.min(BEKLE.length - 1, deneme)]; sonraDene(b + (long) (Math.random() * b * .3)); }
    }); }
    @Override public void geldi(MqttHat h, String konu, String govde) { kilit.acquire(12000); el.post(() -> { sonIs = SystemClock.elapsedRealtime(); if (zil.duy(konu, govde)) ZilAyar.yaz(this, "zil-gor", String.join("\n", zil.gorulenler())); }); }

    private final ConnectivityManager.NetworkCallback sebekeDinle = new ConnectivityManager.NetworkCallback() {
        @Override public void onAvailable(Network n) { boolean yeni = !n.equals(sebeke); sebeke = n; NetworkCapabilities y = ag.getNetworkCapabilities(n); hucresel = y != null && y.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR); if (!onde && (yeni || hat == null)) { deneme = 0; if (!ayarMetni.isEmpty()) baglan(); } }
        @Override public void onLost(Network n) { if (!n.equals(sebeke)) return; sebeke = null; if (onde) return; if (hat != null) { hat.kapat(); hat = null; } el.removeCallbacksAndMessages(DENE); durum = "agyok"; durumYaz(); planla(30 * DK); }
        @Override public void onBlockedStatusChanged(Network n, boolean engel) { if (!n.equals(sebeke)) return; if (engel) { if (hat != null) { hat.kapat(); hat = null; } durum = "engelli"; durumYaz(); } else if (hat == null && !onde && !ayarMetni.isEmpty()) { deneme = 0; baglan(); } }
    };
    private void durumYaz() { try { ZilAyar.yaz(this, "zil-durum.json", new JSONObject().put("durum", durum).put("at", simdi()).put("hata", hata).put("sira", sira % 8).put("aralik0", aralik[0]).put("aralik1", aralik[1]).toString()); } catch (Exception ignored) { } }

    // ---------- bildirimdeki “Şimdi değil” ----------
    void sonra(String defter, String id) { kilit.acquire(8000); el.post(() -> { Zil.Kisi k = zil.kisi(defter); if (k != null) zil.cevapla(k, "sonra", id, null); if (!onde && hat == null) baglan(); }); }

    // ---------- Zil.Cikis ----------
    @Override public boolean goster(String tur, Zil.Kisi k, JSONObject m) { return Haberci.goster(this, tur, k, m, ayar.optJSONObject("oyunlar")); }
    @Override public void kaldir(String tur, Zil.Kisi k) { Haberci.kaldir(this, tur, k.defter); }
    @Override public void sakla(Zil.Kisi k, JSONObject m) { ZilAyar.gelenYaz(this, k.defter, m); }
    @Override public void yayinla(String konu, String govde, boolean sakli) { if ((hat == null || !hat.yayinla(konu, govde, sakli)) && !sakli) bekleyen.add(new String[]{konu, govde, String.valueOf(simdi())}); }
    @Override public boolean acik() { return Haberci.kanalAcik(this, Haberci.DAVET); }
    @Override public long simdi() { return System.currentTimeMillis(); }
}
