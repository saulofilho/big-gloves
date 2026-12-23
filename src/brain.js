// The computer's boxer. It sees you late, like a person does: level 0 is slow and shy, level 1 is quick and mean.
import { PUNCH, CLOSE, gap, tired, windCap, dice } from './sim.js';
const MIX = { slick: { far: 74, set: ['jab', 'jab', 'jab-straight', 'straight', 'jab-jab-straight', 'jab-hook'] }, balanced: { far: 62, set: ['jab', 'jab-straight', 'jab-straight-hook', 'straight', 'hook', 'overhand'] }, bully: { far: 46, set: ['jab-hook', 'hook', 'overhand', 'straight-hook', 'jab-overhand', 'hook-uppercut'] } };
const NEAR = ['hook', 'uppercut', 'hook-uppercut', 'hook-hook', 'uppercut-hook', 'hook-straight'];
export function mind(level, seed = 7) { return { level, rnd: dice(seed), seen: [], id: -1, plan: [], wait: 40, hold: 0, act: {}, drift: 0, driftT: 0, mash: 0 }; }
export function think(g, side, m) {
  const f = g.men[side], o = f.foe, { level: L, rnd } = m, i = { x: 0 }, d = gap(g);
  if (g.phase === 'down') { if (g.floor === f && f.act === 'down') { m.mash += (2.6 + L * 1.7 + (f.who.chin - 50) / 50 * 1.8) / 60 * (.6 + rnd() * .8); if (m.mash >= 1) { m.mash -= 1; i.slip = true; } } m.plan = []; m.wait = 30; return i; }
  if (g.phase === 'clinch') { if (rnd() < (g.held === f ? .02 : .035)) { if (g.held !== f && rnd() < .5) i.clinch = true; else i.punch = 'hook'; } return i; }
  if (g.phase !== 'box') { m.seen.length = 0; return i; }
  m.seen.push({ act: o.act, id: o.id, punch: o.punch, zone: o.zone, done: o.done, guard: o.guard, duck: o.duck, rocked: o.rocked, stun: o.act === 'hurt' }); const late = Math.round(15 - L * 9); if (m.seen.length > late + 1) m.seen.shift(); const s = m.seen[0];
  // defence: one decision for each punch he sees coming
  if (s.act === 'punch' && s.id !== m.id && f.act !== 'punch') {
    m.id = s.id; const p = PUNCH[s.punch]; if (d < p.reach + 14 && rnd() < .06 + L * .85 - (f.rocked ? .15 : 0)) {
      const r = rnd(), slick = f.who.style === 'slick'; m.hold = 15 + rnd() * 10 | 0; if (s.zone === 'body') m.act = { guard: true, down: true }; else if (p.line && r < (slick ? .55 : .22)) { m.act = {}; i.slip = true; } else if (s.punch === 'hook' && r < .4) m.act = { down: true }; else m.act = r < .8 || L < .3 ? { guard: true } : { x: -f.dir };
    }
  }
  if (f.act === 'hurt' && f.t === 1 && rnd() < .1 + L * .75) { m.hold = 18 + rnd() * 22 | 0; m.act = { guard: true, down: f.hurtZone === 'body' && rnd() < .6 }; m.plan = []; }
  if (m.hold > 0) { m.hold--; Object.assign(i, m.act); if (m.hold === 0 && f.counter > 0) { m.plan = [{ punch: d < CLOSE + 4 ? 'uppercut' : 'straight' }]; m.wait = 0; } if (f.counter > 0 && rnd() < L * .25) { m.hold = 0; m.plan = [{ punch: d < CLOSE + 8 ? 'hook' : 'straight' }]; m.wait = 0; } return i; }
  // offence
  const spent = f.wind < 26 + (1 - L) * 8, mix = MIX[f.who.style], far = f.rocked || spent ? 96 : o.rocked ? 50 : mix.far;
  if ((f.rocked || spent) && d < CLOSE + 10 && f.holds < 3 && rnd() < .012 + L * .03) i.clinch = true;
  if (m.plan.length) { if (f.act === 'idle' || (f.act === 'punch' && f.t > f.up)) { if (f.wantT <= 0) { const n = m.plan[0], reach = PUNCH[n.punch].reach - 4; if (d > reach && f.act === 'idle') { i.x = f.dir; if (m.late++ > 34) m.plan = []; } else { Object.assign(i, n); m.plan.shift(); m.late = 0; } } } return i; }
  if (--m.driftT <= 0) { m.driftT = 20 + rnd() * 40; m.drift = (rnd() - .5) * 26; m.shell = rnd() < (spent || f.rocked ? .8 : .16 + L * .62); }
  const goal = far + m.drift, back = Math.abs(f.x) > 235 && f.x * f.dir < 0; if (d > goal + 5) i.x = f.dir; else if (d < goal - 7 && !back) i.x = -f.dir; if (m.shell && d < 96) i.guard = true;
  if (--m.wait <= 0 && d < Math.max(92, far + 20) && !(spent && !o.rocked && rnd() < .9)) {
    const list = d < CLOSE + 6 ? NEAR : mix.set; let c = list[rnd() * list.length | 0].split('-'); if (o.rocked && s.rocked) c = [...c, 'hook', 'straight'].slice(0, 4);
    let low = rnd() < (s.guard ? .3 + L * .3 : .2); if (s.duck > 4 && d < CLOSE + 8 && rnd() < L) { c = ['uppercut', 'hook']; low = false; }
    m.plan = c.map((n, k) => n === 'overhand' ? { punch: 'straight', up: true } : { punch: n, down: low && (k === c.length - 1 || rnd() < .5) }); m.late = 0; m.wait = (150 - L * 125) * (.5 + rnd()) * (o.rocked ? .4 : 1) + (tired(f) ? 40 : 0);
  }
  return i;
}
