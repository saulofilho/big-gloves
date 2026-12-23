// The climb: ten men, a camp before each of them, and a body that keeps the receipts.
import { BOXERS, LADDER } from './boxers.js';
export const CAMP = 3, KEYS = ['power', 'speed', 'chin', 'wind'];
export const WORK = {
  bag: { name: 'Heavy bag', note: 'Power', up: { power: 5 } }, rope: { name: 'Skipping rope', note: 'Speed', up: { speed: 5 } }, road: { name: 'Road work', note: 'Wind', up: { wind: 6 } },
  spar: { name: 'Sparring', note: 'Everything a little, and it hurts', up: { power: 2, speed: 2, chin: 4, wind: 2 }, wear: 5 }, rest: { name: 'Rest', note: 'Damage heals', up: {}, wear: -16 },
};
const START = { slick: { power: 56, speed: 68, chin: 58, wind: 64, reach: 72 }, bully: { power: 68, speed: 56, chin: 66, wind: 58, reach: 62 }, balanced: { power: 62, speed: 62, chin: 62, wind: 62, reach: 67 } };
export function begin(made) { return { me: { ...made, name: `${made.first} ${made.last}`, ...START[made.style] }, rung: 0, sessions: CAMP, wear: 0, months: 19 * 12, w: 0, l: 0, d: 0, ko: 0, log: [], news: '', over: false }; }
export const age = c => Math.floor(c.months / 12), rival = c => BOXERS[LADDER[Math.min(c.rung, LADDER.length - 1)]], levelOf = c => .12 + c.rung * .078, roundsOf = c => c.rung < 3 ? 3 : c.rung < 9 ? 5 : 8, venueOf = c => c.rung < 2 ? 'yard' : c.rung < 4 ? 'gym' : c.rung < 7 ? 'club' : 'arena';
export function train(c, id) {
  if (c.sessions <= 0) return false; const w = WORK[id]; c.sessions--; const old = age(c) > 30 ? .6 : 1; for (const k in w.up) { const room = Math.max(.12, (99 - c.me[k]) / 34); c.me[k] = Math.min(99, c.me[k] + w.up[k] * Math.min(1, room) * old); }
  c.wear = Math.max(0, Math.min(100, c.wear + (w.wear ?? 0))); return true;
}
export const fighter = c => ({ ...c.me, wear: c.wear, chin: Math.max(50, c.me.chin - c.wear * .12) });
export function settle(c, g) { // after the fight: the record, the damage, the calendar
  const r = g.result, f = g.men[0], foe = rival(c), stopped = r.how === 'KO' || r.how === 'TKO'; c.months += 4; c.sessions = CAMP; c.wear = Math.min(100, c.wear + (100 - Math.max(0, f.head)) * .09 + f.downs * 3);
  if (r.winner === 0) { c.w++; if (stopped) c.ko++; c.rung++; if (c.rung >= LADDER.length) { c.over = true; c.champ = true; } } else if (r.winner === 1) { c.l++; } else c.d++;
  c.log.push({ foe: foe.last, out: r.winner === 0 ? 'W' : r.winner === 1 ? 'L' : 'D', how: r.how, round: r.round }); return c;
}
export const record = c => `${c.w}-${c.l}-${c.d}`;
