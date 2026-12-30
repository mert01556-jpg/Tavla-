package com.duo.kalptenkalbe;

import android.Manifest;
import android.app.Activity;
import android.app.ActivityManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.provider.Settings;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** Sayfanın bildirim köprüsü (window.DuoZil; js/core/bildirim.js kullanır). Uygulama öndeyken servise bağlı kalır: servis bunu görünce susar. */
final class ZilKopru {
    static final int IZIN = 13;
    interface Js { void calistir(String kod); }
    private final Activity a; private final Js js; private boolean bagli, onde; private String acilis;
    ZilKopru(Activity a, Js js) { this.a = a; this.js = js; }
    private SharedPreferences not() { return a.getSharedPreferences("zil", Context.MODE_PRIVATE); }

    // ---------- yaşam ----------
    private final ServiceConnection bag = new ServiceConnection() { @Override public void onServiceConnected(ComponentName n, IBinder b) { } @Override public void onServiceDisconnected(ComponentName n) { } };
    void one() { onde = true; Haberci.kanallar(a); duzenle(); js.calistir("window.__duoZil&&__duoZil('don')"); /* sistem ayarından dönülmüş olabilir */ }
    void arkaya() { onde = false; birak(); }
    private void birak() { if (bagli) try { a.unbindService(bag); } catch (RuntimeException ignored) { } bagli = false; }
    private void duzenle() { ZilServis.baslat(a); boolean g = ZilAyar.gerekli(a); if (g && onde && !bagli) try { bagli = a.bindService(new Intent(a, ZilServis.class), bag, Context.BIND_AUTO_CREATE); } catch (RuntimeException ignored) { } else if (!g) birak(); }

