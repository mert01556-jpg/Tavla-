// Çözücü ayrı iş parçacığında: ipucu/bot hesabı oyunu takıltmasın. {n, S, id} → {id, r}
import { parse, solve } from './logic.js';
import { MAPS } from './maps.js';
const cache = {};
onmessage = e => { const { n, S, id } = e.data; let r = null; try { r = solve(cache[n] ||= parse(MAPS[n - 1]), S); } catch (err) { r = { plan: null, err: String(err) }; } postMessage({ id, r: r || { plan: null } }); };
