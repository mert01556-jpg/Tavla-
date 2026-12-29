// Otomatik oyuncu: modelin herkese açık parmak işlevlerini (down/move/up) kullanır; yalnız kendi rolünün gördüğü ve partnerinden gelen bilgiyle oynar.
// Hem test (autoplay) hem tek kişilik oyundaki partner (bot) budur. pace: 1 = usta, 2+ = sakin partner.
export class Auto {
  constructor(model, { pace = 1, bot = false } = {}) { this.m = model; this.pace = pace; this.bot = bot; this.job = null; this.wait = .6 * pace; this.known = new Set(); this.pingT = -9; this.idleT = 0; this.tried = new Map(); }
  stop() { if (this.job) { this.m.cancel(); this.job = null; } }
  _known(e) { const m = this.m; if (m.tips.has(e.i) || this.known.has(e.i)) return true; const c = m.c.clue; if (m.sees(e) && (c === 'ghost' || c === 'num' || c === 'mag')) { if (!m.c.lamp || c !== 'ghost') return true; const a = m.pos(e.a), b = m.pos(e.b); return m.lit((a.x + b.x) / 2, (a.y + b.y) / 2) > .3; } if (m.sees(e) && m.ghost(e) > .4) { this.known.add(e.i); return true; } return false; }
  _look() { const m = this.m; if ((m.c.clue === 'mem' || m.c.clue === 'deg') && m.peekOn() > .4) for (const e of m.edges) if (m.sees(e)) this.known.add(e.i); }
  _path(pts, speed, done, hold) { this.job = { pts, i: 0, speed: speed / this.pace ** .5, done, hold, held: 0 }; const p = pts[0](); this.x = p.x; this.y = p.y; this.m.down(p.x, p.y); if (!this.m.d && this.m.fin) this.m.fin.used = true; }
  _drag(s, to, opt = {}) { const m = this.m, A = {}, B = {}; this._path([() => m.pos(s, undefined, A), typeof to === 'function' ? to : () => m.pos(to, undefined, B)], 1.5, opt.done, opt.hold); if (!m.d) { this.job = null; m.up(); this.wait = .3; return false; } return true; }
  tick(dt) {
    const m = this.m; if (m.over) return this.stop(); this._look(); const e = m.epoch();
    if (e !== null) { if (this.job) this.stop(); this.wait = .5; if (this.rotE !== e) { this.rotE = e; this.rw = .7 * this.pace; } if ((this.rw -= dt) > 0) return; const a = m.angle(m.role); if (Math.abs(a) > 1.5) { m.down(0, .9); const st = Math.min(Math.abs(a), 48 * dt / this.pace) * -Math.sign(a); m.turn(st); if (Math.abs(a + st) <= 1.5) m.up(); } return; }
    if (this.job) return this._run(dt); if ((this.wait -= dt) > 0) return; this._choose();
  }
  _run(dt) {
    const j = this.job, m = this.m; if (!j) return; const p = j.pts[Math.min(j.i + 1, j.pts.length - 1)](), dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy), st = j.speed * dt;
    if (j.drag !== undefined && !m.d) { this.job = null; m.up(); this.wait = .35 * this.pace; return; }
    if (d <= st + .004) { this.x = p.x; this.y = p.y; if (j.i < j.pts.length - 2) j.i++; else { m.move(this.x, this.y); j.held += dt; if (!j.hold || j.held > j.hold || (j.until && j.until())) { this.job = null; m.up(); j.done?.(); } return; } }
    else { this.x += dx / d * st; this.y += dy / d * st; } m.move(this.x, this.y); if (j.isDrag && !m.d) { this.job = null; m.up(); this.wait = .3 * this.pace; }
  }
  _clear(e) { const m = this.m, a = m.pos(e.a), b = m.pos(e.b), t = m.t; return m.planets.every(p => [.0, .5, 1].every(k => { const q = m.planet(p, t + k), dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / L)); return Math.hypot(q.x - a.x - u * dx, q.y - a.y - u * dy) > .13; })); }
  _choose() {
    const m = this.m, t = m.t, me = m.role;
    // 1) partnerinin bulutlarını sil
    const cl = m.clouds.find(q => q.o !== me && m.cloudOn(q)); if (cl && (!this.bot || t > 3)) { const P = {}, f = (a, b) => () => { m.cloudPos(cl, undefined, P); return { x: P.x + a, y: P.y + b }; }; const st = [[-.25, -.12], [.25, .12], [.2, -.22], [-.2, .22], [0, -.28], [0, .28], [.05, 0]].find(([a, b]) => { const q = f(a, b)(); return m.pick(q.x, q.y, { own: true, max: .1 }) < 0; }) || [0, 0]; this._path([f(...st), f(-.25, -.12), f(.25, -.06), f(-.25, .03), f(.25, .1), f(-.25, .17), f(.2, .2)], 2.4, null); this.wait = .3 * this.pace; return; }
    const open = m.seq.filter(e => !m.done.has(e.i) && e !== m.final), fin = m.final;
    // 2) son çizgi: ortaya kadar çek, bekle
    if (m.ready) { const s = m.stars[fin.a].o === me ? fin.a : fin.b, o = s === fin.a ? fin.b : fin.a; if (m.clouded(s) || !this._clear(fin)) { this.wait = .4; return; } if (this.bot && !m.pd && !this.finW) { this.finW = true; this.wait = 1.1; return; } const A = {}, B = {}; if (this._drag(s, () => { m.pos(s, undefined, A); m.pos(o, undefined, B); return { x: A.x + (B.x - A.x) * .56, y: A.y + (B.y - A.y) * .56 }; }, { hold: 6 })) this.job.isDrag = true; this.wait = .25; return; }
    // 3) partnerinin bilmediği çizgiyi göster
    if (m.c.cross && t - this.pingT > 1.6 * this.pace) { const e = open.find(e => e.o !== me && e.o !== 'X' && m.sees(e) && (m.c.clue !== 'num' || e === m.next) && this._canTell(e) && t - (m.sent.get(e.i) ?? -99) > 7); if (e) { this.pingT = t; this.wait = .45 * this.pace; m.ping({ e: e.i }); return; } }
    // 4) hatırla
    if ((m.c.clue === 'mem' || m.c.clue === 'deg') && !open.some(e => m.sees(e) && this.known.has(e.i)) && open.some(e => m.sees(e)) && !m.peekOn() && m.peeksLeft() > 0) { m.peek(); this.wait = .8; return; }
    // 5) çiz
    const can = open.filter(e => (e.o === me || e.o === 'X') && this._known(e) && (m.c.clue !== 'num' || e === m.next) && (this.tried.get(e.i) || -9) < t - 1.2);
    can.sort((a, b) => this._pri(a) - this._pri(b)); for (const e of can) { const s = m.stars[e.a].o === me ? e.a : e.b, o = s === e.a ? e.b : e.a; if (m.clouded(s) || !this._clear(e)) continue; if (m.c.lamp && !m.linked(s) && m.lit(m.pos(s).x, m.pos(s).y) < .35) continue; this.tried.set(e.i, t); this.idleT = 0;
      if (e.o === 'X') { const A = {}, B = {}, t0 = t, w = (this.bot ? 2.4 : 1.8); if (this._drag(s, () => { m.pos(s, undefined, A); m.pos(o, undefined, B); const k = m.t - t0 > w && !m.pd ? 1 : m.t - t0 > w + 2.5 ? 1 : .58; return { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k }; }, { hold: 9 })) { this.job.isDrag = true; this.job.until = () => m.d && m.d.m === o && m.t - t0 > w + .5; } } else if (this._drag(s, o)) this.job.isDrag = true;
      this.wait = (.35 + Math.random() * .3) * this.pace; return; }
    // 6) yapılacak iş yok: feneri partnerin yıldızına tut, bot uzun bekleyişte tahmin eder
    this.idleT += .25; this.wait = .25; if (m.c.lamp) { const e = open.find(e => e.o === m.peer && (m.c.clue !== 'num' || e === m.next)) || open.find(e => e.o === 'X') || open[0]; if (e) { const s = m.stars[e.a].o === m.peer ? e.a : e.b, o = s === e.a ? e.b : e.a, P = {}, Q = {}; this._path([() => { const l = m.lamp[me]; return { x: l.x, y: l.y }; }, () => { m.pos(s, undefined, P); m.pos(o, undefined, Q); return { x: P.x * .65 + Q.x * .35, y: P.y * .65 + Q.y * .35 }; }], 1.6, null, 1.3); m.d = null; if (m.fin) m.fin.used = true; } }
    if (this.bot && this.idleT > 8 && !m.pd) { const e = open.find(e => e.o === me && (m.c.clue !== 'num' || e === m.next)); if (e) { this.known.add(e.i); m.tips.add(e.i); } this.idleT = 3; }
  }
  /** Partnerin çizgisini söyleyebilmek için onu gerçekten görmüş olmalı */
  _canTell(e) { return this.known.has(e.i) || ['ghost', 'num', 'mag'].includes(this.m.c.clue); }
  _pri(e) { const p = this.m.pd; if (p && (p.s === e.a || p.s === e.b)) return -5; return e.k + (e.o === 'X' ? 2.5 : 0); }
}
