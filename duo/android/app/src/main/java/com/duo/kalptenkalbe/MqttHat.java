package com.duo.kalptenkalbe;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.EOFException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import javax.net.ssl.SSLParameters;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/**
 * Tek, hafif MQTT 3.1.1 bağlantısı (WebSocket üstünden, js/core/net/signal.js ile aynı aracılar). Bir iş parçacığı okur, boşta işlemci harcamaz.
 * Zamanlayıcı kurmaz: canlılık yoklamasını (yokla) servis alarmla yapar. Bir kez kullanılır; koparsa yenisi kurulur. Android'e bağlı değildir.
 */
final class MqttHat {
    interface Dinleyici {
        /** Abonelik onaylandı */ void acildi(MqttHat h);
        void geldi(MqttHat h, String konu, String govde);
        void kapandi(MqttHat h, String neden);
    }
    private static final SecureRandom R = new SecureRandom();
    private static final int EN_COK = 256 * 1024;
    private final URI adres; private final int canliSn; private final List<String> konular; private final Dinleyici d;
    private volatile Socket soket; private OutputStream cik; private InputStream gir;
    private volatile boolean kapali; private volatile boolean hazir; private volatile long duyulan;

    /** canliSn: aracıya söylenen en uzun sessizlik. Aracı bunun 1,5 katı ses çıkmazsa bağı keser. */
    MqttHat(String adres, int canliSn, List<String> konular, Dinleyici d) { this.adres = URI.create(adres); this.canliSn = canliSn; this.konular = konular; this.d = d; }

    void baslat() { Thread t = new Thread(this::calis, "zil-hat"); t.setDaemon(true); t.start(); }
    boolean hazir() { return hazir && !kapali; }
    /** Aracıdan en son ne zaman bir şey duyuldu (System.nanoTime) */
    long duyulan() { return duyulan; }

    private void calis() {
        String neden = "kapandı";
        try { baglan(); oku(); } catch (Throwable e) { neden = e.getClass().getSimpleName() + ": " + e.getMessage(); }
        boolean ben = kapali; kapat(); if (!ben) d.kapandi(this, neden);
    }

