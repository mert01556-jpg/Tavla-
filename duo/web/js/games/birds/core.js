// Oyunun beyni: kendi kuşumun fiziği, partnerin öngörüsü, bağ, olaylar, hakemlik. Ekran bilmez → bot ve sınav betiği de aynı sınıfı kullanır.
// Kural: herkes yalnız KENDİ kuşunun düşmesine karar verir. Işık/kesme/yakalama iki telefondan birinin görmesi yeter (kümeler tekrar etmez, sıra önemsiz). Can, fener, kavuşma ve bitiş kurucunun.
import { bird, copy, step, hit, pos, surgeX, H, R, REST, SLING, CATCH, DASH_CD, SAVE, FEVER, SOLID, dashPow } from './world.js';
import { METER } from './maps.js';
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, hyp = Math.hypot, other = r => r === 'A' ? 'B' : 'A';
const segD = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy, k = l ? clamp(((px - x1) * dx + (py - y1) * dy) / l) : 0; return hyp(px - x1 - dx * k, py - y1 - dy * k); };
const stat = () => ({ orb: 0, save: 0, fall: 0, cut: 0, kill: 0, kick: 0, sling: 0, near: 0 });
const NEAR = new Set(['spike', 'rock', 'gate', 'beam', 'bat', 'rot']); // “kıl payı” sayılan engeller
const VAL = { A: 1, B: 1, N: 1, G: 2 };

export class Core {
  constructor(ctx, L, { on, lives = 4, tether = 1, rounds = 1 } = {}) {
    this.c = ctx; this.L = L; this.role = ctx.role; this.pr = other(ctx.role); this.host = ctx.solo ? !ctx.isBot : ctx.isHost; this.vs = L.mode === 'vs'; this.emit = on || (() => {}); this.lives = lives; this.rounds = rounds;
    this.me = this.mk(this.role); this.peer = this.mk(this.pr); this.b = { [this.role]: this.me, [this.pr]: this.peer }; this.err = { x: 0, y: 0 }; this.st = { cut: new Set(), brk: new Set(), kill: new Set(), crack: new Set() }; this.gz = new Map(); this.got = new Set(); this.claim = new Map(); this.adj = { A: 0, B: 0 }; this.slip = new Map();
    this.sc = 0; this.combo = 0; this.best = 0; this.m = 0; this.hot = false; this.fev = -99; this.comboT = -9; this.stat = { A: stat(), B: stat() }; this.near = []; this.i0 = 0; this.run = null; this.lt = 0; this.last = 0; this.lastRx = -9; this.dashT = { A: -9, B: -9 }; this.out = []; this.outT = 0; this.sendT = 0; this.over = null; this.bossHit = 0; this.byId = []; this.index(); this.fx = { mag: -9, dark: -9, shield: 0 }; this.held = { same: 0, all: 0 }; this.rs = [];
    this.W = { lt: 0, cam: 0, near: this.near, slip: this.slip, wind: [], ice: null, k: this.vs ? .55 * tether : 1, rest: this.vs ? 150 : REST }; this.oFar = null;
    ctx.on('e', ev => this.apply(ev, this.pr)); ctx.onState('b', s => this.rx(s));
    ctx.shared.on('run', r => this.newRun(r)); ctx.shared.on('fv', f => { if (f && f.t > this.fev + 1) this.feverOn(f.t, true); }); ctx.shared.on('h', h => { if (!this.host && h) this.sync(h); }); ctx.shared.on('end', e => e && this.ending(e)); ctx.shared.on('rs', r => { this.rs = r || []; });
  }
  mk(r) { return bird(r, this.vs ? 0 : undefined); }
  index() { for (const e of this.L.ents) this.byId[e.id] = e; this.i0 = 0; }
  get time() { return this._t ?? this.c.time(); }
  get fever() { return !this.vs && this.time - this.fev < FEVER && this.time >= this.fev; }
  get cam() { return this.L.tr.X(this.lt); }
  /** Hazır ekranının arkasında duran sahne */
  pose() { const L = this.L; this.run = { n: 0, cp: 0, hp: this.lives, t0: 1e9 }; this.lt = this.lt0 = 0; for (const p of ['A', 'B']) this.b[p].y = L.path(30, p === 'A' ? 'a' : 'b'); this.fill(0); }
  start() { const s = this.c.shared; this.st.brk.clear(); if (s.get('sv')) this.restore(s.get('sv')); if (s.get('h')) this.sync(s.get('h')); this.rs = s.get('rs', []); const r = s.get('run'), e = s.get('end'); this.last = this.time; if (r) this.newRun(r, true); else if (this.host) s.set('run', { n: 1, cp: 0, hp: this.lives, t0: this.time + (this.vs ? 1.2 : .9) }); if (this.host && !(this.run?.n > 0)) this.newRun(s.get('run')); if (e) this.ending(e); }
  /** Yeni can / yeni tur: iki kuş fenerden kalkar */
  newRun(r, resumed) {
    if (!r || (this.run && this.run.n >= r.n)) return; const L = this.L; if (this.vs && this.run && this.run.n > 0 && this.onRound) { this.onRound(r); return; } const x = L.cps[r.cp] || 0; this.run = r; this.lt0 = L.tr.T(x); this.lt = this.lt0; this.last = this.time; this.i0 = 0; this.pull = null;
    if (!resumed) { this.st.brk.clear(); this.st.kill.clear(); this.st.crack.clear(); } this.slip.clear(); this.gz.clear(); this.dq = 0; this.combo = 0; this.fev = -99;
    for (const p of ['A', 'B']) { const b = this.b[p]; Object.assign(b, this.mk(p)); b.y = L.path(x + 30, p === 'A' ? 'a' : 'b'); b.inv = r.t0 + 2; if (resumed) { b.inv = this.time + 2.6; b.y = L.path(L.tr.X(this.lt0 + this.time - r.t0) + 30, p === 'A' ? 'a' : 'b'); } } this.err.x = this.err.y = 0; this.idleTo = resumed ? this.time + 1.6 : r.t0 + 1.25; this.emit('run', { r, resumed }); if (resumed) this.c.send('e', { k: '?', n: r.n });
  }
  swap(L) { this.L = L; this.byId = []; this.index(); this.claim.clear(); this.adj.A = this.adj.B = 0; this.got.clear(); this.st.cut.clear(); this.run = null; }

