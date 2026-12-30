// Oda kodundan anahtar türetme + AES-GCM. Aracı sunucular yalnızca şifreli veri görür.
const te = new TextEncoder(), td = new TextDecoder();
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
const un64 = s => { const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; };
export async function deriveRoom(secret) {
  const base = await crypto.subtle.importKey('raw', te.encode('duo-kalpten-kalbe:' + secret), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
  const opt = salt => ({ name: 'PBKDF2', hash: 'SHA-256', iterations: 60000, salt: te.encode(salt) });
  const [key, bits] = await Promise.all([
    crypto.subtle.deriveKey(opt('duo-key-v1'), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']),
    crypto.subtle.deriveBits(opt('duo-topic-v1'), base, 96)]);
  const topic = [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
  return {
    topic,
    async seal(str) { const iv = crypto.getRandomValues(new Uint8Array(12)); const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(str))); const o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return b64(o); },
    async open(s) { try { const u = un64(s); return td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, key, u.subarray(12))); } catch { return null; } },
  };
}