    private void baglan() throws Exception {
        boolean tls = "wss".equalsIgnoreCase(adres.getScheme()); String host = adres.getHost(); int port = adres.getPort() > 0 ? adres.getPort() : tls ? 443 : 80;
        if (host == null || !tls && !"ws".equalsIgnoreCase(adres.getScheme())) throw new IOException("adres");
        Socket s = new Socket(); soket = s; if (kapali) throw new IOException("vazgeçildi"); s.setTcpNoDelay(true); s.connect(new InetSocketAddress(host, port), 15000); s.setSoTimeout(15000);
        if (tls) {
            SSLSocket t = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault()).createSocket(s, host, port, true); soket = t; if (kapali) throw new IOException("vazgeçildi");
            SSLParameters p = t.getSSLParameters(); p.setEndpointIdentificationAlgorithm("HTTPS"); t.setSSLParameters(p); t.startHandshake(); s = t; // sertifika ve ad denetimi: yanlış sunucuya bağlanılmaz
        }
        gir = new BufferedInputStream(s.getInputStream(), 4096); cik = s.getOutputStream();
        byte[] k = new byte[16]; R.nextBytes(k); String anahtar = Base64.getEncoder().encodeToString(k), yol = adres.getRawPath() == null || adres.getRawPath().isEmpty() ? "/" : adres.getRawPath(); if (adres.getRawQuery() != null) yol += "?" + adres.getRawQuery();
        String istek = "GET " + yol + " HTTP/1.1\r\nHost: " + host + ":" + port + "\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: " + anahtar + "\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Protocol: mqtt\r\n\r\n";
        cik.write(istek.getBytes(StandardCharsets.US_ASCII)); cik.flush();
        if (!satir().startsWith("HTTP/1.1 101")) throw new IOException("yükseltme reddedildi"); boolean onay = false; String bek = Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-1").digest((anahtar + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").getBytes(StandardCharsets.US_ASCII)));
        for (String l; !(l = satir()).isEmpty(); ) { int i = l.indexOf(':'); if (i > 0 && l.substring(0, i).trim().toLowerCase(Locale.ROOT).equals("sec-websocket-accept")) onay = l.substring(i + 1).trim().equals(bek); } if (!onay) throw new IOException("yükseltme onayı yanlış");
        Paket p = new Paket().yaz("MQTT").bayt(4).bayt(2).kisa(canliSn).yaz("duo" + Long.toString(Math.abs(R.nextLong()), 36)); gonder(0x10, p); // temiz oturum; kaçan davetler aracıda saklı (retained) durur
    }
    private String satir() throws IOException { StringBuilder s = new StringBuilder(); for (int c; (c = gir.read()) != '\n'; ) { if (c < 0) throw new EOFException("bağlantı kesildi"); if (c != '\r') s.append((char) c); if (s.length() > 8192) throw new IOException("uzun başlık"); } return s.toString(); }

    // ---------- MQTT ----------
    private static final class Paket extends ByteArrayOutputStream {
        Paket bayt(int b) { write(b); return this; } Paket kisa(int n) { write(n >> 8); write(n); return this; }
        Paket yaz(String s) { byte[] b = s.getBytes(StandardCharsets.UTF_8); kisa(b.length); write(b, 0, b.length); return this; }
        Paket ham(String s) { byte[] b = s.getBytes(StandardCharsets.UTF_8); write(b, 0, b.length); return this; }
    }
    private void gonder(int bas, Paket p) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream(); o.write(bas); int n = p.size(); do { int b = n % 128; n /= 128; if (n > 0) b |= 128; o.write(b); } while (n > 0); p.writeTo(o); cerceve(2, o.toByteArray());
    }
    /** sakla: aracı son iletiyi tutar, sonradan bağlanan da alır. Boş gövde + sakla: tutulanı siler. */
    boolean yayinla(String konu, String govde, boolean sakla) { if (!hazir()) return false; try { gonder(0x30 | (sakla ? 1 : 0), new Paket().yaz(konu).ham(govde)); return true; } catch (IOException e) { kes(); return false; } }
    boolean yokla() { if (!hazir()) return false; try { gonder(0xC0, new Paket()); return true; } catch (IOException e) { kes(); return false; } }
    /** Ağ yok olmuş: beklemeden bitir, dinleyiciye haber gider */
    void kes() { try { Socket s = soket; if (s != null) s.close(); } catch (IOException ignored) { } }
    /** Bilerek kapat: haber gitmez */
    void kapat() { if (hazir && !kapali) try { gonder(0xE0, new Paket()); } catch (IOException ignored) { } kapali = true; hazir = false; kes(); }

    private byte[] tampon = new byte[0];
    private void ilet(byte[] n) throws IOException {
        byte[] t = new byte[tampon.length + n.length]; System.arraycopy(tampon, 0, t, 0, tampon.length); System.arraycopy(n, 0, t, tampon.length, n.length); int o = 0;
        for (;;) {
            int i = o + 1, len = 0, m = 1, b; boolean tam = false; while (i < t.length) { b = t[i++] & 255; len += (b & 127) * m; m *= 128; if ((b & 128) == 0) { tam = true; break; } if (m > 2097152) throw new IOException("paket boyu"); }
            if (len > EN_COK) throw new IOException("büyük paket"); if (!tam || t.length < i + len) break; paket((t[o] & 255) >> 4, t[o] & 15, t, i, len); o = i + len;
        }
        tampon = java.util.Arrays.copyOfRange(t, o, t.length); if (tampon.length > EN_COK + 8) throw new IOException("büyük paket");
    }
    private void paket(int tur, int bayrak, byte[] t, int i, int len) throws IOException {
        if (tur == 2) { if (len < 2 || t[i + 1] != 0) throw new IOException("aracı kabul etmedi"); Paket p = new Paket().kisa(1); for (String k : konular) p.yaz(k).bayt(0); gonder(0x82, p); }
        else if (tur == 9) { for (int j = i + 2; j < i + len; j++) if ((t[j] & 255) == 0x80) throw new IOException("abonelik reddedildi"); soket.setSoTimeout(0); hazir = true; d.acildi(this); }
        else if (tur == 3 && len >= 2) { int kl = (t[i] & 255) << 8 | t[i + 1] & 255, b = i + 2 + kl; if ((bayrak & 6) != 0) b += 2; if (b > i + len) return; d.geldi(this, new String(t, i + 2, kl, StandardCharsets.UTF_8), new String(t, b, i + len - b, StandardCharsets.UTF_8)); }
    }

    // ---------- WebSocket çerçeveleri ----------
    private synchronized void cerceve(int tur, byte[] v) throws IOException {
        if (cik == null) throw new IOException("bağlı değil"); ByteArrayOutputStream o = new ByteArrayOutputStream(v.length + 14); o.write(0x80 | tur); int n = v.length; if (n < 126) o.write(0x80 | n); else if (n < 65536) { o.write(0x80 | 126); o.write(n >> 8); o.write(n); } else { o.write(0x80 | 127); for (int s = 56; s >= 0; s -= 8) o.write((int) ((long) n >> s)); }
        byte[] m = new byte[4]; R.nextBytes(m); o.write(m, 0, 4); for (int i = 0; i < n; i++) o.write(v[i] ^ m[i & 3]); cik.write(o.toByteArray()); cik.flush();
    }
    private int bir() throws IOException { int b = gir.read(); if (b < 0) throw new EOFException("bağlantı kesildi"); return b; }
    private void oku() throws IOException {
        while (!kapali) {
            int a = bir(), b = bir(); long n = b & 127; if (n == 126) n = bir() << 8 | bir(); else if (n == 127) { n = 0; for (int i = 0; i < 8; i++) n = n << 8 | bir(); } if (n < 0 || n > EN_COK || (b & 128) != 0) throw new IOException("bozuk çerçeve");
            byte[] v = new byte[(int) n]; for (int o = 0; o < v.length; ) { int k = gir.read(v, o, v.length - o); if (k < 0) throw new EOFException("bağlantı kesildi"); o += k; } duyulan = System.nanoTime();
            switch (a & 15) { case 0: case 2: ilet(v); break; case 8: throw new IOException("aracı kapattı"); case 9: cerceve(10, v); break; default: }
        }
    }
}
