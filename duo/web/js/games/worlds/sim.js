// Bir oyuncunun yaşayan dünyası: ortak kayıttan mantık durumunu okur, köprü/asansör/ada hareketini canlandırır, kendi karakterinin fiziğini yürütür.
// Çizim bilmez; hem ekrandaki oyuncu hem bot hem de tarayıcısız denetim aynı sınıfı kullanır.
import { DIRS, SOLID, signals, topo, clone, initial, actions, spot, other, flatAt, rotCells, rotK, shadowCells, carried } from './logic.js';
export const CELL = 1.4, STEP = .5, MAXE = 100, FALL = 10, HOME = 8, GAIN = 5, RUN = 3.45, R = .3, SYNC = 1;
const HALF = CELL / 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => t * t * (3 - 2 * t);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export class Sim {
  constructor(ctx, L, role) {
    this.ctx = ctx; this.L = L; this.d = role; this.o = other(role); this.sh = ctx.shared; this.T = 0; this.fxs = []; this.S = initial(L); this.vt = {}; this.pl = { A: -1, B: -1 }; this.ox = (L.W - 1) / 2; this.oz = (L.H - 1) / 2; this.dirty = true; this.plat = null; this.lastG = null;
    this.els = L.dyn.concat(L.casters).map(o => this.makeEl(o)); this.byCh = Object.fromEntries(this.els.map(e => [e.o.ch, e]));
    const s = this.center(L.start[role]); this.b = { x: s.x, y: s.y, z: s.z, vx: 0, vz: 0, vy: 0, face: Math.PI, st: 'on', air: 0, push: 0, sup: null, cell: L.start[role], safe: L.start[role], t: 0, speed: 0, step: 0 }; this.input = { x: 0, z: 0 };
    this.off = this.sh.on('*', () => { this.dirty = true; }); this.refresh(true);
  }
  destroy() { this.off(); }
  on(f) { this.fxs.push(f); } fx(t, d) { for (const f of this.fxs) f(t, d); }
  // ---------- ızgara <-> dünya ----------
  wx(x) { return (x - this.ox) * CELL; } wz(y) { return (y - this.oz) * CELL; }
  cellAt(x, z) { const X = Math.round(x / CELL + this.ox), Y = Math.round(z / CELL + this.oz); return X < 0 || Y < 0 || X >= this.L.W || Y >= this.L.H ? -1 : Y * this.L.W + X; }
  center(c, d = this.d) { return { x: this.wx(c % this.L.W), z: this.wz(c / this.L.W | 0), y: Math.max(0, this.L.dims[d].h[c]) * STEP }; }
  // ---------- ortak kayıt → mantık ----------
  refresh(first) {
    const L = this.L, S = this.S, sh = this.sh, t = this.ctx.time(); this.dirty = false;
    for (const c in L.objs) { const o = L.objs[c], v = sh.get('v.' + c); if (v) { const on = o.T && v[0] && t > v[1] + o.T ? 0 : v[0]; S.v[c] = on; this.vt[c] = v[1]; S.tm[c] = o.T && on ? v[1] + o.T - t : 0; } }
    L.items.forEach((it, i) => { S.it[i] = sh.get('i.' + i) ?? it.home; }); for (const d of 'AB') { S.e[d] = sh.get('e.' + d) || null; this.pl[d] = sh.get('p.' + d) ?? -1; }
    const at = S.at; S.at = this.pl; const g = this.g = signals(L, S); this.t = topo(L, S, g); S.at = at; this.retarget(g, first);
  }
  /** Çözücünün anladığı anlık durum (iki oyuncunun hücresi dahil) */
  state(peerCell) { const S = clone(this.S); S.at = { [this.d]: this.b.cell, [this.o]: peerCell }; return S; }
  // ---------- hareketli öğeler ----------
  makeEl(o) { const e = { o, on: false, p: 0, off: 0, d: o.d, kind: o.t }; if (o.t === 'plat') { const cs = o.cells[o.d]; e.path = cs.map(c => this.center(c, o.d)); e.len = (cs.length - 1) * CELL; e.y = (o.hd[o.d]) * STEP; e.x = e.path[0].x; e.z = e.path[0].z; e.s = 0; e.mx = e.mz = 0; } if (o.t === 'rot') { const p = this.center(o.piv, o.d); e.px = p.x; e.pz = p.z; e.a = 0; e.y = o.hd[o.d] * STEP; e.da = 0; e.cells = new Set(o.cells[o.d]); } if (o.t === 'lift') { e.y = (o.h0 ?? 0) * STEP; e.dy = 0; } if (o.t === 'crumb') e.c = new Map(o.cells[o.d].map(c => [c, { t: 0, gone: 0 }])); if (o.t === 'caster') { e.d = other(o.d); e.a = 0; e.cells = []; e.old = []; e.fade = 0; e.y = (o.hs ?? o.h) * STEP; } return e; }
  retarget(g, first) {
    for (const e of this.els) { const o = e.o; let on = e.on; if (o.t === 'bridge' || o.t === 'gate' || o.t === 'lift' || (o.t === 'plat' && !o.T)) on = !!o.on(g); else if (o.t === 'door') on = !!g[o.ch]; else if (o.t === 'crumb') on = true;
      if (o.t === 'rot') { e.k = rotK(o, g); if (first) e.a = e.k * Math.PI / 2; } else if (o.t === 'caster') { const act = !o.on || !!o.on(g), k = (o.dir | 0) + rotK(o, g), key = act + ':' + k; if (key !== e.key) { const n = act ? shadowCells(this.L, o, g).filter(c => this.L.dims[e.d].h[c] < 0) : []; if (e.key !== undefined && !first) { e.old = e.cells; e.fade = .55; e.p = 0; if (n.length) this.fx('shadow', { e }); } else e.p = 1; e.cells = n; e.key = key; e.k = k; e.act = act; if (first) e.a = k * Math.PI / 2; } }
      if (on !== e.on) { e.on = on; if (!first) { e.off = on ? 0 : .5; this.fx(on ? 'on' : 'off', { e }); } } if (first) { e.p = on ? 1 : 0; if (o.t === 'lift') e.y = (on ? o.h1 : o.h0 ?? 0) * STEP; if (o.t === 'plat' && !o.T) { e.s = on ? e.len : 0; this.platPos(e); } } }
    if (this.lastG && !first) for (const c in g) if (c !== 'beams' && g[c] !== this.lastG[c]) this.fx('sig', { o: this.L.objs[c], v: g[c] }); this.lastG = g;
  }
  platPos(e) { const f = clamp(e.s / CELL, 0, e.path.length - 1), i = Math.min(e.path.length - 2, f | 0), a = e.path[i], b = e.path[i + 1], k = f - i, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; e.mx = x - e.x; e.mz = z - e.z; e.x = x; e.z = z; }
  stepEls(dt, t) {
    for (const e of this.els) { const o = e.o; switch (o.t) {
      case 'bridge': case 'gate': case 'door': if (e.on) e.p = Math.min(1, e.p + dt / .55); else if (e.off > 0) e.off -= dt; else e.p = Math.max(0, e.p - dt / .5); e.solid = o.t === 'bridge' ? e.p > .2 : e.p > .5; break;
      case 'lift': { const y = (e.on ? o.h1 : o.h0 ?? 0) * STEP, py = e.y; if (!e.on && e.off > 0) e.off -= dt; else e.y += clamp(y - e.y, -1.7 * dt, 1.7 * dt); e.dy = e.y - py; e.still = Math.abs(y - e.y) < .01; break; }
      case 'plat': if (o.T) { const w = 1.4, m = o.T / 2 - w, q = ((t % o.T) + o.T) % o.T; e.s = e.len * (q < w ? 0 : q < w + m ? ease((q - w) / m) : q < 2 * w + m ? 1 : 1 - ease((q - 2 * w - m) / m)); e.still = q < w || (q > w + m && q < 2 * w + m); } else { const g = e.on ? e.len : 0; if (!e.on && e.off > 0) e.off -= dt; else e.s += clamp(g - e.s, -2 * dt, 2 * dt); e.still = Math.abs(g - e.s) < .01; } this.platPos(e); break;
      case 'rot': { const g = e.k * Math.PI / 2, a = e.a, df = Math.abs(g - a) > Math.PI * 1.2 ? wrap(g - a) : g - a; e.v = clamp((e.v || 0) + dt * 3.2, 0, Math.min(1.5, Math.sqrt(Math.abs(df) * 3) + .12)); e.a += clamp(df, -e.v * dt, e.v * dt); if (Math.abs(g - e.a) < .002) { e.a = g; e.v = 0; } e.da = e.a - a; e.still = e.a === g; break; }
      case 'caster': { const g = e.k * Math.PI / 2; e.a += wrap(g - e.a) * (1 - Math.exp(-5 * dt)); if (e.fade > 0) e.fade -= dt; else e.old = []; e.p = Math.min(1, e.p + dt / .6); break; }
      case 'crumb': for (const c of e.c.values()) { if (c.gone > 0) { c.gone -= dt; if (c.gone <= 0) c.t = 0; } else if (c.t > 0) { c.t += dt; if (c.t > .95) { c.gone = 3; this.fx('crumb', { e }); } } } } }
  }
  // ---------- zemin sorgusu ----------
  /** Noktadaki en yüksek uygun yüzey: {y, e, c} | null; wall: geçilmez */
  surf(x, z, feet, out = this._s ||= {}) {
    const L = this.L, D = L.dims[this.d], c = this.cellAt(x, z); out.y = -99; out.e = null; out.c = c; out.wall = false; out.stat = false;
    if (c >= 0) { const k = D.ch[c], o = k && L.objs[k]; if (o && SOLID.has(o.t)) { out.wall = true; return out; } if (D.h[c] >= 0) { if (o && (o.t === 'gate' || o.t === 'door') && !this.byCh[k].solid && this.b.cell !== c) { out.wall = true; return out; } out.y = D.h[c] * STEP; out.stat = !o || !(o.t === 'gate' || o.t === 'door'); } }
    for (const e of this.els) { if (e.d !== this.d || e.o.t === 'gate' || e.o.t === 'door') continue; let y = null; switch (e.o.t) { case 'bridge': if (e.solid && e.o.cells[this.d].includes(c)) y = e.o.hd[this.d] * STEP; break; case 'crumb': { const q = e.c.get(c); if (q && q.gone <= 0) y = e.o.hd[this.d] * STEP; break; } case 'lift': if (e.o.cells[this.d].includes(c)) y = e.y; break; case 'plat': if (Math.abs(x - e.x) <= HALF && Math.abs(z - e.z) <= HALF) y = e.y; break; case 'rot': { const dx = x - e.px, dz = z - e.pz, s = Math.sin(-e.a), q = Math.cos(-e.a); if (e.cells.has(this.cellAt(e.px + dx * q - dz * s, e.pz + dx * s + dz * q))) y = e.y; break; } case 'caster': if ((e.p > .35 && e.cells.includes(c)) || e.old.includes(c)) y = e.y; }
      if (y !== null && y <= feet + .62 && y > out.y) { out.y = y; out.e = e; out.stat = false; } else if (y !== null && y > feet + .62 && out.y < feet - 1.6) out.wall = true; }
    if (out.y > feet + .62) out.wall = true; return out;
  }
  ok(x, z, feet) { const s = this.surf(x, z, feet); return !s.wall && s.y >= feet - 1.56; }
  wall(x, z, feet) { return this.surf(x, z, feet).wall; }
  /** Çözücü hücresi şu an gerçekten basılabilir mi (animasyon bitti mi) */
  ready(c) { const p = this.center(c), s = this.surf(p.x, p.z, this.t[this.d].h[c] * STEP + .05); return !s.wall && s.y > -9 && Math.abs(s.y - this.t[this.d].h[c] * STEP) < .06 && !(s.e && s.e.still === false); }

  // ---------- karakter ----------
  update(dt) {
    const t = this.ctx.time(); this.T += dt; if (Object.values(this.S.tm).some(v => v > 0)) this.dirty = true; if (this.dirty) this.refresh(); let left = Math.min(dt, .25); while (left > 1e-5) { const h = Math.min(left, 1 / 50); this.stepEls(h, t - left + h); this.move(h); left -= h; }
    // Bastığı düz öğe ortak kayda (yalnız kendi anahtarımız)
    const b = this.b, f = b.st === 'on' || b.st === 'hop' ? flatAt(this.L, this.d, b.cell) : null, p = f && b.st === 'on' && Math.abs(b.y - this.center(b.cell).y) < .1 ? b.cell : -1; if (p !== this.pl[this.d]) { this.pl[this.d] = p; this.sh.set('p.' + this.d, p); this.fx(p >= 0 ? 'press' : 'release', { o: f }); this.dirty = true; }
    if (b.safe !== this.saved && this.T - (this.savedAt || -9) > .5) { this.saved = b.safe; this.savedAt = this.T; this.sh.set('c.' + this.d, b.safe); }
  }
  move(dt) {
    const b = this.b, i = this.input; b.t += dt; if (b.st === 'lock') { b.vx = b.vz = 0; return; }
    if (b.st === 'spawn') { if (b.t > .85) { b.st = 'on'; b.air = 0; } return; }
    if (b.st === 'fall') { b.vy -= 15 * dt; b.y += b.vy * dt; b.x += b.vx * dt * .6; b.z += b.vz * dt * .6; if (b.t > .9) this.respawn(b.safe); return; }
    if (b.st === 'hop') { const k = Math.min(1, b.t / b.hop.T), h = b.hop; if (h.e?.kind === 'plat') { h.x1 += h.e.mx; h.z1 += h.e.mz; } b.x = h.x0 + (h.x1 - h.x0) * k; b.z = h.z0 + (h.z1 - h.z0) * k; b.y = h.y0 + (h.y1 - h.y0) * k + Math.sin(Math.PI * k) * h.up; if (k >= 1) { b.st = 'on'; b.air = 0; b.t = 0; b.y = h.y1; b.cell = this.cellAt(b.x, b.z); this.fx('land', {}); } return; }
    // hareketli zeminle taşınma
    const e = b.sup; if (e) { if (e.kind === 'plat') { b.x += e.mx; b.z += e.mz; } else if (e.kind === 'rot' && e.da) { const dx = b.x - e.px, dz = b.z - e.pz, s = Math.sin(e.da), c = Math.cos(e.da); b.x = e.px + dx * c - dz * s; b.z = e.pz + dx * s + dz * c; b.face -= e.da; } }
    const m = Math.min(1, Math.hypot(i.x, i.z)), k = 1 - Math.exp(-(m > .05 ? 11 : 15) * dt); b.vx += (i.x * RUN - b.vx) * k; b.vz += (i.z * RUN - b.vz) * k; b.speed = Math.hypot(b.vx, b.vz); if (m > .12) b.face += wrap(Math.atan2(i.x, i.z) - b.face) * (1 - Math.exp(-13 * dt));
    let hit = false; for (const ax of ['x', 'z']) { const v = ax === 'x' ? b.vx : b.vz; if (Math.abs(v) < .02) continue; const s = Math.sign(v), dx = ax === 'x' ? v * dt : 0, dz = ax === 'z' ? v * dt : 0, nx = b.x + dx, nz = b.z + dz, px = nx + (ax === 'x' ? s * R : 0), pz = nz + (ax === 'z' ? s * R : 0);
      if (!this.wall(px, pz, b.y) && (this.ok(nx + (ax === 'x' ? s * .06 : 0), nz + (ax === 'z' ? s * .06 : 0), b.y) || (b.air > 0 && !this.ok(b.x, b.z, b.y)))) { b.x = nx; b.z = nz; } else { const big = Math.abs(ax === 'x' ? i.x : i.z) > .5 && Math.abs(ax === 'x' ? i.x : i.z) >= Math.abs(ax === 'x' ? i.z : i.x) * .8; if (big) { hit = true; const w = this.wall(px, pz, b.y);
            // köşe yardımı: açıklık yarım hücre ötedeyse yana kay
            const lat = ax === 'x' ? 'z' : 'x', c0 = this.cellAt(b.x, b.z), cc = c0 >= 0 ? (lat === 'x' ? this.wx(c0 % this.L.W) : this.wz(c0 / this.L.W | 0)) : b[lat]; let slid = false; for (const sd of [0, 1, -1]) { const tl = cc + sd * CELL, q = tl - b[lat]; if (Math.abs(q) > CELL * .82 || Math.abs(q) < .03) continue; const tx = ax === 'x' ? b.x + s * .75 : tl, tz = ax === 'x' ? tl : b.z + s * .75, mx = ax === 'x' ? b.x : tl, mz = ax === 'x' ? tl : b.z; if (this.ok(tx, tz, b.y) && this.ok(mx, mz, b.y)) { const st = clamp(q, -2.2 * dt, 2.2 * dt); if (lat === 'x') { if (this.ok(b.x + st, b.z, b.y)) b.x += st; } else if (this.ok(b.x, b.z + st, b.y)) b.z += st; slid = true; break; } }
            if (!w && !slid) { b.push += dt; if (b.push > .09 && this.tryHop(ax, s)) { b.push = 0; return; } } }
          if (ax === 'x') b.vx *= .4; else b.vz *= .4; } }
    if (!hit) b.push = 0;
    const g = this.surf(b.x, b.z, b.y); if (g.y > -9 && g.y >= b.y - 1.6) { b.air = 0; const dy = g.y - b.y; if (g.e && g.e.kind === 'lift') b.y = g.y; else if (dy < -.3) { b.vy = Math.max(-6, (b.vy || 0) - 16 * dt); b.y = Math.max(g.y, b.y + b.vy * dt); } else { b.vy = 0; b.y += clamp(dy, -4.5 * dt, 4.5 * dt); } b.sup = g.e; const c = g.c; if (c !== b.cell) { b.cell = c; this.fx('cell', { c }); } if (g.e?.kind === 'crumb') { const q = g.e.c.get(c); if (q && !q.t) { q.t = .001; this.fx('crack', { e: g.e, c }); } } if (g.stat && dy > -.05) b.safe = c; }
    else { b.air += dt; if (b.air > .32) { b.st = 'fall'; b.t = 0; b.vy = 0; b.sup = null; this.sh.set('f.' + this.d, (this.sh.get('f.' + this.d) || 0) + FALL); this.fx('fall', {}); } }
  }
  tryHop(ax, s) {
    const b = this.b, dx = ax === 'x' ? s : 0, dz = ax === 'z' ? s : 0; if (b.y - this.surf(b.x, b.z, b.y).y > .1) return false;
    const c = this.cellAt(b.x, b.z), cx = this.wx(c % this.L.W), cz = this.wz(c / this.L.W | 0), lx = dx ? cx + dx * CELL * 1.72 : cx + clamp(b.x - cx, -.4, .4), lz = dz ? cz + dz * CELL * 1.72 : cz + clamp(b.z - cz, -.4, .4); if (this.wall(cx + dx * CELL, cz + dz * CELL, b.y)) return false; const q = this.surf(lx, lz, b.y); if (q.wall || q.y < b.y - 1.56 || (q.e && q.e.still === false && q.e.kind !== 'plat')) return false;
    b.hop = { x0: b.x, y0: b.y, z0: b.z, x1: lx, y1: q.y, z1: lz, T: .5, up: .62 + Math.max(0, q.y - b.y) * .5, e: q.e }; b.st = 'hop'; b.t = 0; b.sup = null; b.face = Math.atan2(dx, dz); this.fx('hop', {}); return true;
  }
  respawn(c, quiet) { const b = this.b, p = this.center(c); Object.assign(b, { x: p.x, y: p.y, z: p.z, vx: 0, vz: 0, vy: 0, st: 'spawn', t: 0, air: 0, sup: null, cell: c, safe: c }); if (!quiet) this.fx('spawn', {}); }
  /** Başlangıca dön (küçük enerji bedeliyle): hiçbir durumda sıkışıp kalınmaz */
  home() { if (this.b.st !== 'on') return false; this.sh.set('f.' + this.d, (this.sh.get('f.' + this.d) || 0) + HOME); this.respawn(this.L.start[this.d]); return true; }
  // ---------- eylemler ----------
  /** Yakındaki kullanılabilir eylem ya da null */
  action() {
    const b = this.b; if (b.st !== 'on' || (b.sup && b.sup.still === false) || b.cell < 0) return null; const list = this.acts(b.cell); if (!list.length) { const c = this.center(b.cell), dx = b.x - c.x, dz = b.z - c.z, X = b.cell % this.L.W, Y = b.cell / this.L.W | 0, t = this.t[this.d]; for (const [q, s] of [[Math.abs(dx), [Math.sign(dx), 0]], [Math.abs(dz), [0, Math.sign(dz)]]]) { if (q < CELL * .22) continue; const x = X + s[0], y = Y + s[1], n = y * this.L.W + x; if (x < 0 || y < 0 || x >= this.L.W || y >= this.L.H || t.h[n] < 0 || t.blk[n] || Math.abs(t.h[n] - t.h[b.cell]) > 1) continue; list.push(...this.acts(n).filter(a => a.act !== 'sync' && a.act !== 'echo' && a.act !== 'unecho')); } }
    if (!list.length) return null; const W = { sync: 0, echo: .3, open: .1, put: .2, take: .25, flip: .3, turn: .3, unecho: 3 }, fx = Math.sin(b.face), fz = Math.cos(b.face); let best = null, bv = 9; for (const a of list) { const p = this.center(a.o.cells[this.d][0]), dx = p.x - b.x, dz = p.z - b.z, l = Math.hypot(dx, dz) || 1, v = W[a.act] + (['sync', 'echo', 'unecho'].includes(a.act) ? 0 : l * .3 + .4 * (1 - (dx * fx + dz * fz) / l)); if (v < bv) { bv = v; best = a; } } return best;
  }
  acts(c) { const S = this.S, at = S.at; S.at = this.pl; const r = actions(this.L, S, this.d, c, this.t, this.g); S.at = at; return r; }
  use(a) {
    const c = a.o.ch, t = this.ctx.time(), sh = this.sh, d = this.d, v = this.S.v[c] | 0; if (a.act === 'flip') sh.set('v.' + c, [v ? 0 : 1, t]); else if (a.act === 'turn') sh.set('v.' + c, [(v + 1) % (a.o.t === 'mir' ? 2 : a.o.n), t]); else if (a.act === 'take') sh.set('i.' + a.it, '@' + d); else if (a.act === 'put') sh.set('i.' + a.it, a.o.t === 'altar' ? spot(a.o, this.o) : c); else if (a.act === 'open') { sh.set('i.' + a.it, '-'); sh.set('v.' + c, [1, t]); } else if (a.act === 'echo') sh.set('e.' + d, c); else if (a.act === 'unecho') sh.set('e.' + d, 0); else if (a.act === 'sync') sh.set('y.' + c + '.' + d, t);
    this.fx('use', { a }); this.dirty = true;
  }
  /** Kurucu: ortak mühür iki basış 1 sn içindeyse açılır */
  judge() { for (const c in this.L.objs) { const o = this.L.objs[c]; if (o.t !== 'sync' || this.S.v[c]) continue; const a = this.sh.get(`y.${c}.A`), b = this.sh.get(`y.${c}.B`); if (a != null && b != null && Math.abs(a - b) <= SYNC) { this.sh.set('v.' + c, [1, this.ctx.time()]); this.fx('synced', { o }); } } }
  get hand() { return carried(this.S, this.d); }
  shards() { let n = 0; for (let i = 0; i < this.L.shards.length; i++) if (this.sh.get('s.' + i)) n++; return n; }
  energy() { return clamp(MAXE - (this.sh.get('f.A') || 0) - (this.sh.get('f.B') || 0) + this.shards() * GAIN, 0, MAXE); }
  /** Kendi boyutundaki yıldız parçasına dokunma */
  collect() { const b = this.b; if (b.st === 'fall') return; this.L.shards.forEach((s, i) => { if (s.d !== this.d || this.sh.get('s.' + i)) return; const p = this.center(s.c); if (Math.hypot(p.x - b.x, p.z - b.z) < .62 && Math.abs(p.y - b.y) < .9) { this.sh.set('s.' + i, 1); this.fx('shard', { i, p }); } }); }
  restore() { const c = this.sh.get('c.' + this.d); this.respawn(c ?? this.L.start[this.d], true); this.b.st = 'on'; this.refresh(true); }
}
export { DIRS };