  // ---------- girdi ----------
  press(v) { const b = this.me; if (!this.run || this.over) return; if (v === b.hold && !v) return; if (v) { if (b.idle && this.time < this.run.t0 - .25) return; if (b.idle) { b.idle = 0; b.vy = -120; } if (b.limp && !this.vs) { const t = this.time; if (t - (this.flT || 0) > .16) { this.flT = t; b.ky = -135; this.emit('flutter', {}); } } } b.hold = !!v; this.sendT = 0; }
  dash() {
    const b = this.me, o = this.peer, t = this.time, lt = this.lt; if (!this.run?.n || this.over || b.limp || b.idle) return false; if (lt < b.cd) { if (b.cd - lt < .22) this.dq = 1; else this.emit('nodash', {}); return false; } this.dq = 0;
    const W = this.W, iced = W.ice === this.role, d = hyp(b.x - o.x, b.y - o.y), sl = !iced && !o.limp && !o.idle && d > (this.vs ? 215 : SLING) && W.k > 0; b.cd = lt + (o.limp && !this.vs ? .6 : DASH_CD); if (iced) { b.kx += 250; b.ky -= 330; } else { b.vx = Math.max(b.vx, 0) + dashPow(sl); b.vy *= .3; b.du = lt + .27; if (sl) b.sl = lt + .55; }
    if (o.limp && !this.vs) this.act({ k: 'p', t }); this.act({ k: 'a', t, s: sl ? 1 : 0 }); this.sendT = 0; return true;
  }
  /** Olayı hem burada hem karşıda uygula */
  act(ev) { ev.n = this.run?.n; this.c.send('e', ev); this.apply(ev, this.role); }