    /** Bildirime dokunularak mı açıldı? Ek bir kez alınır; “son kullanılanlar”dan dönüşte aynı davet yeniden işlenmez. → kısa açılış gerekir mi */
    boolean niyet(Intent i) {
        String s = i == null ? null : i.getStringExtra("zil"); if (s == null) return false; i.removeExtra("zil"); if ((i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return false;
        JSONObject o = ZilAyar.nesne(s); if (o.length() == 0) return false; synchronized (this) { acilis = s; } js.calistir("window.__duoZil&&__duoZil('ac')"); return true;
    }
    void izinSonucu(String[] p, int[] g) {
        for (int i = 0; i < p.length && i < g.length; i++) if (Manifest.permission.POST_NOTIFICATIONS.equals(p[i]) && g[i] != PackageManager.PERMISSION_GRANTED) { int n = not().getInt("soruldu", 0) + 1; not().edit().putInt("soruldu", n).putBoolean("kapali", n > 1 && !a.shouldShowRequestPermissionRationale(p[i])).apply(); }
        duzenle(); js.calistir("window.__duoZil&&__duoZil('izin')");
    }

    // ---------- JS ----------
    /** Kişiler, aracılar, oyun adları ve “kapalıyken de haber ver” (biçim: ZilAyar) */
    @JavascriptInterface public void ayar(String json) { JSONObject eski = ZilAyar.ayar(a); ZilAyar.yaz(a, "zil.json", json); ZilAyar.ayikla(a, eski, ZilAyar.nesne(json)); a.runOnUiThread(() -> { if (!a.isDestroyed()) duzenle(); }); }
    @JavascriptInterface public void yuz(String defter, String dataUrl) { try { ZilAyar.yuzYaz(a, defter, Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), Base64.DEFAULT)); } catch (Exception ignored) { } }
    /** {acilis: dokunulan bildirim ya da null, gelen: [{defter, m}]} — alınan silinir */
    @JavascriptInterface public String al() { String s; synchronized (this) { s = acilis; acilis = null; } try { return new JSONObject().put("acilis", s == null ? JSONObject.NULL : ZilAyar.nesne(s)).put("gelen", ZilAyar.gelenAl(a)).toString(); } catch (Exception e) { return "{\"gelen\":[]}"; } }
    /** Yanıtlanan ya da okunan bildirimi kaldır. tur: davet | mesaj | kacan */
    @JavascriptInterface public void sil(String tur, String defter) { Haberci.kaldir(a, tur, defter); }
    /** Servis kapalıyken sayfa arkada hâlâ uyanıksa kendi gösterir (servis varsa gerek yok) */
    @JavascriptInterface public boolean goster(String tur, String defter, String json) { JSONObject y = ZilAyar.ayar(a); JSONArray l = y.optJSONArray("kisiler"); for (int i = 0; l != null && i < l.length(); i++) { JSONObject o = l.optJSONObject(i); if (o != null && o.optString("defter").equals(defter)) return Haberci.goster(a, tur, new Zil.Kisi(defter, o.optString("ad", "Partnerin"), "A", null, o), ZilAyar.nesne(json), y.optJSONObject("oyunlar")); } return false; }
    /** izin: granted | prompt | denied (denied: sistem penceresi artık açılmıyor, ayarlardan açılır) */
    @JavascriptInterface public String durum() {
        boolean var = Build.VERSION.SDK_INT < 33 || a.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED, acik = Haberci.acik(a); PowerManager p = (PowerManager) a.getSystemService(Context.POWER_SERVICE); ActivityManager m = (ActivityManager) a.getSystemService(Context.ACTIVITY_SERVICE);
        try { return new JSONObject().put("izin", acik ? "granted" : var || not().getBoolean("kapali", false) ? "denied" : "prompt").put("davet", Haberci.kanalAcik(a, Haberci.DAVET)).put("mesaj", Haberci.kanalAcik(a, Haberci.MESAJ)).put("marka", marka()).put("pil", p.isIgnoringBatteryOptimizations(a.getPackageName())).put("kisitli", Build.VERSION.SDK_INT >= 28 && m.isBackgroundRestricted()).put("servis", ZilAyar.gerekli(a)).put("hat", ZilAyar.nesne(ZilAyar.oku(a, "zil-durum.json"))).toString(); } catch (Exception e) { return "{}"; }
    }
    @JavascriptInterface public void izin() { a.runOnUiThread(() -> { if (a.isDestroyed()) return; if (Build.VERSION.SDK_INT >= 33 && a.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) a.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, IZIN); else izinSonucu(new String[0], new int[0]); }); }
    /** Bu telefonda örnek bildirim → göründü mü */
    @JavascriptInterface public boolean dene(String defter, String ad, String renk, String yuz) { try { return Haberci.goster(a, "deneme", new Zil.Kisi(defter, ad, "A", null, new JSONObject().put("renk", renk).put("yuz", yuz)), new JSONObject(), null); } catch (Exception e) { return false; } }

    private static String marka() { String m = (Build.MANUFACTURER + " " + Build.BRAND).toLowerCase(Locale.ROOT); for (String[] x : MARKA) if (m.contains(x[0])) return x[1]; return ""; }
    private static final String[][] MARKA = {{"xiaomi", "xiaomi"}, {"redmi", "xiaomi"}, {"poco", "xiaomi"}, {"samsung", "samsung"}, {"honor", "honor"}, {"huawei", "huawei"}, {"oppo", "oppo"}, {"realme", "oppo"}, {"oneplus", "oppo"}, {"vivo", "vivo"}, {"iqoo", "vivo"}};
    /** Markanın kendi “arkada çalışsın” sayfaları. Sürümden sürüme değişir: açılmayan atlanır, hiçbiri yoksa uygulama bilgisi açılır. */
    private static final String[][] SAYFA = {
        {"xiaomi", "com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
        {"samsung", "com.samsung.android.lool", "com.samsung.android.sm.ui.battery.BatteryActivity"}, {"samsung", "com.samsung.android.lool", "com.samsung.android.sm.battery.ui.BatteryActivity"},
        {"huawei", "com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"}, {"huawei", "com.huawei.systemmanager", "com.huawei.systemmanager.appcontrol.activity.StartupAppControlActivity"},
        {"honor", "com.hihonor.systemmanager", "com.hihonor.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
        {"oppo", "com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity"}, {"oppo", "com.oplus.battery", "com.oplus.startupapp.view.StartupAppListActivity"},
        {"vivo", "com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
    };
    /** hangi: bildirim | davet | mesaj | hat (kanal sayfaları) | marka | pil */
    @JavascriptInterface public void ac(String hangi) { a.runOnUiThread(() -> {
        Intent bilgi = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", a.getPackageName(), null)); if ("marka".equals(hangi)) { String m = marka(); for (String[] s : SAYFA) if (s[0].equals(m) && git(new Intent().setComponent(new ComponentName(s[1], s[2])))) return; git(bilgi); return; }
        if ("pil".equals(hangi)) { if (!git(bilgi)) git(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); return; }
        Intent i = "bildirim".equals(hangi) ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS) : new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_CHANNEL_ID, hangi); if (!git(i.putExtra(Settings.EXTRA_APP_PACKAGE, a.getPackageName()))) git(bilgi);
    }); }
    private boolean git(Intent i) { try { a.startActivity(i); return true; } catch (RuntimeException e) { return false; } }
}
