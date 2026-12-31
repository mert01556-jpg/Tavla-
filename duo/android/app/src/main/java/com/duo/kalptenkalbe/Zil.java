package com.duo.kalptenkalbe;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONObject;

/**
 * Kapı zilinin beyni: mühürlü iletiyi açar, neyin gösterileceğine karar verir, “aldım” der. Hangi yoldan geldiğini bilmez (şimdi MQTT, ileride FCM),
 * bildirimi nasıl çizdiğini de bilmez. Android'e bağlı değildir; ileti biçimi ve konu adları js/core/bildirim.js ile ortaktır (docs/BILDIRIM.md).
 *
 * Konu: duokk/<oda>/n<gönderen yan>/<yuva>   yuva: d = davet (saklı), m = mesaj (saklı), o = anlık (aldım, iptal, sonra, geliyor, yokla)
 * Gövde: "~" + mühür("N" + JSON). Boş gövde: saklanan silindi.
 */
final class Zil {
    static final class Kisi {
        final String defter, ad, ben, o; final Muhur muhur; final JSONObject ham;
        Kisi(String defter, String ad, String yan, Muhur muhur, JSONObject ham) { this.defter = defter; this.ad = ad; ben = "A".equals(yan) ? "a" : "b"; o = "A".equals(yan) ? "b" : "a"; this.muhur = muhur; this.ham = ham; }
        String gelen(String yuva) { return "duokk/" + muhur.konu + "/n" + o + "/" + yuva; }
        String giden(String yuva) { return "duokk/" + muhur.konu + "/n" + ben + "/" + yuva; }
    }
    interface Cikis {
        /** tur: davet | mesaj | kacan | geliyor → bildirim gerçekten göründü mü (izin ya da kanal kapalıysa false) */
        boolean goster(String tur, Kisi k, JSONObject m);
        void kaldir(String tur, Kisi k);
        /** Sohbet kaydı: uygulama açılınca deftere işlenir */
        void sakla(Kisi k, JSONObject m);
        void yayinla(String konu, String govde, boolean sakli);
        /** Davet bildirimi şu an görünebilir mi (izin, kanal) */
        boolean acik();
        long simdi();
    }
    /** Telefon saatleri arasında hoş görülen fark */
    static final long SAPMA = 120000, KACAN = 24 * 3600000L;
    private static final int HATIRA = 80;
    private final Cikis c; private List<Kisi> kisiler = new ArrayList<>(); private final Map<String, String> sonDavet = new HashMap<>();
    private final LinkedHashMap<String, Long> gorulen = new LinkedHashMap<>();
    Zil(Cikis c) { this.c = c; }

    synchronized void kisiler(List<Kisi> l) { kisiler = l; }
    synchronized List<Kisi> kisiler() { return kisiler; }
    synchronized Kisi kisi(String defter) { for (Kisi k : kisiler) if (k.defter.equals(defter)) return k; return null; }
    synchronized List<String> konular() { List<String> l = new ArrayList<>(); for (Kisi k : kisiler) for (String y : new String[]{"d", "m", "o"}) l.add(k.gelen(y)); return l; }
    synchronized List<String> gorulenler() { return new ArrayList<>(gorulen.keySet()); }
    synchronized void gorulenler(List<String> l) { for (String s : l) if (!s.isEmpty()) gorulen.put(s, 0L); }
    private boolean yeni(String id) { if (gorulen.containsKey(id)) return false; gorulen.put(id, c.simdi()); while (gorulen.size() > HATIRA) gorulen.remove(gorulen.keySet().iterator().next()); return true; }

    /** Aracıdan bir ileti geldi. → işe yaradı mı (servis görülenleri yalnız o zaman yazar) */
    synchronized boolean duy(String konu, String govde) {
        if (govde.isEmpty()) return false; for (Kisi k : kisiler) for (String y : new String[]{"d", "m", "o"}) if (konu.equals(k.gelen(y))) return isle(k, y, govde); return false;
    }
    private boolean isle(Kisi k, String yuva, String govde) {
        JSONObject m; try { String s = govde.charAt(0) == '~' ? k.muhur.ac(govde.substring(1)) : null; if (s == null || s.charAt(0) != 'N') return false; m = new JSONObject(s.substring(1)); } catch (Exception e) { return false; }
        String t = m.optString("t"), id = m.optString("id"); long simdi = c.simdi(), at = m.optLong("at"); if (id.isEmpty() || id.length() > 40) return false;
        switch (t) {
            case "davet": {
                if (!"d".equals(yuva)) return false; long exp = m.optLong("exp"); boolean gecti = exp + 5000 < simdi, ilk = yeni(id); if (gecti) { if (ilk && simdi - at < KACAN) c.goster("kacan", k, m); c.yayinla(k.gelen("d"), "", true); return ilk; }
                boolean gorundu = true; if (ilk) { gorundu = c.goster("davet", k, m); sonDavet.put(k.defter, id); } c.yayinla(k.gelen("d"), "", true); aldim(k, id, gorundu); return ilk;
            }
            case "mesaj": {
                if (!"m".equals(yuva)) return false; boolean ilk = yeni(id), gorundu = true; if (ilk) { c.sakla(k, m); if (simdi - at < 7 * KACAN) gorundu = c.goster("mesaj", k, m); } c.yayinla(k.gelen("m"), "", true); aldim(k, id, gorundu); return ilk;
            }
            case "iptal": if (!id.equals(sonDavet.get(k.defter))) return yeni(id); sonDavet.remove(k.defter); c.kaldir("davet", k); return true; // davet daha gelmediyse sonradan da gösterilmez
            case "geliyor": if (simdi - at > 5 * 60000 + SAPMA || !yeni("g" + id)) return false; c.goster("geliyor", k, m); return true;
            case "yokla": if (simdi - at < 60000 + SAPMA) aldim(k, id, c.acik()); return false;
            default: return false;
        }
    }
    private void aldim(Kisi k, String id, boolean gorundu) { cevapla(k, "aldi", id, gorundu ? "gosterildi" : "kapali"); }
    /** Karşıya kısa yanıt: aldi | sonra */
    void cevapla(Kisi k, String t, String id, String nasil) { try { JSONObject o = new JSONObject().put("t", t).put("id", id).put("at", c.simdi()); if (nasil != null) o.put("nasil", nasil); c.yayinla(k.giden("o"), "~" + k.muhur.muhurle("N" + o), false); } catch (Exception ignored) { } }
}