  // ---------- zaman ----------
  tick() {
    const r = this.run, t = this.time; if (!r?.n) return; let dt = t - this.last; this.last = t; if (dt < 0 || dt > 1.2) { dt = 0; const l = this.lt0 + t - r.t0; for (const b of [this.me, this.peer]) { b.cd = Math.min(b.cd, l + DASH_CD); b.du = Math.min(b.du, l); b.sl = Math.min(b.sl, l); b.inv = Math.min(Math.max(b.inv, t + 1), t + 3); } } const L = this.L, goalLt = L.tr.T(Math.min(L.goal, 1e9)); const lt1 = this.lt0 + (t - r.t0); if (L.extend && L.extend(L.tr.X(lt1) + 1900)) this.index();
    this.fill(lt1); const n = Math.max(1, Math.ceil(dt / .0125)), h = dt / n; for (let i = 1; i <= n; i++) { this.lt = lt1 - dt + h * i; this.sub(h, t - dt + h * i); }
    this.lt = lt1; this.W.lt = lt1; this.W.cam = L.tr.X(lt1); const q = Math.exp(-9 * dt); this.err.x *= q; this.err.y *= q; if (this.combo && t - this.comboT > 4.5) { this.combo = 0; this.emit('combo', { n: 0 }); }
    if (!this.me.idle && !this.peer.idle && !this.me.limp && !this.peer.limp) { this.held.all += dt; if (this.me.hold === this.peer.hold) this.held.same += dt; }
    if (this.out.length && t - this.outT > .1) { this.outT = t; this.c.send('e', { k: 'o', i: this.out, t, n: r.n }); this.out = []; }
    if (this.dq && lt1 >= this.me.cd) { this.dq = 0; if (!this.me.limp) this.dash(); }
    this.push(t); if (this.host) this.judge(t, goalLt); if (this.vs && this.me.limp && t - this.me.tl > 1.25) this.act({ k: 'u', r: this.role, t });
  }
  fill(lt) { const L = this.L, E = L.ents, cam = L.tr.X(lt), N = this.near; N.length = 0; while (this.i0 < E.length && E[this.i0].x < cam - 460) this.i0++; while (this.i0 > 0 && E[this.i0 - 1].x >= cam - 460) this.i0--; for (let i = this.i0; i < E.length; i++) { const e = E[i]; if (e.x > cam + 1000) break; if (e.x > cam + 620 && e.k !== 'bat' && e.k !== 'lane') continue; if (this.st.brk.has(e.id)) continue; N.push(e); }
    const W = this.W; W.wind.length = 0; W.ice = null; this.dark = false; for (const z of L.zones) { if (z.x1 < cam - 500) continue; if (z.x0 > cam + 700) continue; if (z.k === 'wind') W.wind.push(z); else if (z.k === 'ice') { if (cam > z.x0 && cam < z.x1) W.ice = z.who; } else if (z.k === 'dark' && cam > z.x0 - 60 && cam < z.x1) this.dark = true; } }
  sub(h, t) {
    const { me, peer, W, st, L, vs } = this, lt = this.lt, cam = L.tr.X(lt); W.lt = lt; W.cam = cam; if (me.idle && t > this.idleTo) me.idle = 0; if (peer.idle && t > this.idleTo + .5) peer.idle = 0;
    const ox = peer.x, oy = peer.y; step(me, peer, h, W); const age = t - this.lastRx; if (age < .55 || peer.idle) step(peer, me, h, W); else { peer.vx *= Math.exp(-4 * h); peer.vy *= Math.exp(-4 * h); peer.x += peer.vx * h; peer.y += peer.vy * h; } void ox; void oy;
    const mx = cam + me.x, my = me.y, px = cam + peer.x + this.err.x, py = peer.y + this.err.y, d = hyp(mx - px, my - py), both = !me.limp && !peer.limp && !me.idle && !peer.idle, taut = both && !vs; if (this.over) return; const fev = this.fever, dash = lt < me.du, safe = me.limp || me.idle || t < me.inv || fev;
    // bağın kayaya takılması: kısa süre tutar, sonra kayar
    if (this.snag) { if (!this.snagOn || this.snagOn !== this.snag) { this.snagOn = this.snag; this.snagT = t; this.emit('snag', { e: this.snag }); } if (t - this.snagT > .75) { this.slip.set(this.snag.id, 1); this.emit('slip', { e: this.snag }); this.snagOn = null; } } else this.snagOn = null; this.snag = null;
    for (const e of this.near) {
      const k = e.k; if (st.brk.has(e.id)) continue;
      if (k === 'orb') { if (me.limp || this.got.has(e.id) || Math.abs(e.x - mx) > 170 && e.c !== 'G') continue; if (e.c === 'G' && !e.big) { if (taut && d > 62 && Math.abs(e.x - (mx + px) / 2) < 260 && segD(e.x, e.y, mx, my, px, py) < 17) this.take(e, t); else if (hyp(e.x - mx, e.y - my) < 30) this.take(e, t); continue; } if (!vs && e.c !== this.role && !fev) continue; const q = hyp(e.x - mx, e.y - my), rr = t < this.fx.mag ? 135 : fev ? 90 : e.big ? 46 : 36; if (q < rr) this.take(e, t); continue; }
      if (k === 'pad') { if (!me.limp && Math.abs(e.x - mx) < 66 && my > e.y - 62 && me.vy > -40 && t - (this.padT || -9) > .4) { this.padT = t; me.vy = -690; me.vx += 90; this.emit('pad', { e, mine: true }); } continue; }
      if (k === 'pw') { if (!me.limp && !this.got.has(e.id) && hyp(e.x - mx, e.y - my) < 44) { this.got.add(e.id); this.act({ k: 'w', i: e.id, ty: e.ty, t }); } continue; }
      if (k === 'surge') { if (!safe && !me.limp) { const p = pos(e, lt); if (p.on && me.x - 8 < surgeX(e, lt)) this.crash('golge', t); } continue; }
      if (k === 'rock' && both && !vs && !this.slip.has(e.id) && Math.abs(e.x - mx) < 200 && (my - e.y) * (py - e.y) < 0) { const p = pos(e, lt); if (segD(p.x, p.y, mx, my, px, py) < e.r * .75) this.snag = e; }
      if (taut) {
        if (k === 'lock' && !st.cut.has(e.id) && d > REST * .72 && Math.abs(e.x - mx) < 220) { const p = pos(e, lt), pX = p.x, pY = p.y; if (segD(pX, pY, mx, my, px, py) < e.r * .72 && (my - pY) * (py - pY) < 0) { this.act({ k: 'c', i: e.id, t }); continue; } }
        else if (k === 'cg' && Math.abs(mx - e.x) < 26 && Math.abs(px - e.x) < 110) { this.act({ k: 'x', i: e.id, w: 'cg', t }); continue; }
        else if (k === 'bat' && !st.kill.has(e.id) && d > 135) { const p = pos(e, lt); if (segD(p.x, p.y, mx, my, px, py) < 19) { this.act({ k: 'b', i: e.id, w: 'bag', t }); continue; } }
      }
      if (me.limp || !SOLID.has(k)) continue;
      if (!hit(e, mx, my, R, lt, st, this.role)) { if (!safe && NEAR.has(k)) { const g = this.gz.get(e.id), dx = Math.abs(e.x - mx); if (!g) { if (dx < 74 && hit(e, mx, my, R + 15, lt, st, this.role)) this.gz.set(e.id, t); } else if (g > 0 && t - g > .16 && !hit(e, mx, my, R + 15, lt, st, this.role)) { this.gz.set(e.id, -1); if (t - (this.gzT || -9) > .4) { this.gzT = t; this.act({ k: 'z', i: e.id, t }); } } } continue; }
      if (fev && !me.idle) { if (k === 'bat') this.act({ k: 'b', i: e.id, w: 'dash', t }); else if (k === 'lock') this.act({ k: 'c', i: e.id, t }); else if (k !== 'lane') this.act({ k: 'x', i: e.id, w: 'fev', t }); continue; }
      if (k === 'bat' && dash) { me.du = Math.max(me.du, lt + .17); this.act({ k: 'b', i: e.id, w: 'dash', t }); continue; }
      if (k === 'wall' && (dash || lt < me.sl)) { if (!e.big || lt < me.sl || st.crack.has(e.id)) this.act({ k: 'x', i: e.id, w: lt < me.sl ? 'sling' : 'dash', t }); else { this.act({ k: 'k', i: e.id, t }); me.vx = -330; me.du = -9; me.cd = lt + .5; } continue; }
      if (k === 'wall' && e.big && me.vx < -20) continue; if (safe) continue;
      if (vs && this.fx.shield) { this.fx.shield = 0; me.inv = t + 1.2; me.vx -= 120; this.emit('shield', { off: 1 }); continue; }
      this.crash(k, t);
    }
    if (!safe && me.x < -140) this.crash('geride', t);
    if (both && !vs && !fev) { /* yakınlık: bağ altına döner */ this.close = d < 70; }
    if (!vs && me.limp !== peer.limp && d < CATCH && t - (this.catchT || -9) > .5) { this.catchT = t; const r = me.limp ? this.role : this.pr; this.act({ k: 'u', r, by: other(r), t }); }
    if (vs && both && dash && d < 46 && t - (this.kickT || -9) > 2.2 && t > peer.inv && t - (this.hurtT || -9) > .7) { this.kickT = t; this.act({ k: 'kk', t, d: peer.y >= me.y ? 1 : -1 }); }
  }
  take(e, t) { this.got.add(e.id); this.out.push(this.vs ? [e.id, Math.round(t * 1000) / 1000] : e.id); if (this.vs) { this.claimed(e.id, this.role, Math.round(t * 1000) / 1000); } else this.gain(e, this.role, t); this.emit('orb', { e, who: this.role, mine: true }); }
  claimed(id, who, t) { const c = this.claim.get(id) || {}; c[who] = t; this.claim.set(id, c); this.got.add(id); }
  points() { const p = { A: 0, B: 0 }; for (const [id, c] of this.claim) { const e = this.byId[id]; if (!e) continue; const w = c.A == null ? 'B' : c.B == null ? 'A' : c.A <= c.B ? 'A' : 'B'; p[w] += e.big ? 5 : 1; } p.A = Math.max(0, p.A + this.adj.A); p.B = Math.max(0, p.B + this.adj.B); return p; }
  gain(e, who, t) { this.stat[who].orb++; this.bump(1, t); this.sc += 10 * VAL[e.c] * this.mult; this.meter(e.c === 'G' ? 2 : 1.05); }
  get mult() { return (this.fever ? 2 : 1) * (1 + Math.min(4, this.combo / 12 | 0)); }
  bump(n, t) { const a = this.combo / 12 | 0; this.combo += n; this.comboT = t; this.best = Math.max(this.best, this.combo); if ((this.combo / 12 | 0) > a && this.combo < 60) this.emit('combo', { n: this.combo, up: 1 }); }
  meter(v) { if (this.vs || this.fever || this.hot) return; this.m = clamp(this.m + v, 0, 100); if (this.m >= 100) { this.hot = true; this.emit('hot', {}); } }
  crash(why, t) { this.me.du = -9; this.act({ k: 'd', r: this.role, t, w: why }); if (this.vs) { const d = Math.min(4, this.points()[this.role]); if (d) this.act({ k: 'dl', r: this.role, d: -d, t }); } }
  feverOn(t, remote) { if (Math.abs(this.fev - t) < 2) { this.fev = Math.min(this.fev, t); return; } this.fev = t; this.hot = false; this.m = 0; if (this.host && !remote) this.c.shared.set('fv', { t }); this.emit('fever', { t }); }

