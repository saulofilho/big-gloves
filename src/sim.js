// The rules of the ring. No picture, no sound, no clock: call step() sixty times a second.
export const TICK = 1 / 60, WALL = 270, ROUND = 60, TOUCH = 30, CLOSE = 44, HURT = .37;
// up: ticks before it lands, back: ticks to bring the hand home, line: comes straight down the middle
export const PUNCH = {
  jab: { name: 'Jab', up: 8, back: 10, reach: 70, dmg: 2.6, cost: 2, line: true, hand: 0 },
  straight: { name: 'Straight', up: 13, back: 17, reach: 74, dmg: 6.4, cost: 5, line: true, hand: 1 },
  hook: { name: 'Hook', up: 14, back: 17, reach: 55, dmg: 7.4, cost: 5.5, hand: 0 },
  uppercut: { name: 'Uppercut', up: 16, back: 21, reach: 47, dmg: 9, cost: 7, hand: 1 },
  overhand: { name: 'Overhand', up: 22, back: 26, reach: 70, dmg: 11.5, cost: 9, line: true, hand: 1 },
};
export const STYLES = {
  slick: { name: 'Slick', note: 'Quick feet, long slips, hard counters. Lighter hands.', slip: 23, counter: 1.75, power: .94, close: .94, walk: 1.12 },
  bully: { name: 'Bully', note: 'Heavy hands and at home up close. Slow to slip.', slip: 15, counter: 1.35, power: 1.05, close: 1.08, walk: .96 },
  balanced: { name: 'Balanced', note: 'Does everything well enough.', slip: 19, counter: 1.5, power: 1, close: 1, walk: 1 },
};
export function dice(seed) { let s = seed >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r01 = v => (v - 50) / 50; // ratings run from 50 to 99

function boxer(who, side) {
  const wear = who.wear ?? 0;
  return { who, side, dir: side ? -1 : 1, x: side ? 62 : -62, vx: 0, act: 'idle', t: 0, punch: null, zone: 'head', chain: 0, id: 0,
    head: 100 - wear * .25, body: 100, wind: 100, cut: 0, shock: 0, rocked: 0, counter: 0, guard: false, guardT: 99, guardGap: 99, duck: 0, slips: 0, stun: 0,
    want: null, wantT: 0, downs: 0, roundDowns: 0, rise: 0, need: 0, holds: 0, unanswered: 0, points: 0, lost: 0,
    stats: { thrown: 0, landed: 0, blocked: 0, head: 0, body: 0, counters: 0, slipped: 0, parried: 0, downs: 0, dmg: 0, by: Object.fromEntries(Object.keys(PUNCH).map(k => [k, [0, 0]])) } };
}
export const windCap = f => 45 + f.body * .55;
export function newFight({ men, rounds = 3, seed = 1, strict = true }) {
  const g = { men: men.map(boxer), rounds, round: 1, clock: ROUND, phase: 'intro', t: 0, count: 0, rnd: dice(seed), strict, events: [], cards: [[], [], []], result: null, held: null, rested: [false, false] };
  g.men.forEach((f, i) => { f.foe = g.men[1 - i]; }); return g;
}
const say = (g, k, o = {}) => g.events.push({ k, ...o });
const set = (f, act) => { f.act = act; f.t = 0; };
export const gap = g => Math.abs(g.men[0].x - g.men[1].x);
const free = f => f.act === 'idle' || (f.act === 'punch' && f.t > f.up + f.back * .45 && f.chain < 5);
export const tired = f => f.wind < 22;

function launch(g, f, name, low) {
  const p = PUNCH[name], sp = 1.12 - r01(f.who.speed) * .24 + (tired(f) ? .25 : 0) + (f.rocked ? .15 : 0), near = gap(g) < CLOSE && !p.line ? .86 : 1;
  f.chain = f.act === 'punch' ? f.chain + 1 : 0; f.act = 'punch'; f.t = 0; f.id++; f.punch = name; f.zone = low && name !== 'overhand' ? 'body' : 'head'; f.up = Math.round(p.up * sp * near); f.back = Math.round(p.back * sp); f.done = false; f.out = null; f.guard = false; f.guardT = 99;
  f.wind = Math.max(0, f.wind - p.cost * (1.15 - r01(f.who.wind) * .35)); f.stats.thrown++; f.stats.by[name][0]++; say(g, 'swing', { who: f.side, name });
}
function knock(g, f, why) {
  set(f, 'down'); f.downs++; f.roundDowns++; f.foe.stats.downs++; f.rise = 0; f.rocked = 0; f.shock = 0; f.stun = 0;
  f.need = 9 + 8 * (f.downs - 1) + Math.round((100 - Math.max(0, f.head)) * .1); g.phase = 'down'; g.t = 0; g.count = 0; g.floor = f; g.held = null;
  if (f.foe.act !== 'idle') set(f.foe, 'idle'); say(g, 'down', { who: f.side, why });
}
export function finish(g, winner, how, text) { if (g.result) return; g.phase = 'over'; g.t = 0; g.result = { winner, how, text, round: g.round, time: ROUND - Math.max(0, g.clock) }; say(g, 'over'); }

function land(g, f) { // the hand arrives: what happens to it?
  const o = f.foe, p = PUNCH[f.punch], d = gap(g), st = STYLES[f.who.style], reach = p.reach + r01(f.who.reach) * 8 - 4 + (f.zone === 'body' ? -3 : 0);
  const miss = why => { f.out = why; f.back += 5; f.chain = 9; say(g, 'miss', { who: f.side, why }); };
  if (d > reach) return miss('short');
  if (f.zone === 'head') {
    if (o.act === 'slip' && o.t <= STYLES[o.who.style].slip && p.line) { o.counter = 34; o.stats.slipped++; return miss('slip'); }
    if (o.duck >= 5 && f.punch !== 'uppercut') { o.counter = Math.max(o.counter, 22); o.stats.slipped++; return miss('duck'); }
  }
  if (o.guard && o.guardT <= 8 && o.guardGap > 24) { o.counter = 36; o.stats.parried++; f.back += 13; f.chain = 9; f.out = 'parry'; o.wind = Math.min(windCap(o), o.wind + 3); say(g, 'parry', { who: o.side }); return; }
  const inside = d < CLOSE, tiredK = tired(f) ? .6 : 1; let dmg = HURT * p.dmg * (.82 + r01(f.who.power) * .42) * st.power * tiredK * (inside ? (p.line ? .6 : st.close) : 1) * (.9 + g.rnd() * .2);
  const covers = o.guard && (o.duck >= 5 ? f.zone === 'body' : f.zone === 'head');
  if (covers && o.wind > 4) { const leak = f.punch === 'uppercut' ? .42 : .14; o.wind = Math.max(0, o.wind - dmg * 1.3); o[f.zone] -= dmg * leak; f.stats.blocked++; f.out = 'block'; f.points += dmg * .08; f.chain = Math.max(f.chain, 3); o.x += f.dir * 2.5; say(g, 'block', { who: o.side, dmg, zone: f.zone }); return; }
  const early = o.act === 'punch' && !o.done, counter = f.counter > 0 || early; if (counter) { dmg *= f.counter > 0 ? st.counter : 1.22; f.stats.counters++; } if (o.duck >= 5 && f.punch === 'uppercut') dmg *= 1.3; if (o.rocked) dmg *= 1.12;
  f.counter = 0; dmg *= 1.16 - r01(o.who.chin) * .34; f.stats.landed++; f.stats[f.zone]++; f.stats.by[f.punch][1]++; f.stats.dmg += dmg; f.points += dmg + 1; f.out = 'hit'; f.unanswered = 0; o.unanswered++;
  o[f.zone] -= f.zone === 'body' ? dmg * 1.15 : dmg * (1 + o.cut * .0015); if (f.zone === 'body') { o.wind = Math.max(0, o.wind - dmg * 1.7); o.shock += dmg * .35; } else o.shock += dmg * (counter ? 1.7 : 1.35);
  if (f.zone === 'head' && dmg > 2.1 && g.rnd() < .16 + dmg * .02) { const was = o.cut; o.cut = Math.min(100, o.cut + 3 + g.rnd() * dmg * 1.3); if (!was) say(g, 'cut', { who: o.side }); }
  o.x += f.dir * (2 + dmg); o.stun = Math.round(6 + dmg * 1.2); set(o, 'hurt'); o.hurtZone = f.zone; o.guardT = 99; o.guard = false; say(g, 'hit', { who: o.side, by: f.side, dmg, zone: f.zone, name: f.punch, counter });
  const limit = 8.6 + r01(o.who.chin) * 3.4;
  if (o.head <= 0 || o.body <= 0) return knock(g, o, o.body <= 0 ? 'body' : 'head');
  if (o.rocked && o.shock > limit * 1.5 && dmg > 2.1) return knock(g, o, 'head');
  if (!o.rocked && o.shock > limit) { o.rocked = 130 - Math.round(r01(o.who.chin) * 40); say(g, 'rocked', { who: o.side }); }
  if (g.strict && o.rocked && o.unanswered >= 10) finish(g, f.side, 'TKO', `The referee has seen enough of ${o.who.last}`);
  else if (g.strict && o.cut >= 100) finish(g, f.side, 'TKO', `The doctor stops it, ${o.who.last} is cut`);
}
function drive(g, f, i) {
  const o = f.foe, st = STYLES[f.who.style]; f.t++; f.dir = o.x >= f.x ? 1 : -1;
  for (const k of ['rocked', 'counter', 'wantT']) if (f[k] > 0) f[k]--; f.shock = Math.max(0, f.shock - (.13 + r01(f.who.chin) * .05)); f.guardGap++;
  if (i.punch) { f.want = i.up && i.punch === 'straight' ? 'overhand' : i.punch; f.wantT = 9; f.wantLow = !!i.down; }
  if (f.act === 'hurt' && f.t >= f.stun) set(f, 'idle'); if (f.act === 'slip' && f.t >= st.slip + 9) set(f, 'idle');
  if (f.act === 'punch') { if (!f.done && f.t >= f.up) { f.done = true; land(g, f); if (g.phase !== 'box') return; } if (f.act === 'punch' && f.t >= f.up + f.back) set(f, 'idle'); }
  if (f.act === 'grab' && f.t >= 9) { if (gap(g) < CLOSE + 8 && o.act !== 'hurt' && !(o.duck >= 5) && o.act !== 'slip') return hold(g, f); set(f, 'hurt'); f.stun = 16; f.hurtZone = 'none'; }
  if (free(f)) {
    if (f.wantT > 0 && f.wind > 1) { const n = f.want; f.wantT = 0; launch(g, f, n, f.wantLow); }
    else if (f.act === 'idle') {
      if (i.slip && f.wind > 5) { set(f, 'slip'); f.guard = false; f.wind -= 3; say(g, 'slip', { who: f.side }); }
      else if (i.clinch && gap(g) < CLOSE + 14) set(f, 'grab');
    }
  }
  const idle = f.act === 'idle', guard = idle && !!i.guard; if (guard && !f.guard) { f.guardT = 0; } else if (guard) f.guardT++; else { if (f.guard) f.guardGap = 0; f.guardT = 99; } f.guard = guard;
  const low = (idle && i.down) || (f.act === 'punch' && f.zone === 'body'); f.duck = low ? Math.min(8, f.duck + 1) : Math.max(0, f.duck - 1);
  let want = idle ? i.x : f.act === 'punch' && f.t < f.up ? f.dir * (i.x * f.dir > 0 ? .9 : PUNCH[f.punch].line ? .55 : .35) : 0; const speed = (1.3 + r01(f.who.speed) * .5) * st.walk * (f.guard ? .6 : 1) * (f.duck > 3 && idle ? .55 : 1) * (f.rocked ? .55 : 1) * (tired(f) ? .75 : 1) * (want * f.dir < 0 ? .85 : 1);
  if (gap(g) <= TOUCH + 1 && want * f.dir > 0) want = 0; f.vx += (want * speed - f.vx) * .3; f.x += f.vx;
  const rest = idle ? (f.guard ? .085 : .15) : f.act === 'hurt' ? .02 : .03; f.wind = Math.min(windCap(f), f.wind + rest * (.75 + r01(f.who.wind) * .6) * (Math.abs(f.vx) > .4 ? .7 : 1));
}
function hold(g, f) { const o = f.foe; g.held = f; g.phase = 'clinch'; g.t = 0; g.dirty = 0; g.shove = 0; set(f, 'clinch'); set(o, 'clinch'); f.holds++; f.guard = o.guard = false; f.duck = o.duck = 0; say(g, 'clinch', { who: f.side }); }
function apart(g) {
  const f = g.held; g.phase = 'break'; g.t = 0; g.men.forEach(m => { set(m, 'idle'); m.chain = 0; }); say(g, 'break');
  if (f.holds >= 4) { if (f.holds === 4) say(g, 'warn', { who: f.side }); else { f.lost++; say(g, 'deduct', { who: f.side }); } } g.held = null;
}
function squeeze(g) { const [a, b] = g.men, d = b.x - a.x; if (Math.abs(d) < TOUCH) { const s = d < 0 ? -1 : 1, k = (TOUCH - Math.abs(d)) / 2; a.x -= s * k; b.x += s * k; } for (const f of g.men) { f.x = clamp(f.x, -WALL, WALL); } const e = b.x - a.x; if (Math.abs(e) < TOUCH) { if (Math.abs(a.x) >= WALL) b.x = a.x - Math.sign(a.x) * TOUCH; else a.x = b.x - Math.sign(b.x) * TOUCH; } }
function bell(g) {
  const [a, b] = g.men, t = a.points + b.points + 6, edge = (a.points - b.points) / t;
  for (const c of g.cards) { const e = edge + (g.rnd() - .5) * .12; let s = e > 0 ? [10, 9] : [9, 10]; s = [s[0] - Math.max(0, a.roundDowns - (e > 0 ? 0 : 0)), s[1] - b.roundDowns]; if (a.roundDowns && !b.roundDowns) s = [10 - 1 - a.roundDowns, 10]; if (b.roundDowns && !a.roundDowns) s = [10, 10 - 1 - b.roundDowns]; c.push([Math.max(6, s[0] - a.lost), Math.max(6, s[1] - b.lost)]); }
  say(g, 'bell', { round: g.round }); if (g.round >= g.rounds) return decide(g); g.phase = 'rest'; g.t = 0; g.rested = [false, false];
}
export const totals = g => g.cards.map(c => c.reduce((s, r) => [s[0] + r[0], s[1] + r[1]], [0, 0]));
function decide(g) {
  const votes = totals(g).map(([a, b]) => Math.sign(a - b)), A = votes.filter(v => v > 0).length, B = votes.filter(v => v < 0).length, w = A >= 2 ? 0 : B >= 2 ? 1 : -1;
  const how = w < 0 ? 'Draw' : Math.max(A, B) === 3 ? 'Unanimous decision' : Math.min(A, B) === 1 ? 'Split decision' : 'Majority decision'; finish(g, w, how, w < 0 ? 'Nobody wins this one' : `${g.men[w].who.last} on the cards`);
}
export const CORNER = { ice: { name: 'Ice', note: 'Head comes back' }, water: { name: 'Water', note: 'Wind and body come back' }, swab: { name: 'Swab', note: 'Closes the cut' } };
export function corner(g, side, pick) { // one job each, one minute
  if (g.phase !== 'rest' || g.rested[side]) return; const f = g.men[side], w = r01(f.who.wind); g.rested[side] = true;
  f.head = Math.min(100, f.head + 9 + (pick === 'ice' ? 15 : 0)); f.body = Math.min(100, f.body + 7 + (pick === 'water' ? 13 : 0)); f.cut = Math.max(0, f.cut - (pick === 'swab' ? 45 : 5)); f.wind = Math.min(windCap(f), f.wind + 40 + w * 15 + (pick === 'water' ? 25 : 0));
}
export function nextRound(g) { if (g.phase !== 'rest') return; [0, 1].forEach(i => corner(g, i, 'none')); g.round++; g.clock = ROUND; g.phase = 'intro'; g.t = 0; g.men.forEach((f, i) => { Object.assign(f, { x: i ? 62 : -62, vx: 0, dir: i ? -1 : 1, shock: 0, rocked: 0, counter: 0, roundDowns: 0, holds: 0, unanswered: 0, points: 0, lost: 0, guard: false, duck: 0, wantT: 0 }); set(f, 'idle'); }); say(g, 'intro'); }
export const best = f => f.head < 45 && f.cut < 70 ? 'ice' : f.cut > 45 ? 'swab' : f.wind < 60 || f.body < 60 ? 'water' : 'ice';

export function step(g, inputs) {
  g.events = []; g.t++; const [a, b] = g.men, I = inputs;
  if (g.phase === 'intro') { g.men.forEach(f => { f.t++; }); if (g.t > 100) { g.phase = 'box'; g.t = 0; say(g, 'start'); } }
  else if (g.phase === 'box') {
    g.clock -= TICK; const order = g.rnd() < .5 ? [a, b] : [b, a]; for (const f of order) { drive(g, f, I[f.side]); if (g.phase !== 'box') break; } squeeze(g);
    if (g.phase === 'box' && g.clock <= 0) { g.clock = 0; bell(g); }
  } else if (g.phase === 'clinch') {
    g.clock = Math.max(0, g.clock - TICK); const f = g.held, o = f.foe; const mid = (a.x + b.x) / 2; for (const m of g.men) { m.t++; m.x += (mid - m.dir * 14 - m.x) * .2; m.wind = Math.min(windCap(m), m.wind + (m === f ? .17 : .11)); }
    for (const m of g.men) if (I[m.side].punch && g.dirty < 4 && m.t > 18) { m.t = 5; g.dirty++; m.foe.body -= 1.6; m.foe.wind = Math.max(0, m.foe.wind - 3); m.points += 1; m.stats.thrown++; m.stats.landed++; m.stats.body++; m.stats.by.hook[0]++; m.stats.by.hook[1]++; m.unanswered = 0; say(g, 'dirty', { who: m.foe.side }); if (m.foe.body <= 0) { m.foe.body = 0; m.foe.dirty = 0; knock(g, m.foe, 'body'); return g.events; } }
    if (I[o.side].clinch || I[o.side].slip) g.shove++; if (g.t > 135 || g.shove >= 4) apart(g);
  } else if (g.phase === 'break') {
    const s = b.x > a.x ? 1 : -1, need = 104 - Math.abs(b.x - a.x); if (need > 0) { a.x -= s * Math.min(1.6, need); b.x += s * Math.min(1.6, need); } a.x = clamp(a.x, -WALL, WALL); b.x = clamp(b.x, -WALL, WALL); g.men.forEach(f => f.t++); if (g.t > 48) { g.phase = 'box'; g.t = 0; }
  } else if (g.phase === 'down') {
    const f = g.floor, o = f.foe, i = I[f.side]; f.t++; o.t++; const away = f.x > 0 ? -170 : 170; if (g.t > 30 && Math.abs(o.x - away) > 3) o.x += Math.sign(away - o.x) * 1.7;
    if (f.act === 'down' && f.t > 40) { if (i.punch || i.slip) f.rise++; f.rise = Math.max(0, f.rise - .012); if (f.rise >= f.need) { set(f, 'up'); say(g, 'rise', { who: f.side }); } }
    if (g.t > 45 && (g.t - 45) % 58 === 0) {
      g.count++; say(g, 'count', { n: g.count }); if (f.act === 'down' && g.count >= 10) return finish(g, o.side, 'KO', `${f.who.last} is counted out`), g.events;
      if (g.strict && f.roundDowns >= 3 && g.count >= 2) return finish(g, o.side, 'TKO', 'Three knockdowns in one round'), g.events;
      if (f.act === 'up' && f.t > 40 && g.count >= 8) { f.head = Math.max(f.head, 26 - f.downs * 4, 8); f.body = Math.max(f.body, 22); f.wind = Math.max(f.wind, 40); o.wind = Math.min(windCap(o), o.wind + 15); f.unanswered = 0; f.rocked = 40; for (const m of g.men) { set(m, 'idle'); m.vx = 0; m.wantT = 0; } g.phase = 'box'; g.t = 0; say(g, 'on'); }
    }
  } else g.men.forEach(f => f.t++);
  return g.events;
}
export const NOTHING = { x: 0 };
