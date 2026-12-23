// Boxers made of capsules and ellipsoids, modelled again for every frame and written straight into pixels:
// four flat tones, an ink line, no blending. x goes the way he faces, y up from the floor, z towards you.
import { SKINS } from './boxers.js';
const INK = [24, 16, 28]; export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const ramps = new Map(), ramp = c => { let r = ramps.get(c); if (!r) { const v = rgb(c); ramps.set(c, r = [mix(v, [30, 14, 52], .6), mix(v, [58, 20, 62], .32), v, mix(v, [255, 244, 206], .42)].map(p => 255 << 24 | p[2] << 16 | p[1] << 8 | p[0])); } return r; };
const INK32 = 255 << 24 | INK[2] << 16 | INK[1] << 8 | INK[0], LX = -.42, LY = .62, LZ = .66;
const tone = l => l > .9 ? 3 : l > .34 ? 2 : l > -.12 ? 1 : 0;

export class Clay {
  constructor(w, h, k = 1) { w = Math.round(w); h = Math.round(h); Object.assign(this, { w, h, k, ox: w >> 1, oy: h - 12, flip: false }); this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d'); this.im = this.g.createImageData(w, h); this.out = new Uint32Array(this.im.data.buffer); this.px = new Uint32Array(w * h); this.z = new Float32Array(w * h); this.id = new Uint8Array(w * h); }
  clear() { this.px.fill(0); this.z.fill(-1e9); this.id.fill(0); }
  put(i, z, l, col, part) { if (z <= this.z[i]) return; this.z[i] = z; this.id[i] = part; this.px[i] = ramp(col)[tone(l)]; }
  cap(a, b, ra, rb, col, part, paint) { // a tapered capsule; paint(t, across) may change the colour
    const { w, h, k, ox, oy } = this, s = this.flip ? -1 : 1, ax = ox + a[0] * k * s, ay = oy - a[1] * k, bx = ox + b[0] * k * s, by = oy - b[1] * k, A = ra * k, B = rb * k, R = Math.max(A, B) + 1, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-6;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - R)); y <= Math.min(h - 1, Math.max(ay, by) + R); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(w - 1, Math.max(ax, bx) + R); x++) {
      const px = x + .5 - ax, py = y + .5 - ay, t = Math.max(0, Math.min(1, (px * dx + py * dy) / L)), r = A + (B - A) * t, qx = (px - dx * t) / r, qy = (py - dy * t) / r, q = qx * qx + qy * qy; if (q > 1) continue;
      const n = Math.sqrt(1 - q), c = paint ? paint(t, (px * dy - py * dx) / Math.sqrt(L) / r * s, qx * s, -qy) || col : col; this.put(y * w + x, (a[2] + (b[2] - a[2]) * t) * k + n * r, qx * LX - qy * LY + n * LZ, c, part);
    }
  }
  ell(p, rx, ry, rz, rot, col, part, paint) { // an ellipsoid turned by rot in the picture plane; paint(u, v) in his own directions
    const { w, h, k, ox, oy } = this, s = this.flip ? -1 : 1, X = ox + p[0] * k * s, Y = oy - p[1] * k, R = Math.max(rx, ry) * k + 1, c = Math.cos(rot), sn = Math.sin(rot);
    for (let y = Math.max(0, Math.floor(Y - R)); y <= Math.min(h - 1, Y + R); y++) for (let x = Math.max(0, Math.floor(X - R)); x <= Math.min(w - 1, X + R); x++) {
      const dx = (x + .5 - X) / k * s, dy = (Y - y - .5) / k, u = (dx * c - dy * sn) / rx, v = (dx * sn + dy * c) / ry, q = u * u + v * v; if (q > 1) continue; const n = Math.sqrt(1 - q);
      let nx = u / rx, ny = v / ry, nz = n / rz; const m = Math.hypot(nx, ny, nz), wx = (nx * c + ny * sn) / m * s, wy = (-nx * sn + ny * c) / m; const col2 = paint ? paint(u, v, n) || col : col; this.put(y * w + x, (p[2] + n * rz) * k, wx * LX + wy * LY + nz / m * LZ, col2, part);
    }
  }
  bake(inner = 2.6) {
    const { w, h, px, z, id, out } = this; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let c = px[i]; if (x && px[i - 1] && (!c || (id[i] !== id[i - 1] && z[i - 1] - z[i] > inner))) c = INK32; else if (x < w - 1 && px[i + 1] && (!px[i] || (id[i] !== id[i + 1] && z[i + 1] - z[i] > inner))) c = INK32; else if (y && px[i - w] && (!px[i] || (id[i] !== id[i - w] && z[i - w] - z[i] > inner))) c = INK32; else if (y < h - 1 && px[i + w] && (!px[i] || (id[i] !== id[i + w] && z[i + w] - z[i] > inner))) c = INK32; out[i] = c; }
    this.g.putImageData(this.im, 0, 0); return this.c;
  }
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len = a => Math.hypot(a[0], a[1], a[2]) || 1e-6, to = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function joint(a, b, l1, l2, hint) { // two bones: where is the elbow, and how far does the hand really get
  let d = sub(b, a), D = len(d); const max = (l1 + l2) * .995; if (D > max) { d = mul(d, max / D); b = add(a, d); D = max; } const n = mul(d, 1 / D), t = Math.max(-l1, Math.min(l1, (l1 * l1 - l2 * l2 + D * D) / (2 * D))), hh = Math.sqrt(Math.max(0, l1 * l1 - t * t)); let p = sub(hint, mul(n, hint[0] * n[0] + hint[1] * n[1] + hint[2] * n[2])); p = mul(p, 1 / len(p)); return [add(add(a, mul(n, t)), mul(p, hh)), b];
}
// the head on its own, also used for the portraits
function skull(cl, H, rot, L, d) {
  const sk = SKINS[L.skin], big = cl.k > 1.6, at = (u, v, z = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return [H[0] + u * c + v * s, H[1] - u * s + v * c, H[2] + z]; }, hue = L.hue, hurt = d.head < 55, bad = d.head < 28, bruise = L.skin > 1 ? '#5a2140' : '#a8486a', ref = L.ref;
  const eye = (u, v) => { for (const [ex, near] of [[.4, 1], [.86, 0]]) { const w = near ? .16 : .1, x = Math.abs(u - ex), y = v - .06, shut = d.ko || d.blink || (near && bad); if (x < w && Math.abs(y) < (shut ? .06 : .13)) return shut ? '#2a1420' : big && (u - ex) < (near ? .02 : 0) ? '#fff6ea' : '#1a1018'; if (near && hurt && (u - ex) ** 2 * 7 + y * y * 10 < 1) return bruise; if (x < w * 1.35 && y > .2 && y < .32) return ref ? '#e6e2dc' : hue; } return 0; };
  const blood = (u, v) => d.cut > 8 && ((Math.abs(u - .52) < .09 && v < .34 && v > .34 - d.cut * .014) || (d.cut > 45 && Math.abs(u - .3) < .07 && v < .2 && v > -.55)) ? '#c01822' : 0;
  const cover = (u, v) => { const s = L.hair; if (ref) return v > .42 || (u < -.35 && v > -.1) ? '#e6e2dc' : 0; if (s === 'bald') return 0; if (s === 'mohawk') return v > .5 && Math.abs(u) < .95 && u < .75 ? hue : (u < .1 && v > .1 ? (((u * 20 | 0) + (v * 20 | 0)) & 1 ? hue : 0) : 0); return v > .48 - (u < 0 ? .1 : 0) || (u < -.28 && v > -.12) || (u < -.62 && v > -.45) ? hue : 0; };
  const jawPaint = (u, v) => { if (L.beard === 'full' && (v < .05 || u < -.1) && !(u > .3 && v > -.38 && v < -.12)) return hue; if (u > .22 && Math.abs(v - (d.ko ? -.12 : -.02)) < (big ? .1 : .13)) return d.hurt || d.ko ? '#3a0f1a' : L.skin > 1 ? '#3a1a1c' : '#8a3f3c'; if (d.cut > 30 && u > .3 && v > .2) return '#c01822'; return 0; };
  cl.cap(add(H, [-3, -8, -1]), add(H, [-4.5, -15, -1]), 5.4, 6.4, sk, 8); cl.ell(at(2.2, -5.2), 7.2, 6.4, 6.4, rot, sk, 9, jawPaint); cl.ell(H, 9.6, 10.6, 8.8, rot, sk, 9, (u, v) => cover(u, v) || blood(u, v) || eye(u, v)); cl.ell(at(8.6, -1.6, 1.5), 2.4, 2.4, 2.2, rot, sk, 9, big ? null : () => 0); if (L.beard === 'moustache') cl.cap(at(5, -4.4, 6.4), at(9.3, -4.4, 3.4), 1.2, 1.1, hue, 9); if (L.beard === 'full') cl.cap(at(5.4, -4.2, 5.6), at(9.2, -4.3, 3), 1, .9, hue, 9);
  cl.ell(at(-2.2, -1.4, 7.6), 2, 3, 2, rot, sk, 10, big ? (u, v) => u * u + v * v < .22 ? (L.skin > 1 ? '#3a1a1c' : '#a8604a') : 0 : null);
  if (!ref) { if (L.hair === 'curly') for (const [u, v, z] of [[5, 8.5, 2], [0, 10.5, 2], [-5, 8.6, 2], [-8.6, 4, 1], [-8.8, -1.5, 0], [2, 9, 5], [-4, 8, 5], [-7, 3, 5]]) cl.ell(at(u, v, z), 4, 3.8, 3.6, 0, hue, 9); if (L.hair === 'flat') { cl.cap(at(-6.4, 10.2, 0), at(6, 11.2, 0), 3.6, 3.4, hue, 9); cl.cap(at(-7, 6, 1), at(4.5, 8.4, 1), 4.6, 3.6, hue, 9); } if (L.hair === 'mohawk') for (let i = 0; i < 7; i++) { const a = -.5 + i * .42; cl.ell(at(Math.sin(1.1 - a) * 9.6, Math.cos(1.1 - a) * 10.8, 0), 2.8, 3.6, 1.6, 0, hue, 9); } if (L.hair === 'braids') { for (const [u, v] of [[4, 8.4], [0, 9.6], [-4, 9]]) cl.ell(at(u, v, 1.5), 3, 2.4, 5, 0, hue, 9); for (const [x, z] of [[-9, 3], [-10.5, -1], [-7, 6]]) cl.cap(at(x + 1, 2, z), add(at(x - 1.5, -10, z), [-(d.sway ?? 0), 0, 0]), 1.8, 1.3, hue, 11); } }
}
// p: a posture from pose.js; L: how he looks; d: what the fight has done to him
export function sculpt(cl, p, L, d) {
  cl.clear(); const sk = SKINS[L.skin], ref = L.ref, dir = [Math.sin(p.lean), Math.cos(p.lean)], hip = [p.hx, p.hy, 0], up = (n, f = 0, z = 0) => [hip[0] + dir[0] * n + dir[1] * f, hip[1] + dir[1] * n - dir[0] * f, z];
  const a = p.tw, sh = [Math.sin(a), -Math.cos(a)], fr = [Math.cos(a), Math.sin(a)], ph = p.tw * .45 + .4, hipv = [Math.sin(ph), -Math.cos(ph)], bulk = .92 + (L.bulk ?? .5) * .2;
  // legs, far one first; the trunks go over them
  for (const n of [0, 1]) { const s = n ? -1 : 1, foot = n ? [p.rx, p.ry + 4, 5.5] : [p.lx, p.ly + 4, -5.5], J = [hip[0] + hipv[0] * 4.6 * s, hip[1] - 1, hipv[1] * 4.6 * s], [knee, ank] = joint(J, foot, 24.5, 24.5, p.flat ? [.2, 1, 0] : [1, .15, .1 * s]), low = ref ? '#23232b' : sk, boot = ref ? '#17131a' : L.trim, id = 1 + n;
    cl.cap(J, knee, 7.6 * bulk, 5.2, low, id); cl.cap(knee, to(knee, ank, .45), 4.9, 4.9 * bulk, low, id); cl.cap(to(knee, ank, .4), ank, 4.7 * bulk, 3.1, low, id); if (!ref) { cl.cap(to(knee, ank, .52), ank, 4.3, 3.7, boot, id, t => t < .16 ? '#f4efe2' : 0); }
    const toe = p.flat ? [0, 6] : [7, -1.6]; cl.cap(add(ank, [-1.4, -1.4, 0]), add(ank, [toe[0], toe[1], 1]), 3.3, 2.6, boot, id); if (!p.flat) cl.cap(add(ank, [-2.4, -3.2, 0]), add(ank, [7.4, -3.2, 1]), 1.2, 1.2, '#f4efe2', id);
    if (!ref) cl.cap(J, to(J, knee, .72), 9.2, 8.8, L.trunks, 3 + n, (t, u) => t > .88 ? L.trim : n && Math.abs(u + .1) < .2 ? L.trim : 0); }
  cl.ell(up(2), 10.4, 7.6, 8.8, p.lean, ref ? '#23232b' : L.trunks, 5); if (!ref) cl.cap(up(6.4, -5.6), up(6.4, 5.6), 4.4, 4.4, L.trim, 5);
  // the torso
  const shirt = ref ? '#8fb4dc' : 0, bodySore = d.body < 50, skin = shirt || sk, red = L.skin > 1 ? '#6e2a2c' : '#d0715c'; cl.cap(up(9), up(24), 8.6 * bulk, 11.2 * bulk, skin, 6, shirt ? null : (t, u, qx) => { if (bodySore && t < .5 && qx > .1) return red; const c = qx - fr[0] * .62; return (Math.abs(c) < .07 && t < .85) || (qx > fr[0] * .62 - .42 && qx < .98 && t > .06 && t < .62 && (t * 5.2 % 1) < .17) ? (L.skin > 1 ? '#4a2820' : '#a8644a') : 0; });
  cl.cap(up(27.5, sh[0] * 8.5, sh[1] * 8.5), up(27.5, -sh[0] * 8.5, -sh[1] * 8.5), 7.6 * bulk, 7.6 * bulk, skin, 6); if (!ref) for (const s of [1, -1]) cl.ell(up(24.5, fr[0] * 6.6 + sh[0] * 5.4 * s, fr[1] * 6.6 + sh[1] * 5.4 * s), 6.2, 4.8, 5, p.lean, sk, 7);
  if (ref) { cl.cap(up(30, fr[0] * 8, fr[1] * 8 + 1), up(30, fr[0] * 8 + 3, fr[1] * 8 + 2), 1.8, 1.8, '#17131a', 12); }
  const S = up(29.5), H = add(add(S, mul([dir[0], dir[1], 0], 15.5)), [p.hdx + 2.4, p.hdy, 0]); skull(cl, H, p.nod + p.lean * .55, L, d);
  // arms: 0 leads and is the far one, 1 is the near one
  for (const n of [0, 1]) { const s = n ? -1 : 1, A = up(28.5, sh[0] * 13 * s, sh[1] * 13 * s), G = n ? [S[0] + p.Rx, S[1] + p.Ry, p.Rz] : [S[0] + p.Lx, S[1] + p.Ly, p.Lz], [el, hand] = joint(A, G, 17.5, 18.5, n ? [p.Re ?? -.4, -1, .5] : [p.Le ?? -.2, -1, -.35]), id = 13 + n * 3, arm = ref ? '#8fb4dc' : sk;
    cl.ell(A, 6.3 * bulk, 6.3 * bulk, 6, 0, arm, id); cl.cap(A, el, 5.3 * bulk, 4.2, arm, id); cl.cap(el, to(el, hand, .4), 4.3, 4.3 * bulk, sk, id); cl.cap(to(el, hand, .35), hand, 4.2 * bulk, 3.1, sk, id);
    if (ref || L.bare) { cl.ell(hand, 3.6, 3.6, 3.4, 0, L.bare && !ref ? '#ece4d2' : sk, id + 1); continue; } const v = sub(hand, el), r = -Math.atan2(v[1], v[0]), f = mul(v, 1 / len(v)); cl.cap(add(hand, mul(f, -5)), add(hand, mul(f, -2)), 4, 4.4, '#f4efe2', id + 1); cl.ell(add(hand, mul(f, 2.6)), 7.4, 6.5, 6.4, r, L.gloves, id + 1); cl.ell(add(add(hand, mul(f, 1.8)), [0, 3.6, n ? 3 : -3]), 3.8, 2.6, 2.8, r, L.gloves, id + 2); }
  return [H, cl.bake(2.6 * cl.k)];
}