  apply(ev, who) {
    const mine = who === this.role, t = ev.t, b = this.b, st = this.st, k = ev.k; if (ev.n != null && this.run && ev.n !== this.run.n && k !== 'o' && k !== 'c') return;
    switch (k) {
      case 'o': if (this.vs && ev.n !== this.run?.n) return; for (const q of ev.i) { const i = this.vs ? q[0] : q, e = this.byId[i]; if (!e) continue; if (this.vs) { const was = this.got.has(i); this.claimed(i, who, q[1]); if (!was) this.emit('orb', { e, who }); } else if (!this.got.has(i)) { this.got.add(i); this.gain(e, who, t); this.emit('orb', { e, who }); } } break;
      case 'c': { const e = this.byId[ev.i]; if (!e || st.cut.has(ev.i)) return; st.cut.add(ev.i); this.stat.A.cut++; this.stat.B.cut++; this.bump(3, t); this.sc += 60 * this.mult * (this.L.twist?.key === 'makas' ? 2 : 1); this.meter(9); if (e.boss) { this.bossHit++; if (this.host) this.save(); } this.emit('cut', { e }); break; }
      case 'z': { const e = this.byId[ev.i]; if (!e) return; this.stat[who].near++; if (!this.vs) { this.sc += 15 * this.mult; this.meter(2.5); this.comboT = t; } this.emit('graze', { e, who, mine }); break; }
      case '?': if (!mine) this.c.send('e', { k: 'S', n: this.run.n, v: this.snap() }); break;
      case 'S': if (!mine) this.merge(ev.v); break;
      case 'x': { const e = this.byId[ev.i]; if (!e || st.brk.has(ev.i)) return; st.brk.add(ev.i); if (ev.w !== 'cg') { this.sc += 30 * this.mult; this.bump(1, t); this.meter(ev.w === 'sling' ? 10 : 4); if (ev.w === 'sling') this.stat[who].sling++; } else this.meter(4); this.emit('break', { e, w: ev.w, who }); break; }
      case 'k': { const e = this.byId[ev.i]; if (!e) return; st.crack.add(ev.i); this.emit('crack', { e, who }); break; }
      case 'b': { const e = this.byId[ev.i]; if (!e || st.kill.has(ev.i)) return; st.kill.add(ev.i); this.stat[who].kill++; this.bump(2, t); this.sc += 40 * this.mult; this.meter(5); this.emit('kill', { e, w: ev.w, who }); break; }
      case 'd': { const q = b[ev.r]; if (q.limp) return; q.limp = 1; q.tl = t; q.hold = false; q.idle = 0; q.vy = Math.min(q.vy, 0) - 90; this.stat[ev.r].fall++; this.combo = 0; if (!this.hot) this.m = Math.max(0, this.m - 20); this.emit('down', { r: ev.r, w: ev.w, mine, t }); break; }
      case 'u': { const q = b[ev.r]; if (!q.limp) return; q.limp = 0; q.inv = Math.max(t, this.time) + 1.5; q.vy = -230; q.vx = Math.max(q.vx, 40); q.up = this.time; if (ev.by) { this.stat[ev.by].save++; this.meter(8); this.sc += 100; } this.emit('up', { r: ev.r, by: ev.by }); break; }
      case 'a': { this.dashT[who] = t; if (!mine) { const q = this.peer; q.du = this.lt + .15; if (ev.s) q.sl = this.lt + .4; } this.emit('dash', { who, s: ev.s, mine }); if (this.hot && !this.vs && Math.abs(this.dashT.A - this.dashT.B) < .6) this.feverOn(Math.max(this.dashT.A, this.dashT.B)); break; }
      case 'p': { if (!mine && this.me.limp) { const o = this.peer, m = this.me, d = hyp(o.x - m.x, o.y - m.y) || 1; m.kx += (o.x - m.x) / d * 330; m.ky += (o.y - m.y) / d * 430; } this.emit('pull', { who }); break; }
      case 'kk': { this.stat[who].kick++; (mine ? this.peer : this.me).inv = Math.max((mine ? this.peer : this.me).inv, this.time + 1.2); if (!mine) { this.hurtT = this.time; const m = this.me; if (!m.limp) { m.ky += ev.d * 480; m.kx -= 240; } } this.adj[who] += 2; this.adj[other(who)] -= 2; this.emit('kick', { who, mine }); break; }
      case 'dl': this.adj[ev.r] += ev.d; this.emit('drop', { r: ev.r, d: ev.d }); break;
      case 'w': { this.got.add(ev.i); const T = this.time; if (ev.ty === 'miknatis') { if (mine) this.fx.mag = T + 6; } else if (ev.ty === 'kalkan') { if (mine) this.fx.shield = 1; } else if (ev.ty === 'golge') { if (!mine) this.fx.dark = T + 4.5; } else { this.adj[who] += 3; this.adj[other(who)] -= 3; if (!mine && !this.me.limp) { this.me.kx -= 330; this.me.ky += 160; } } this.emit('power', { ty: ev.ty, who, mine, e: this.byId[ev.i] }); break; }
    }
  }

