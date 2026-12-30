package com.duo.kalptenkalbe;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/** Kapalı telefonun JVM'deki karşılığı: gerçek Muhur + MqttHat + Zil, bildirim yerine satır satır JSON. tools/test-bildirim.mjs çalıştırır. */
public final class Telefon {
    static final java.io.PrintStream CIK = new java.io.PrintStream(new java.io.FileOutputStream(java.io.FileDescriptor.out), true, StandardCharsets.UTF_8);
    static boolean acik = true; static MqttHat hat; static Zil zil; static long kayma;
    static synchronized void de(String o, Object... kv) { try { JSONObject j = new JSONObject().put("o", o); for (int i = 0; i < kv.length; i += 2) j.put((String) kv[i], kv[i + 1]); CIK.println(j); CIK.flush(); } catch (Exception e) { throw new RuntimeException(e); } }
    public static void main(String[] a) throws Exception {
        zil = new Zil(new Zil.Cikis() {
            public boolean goster(String t, Zil.Kisi k, JSONObject m) { de("goster", "tur", t, "defter", k.defter, "ad", k.ad, "m", m, "acik", acik); return acik; }
            public void kaldir(String t, Zil.Kisi k) { de("kaldir", "tur", t, "defter", k.defter); }
            public void sakla(Zil.Kisi k, JSONObject m) { de("sakla", "defter", k.defter, "m", m); }
            public void yayinla(String konu, String g, boolean s) { if (hat != null) hat.yayinla(konu, g, s); }
            public boolean acik() { return acik; }
            public long simdi() { return System.currentTimeMillis() + kayma; }
        });
        BufferedReader r = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
        for (String s; (s = r.readLine()) != null; ) {
            JSONObject j = new JSONObject(s); switch (j.getString("k")) {
                case "kisiler": { List<Zil.Kisi> l = new ArrayList<>(); JSONArray k = j.getJSONArray("l"); long t = System.nanoTime(); for (int i = 0; i < k.length(); i++) { JSONObject o = k.getJSONObject(i); l.add(new Zil.Kisi(o.getString("defter"), o.getString("ad"), o.getString("yan"), Muhur.turet(o.getString("gizli")), o)); } zil.kisiler(l); de("kisiler", "ms", (System.nanoTime() - t) / 1e6, "konular", new JSONArray(zil.konular())); break; }
                case "muhurle": de("muhur", "s", zil.kisi(j.getString("defter")).muhur.muhurle(j.getString("s"))); break;
                case "ac": { String x = zil.kisi(j.getString("defter")).muhur.ac(j.getString("s")); de("acik", "s", x == null ? JSONObject.NULL : x); break; }
                case "baglan": hat = new MqttHat(j.getString("adres"), 1500, zil.konular(), new MqttHat.Dinleyici() {
                    public void acildi(MqttHat h) { de("acildi"); } public void geldi(MqttHat h, String k, String g) { boolean y = zil.duy(k, g); de("geldi", "konu", k, "n", g.length(), "yeni", y); } public void kapandi(MqttHat h, String n) { de("kapandi", "neden", n); } }); hat.baslat(); break;
                case "kapat": hat.kapat(); de("kapali"); break;
                case "yokla": { long t = System.nanoTime(); boolean g = hat.yokla(); Thread.sleep(400); de("yoklandi", "gitti", g, "yanit", hat.duyulan() - t > 0); break; }
                case "acik": acik = j.getBoolean("v"); break;
                case "kayma": kayma = j.getLong("v"); break;
                case "unut": zil.gorulenler().clear(); break;
                case "sonra": zil.cevapla(zil.kisi(j.getString("defter")), "sonra", j.getString("id"), null); break;
                default: de("ne", "k", j.getString("k"));
            }
        }
    }
}
