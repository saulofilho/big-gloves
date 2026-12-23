import { newFight, step, nextRound, corner, best } from '../src/sim.js';
import { mind, think } from '../src/brain.js';
export function bout(a, b, la, lb, { rounds = 3, seed = 1, left } = {}) { // two computers, start to finish
  const g = newFight({ men: [a, b], rounds, seed }), m = [mind(la, seed * 3 + 1), mind(lb, seed * 5 + 2)], log = {}; let n = 0;
  while (g.phase !== 'over' && n++ < 200000) { if (g.phase === 'rest') { [0, 1].forEach(i => corner(g, i, best(g.men[i]))); nextRound(g); } const p = left ? left(g) : think(g, 0, m[0]); for (const e of step(g, [p, think(g, 1, m[1])])) log[e.k] = (log[e.k] ?? 0) + 1; for (const f of g.men) for (const k of ['x', 'head', 'body', 'wind', 'cut']) if (!Number.isFinite(f[k])) throw new Error('lost ' + k); }
  if (g.phase !== 'over') throw new Error('never ends'); g.log = log; g.ticks = n; return g;
}
export const check = (ok, what) => { if (!ok) { console.error('FAIL', what); process.exitCode = 1; } else console.log('ok  ', what); };