  // ---------- partner ----------
  push(t) { const b = this.me; if (t < this.sendT) return; this.sendT = t + .03; this.c.state('b', [this.run.n, Math.round(this.lt * 1000) / 1000, Math.round(b.x), Math.round(b.y), Math.round(b.vx), Math.round(b.vy), (b.hold ? 1 : 0) | (this.lt < b.du ? 2 : 0) | (b.limp ? 4 : 0) | (this.lt < b.sl ? 8 : 0) | (b.idle ? 16 : 0)]); }
  rx(s) {
    if (!this.run || s[0] !== this.run.n) return; const p = this.peer, dx = p.x + this.err.x, dy = p.y + this.err.y, t = this.time, f = s[6], W = this.W, lt = this.lt; if (s[1] < (this.rxLt || 0) - .6) this.rxLt = 0; if (s[1] < this.rxLt) return; this.rxLt = s[1]; this.lastRx = t;
    p.x = s[2]; p.y = s[3]; p.vx = s[4]; p.vy = s[5]; p.hold = !!(f & 1); p.idle = f & 16 ? 1 : 0; const q = Math.max(0, Math.min(.4, lt - s[1])); if (f & 2) p.du = Math.max(p.du, s[1] + .12); if (f & 4) { if (!p.limp && t - (p.up || -9) > .9) { p.limp = 1; p.tl = t; } } else if (p.limp && t - p.tl > .9) p.limp = 0;
    const L0 = W.lt, C0 = W.cam, n = Math.ceil(q / .02); for (let i = 0; i < n; i++) { W.lt = s[1] + q * i / n; W.cam = this.L.tr.X(W.lt); step(p, this.me, q / n, W); } W.lt = L0; W.cam = C0; this.err.x = dx - p.x; this.err.y = dy - p.y; if (hyp(this.err.x, this.err.y) > 170) this.err.x = this.err.y = 0;
  }

