package com.duo.kalptenkalbe;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * Oda anahtarı ve mühür: js/core/net/crypto.js ile bire bir aynı (PBKDF2-SHA256, 60000 tur, AES-256-GCM, 12 bayt iv öne eklenir, Base64).
 * Android'e bağlı değildir; tools/bildirim/ içindeki sınama bunu JVM'de JS tarafıyla karşılaştırır.
 */
final class Muhur {
    static final int TUR = 60000;
    final String konu; // 24 onaltılık hane: aracıdaki konu adı, tahmin edilemez
    private final SecretKeySpec anahtar;
    private static final SecureRandom RASTGELE = new SecureRandom();

    Muhur(byte[] anahtar, String konu) { this.anahtar = new SecretKeySpec(anahtar, "AES"); this.konu = konu; }

    /** Eşleşme sırrından türet. Bir kez yapılır; sonucu ZilAyar saklar. */
    static Muhur turet(String gizli) throws GeneralSecurityException {
        byte[] p = ("duo-kalpten-kalbe:pair:" + gizli).getBytes(StandardCharsets.UTF_8);
        return new Muhur(pbkdf2(p, "duo-key-v1", 32), onalti(pbkdf2(p, "duo-topic-v1", 12)));
    }

    String muhurle(String metin) throws GeneralSecurityException {
        byte[] iv = new byte[12]; RASTGELE.nextBytes(iv); Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, anahtar, new GCMParameterSpec(128, iv));
        byte[] s = c.doFinal(metin.getBytes(StandardCharsets.UTF_8)), o = Arrays.copyOf(iv, 12 + s.length); System.arraycopy(s, 0, o, 12, s.length); return Base64.getEncoder().encodeToString(o);
    }

    /** Bu odanın anahtarıyla mühürlenmemişse ya da bozuksa null */
    String ac(String s) {
        try {
            byte[] u = Base64.getDecoder().decode(s); if (u.length < 28) return null; Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.DECRYPT_MODE, anahtar, new GCMParameterSpec(128, u, 0, 12));
            return new String(c.doFinal(u, 12, u.length - 12), StandardCharsets.UTF_8);
        } catch (Exception e) { return null; }
    }

    /**
     * İlk 32 bayta kadar tek blok yeter. Hazır Mac ile 120000 çağrı telefonda hem yavaş hem çok çöplüdür (her çağrı JNI ve yeni dizi);
     * burada parolanın iki ön durumu bir kez hesaplanır, tur başına yalnız iki sıkıştırma kalır ve hiç nesne üretilmez.
     */
    static byte[] pbkdf2(byte[] parola, String tuz, int uzunluk) throws GeneralSecurityException {
        byte[] p = parola.length > 64 ? java.security.MessageDigest.getInstance("SHA-256").digest(parola) : parola, t = tuz.getBytes(StandardCharsets.UTF_8); if (t.length > 51) throw new GeneralSecurityException("tuz");
        int[] ic = BAS.clone(), dis = BAS.clone(), w = new int[64], h = new int[8], u = new int[8], top = new int[8]; byte[] b = new byte[64];
        for (int i = 0; i < 64; i++) b[i] = (byte) ((i < p.length ? p[i] : 0) ^ 0x36); kelime(b, w); sik(ic, w); for (int i = 0; i < 64; i++) b[i] ^= 0x36 ^ 0x5c; kelime(b, w); sik(dis, w);
        Arrays.fill(b, (byte) 0); System.arraycopy(t, 0, b, 0, t.length); b[t.length + 3] = 1; b[t.length + 4] = (byte) 0x80; int bit = (64 + t.length + 4) * 8; b[62] = (byte) (bit >> 8); b[63] = (byte) bit; kelime(b, w);
        for (int n = 0; n < TUR; n++) {
            if (n > 0) son(w, u); System.arraycopy(ic, 0, h, 0, 8); sik(h, w); son(w, h); System.arraycopy(dis, 0, u, 0, 8); sik(u, w); for (int i = 0; i < 8; i++) top[i] ^= u[i];
        }
        byte[] o = new byte[32]; for (int i = 0; i < 32; i++) o[i] = (byte) (top[i >> 2] >> 24 - 8 * (i & 3)); return Arrays.copyOf(o, uzunluk);
    }
    private static void kelime(byte[] b, int[] w) { for (int i = 0; i < 16; i++) w[i] = (b[4 * i] & 255) << 24 | (b[4 * i + 1] & 255) << 16 | (b[4 * i + 2] & 255) << 8 | b[4 * i + 3] & 255; }
    /** İkinci blok: 32 bayt özet + dolgu; toplam 96 bayt */
    private static void son(int[] w, int[] v) { System.arraycopy(v, 0, w, 0, 8); w[8] = 0x80000000; for (int i = 9; i < 15; i++) w[i] = 0; w[15] = 768; }
    /** SHA-256 sıkıştırması; w'nin ilk 16 kelimesi girdidir */
    private static void sik(int[] s, int[] w) {
        for (int i = 16; i < 64; i++) { int x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10); }
        int a = s[0], b = s[1], c = s[2], d = s[3], e = s[4], f = s[5], g = s[6], h = s[7]; final int[] k = K;
        for (int i = 0; i < 64; i++) { int x = h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + k[i] + w[i], y = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c); h = g; g = f; f = e; e = d + x; d = c; c = b; b = a; a = x + y; }
        s[0] += a; s[1] += b; s[2] += c; s[3] += d; s[4] += e; s[5] += f; s[6] += g; s[7] += h;
    }
    private static final int[] BAS = {0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19}, K = {
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2};
    static String onalti(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(Character.forDigit(x >> 4 & 15, 16)).append(Character.forDigit(x & 15, 16)); return s.toString(); }
    byte[] ham() { return anahtar.getEncoded(); }
}
