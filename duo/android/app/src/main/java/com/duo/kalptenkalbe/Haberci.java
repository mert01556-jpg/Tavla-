package com.duo.kalptenkalbe;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Person;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Shader;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.service.notification.StatusBarNotification;
import java.io.File;
import java.io.InputStream;
import org.json.JSONArray;
import org.json.JSONObject;

/** Bildirimleri çizer ve kaldırır. Kimin yolladığını bilmez. Etiket (tag): "<tür>:<defter>" → aynı kişiden aynı türde tek bildirim durur, yenisi eskisinin yerine geçer. */
final class Haberci {
    static final String DAVET = "davet", MESAJ = "mesaj", HAT = "hat";
    static final int NO = 21, OZET = 22, SERVIS = 7;
    static final String SONRA = "com.duo.kalptenkalbe.ZIL_SONRA";

    static NotificationManager yonetici(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }

    static void kanallar(Context c) {
        NotificationManager n = yonetici(c); AudioAttributes ses = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        NotificationChannel d = new NotificationChannel(DAVET, "Oyun davetleri", NotificationManager.IMPORTANCE_HIGH); d.setDescription("Biri seni oyuna çağırınca ekranın üstünde belirir."); d.enableVibration(true); d.setVibrationPattern(new long[]{0, 60, 90, 45, 420, 60, 90, 45}); d.enableLights(true); d.setLightColor(0xFFFF8FC4); d.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.davet), ses);
        NotificationChannel m = new NotificationChannel(MESAJ, "Mesajlar", NotificationManager.IMPORTANCE_DEFAULT); m.setDescription("Sen DUO’da değilken yazılan mesajlar ve kaçırdığın davetler."); m.enableVibration(true); m.setVibrationPattern(new long[]{0, 35, 80, 35});
        NotificationChannel h = new NotificationChannel(HAT, "Kapalıyken haber ver", NotificationManager.IMPORTANCE_MIN); h.setDescription("Sessizdir. DUO kapalıyken davetleri dinlediğini gösterir. İstersen yalnız bunu kapatabilirsin, davetler yine gelir."); h.setShowBadge(false); h.setSound(null, null);
        n.createNotificationChannel(d); n.createNotificationChannel(m); n.createNotificationChannel(h);
    }
    static boolean acik(Context c) { return yonetici(c).areNotificationsEnabled(); }
    static boolean kanalAcik(Context c, String k) { NotificationChannel x = yonetici(c).getNotificationChannel(k); return acik(c) && (x == null || x.getImportance() != NotificationManager.IMPORTANCE_NONE); }

    // ---------- resimler ----------
    private static Bitmap varlik(Context c, String yol, int en) {
        if (yol == null || yol.isEmpty() || yol.contains("..")) return null; BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true;
        try { try (InputStream i = c.getAssets().open("www/" + yol)) { BitmapFactory.decodeStream(i, null, o); } o.inSampleSize = 1; while (o.outWidth / (o.inSampleSize * 2) >= en) o.inSampleSize *= 2; o.inJustDecodeBounds = false; try (InputStream i = c.getAssets().open("www/" + yol)) { return BitmapFactory.decodeStream(i, null, o); } } catch (Exception | OutOfMemoryError e) { return null; }
    }
    /** Yuvarlak yüz: kişinin fotoğrafı ya da karakteri; yoksa adının baş harfi */
    private static Bitmap yuz(Context c, Zil.Kisi k) {
        int B = 192; Bitmap s = null, o = Bitmap.createBitmap(B, B, Bitmap.Config.ARGB_8888); String y = k.ham.optString("yuz"); if ("foto".equals(y)) { File f = ZilAyar.yuz(c, k.defter); BitmapFactory.Options q = new BitmapFactory.Options(); q.inSampleSize = 1; q.inJustDecodeBounds = true; BitmapFactory.decodeFile(f.getPath(), q); while (q.outWidth / (q.inSampleSize * 2) >= B) q.inSampleSize *= 2; q.inJustDecodeBounds = false; if (q.outWidth > 0) s = BitmapFactory.decodeFile(f.getPath(), q); } else if (y.matches("[a-z]{2,12}")) s = varlik(c, "assets/art/avatars/" + y + ".webp", B);
        Canvas t = new Canvas(o); Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG); p.setColor(renk(k)); t.drawCircle(B / 2f, B / 2f, B / 2f, p);
        if (s != null) { float z = (float) B / Math.min(s.getWidth(), s.getHeight()); Matrix m = new Matrix(); m.setScale(z, z); m.postTranslate((B - s.getWidth() * z) / 2, (B - s.getHeight() * z) / 2); BitmapShader g = new BitmapShader(s, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP); g.setLocalMatrix(m); Paint r = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG); r.setShader(g); t.drawCircle(B / 2f, B / 2f, B / 2f - 6, r); }
        else { p.setColor(0xFF1A123F); p.setTextSize(104); p.setFakeBoldText(true); p.setTextAlign(Paint.Align.CENTER); t.drawText(k.ad.isEmpty() ? "?" : k.ad.substring(0, 1).toUpperCase(new java.util.Locale("tr")), B / 2f, B / 2f + 37, p); }
        return o;
    }
    private static int renk(Zil.Kisi k) { try { return Color.parseColor(k.ham.optString("renk", "#FF8FC4")); } catch (Exception e) { return 0xFFFF8FC4; } }

    // ---------- çizim ----------
    private static Notification.Builder temel(Context c, String kanal, Zil.Kisi k, String tur, JSONObject ek) {
        return new Notification.Builder(c, kanal).setSmallIcon(R.drawable.ic_zil).setColor(renk(k)).setAutoCancel(true).setShowWhen(true).setWhen(ek.optLong("at", System.currentTimeMillis())).setContentIntent(ac(c, tur, k.defter, ek)).setGroup("duo-" + kanal).setVisibility(Notification.VISIBILITY_PRIVATE).setPublicVersion(new Notification.Builder(c, kanal).setSmallIcon(R.drawable.ic_zil).setColor(renk(k)).setContentTitle("DUO: Kalpten Kalbe").setContentText(DAVET.equals(kanal) ? "Seni çağıran biri var" : "Yeni haberin var").build());
    }
    /** Bildirime dokununca uygulama açılır; ne için açıldığı “zil” ekinde gider (ZilKopru.al) */
    static PendingIntent ac(Context c, String tur, String defter, JSONObject m) {
        Intent i = new Intent(c, MainActivity.class).setAction(Intent.ACTION_VIEW).setData(Uri.parse("duo://zil/" + tur + "/" + Uri.encode(defter))).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        try { JSONObject o = new JSONObject().put("t", tur).put("defter", defter); for (String a : new String[]{"id", "at", "exp", "game", "level"}) if (m.has(a)) o.put(a, m.get(a)); i.putExtra("zil", o.toString()); } catch (Exception ignored) { }
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    /** → gerçekten göründü mü */
    static boolean goster(Context c, String tur, Zil.Kisi k, JSONObject m, JSONObject oyunlar) {
        kanallar(c); String kanal = "davet".equals(tur) || "geliyor".equals(tur) ? DAVET : MESAJ; if (!kanalAcik(c, kanal)) return false;
        JSONObject g = oyunlar == null ? null : oyunlar.optJSONObject(m.optString("game")); String ad = k.ad, oyun = g == null ? "" : g.optString("ad"); Bitmap yuz = yuz(c, k); Notification.Builder b = temel(c, kanal, k, tur, m).setLargeIcon(yuz);
        switch (tur) {
            case "davet": {
                long kalan = Math.max(20000, m.optLong("exp") - System.currentTimeMillis()); String soz = g == null ? "DUO’da seni bekliyor. Bir dokunuşla yanına geç." : g.optString("soz", oyun + " oynamak istiyor."); Bitmap r = g == null ? null : varlik(c, g.optString("resim"), 700);
                b.setContentTitle(ad + " seni çağırıyor").setContentText(soz).setTimeoutAfter(kalan).setCategory(Notification.CATEGORY_SOCIAL);
                Intent s = new Intent(c, ZilAlici.class).setAction(SONRA).setData(Uri.parse("duo://sonra/" + Uri.encode(k.defter))).putExtra("defter", k.defter).putExtra("id", m.optString("id"));
                b.addAction(new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.ic_zil), "Katıl", ac(c, tur, k.defter, m)).build()).addAction(new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.ic_zil), "Şimdi değil", PendingIntent.getBroadcast(c, 0, s, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
                if (r != null) b.setStyle(new Notification.BigPictureStyle().bigPicture(r).setBigContentTitle(ad + " seni çağırıyor").setSummaryText(soz)); else b.setStyle(new Notification.BigTextStyle().bigText(soz)); break;
            }
            case "geliyor": b.setContentTitle(ad + " geldi!").setContentText("Çağrını gördü, DUO’da seni bekliyor. Oyuna dön, başlasın.").setTimeoutAfter(10 * 60000); break;
            case "kacan": b.setContentTitle(ad + " seni çağırmıştı").setContentText((oyun.isEmpty() ? "" : oyun + " oynayacaktınız. ") + "Belki şimdi sen onu çağırırsın."); break;
            case "deneme": b.setContentTitle("Bildirimler çalışıyor").setContentText("Biri seni çağırınca telefonun böyle haber verecek.").setTimeoutAfter(60000); break;
            default: {
                JSONArray l = m.optJSONArray("l"); int n = l == null ? 0 : l.length(); Notification.MessagingStyle s = Build.VERSION.SDK_INT >= 28 ? new Notification.MessagingStyle(new Person.Builder().setName("Sen").build()) : new Notification.MessagingStyle("Sen"); Person kisi = Build.VERSION.SDK_INT >= 28 ? new Person.Builder().setName(ad).setKey(k.defter + "-").setIcon(Icon.createWithBitmap(yuz)).build() : null; String son = "Sana yazdı";
                for (int i = 0; i < n; i++) { JSONObject x = l.optJSONObject(i); if (x == null) continue; son = kisalt(x.optString("x")); if (Build.VERSION.SDK_INT >= 28) s.addMessage(son, x.optLong("at"), kisi); else s.addMessage(son, x.optLong("at"), ad); }
                b.setContentTitle(ad).setContentText(son).setCategory(Notification.CATEGORY_MESSAGE).setNumber(Math.max(n, m.optInt("n"))); if (n > 0) b.setStyle(s);
            }
        }
        try { yonetici(c).notify(etiket(tur, k.defter), NO, b.build()); ozet(c, kanal, etiket(tur, k.defter), null); return true; } catch (Exception e) { return false; } // resim çok büyükse ya da izin o anda kaldırıldıysa
    }
    private static String kisalt(String s) { s = s.trim(); return s.length() > 300 ? s.substring(0, 299) + "…" : s; }
    private static String etiket(String tur, String defter) { return ("geliyor".equals(tur) ? "davet" : tur) + ":" + defter; }
    static void kaldir(Context c, String tur, String defter) { yonetici(c).cancel(etiket(tur, defter), NO); ozet(c, "davet".equals(tur) ? DAVET : MESAJ, null, etiket(tur, defter)); }

    /** Aynı kanalda birden çok bildirim varsa tek başlık altında toplanır; teke düşünce başlık kalkar */
    private static void ozet(Context c, String kanal, String gelen, String giden) { // sistem listesi bir an geriden gelebilir: az önce eklenen ve silinen elle sayılır
        int n = gelen == null ? 0 : 1; for (StatusBarNotification s : yonetici(c).getActiveNotifications()) if (s.getId() == NO && ("duo-" + kanal).equals(s.getNotification().getGroup()) && !s.getTag().equals(gelen) && !s.getTag().equals(giden)) n++; if (n < 2) { yonetici(c).cancel("ozet:" + kanal, OZET); return; }
        yonetici(c).notify("ozet:" + kanal, OZET, new Notification.Builder(c, kanal).setSmallIcon(R.drawable.ic_zil).setColor(0xFFFF8FC4).setGroup("duo-" + kanal).setGroupSummary(true).setGroupAlertBehavior(Notification.GROUP_ALERT_CHILDREN).setAutoCancel(true).setContentTitle("DUO").setContentText(DAVET.equals(kanal) ? "Seni çağıranlar var" : "Yeni haberlerin var").build());
    }

    /** Servisin zorunlu, sessiz bildirimi */
    static Notification servis(Context c) {
        kanallar(c); PendingIntent p = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(c, HAT).setSmallIcon(R.drawable.ic_zil).setColor(0xFFFF8FC4).setContentTitle("Seni çağıran olursa haber veririz").setContentText("DUO kapalıyken de yanındayız").setContentIntent(p).setShowWhen(false).setLocalOnly(true).setVisibility(Notification.VISIBILITY_SECRET).build();
    }
    private Haberci() { }
}
