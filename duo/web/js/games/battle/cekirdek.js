// Oyunun çekirdeği: gizli filo (yalnız bu telefonda), mühür, atışlara cevap, hamle yazma. Hem oyuncu arayüzü hem bot bunun üstünde çalışır.
import { Emitter, uid } from '../../core/util.js';
import { local } from '../../core/store.js';
import { ayar, durum, other, coz, isle, muhur, sonFilo, rastgeleFilo, uyumluFilo, hatalar, SILAH, ISABET, BATIK, RNG } from './kural.js';

export class Cekirdek extends Emitter {
  /** gizli: filoyu telefonda sakla (bot saklamaz) */
  constructor(ctx, { gizli = true } = {}) { super(); this.ctx = ctx; this.ben = ctx.role; this.o = other(ctx.role); this.A = ayar(ctx.params); this.sh = ctx.shared; this.gizli = gizli; this.ad = `amiral/${ctx.seed}/${ctx.role}`; this.F = gizli && local.get('amiral')?.ad === this.ad ? local.get('amiral') : { ad: this.ad, t: {} }; this.al = k => this.sh.get(k); this.d = null; ctx.onCleanup(this.sh.on('*', () => this.yenile())); }
  sakla() { if (this.gizli) local.set('amiral', this.F); }
  get tur() { return this.sh.get('r')?.t ?? 0; }
  /** Bu turdaki filom: {f ilk yerleşim, z tuz, s: [[i, yer, tuz]…], ok hazır mı} */
  get kayit() { return this.F.t[this.tur] ||= { f: rastgeleFilo(Math.random, this.A.filo, this.A.N), z: uid(16), s: [] }; }
  /** Filomun şu anki hâli */
  get filo() { return sonFilo(this.kayit.f, this.kayit.s); }
  get vur() { const s = new Set(), K = this.d?.S[this.o].K; if (K) K.forEach((v, c) => { if (v === ISABET || v === BATIK) s.add(c); }); return s; }
  yerlestir(f) { if (this.sh.get(`p/${this.tur}/${this.ben}`) || hatalar(f, this.A.filo, this.A.N).size) return false; this.kayit.f = f.map(g => g.slice()); this.sakla(); return true; }
  hazirOl() { const t = this.tur, k = this.kayit; if (this.sh.get(`p/${t}/${this.ben}`)) return; k.ok = 1; this.sakla(); this.sh.set(`p/${t}/${this.ben}`, { h: muhur(k.z, k.f) }); }
  /** Kayıttan durumu kur, bana düşen cevapları yaz, dinleyenlere haber ver */
  yenile() {
    const r = this.sh.get('r'); if (!r) return; if (this._ic) return void (this._bir = true); this._ic = true;
    do { this._bir = false; this.d = durum(this.al, this.A, r.t, r.ilk); if (this.d.evre === 'savas') { this._kurtar(); this._cevapla(); } } while (this._bir); this._ic = false; this.emit('durum', this.d);
  }
  /** Uygulama verisi silinmişse: verdiğim cevaplarla çelişmeyen bir filo kur ve yeniden mühürle */
  _kurtar() { const t = this.tur, p = this.sh.get(`p/${t}/${this.ben}`); if (!p || this.F.t[t]?.ok) return; const S = this.d.S[this.o], f = uyumluFilo(RNG(uid(6)), S.K, S.bat, this.A.filo, this.A.N, 4000) || rastgeleFilo(Math.random, this.A.filo, this.A.N); this.F.t[t] = { f, z: uid(16), s: [], ok: 1, kurtarma: 1 }; this.sakla(); }
  _coz(h, K, vur) { const r = coz(this.filo, this.A.filo, this.A.N, vur, h.w, h.c, K); isle(K, this.A.filo, this.A.N, h.w, h.c, r); return r; }
  _cevapla() {
    const { d, A, o, ben } = this, t = d.t, K = d.S[o].K.slice(), v = this.vur;
    if (!A.salvo) { const h = d.bekle; if (h && h.k === o && !this.sh.get(`c/${t}/${h.n}`)) this.sh.set(`c/${t}/${h.n}`, this._coz(h, K, v)); return; }
    const b = d.bilgiBekle?.[o]; if (b) return void this.sh.set(`j/${t}/${o}/${b.j}`, this._coz(b, K, v));
    if (d.emir?.A && d.emir.B && !this.sh.get(`w/${t}/${d.volley}/${o}`)) this.sh.set(`w/${t}/${d.volley}/${o}`, d.emir[o].map(h => this._coz(h, K, v)));
  }
  /** Sıra modunda sıra bende mi / salvoda emrim bekleniyor mu */
  get siraBende() { const d = this.d; if (!d || d.evre !== 'savas') return false; return this.A.salvo ? !this.sh.get(`v/${d.t}/${d.volley}/${this.ben}`) && !d.bilgiBekle?.[this.ben] : d.sira === this.ben && !d.bekle; }
  get enerji() { return this.d?.S[this.ben].en || 0; }
  /** Top, torpido, bomba, radar, sonar. Salvoda yalnız bilgi silahları buradan; atışlar emirVer ile */
  hamle(w, c) { const d = this.d; if (!this.siraBende || SILAH[w].en > this.enerji) return false; if (this.A.salvo) this.sh.set(`i/${d.t}/${this.ben}/${d.bilgi[this.ben]}`, { v: d.volley, w, c }); else this.sh.set(`n/${d.t}/${d.no}`, { k: this.ben, w, c }); return true; }
  sisle(i, g) { const d = this.d; if (!this.siraBende || SILAH.sis.en > this.enerji) return false; const z = uid(12); this.kayit.s.push([i, g, z]); this.sakla(); const h = muhur(z, this.filo); if (this.A.salvo) this.sh.set(`i/${d.t}/${this.ben}/${d.bilgi[this.ben]}`, { v: d.volley, w: 'sis', c: 0, h }); else this.sh.set(`n/${d.t}/${d.no}`, { k: this.ben, w: 'sis', c: 0, h }); return true; }
  emirVer(l) { const d = this.d; if (!this.A.salvo || !this.siraBende || !l.length) return false; this.sh.set(`v/${d.t}/${d.volley}/${this.ben}`, l.map(({ w, c }) => ({ w, c }))); return true; }
  /** Tur bitince filomu aç (denetim ve “meğer oradaymış” için) */
  ac() { const t = this.tur, k = this.kayit; if (!this.sh.get(`f/${t}/${this.ben}`)) this.sh.set(`f/${t}/${this.ben}`, { f: k.f, z: k.z, s: k.s, ...(k.kurtarma ? { k: 1 } : {}) }); }
}
