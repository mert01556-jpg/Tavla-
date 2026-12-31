package com.duo.kalptenkalbe;

import android.content.Context;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Bildirim ayarları ve iki süreç (uygulama ve :zil) arasındaki küçük dosyalar. Hepsi noBackupFilesDir altında: eşleşme sırları Google yedeğine gitmez.
 *   zil.json     uygulama yazar: {acik, aracilar, kisiler:[{defter, gizli, yan, ad, renk, yuz}], oyunlar:{id:{ad, soz, resim}}}
 *   zil-oda.json servis yazar: türetilmiş anahtarlar   zil-durum.json  servis yazar: bağlantı durumu   zil-gor  işlenmiş ileti kimlikleri
 *   zil-gelen/   uygulama kapalıyken gelen sohbet kayıtları; uygulama açılınca alır ve siler      zil-yuz-…   kişilerin fotoğrafları
 */
final class ZilAyar {
    private static File yer(Context c, String ad) { return new File(c.getNoBackupFilesDir(), ad); }
    static String oku(Context c, String ad) { return metin(yer(c, ad)); }
    private static String metin(File f) { try (InputStream i = new FileInputStream(f); ByteArrayOutputStream o = new ByteArrayOutputStream()) { byte[] b = new byte[8192]; for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n); return new String(o.toByteArray(), StandardCharsets.UTF_8); } catch (Exception e) { return ""; } }
    static void yaz(Context c, String ad, String s) { ham(yer(c, ad), s.getBytes(StandardCharsets.UTF_8)); }
    /** Yarım dosya hiçbir an okunmaz: yanına yazılır, sonra adı değişir (öbür süreç de okuyor olabilir) */
    private static boolean ham(File f, byte[] b) { File t = new File(f.getParentFile(), "." + f.getName() + "." + android.os.Process.myPid() + "." + System.nanoTime()); try (FileOutputStream o = new FileOutputStream(t)) { o.write(b); o.getFD().sync(); } catch (Exception e) { t.delete(); return false; } if (t.renameTo(f)) return true; t.delete(); return false; }
    static JSONObject nesne(String s) { try { return new JSONObject(s); } catch (Exception e) { return new JSONObject(); } }
    static JSONObject ayar(Context c) { return nesne(oku(c, "zil.json")); }

    /** Uygulama kapalıyken dinlemek gerekiyor mu: ayar açık, en az bir kişi bağlı, bildirimler kapatılmamış */
    static boolean gerekli(Context c) { JSONObject a = ayar(c); JSONArray k = a.optJSONArray("kisiler"); return a.optBoolean("acik") && k != null && k.length() > 0 && Haberci.acik(c); }

    static List<String> aracilar(JSONObject a) { List<String> l = new ArrayList<>(); JSONArray j = a.optJSONArray("aracilar"); if (j != null) for (int i = 0; i < j.length(); i++) { String s = j.optString(i); if (s.startsWith("wss://") || s.startsWith("ws://")) l.add(s); } return l; }

    /** Kişiler, anahtarlarıyla. Türetme bir kez yapılır. */
    static List<Zil.Kisi> kisiler(Context c, JSONObject a) {
        List<Zil.Kisi> l = new ArrayList<>(); JSONArray k = a.optJSONArray("kisiler"); if (k == null) return l; JSONObject eski = nesne(oku(c, "zil-oda.json")), yeni = new JSONObject(); boolean degisti = false;
        for (int i = 0; i < k.length(); i++) try {
            JSONObject o = k.getJSONObject(i); String g = o.getString("gizli"), h = Muhur.onalti(java.security.MessageDigest.getInstance("SHA-256").digest(g.getBytes(StandardCharsets.UTF_8))).substring(0, 24); JSONArray v = eski.optJSONArray(h); Muhur m;
            if (v != null) m = new Muhur(java.util.Base64.getDecoder().decode(v.getString(0)), v.getString(1)); else { m = Muhur.turet(g); v = new JSONArray().put(java.util.Base64.getEncoder().encodeToString(m.ham())).put(m.konu); degisti = true; }
            yeni.put(h, v); l.add(new Zil.Kisi(o.optString("defter"), o.optString("ad", "Partnerin"), o.optString("yan", "A"), m, o));
        } catch (Exception ignored) { }
        if (degisti || yeni.length() != eski.length()) yaz(c, "zil-oda.json", yeni.toString()); return l;
    }

    // ---------- kişi fotoğrafı ----------
    private static String yuzAdi(String defter) { return "zil-yuz-" + defter.replaceAll("[^\\w]", "_"); }
    static void yuzYaz(Context c, String defter, byte[] b) { ham(yer(c, yuzAdi(defter)), b); }
    static File yuz(Context c, String defter) { return yer(c, yuzAdi(defter)); }
    /** Listeden çıkan kişilerden bu telefonda bir şey kalmasın: fotoğrafı, işlenmemiş mesajları ve bildirimleri silinir */
    static void ayikla(Context c, JSONObject eski, JSONObject yeni) {
        JSONArray e = eski.optJSONArray("kisiler"), y = yeni.optJSONArray("kisiler"); if (e == null) return; java.util.Set<String> kalan = new java.util.HashSet<>(); for (int i = 0; y != null && i < y.length(); i++) kalan.add(y.optJSONObject(i) == null ? "" : y.optJSONObject(i).optString("defter"));
        for (int i = 0; i < e.length(); i++) { JSONObject o = e.optJSONObject(i); if (o == null || kalan.contains(o.optString("defter"))) continue; String d = o.optString("defter"); yuz(c, d).delete(); for (String t : new String[]{"davet", "mesaj", "kacan"}) Haberci.kaldir(c, t, d);
            File[] l = yer(c, "zil-gelen").listFiles((k, n) -> n.endsWith(".json")); if (l != null) for (File f : l) if (d.equals(nesne(metin(f)).optString("defter"))) f.delete(); }
    }

    // ---------- gelen sohbet ----------
    static void gelenYaz(Context c, String defter, JSONObject m) {
        File d = yer(c, "zil-gelen"); if (!d.isDirectory() && !d.mkdirs()) return; File[] l = d.listFiles(); if (l != null && l.length > 60) { Arrays.sort(l, (x, y) -> x.getName().compareTo(y.getName())); l[0].delete(); }
        try { ham(new File(d, String.format(java.util.Locale.ROOT, "%015d-%d.json", System.currentTimeMillis(), System.nanoTime() % 1000)), new JSONObject().put("defter", defter).put("m", m).toString().getBytes(StandardCharsets.UTF_8)); } catch (org.json.JSONException ignored) { }
    }
    static JSONArray gelenAl(Context c) {
        JSONArray a = new JSONArray(); File[] l = yer(c, "zil-gelen").listFiles((d, n) -> n.endsWith(".json")); if (l == null) return a; Arrays.sort(l, (x, y) -> x.getName().compareTo(y.getName()));
        for (File f : l) { String s = metin(f); f.delete(); if (!s.isEmpty()) a.put(nesne(s)); } return a;
    }
    private ZilAyar() { }
}
