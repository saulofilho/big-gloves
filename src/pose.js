// Where every joint wants to be. Hands are measured from the middle of the shoulders.
import { PUNCH } from './sim.js';
const BASE = { hx: -2, hy: 48, lx: 15, ly: 0, rx: -15, ry: 0, lean: .1, tw: .75, nod: .06, hdx: 1, hdy: -1, Lx: 23, Ly: -1, Lz: -4, Rx: 14, Ry: 0, Rz: 9, Le: -.2, Re: -.4 };
const P = o => ({ ...BASE, ...o }), mixp = (a, b, k) => { const o = {}; for (const n in BASE) o[n] = a[n] + (b[n] - a[n]) * k; o.flat = k > .5 ? b.flat : a.flat; return o; }, ease = t => t * t * (3 - 2 * t), clamp = t => Math.max(0, Math.min(1, t));
const LOW = { hy: 36, lean: .42, hx: -6, lx: 18, rx: -18, hdx: 2, hdy: -4, Lx: 17, Ly: 4, Rx: 13, Ry: 4 };
export const POSES = {
  guard: BASE, high: P({ Lx: 14, Ly: 11, Lz: -2, Rx: 12.5, Ry: 11, Rz: 9, hdy: -4, hdx: -1, lean: .16, tw: .55 }), low: P({ ...LOW, Lx: 14, Ly: -6, Rx: 11, Ry: -7, Rz: 9 }), duck: P(LOW), slip: P({ hy: 43, lean: -.26, tw: .95, hdx: -7, hdy: -3, nod: -.12, Lx: 17, Ly: 0, Rx: 11, Ry: 5 }), stand: P({ hy: 49.5, lean: 0, tw: .5, Lx: 10, Ly: -22, Lz: -10, Rx: 1, Ry: -27, Rz: 15, lx: 8, rx: -8, hdx: 0, hdy: 0 }),
  hurtHead: P({ lean: -.3, hdx: -7, hdy: -1, nod: -.5, Lx: 22, Ly: -8, Rx: 8, Ry: -6, tw: .5 }), hurtBody: P({ lean: .66, hy: 42, hx: -8, hdx: 3, hdy: -3, nod: .3, Lx: 12, Ly: -14, Rx: 9, Ry: -15 }), rocked: P({ hy: 43, lean: .02, hdx: -2, hdy: -3, nod: .22, Lx: 17, Ly: -10, Rx: 9, Ry: -6, lx: 17, rx: -12 }),
  fall: P({ hx: -14, hy: 26, lean: -.85, hdx: -4, hdy: 0, nod: -.4, lx: 16, ly: 6, rx: 2, Lx: 6, Ly: 22, Rx: -12, Ry: 18, Rz: 14 }), flat: P({ hx: -12, hy: 10, lean: -1.48, hdx: 0, hdy: 1, nod: 0, lx: 34, ly: 0, rx: 24, ry: 0, tw: .1, Lx: -6, Ly: 8, Lz: -26, Rx: 4, Ry: -4, Rz: 24, flat: true }), knee: P({ hx: -8, hy: 27, lean: .5, lx: 14, ly: 0, rx: -26, ry: 0, hdx: 2, hdy: -4, nod: .35, Lx: 16, Ly: -26, Rx: 14, Ry: -34, Rz: 12 }),
  win: P({ hy: 50, lean: -.06, tw: .3, Lx: 8, Ly: 34, Lz: -12, Rx: -6, Ry: 35, Rz: 14, hdx: 0, hdy: 1, nod: -.15, lx: 9, rx: -11, Le: .6, Re: -.8 }), hold: P({ hx: 0, lean: .3, hdx: 3, hdy: -4, nod: .3, Lx: 25, Ly: -7, Lz: -12, Rx: 24, Ry: -9, Rz: 15, tw: .35, hy: 46 }), sit: P({ hx: -4, hy: 27, lean: .02, lx: 21, rx: 11, tw: .35, Lx: 13, Ly: -19, Rx: 7, Ry: -21, Rz: 14, hdy: -1, nod: -.08 }),
  sulk: P({ hy: 48, lean: .16, tw: .4, nod: .45, hdx: 3, hdy: -4, Lx: 8, Ly: -28, Lz: -10, Rx: 3, Ry: -28, Rz: 14, lx: 8, rx: -9 }), point: P({ hy: 49.5, lean: .06, tw: 0, Lx: 8, Ly: -24, Lz: -12, Rx: 33, Ry: 4, Rz: 10, lx: 8, rx: -8 }), wave: P({ hy: 49.5, lean: .1, tw: .1, Lx: 14, Ly: 26, Lz: -14, Rx: 14, Ry: 26, Rz: 16, lx: 9, rx: -9 }),
};
// a hand travels: pulled back a little, out to the mark, home again
const WIND = { jab: { Lx: 14, Ly: 4, tw: .6 }, straight: { Rx: 6, Ry: 4, tw: .95, lean: .04 }, hook: { Lx: 17, Ly: -4, Lz: -18, tw: .15, lean: .12, hy: 45 }, uppercut: { Rx: 10, Ry: -22, tw: 1, lean: .26, hy: 41 }, overhand: { Rx: -8, Ry: 16, Rz: 14, tw: 1.15, lean: -.1 } };
const OUT = { jab: { tw: 1.3, lean: .16, hx: 3, lx: 21 }, straight: { tw: -.5, lean: .24, hx: 4, lx: 20, ry: 3 }, hook: { tw: 1.45, lean: .14, hx: 3, Lz: 6, Le: -1.4 }, uppercut: { tw: -.35, lean: -.02, hx: 3, hy: 51, ry: 3 }, overhand: { tw: -.75, lean: .42, hx: 5, lx: 22, ry: 5, hy: 45 } };
export function posture(f, foe, v, time) { // v: what the drawing remembers, foe: {H: his head in my space, B: his ribs}
  const mood = f.rocked > 0 ? POSES.rocked : f.guard ? (f.duck >= 4 ? POSES.low : POSES.high) : BASE; let p = mixp(mood, f.guard ? POSES.low : POSES.duck, clamp(f.duck / 7));
  const beat = time * (f.rocked ? 5 : 7.5) + f.side * 2, walk = v.walk; if (f.act === 'idle' || f.act === 'slip' || f.act === 'grab') { p = { ...p }; const b = Math.sin(beat); p.hy += b * .9; p.Ly -= b * .7; p.Ry += b * .7; if (Math.abs(f.vx) > .2) { const s = Math.sin(walk), c = Math.cos(walk); p.lx += s * 5; p.rx -= s * 5; p.ly += Math.max(0, c) * 3; p.ry += Math.max(0, -c) * 3; } if (f.rocked) { p.hdx += Math.sin(time * 6) * 2.4; p.hx += Math.sin(time * 4) * 2; } }
  if (f.act === 'punch') {
    const n = f.punch, w = { ...p, ...WIND[n] }, body = f.zone === 'body', o = { ...p, ...OUT[n] }, hand = PUNCH[n].hand; if (body) { Object.assign(w, { hy: LOW.hy + 2, lean: w.lean + .22 }); Object.assign(o, { hy: LOW.hy, lean: o.lean + .24 }); if (n === 'uppercut') w.Ry = -16; }
    const mark = body ? foe.B : foe.H, sx = o.hx + Math.sin(o.lean) * 29.5, sy = o.hy + Math.cos(o.lean) * 29.5; let tx = mark[0] - sx - 8, ty = mark[1] - sy; const far = Math.hypot(tx, ty); if (f.out && f.out !== 'hit' && f.out !== 'block') { ty = body ? ty : Math.max(ty, 8); tx = Math.max(tx, 36); } if (far > 52) { tx *= 52 / far; ty *= 52 / far; } if (n === 'uppercut') { ty = body ? ty : Math.max(ty - 4, 6); } if (hand) { o.Rx = tx; o.Ry = ty; o.Rz = 3; } else { o.Lx = tx; o.Ly = ty; o.Lz = n === 'hook' ? 6 : 0; }
    const t = f.t / f.up; if (t < .45) p = mixp(p, w, ease(t / .45)); else if (t < 1) p = mixp(w, o, ((t - .45) / .55) ** 1.5); else { const k = (f.t - f.up) / f.back; p = mixp(o, p, ease(clamp((k - .18) / .82))); } return { p, snap: 1 };
  }
  if (f.act === 'slip') return { p: { ...POSES.slip, hy: POSES.slip.hy }, snap: .34 };
  if (f.act === 'hurt') return { p: f.hurtZone === 'body' ? POSES.hurtBody : f.hurtZone === 'none' ? POSES.hold : POSES.hurtHead, snap: .55 };
  if (f.act === 'down') return { p: f.t < 12 ? POSES.fall : f.rise > f.need * .55 ? POSES.knee : POSES.flat, snap: f.t < 12 ? .3 : .16 };
  if (f.act === 'up') return { p: f.t < 26 ? POSES.knee : POSES.rocked, snap: .12 };
  if (f.act === 'clinch') { const q = { ...POSES.hold }; if (f.t < 16 && f.t >= 5) { q.Rx = f.t < 9 ? 6 : 20; q.Ry = -20; } q.hx += Math.sin(time * 3) * 1.2; return { p: q, snap: .3 }; }
  if (f.act === 'grab') return { p: POSES.hold, snap: .3 };
  return { p, snap: .36 };
}
export const chase = (cur, p, k) => { for (const n in BASE) cur[n] += (p[n] - cur[n]) * k; cur.flat = p.flat; return cur; };
export const copy = p => ({ ...p });
