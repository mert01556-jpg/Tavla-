// Yarış arası kart: kim kazandı, süreler, seri durumu, foto finiş karesi, sıradaki pist.
import { h } from '../../core/util.js';
import { trackById } from './data.js';
import { miniSvg } from './harita.js';
import { mss } from './hud.js';
const C = { A: '#6fdcf5', B: '#ff8fc4' };
export function heatCard(ctx, core, r, champ, photo) {
  const n = core.heats.n, w = r.w, me = core.role, P = ctx.players, l = w === 'A' ? 'B' : 'A', d = r.A && r.B ? Math.abs(r.A - r.B) : 0, close = d && d < .35, next = !champ && trackById(core.heats.list[core.h + 1]?.pist);
  const title = close ? 'Foto finiş!' : champ ? (w === me ? 'Yarış senin!' : `${P[w].name} kazandı!`) : (w === me ? 'Bu yarış senin!' : `Bu yarış ${ctx.ek('in')}!`);
  return h('div.rc-ht', { style: { '--w': C[w] } }, photo && close ? h('div.pol', h('img', { src: photo, alt: '' }), h('b', w === me ? 'Burun farkıyla sen' : `Burun farkıyla ${P[w].name}`), h('span', `${d.toFixed(3).replace('.', ',')} saniye`)) : null,
    h('div.hw', h('span', n > 1 ? `${core.h + 1}. yarış, ${core.def.ad}` : core.def.ad), h('h2', title)),
    h('div.hr', [w, l].map((q, i) => h('div', { class: i ? '' : 'win', style: { '--c': C[q] } }, h('b', P[q].name), i && r[q] ? h('em', `+${d.toFixed(close ? 3 : 2).replace('.', ',')} sn`) : null, h('strong', r[q] ? mss(r[q]) : 'Yolda kaldı')))),
    n > 1 ? h('div.hs', h('b', String(core.wins.A)), h('i'), h('b', String(core.wins.B))) : null,
    next ? h('div.hn', { style: { '--t': next.renk } }, h('div', { html: miniSvg(next.id, next.renk, 120, 90) }), h('div', h('span', core.h + 2 === n ? 'Son yarış, her şey burada' : 'Sıradaki pist'), h('b', next.ad))) : null);
}