  // ---------- hakem (kurucu) ----------
  cpNow() { let c = this.run.cp; const cam = this.cam; while (c + 1 < this.L.cps.length && this.L.cps[c + 1] <= cam) c++; return c; }
  judge(t, goalLt) {
    const a = this.me, b = this.peer, s = this.c.shared, r = this.run, L = this.L; if (this.over) return;
    if (t - (this.hT || 0) > .5) { this.hT = t; const h = [this.sc, this.combo, Math.round(this.m), this.hot ? 1 : 0, this.stat, this.best, this.bossHit]; const j = JSON.stringify(h); if (j !== this.hJ) { this.hJ = j; s.set('h', JSON.parse(j)); } } if (t - (this.sT || 0) > 4) { this.sT = t; this.save(); }
    if (this.vs) { if (this.lt > goalLt + .9) this.roundEnd(); return; }
    if (L.boss && this.bossHit >= L.boss.hp) return this.close_({ win: 1, boss: 1, t }); if (this.lt >= goalLt && !(a.limp || b.limp)) { if (L.boss) { const hp = r.hp - 1; this.save(); if (hp <= 0) return this.close_({ win: 0, kac: 1, t }); const f = L.ents.find(e => e.boss && !this.st.cut.has(e.id)); let c = 0; while (c + 1 < L.cps.length && L.cps[c + 1] < f.x - 60) c++; return s.set('run', { n: r.n + 1, cp: c, hp, t0: t + 1.6, tur: 1 }); } if (!a.limp && !b.limp) return this.close_({ win: 1, t }); }
    const late = q => q.limp && t - q.tl > SAVE + (q === b ? .15 : .4); if (a.limp && b.limp ? t - Math.max(a.tl, b.tl) > .8 : late(a) || late(b)) { const hp = r.hp - 1; this.save(); if (hp <= 0) return this.close_({ win: 0, t }); const run = { n: r.n + 1, cp: this.cpNow(), hp, t0: t + 1.15, m: this.enUzak }; s.set('run', run); }
  }
  close_(e) { if (this.over) return; this.save(); this.c.shared.set('end', e); this.ending(e); }
  ending(e) { if (this.over) return; this.over = e; this.me.hold = false; if (e.win) { this.idleTo = 1e12; for (const b of [this.me, this.peer]) { b.idle = 1; b.limp = 0; b.vy = Math.min(b.vy, -60); } } this.emit('end', e); if (this.host && e.vs) return this.c.after(1200, () => this.onFinish?.({ vs: 1, rs: this.rs.length ? this.rs : this.c.shared.get('rs', []) })); if (this.host) this.c.after(e.boss ? 3600 : e.win ? 2100 : 1700, () => this.finish(e)); }
  get meters() { return Math.max(0, Math.round(this.cam / METER)); }
  /** Sonsuzda bu uçuşta varılan en uzak yer: fenerden yeniden kalkmak onu geri almaz */
  get enUzak() { return Math.max(this.run?.m || 0, this.meters); }
  finish(e) {
    const { stat: S, L } = this, all = L.ents.reduce((n, x) => n + (x.k === 'orb' && x.x < this.cam + 80), 0) || 1, pct = Math.min(100, Math.round((S.A.orb + S.B.orb) / all * 100)), falls = S.A.fall + S.B.fall, cuts = this.st.cut.size, locks = L.ents.filter(x => x.k === 'lock' && x.x < this.cam).length || 1, sync = clamp(Math.round(48 + 26 * Math.min(1, cuts / locks) + 26 * (this.held.all ? this.held.same / this.held.all : .5) - falls * 2.5), 5, 100);
    this.onFinish?.({ e, pct, falls, sync, sc: this.sc, stat: S, best: this.best, lost: this.lives - this.run.hp, meters: this.enUzak, cuts });
  }
  roundEnd() { if (this.roundN === this.run.n) return; this.roundN = this.run.n; const p = this.points(), rs = [...this.rs, p]; this.rs = rs; this.c.shared.set('rs', rs); const w = x => rs.filter(q => q[x] > q[x === 'A' ? 'B' : 'A']).length, need = (this.rounds / 2 | 0) + 1, done = rs.length >= this.rounds || w('A') >= need || w('B') >= need; this.emit('round', { p, rs, done }); if (done) { this.over = { vs: 1 }; this.c.shared.set('end', { vs: 1 }); this.c.after(3000, () => this.onFinish?.({ vs: 1, rs })); } else this.c.shared.set('run', { n: this.run.n + 1, cp: 0, hp: 0, t0: this.time + 5.2 }); }

