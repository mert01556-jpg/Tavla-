// Buluşma kanalları. Hepsi aynı arayüz: {name, relay, send(str), onmsg(str), onstate(bool), close()}
//  - MqttChannel : herkese açık MQTT aracıları (WSS). Hem WebRTC el sıkışması hem yedek veri yolu.
//  - PeerChannel : PeerJS bulut sunucusu (443). Yalnızca gerçek WebRTC teklif/yanıt/aday iletir (signal/onsignal).
//  - BcChannel   : aynı tarayıcıdaki iki sekme (geliştirme/test).
const te = new TextEncoder(), td = new TextDecoder();

class Reconnecting {
  constructor() { this.dead = false; this.up = false; this.fail = 0; }
  _state(v) { if (this.up !== v) { this.up = v; this.onstate?.(v); } }
  _open() { if (this.dead) return; let ws; try { ws = this._make(); } catch { return this._retry(); } this.ws = ws; ws.onclose = () => { if (ws !== this.ws) return; clearInterval(this.ka); this._state(false); this._retry(); }; ws.onerror = () => { try { ws.close(); } catch {} }; }
  _retry() { if (this.dead) return; clearTimeout(this.rt); this.rt = setTimeout(() => this._open(), Math.min(15000, 800 * 1.7 ** this.fail++) * (.7 + Math.random() * .6)); }
  poke() { if (!this.up && !this.dead) { this.fail = 0; clearTimeout(this.rt); const w = this.ws; this.ws = null; try { w?.close(); } catch {} this._open(); } }
  close() { this.dead = true; clearTimeout(this.rt); clearInterval(this.ka); const w = this.ws; this.ws = null; try { w?.close(); } catch {} this._state(false); }
}

const vlen = n => { const o = []; do { let b = n % 128; n = n / 128 | 0; if (n) b |= 128; o.push(b); } while (n); return o; };
const str = s => { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
const packet = (h, body) => { const l = vlen(body.length), u = new Uint8Array(1 + l.length + body.length); u[0] = h; u.set(l, 1); u.set(body, 1 + l.length); return u; };

export class MqttChannel extends Reconnecting {
  constructor(url, topic, side) { super(); this.name = 'mqtt'; this.relay = true; this.url = url; this.pub = `duokk/${topic}/${side === 'A' ? 'a' : 'b'}`; this.sub = `duokk/${topic}/${side === 'A' ? 'b' : 'a'}`; this._open(); }
  _make() {
    const ws = new WebSocket(this.url, 'mqtt'); ws.binaryType = 'arraybuffer'; let buf = new Uint8Array(0);
    ws.onopen = () => { ws.send(packet(0x10, [...str('MQTT'), 4, 2, 0, 30, ...str('duo' + Math.random().toString(36).slice(2, 14))])); this.ka = setInterval(() => ws.readyState === 1 && ws.send(new Uint8Array([0xC0, 0])), 20000); };
    ws.onmessage = e => {
      const n = new Uint8Array(e.data), t = new Uint8Array(buf.length + n.length); t.set(buf); t.set(n, buf.length); buf = t;
      for (;;) {
        if (buf.length < 2) return; let i = 1, m = 1, len = 0, b; do { if (i >= buf.length) return; b = buf[i++]; len += (b & 127) * m; m *= 128; } while (b & 128);
        if (buf.length < i + len) return; const type = buf[0] >> 4, body = buf.slice(i, i + len); buf = buf.slice(i + len);
        if (type === 2) { if (body[1] !== 0) return ws.close(); ws.send(packet(0x82, [0, 1, ...str(this.sub), 0])); }
        else if (type === 9) { this.fail = 0; this._state(true); }
        else if (type === 3) { const tl = body[0] << 8 | body[1]; this.onmsg?.(td.decode(body.subarray(2 + tl))); }
      }
    };
    return ws;
  }
  send(s) { if (this.up && this.ws.readyState === 1 && this.ws.bufferedAmount < 65536) { this.ws.send(packet(0x30, [...str(this.pub), ...te.encode(s)])); return true; } return false; }
}

export class PeerChannel extends Reconnecting {
  constructor(host, topic, side) { super(); this.name = 'peer'; this.relay = false; this.host = host; this.base = 'duokk' + topic; this.side = side; this.slot = 0; this.other = 0; this.token = Math.random().toString(36).slice(2); this._open(); }
  _make() {
    const ws = new WebSocket(`${this.host}/peerjs?key=peerjs&id=${this.base}${this.side}${this.slot}&token=${this.token}&version=1.5.5`);
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.type === 'OPEN') { this.fail = 0; this._state(true); this.ka = setInterval(() => ws.readyState === 1 && ws.send('{"type":"HEARTBEAT"}'), 5000); }
      else if (m.type === 'ID-TAKEN') { this.slot = (this.slot + 1) % 3; ws.close(); }
      else if (String(m.src).startsWith(this.base) && m.payload) { this.dst = m.src; const p = m.payload; this.onsignal?.({ kind: m.type, id: p.connectionId, sdp: p.sdp?.sdp, cand: p.candidate, meta: p.metadata }); }
    };
    return ws;
  }
  /** Gerçek PeerJS iletileri: kind 'OFFER' | 'ANSWER' | 'CANDIDATE' */
  signal(kind, { id, sdp, cand, meta }) {
    if (!this.up || this.ws.readyState !== 1) return false; const o = this.side === 'A' ? 'B' : 'A';
    if (kind === 'OFFER') { if (this.dst && Math.random() < .3) this.dst = null; this.last = this.dst || `${this.base}${o}${this.other}`; if (!this.dst) this.other = (this.other + 1) % 3; } // karşı yuva bilinmiyorsa sırayla dene
    const dst = this.dst || this.last; if (!dst) return false; const payload = { type: 'data', connectionId: id };
    if (sdp) Object.assign(payload, { sdp: { type: kind.toLowerCase(), sdp }, label: id, reliable: false, serialization: 'json', metadata: meta }); else payload.candidate = cand;
    this.ws.send(JSON.stringify({ type: kind, dst, payload })); return true;
  }
  send() { return false; }
}

export class BcChannel {
  constructor(topic, side) { this.name = 'bc'; this.relay = true; this.side = side; this.bc = new BroadcastChannel('duokk-' + topic); this.bc.onmessage = e => { if (e.data.s !== side) this.onmsg?.(e.data.d); }; this.up = true; queueMicrotask(() => this.onstate?.(true)); }
  send(d) { if (!this.up || globalThis.__duoOffline) return false; this.bc.postMessage({ s: this.side, d }); return true; }
  poke() {} close() { this.up = false; this.bc.close(); }
}

export const DEFAULT_SIGNAL = {
  mqtt: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'],
  peer: ['wss://0.peerjs.com'],
  ice: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' }],
};
