// Bölüm denetçisi: her bölüm çözülebilir mi, çıkmaz sokak var mı, iki oyuncu da gerçekten gerekli mi, yıldız parçaları alınabiliyor mu?
//   node duo/web/js/games/worlds/check.mjs [bölüm no…] [-v]
import { parse, solve, audit, alone, initial, FLAT, DIRS, regions } from './logic.js';
import { MAPS } from './maps.js';
import { chapters } from './levels.js';
import { writeFileSync } from 'fs';
const plans = [], args = process.argv.slice(2), v = args.includes('-v'), only = args.filter(a => /^\d+$/.test(a)).map(Number), meta = chapters.flatMap(c => c.levels); let bad = 0;
if (meta.length !== MAPS.length) { console.log(`UYARI: ${meta.length} başlık, ${MAPS.length} harita`); bad++; }
MAPS.forEach((def, i) => {
  const n = i + 1; if (only.length && !only.includes(n)) return; let L; const t0 = Date.now(); def.t ??= meta[i]?.title || '?'; try { L = parse(def); } catch (e) { console.log(`${n} ${def.t}: HATA ${e.message}`); bad++; return; }
  const p = [], w = []; for (const d of 'AB') { if (L.start[d] === undefined || L.goal[d] === undefined) p.push(d + ' başlangıç/geçit yok'); if (def[d].some(r => r.length !== L.W)) p.push(d + ' satır boyu farklı'); } if (p.length) { console.log(n, def.t, p.join('; ')); bad++; return; }
  const r = solve(L); if (!r) p.push('ÇÖZÜLEMİYOR'); const a = audit(L); if (!a.full) w.push('durum sınırı aşıldı'); if (r && a.dead.length) p.push(`ÇIKMAZ ${a.dead.length} durum`); if (a.got < a.shards) p.push(`parça ${a.got}/${a.shards}`); if (L.shards.length !== 3) p.push(`${L.shards.length} parça`);
  for (const d of 'AB') if (alone(L, d)) p.push(`${d} TEK BAŞINA geçiyor`);
  const idle = Object.values(L.objs).filter(o => ['lever', 'dial', 'plate', 'spot', 'echo', 'sync', 'ped', 'sock', 'altar', 'mir'].includes(o.t) && !o.deco).filter(o => solve(L, initial(L), { ban: o.ch, max: 20000 })).map(o => o.ch); if (r && idle.length) w.push('gereksiz: ' + idle.join(''));
  for (const d of 'AB') { const D = L.dims[d], R = regions(L)[d]; for (let y = 0; y < L.H - 1; y++) for (let x = 0; x < L.W; x++) for (const s of [-1, 1]) { const q = x + s; if (q < 0 || q >= L.W) continue; const c = y * L.W + x, e = (y + 1) * L.W + q; if (R[c] >= 0 && R[e] >= 0 && R[c] !== R[e] && Math.abs(D.h[c] - D.h[e]) < 2 && D.h[(y + 1) * L.W + x] < 0 && D.h[y * L.W + q] < 0) w.push(`${d} çapraz temas ${x},${y}`); } }
  if (r) plans[i] = { par: Math.round((r.cost * 1.8 + r.plan.length * 3 + 12) / 5) * 5, plan: r.plan.map(s => [s.d, s.k, s.to, s.o, s.act].filter((x, j) => j < 3 || x !== undefined)) };
  if (p.length) bad++; const alt = r ? r.plan.reduce((k, s, j) => k + (j && s.d !== r.plan[j - 1].d ? 1 : 0), 0) : 0;
  console.log(`${String(n).padStart(2)} ${def.t.padEnd(20)} ${p.length ? 'X ' + p.join('; ') : 'OK'} | durum ${a.states} adım ${r?.plan.length ?? '-'} el değişimi ${alt} süre ${r?.cost.toFixed(0) ?? '-'}sn ${w.length ? '! ' + w.join('; ') : ''} (${Date.now() - t0}ms)`);
  if (v && r) console.log('   ' + r.plan.map(s => `${s.d}:${s.k === 'move' ? '→' + (L.dims[s.d].ch[s.to] || `${s.to % L.W},${s.to / L.W | 0}`) : s.k === 'sync' ? 'BİRLİKTE ' + s.o : s.act + ' ' + s.o}`).join('  '));
  if (v && a.dead.length) { const S = a.dead[0], q = d => `${d}@${S.at[d] % L.W},${S.at[d] / L.W | 0}`; console.log('   çıkmaz örneği:', q('A'), q('B'), JSON.stringify(S.v), S.it.join(), JSON.stringify(S.e)); }
});
if (args.includes('--write') && !only.length && !bad) { writeFileSync(new URL('./plans.js', import.meta.url), '// Üretildi: node check.mjs --write  (hazır çözüm planı ve hedef süre; ipucu ve bot bunu kullanır)\nexport const PLANS = [\n' + plans.map(p => JSON.stringify(p)).join(',\n') + '\n];\n'); console.log('plans.js yazıldı'); }
console.log(bad ? `${bad} bölümde sorun` : 'Bütün bölümler geçti'); process.exitCode = bad ? 1 : 0;