  // ---------- kayıt ----------
  /** Yeniden açılan telefona anlık durum (kaçırdığı olaylar) */
  snap() { return this.vs ? { c: [...this.claim].map(([i, c]) => [i, c.A ?? null, c.B ?? null]), a: { ...this.adj }, n: this.run.n } : { g: [...this.got], k: [...this.st.cut], b: [...this.st.brk], l: [...this.st.kill] }; }
  merge(v) { if (this.vs) { if (v.n !== this.run?.n) return; for (const [i, a, b] of v.c) { if (a != null) this.claimed(i, 'A', a); if (b != null) this.claimed(i, 'B', b); } Object.assign(this.adj, v.a); return; } for (const i of v.g) this.got.add(i); for (const i of v.k) this.st.cut.add(i); for (const i of v.b) this.st.brk.add(i); for (const i of v.l) this.st.kill.add(i); this.bossHit = Math.max(this.bossHit, [...this.st.cut].filter(i => this.byId[i]?.boss).length); }
  save() { if (this.vs) { this.c.shared.set('sv', this.snap()); return; } const min = this.L.extend ? this.L.cps[this.run.cp] - 100 : -1, f = s => [...s].filter(i => (this.byId[i]?.x ?? 0) > min).map(i => i.toString(36)).join('.'); this.c.shared.set('sv', { g: f(this.got), k: f(this.st.cut) }); }
  restore(v) { if (this.vs) { if (v.n === this.c.shared.get('run')?.n) { for (const [i, a, b] of v.c || []) this.claim.set(i, { ...(a != null && { A: a }), ...(b != null && { B: b }) }), this.got.add(i); Object.assign(this.adj, v.a); } return; } if (this.L.extend) { const r = this.c.shared.get('run'); while (r && this.L.cps.length <= r.cp + 1) this.L.extend(this.L.x + 500); this.index(); } const p = s => s ? s.split('.').map(x => parseInt(x, 36)) : []; for (const i of p(v.g)) this.got.add(i); for (const i of p(v.k)) this.st.cut.add(i); }
  sync(h) { this.sc = h[0]; this.combo = Math.max(h[1], this.combo && this.time - this.comboT < .6 ? this.combo : 0); if (!this.fever) { this.m = h[2]; if (h[3] && !this.hot && !this.fever && this.time - this.fev > FEVER + 1) { this.hot = true; this.emit('hot', {}); } } this.stat = JSON.parse(JSON.stringify(h[4])); this.best = h[5]; this.bossHit = Math.max(this.bossHit, h[6] || 0); }
}
/** Çekirdeği şimdiye kadar ince dilimlerle yürüt: kare hızı düşse de otomatik oyuncu aynı oynar */
export function advance(core, auto, t = core.c.time()) {
  if (!auto) { core._t = t; core.tick(); core._t = undefined; return; } const a = Math.max(core.last, t - 1.1); if (core.run?.n && t > a) for (let q = a + .035; q < t; q += .035) { core._t = q; core.tick(); auto.tick(); } core._t = t; core.tick(); core._t = undefined; auto.tick();
}
