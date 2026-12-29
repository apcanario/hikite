// The six scenes of esc in the flat look: stone or graphite in a few steps, and one colour. No glow, no gradient, nothing see-through.
// Nothing fades: a mark comes and goes by its edges (a line grows from one end and is drawn in at the other), and what is in front covers what is behind.
// Each scene is a function of the frame { w, h, t, size, T, sun, notes }, as in esc: T are four steps of tone from quiet to strong, size is the breath (0 to 1).
const TAU = Math.PI * 2;
export function hash(n, t, salt = 0) { const x = Math.sin(n * 12.9898 + t * 78.233 + salt * 37.719) * 43758.5453; return x - Math.floor(x); }
function life(t, i, l0, l1, salt) { const L = l0 + l1 * hash(i, 0, salt), x = t / L + hash(i, 0, salt + 1), g = Math.floor(x); return { g, u: x - g }; }
const ease = x => x * x * (3 - 2 * x), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// the part of a mark that is there: it grows from its start, stays, and is drawn in after its end
const span = (u, edge = .28) => [ease(clamp((u - 1 + edge) / edge)), ease(clamp(u / edge))];
const pick = (T, x) => T[Math.min(T.length - 1, Math.floor(x * T.length))];

// Tide (Calm): waves one over the other. Each covers the one behind it and slides its own way; short lines of light ride on them
function tide(g, f) {
  const n = Math.round(clamp(f.h / 30, 16, 34)), step = 14;
  for (let i = 0; i < n; i++) {
    const h = k => hash(i, 7, k), far = i / n, y0 = f.h * (-.03 + 1.13 * far) - f.size * f.h * .045 * (.4 + far), a = 6 + 11 * h(1) + 5 * far;
    const len = 200 + 260 * h(2), v = (i % 2 ? 1 : -1) * (7 + 11 * h(3)), p = 900 * h(4);
    const y = x => y0 + a * Math.sin(TAU * (x + p + v * f.t) / len) + a * .45 * Math.sin(TAU * (x - p - v * .6 * f.t) / (len * .53));
    const path = d => { g.beginPath(); g.moveTo(-step, y(-step) + d); for (let x = 0; x <= f.w + step; x += step) g.lineTo(x, y(x) + d); };
    path(0); g.lineTo(f.w + step, f.h + 60); g.lineTo(-step, f.h + 60); g.closePath(); g.fillStyle = i % 3 === 1 ? f.T[0] : f.big; g.fill();
    g.lineWidth = i % 4 === 0 ? 2 : 1.25; g.strokeStyle = f.T[i % 4 === 0 ? 3 : 2]; path(0); g.stroke();
    g.lineWidth = 1.25; g.strokeStyle = f.T[1]; for (const d of [6, 12]) { path(d); g.stroke(); }
    g.lineWidth = 3; const many = Math.ceil(f.w / 330);
    for (let k = 0; k < many; k++) {
      const { g: q, u } = life(f.t, i * 9 + k, 7, 8, 21), [from, to] = span(u, .4), x0 = f.w * hash(i * 9 + k, q, 22), l = 26 + 74 * hash(i * 9 + k, q, 23);
      if (to - from < .02) continue; g.beginPath(); for (let s = 0; s <= 8; s++) { const x = x0 + l * (from + (to - from) * s / 8); g[s ? 'lineTo' : 'moveTo'](x, y(x)); }
      g.strokeStyle = (i + k) % 2 ? f.sun : f.T[3]; g.stroke();
    }
  }
}
// Rings (Relax): raked gravel. Rings grow round a stone, slowly, and the newer ones lie over the older ones. A note lays a stone
function rings(g, f) {
  const m = Math.min(f.w, f.h), R0 = clamp(m * .3, 96, 190), cols = Math.ceil(f.w / (R0 * .8)) + 1, rows = Math.ceil(f.h / (R0 * .8)) + 1, K = cols * rows, all = [];
  for (let i = 0; i < K; i++) { const L = 46 + 34 * hash(i, 0, 31), { g: q, u } = life(f.t, i, 46, 34, 31); all.push({ i, q, u, age: u * L, h: k => hash(i, q, k) }); }
  all.sort((a, b) => b.age - a.age);
  for (const s of all) {
    const grow = 1 - (1 - clamp(s.u / .7)) ** 2, r = R0 * (.55 + .6 * s.h(33)) * (.06 + .94 * grow) * ease(clamp((1 - s.u) / .12)) * (1 + .03 * f.size), x = f.w * ((s.i % cols) + s.h(34)) / cols, y = f.h * (Math.floor(s.i / cols) + s.h(35)) / rows; // a loose grid, so that no place stays empty
    if (r < 2) continue;
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f.big; g.fill(); g.strokeStyle = f.T[2]; g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = f.T[s.i % 3 === 0 ? 3 : 1]; for (let q = r - 8; q > 9; q -= 8) { g.beginPath(); g.arc(x, y, q, 0, TAU); g.stroke(); }
    g.beginPath(); g.arc(x, y, Math.min(4.5, r / 4), 0, TAU); g.fillStyle = s.i % 2 ? f.sun : f.T[3]; g.fill();
  }
  for (const n of f.notes) { // the last notes: each a small stone with two rings, gone after six seconds
    const age = (f.t - n.t) / 6; if (age < 0 || age > 1) continue;
    const [, b] = span(age, .2), k = b * ease(clamp((1 - age) / .3)), x = f.w * (.05 + .9 * hash(n.n, n.t, 1)), y = f.h * (.05 + .9 * hash(n.n, n.t, 2));
    g.beginPath(); g.arc(x, y, 24 * k, 0, TAU); g.fillStyle = f.big; g.fill(); g.strokeStyle = f.T[3]; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.arc(x, y, 15 * k, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, y, 6 * k, 0, TAU); g.fillStyle = f.sun; g.fill();
  }
}
// Light (Happy): a flat sun over water. Lines leave it and end; its light lies on the water in short strokes
function light(g, f) {
  const top = Math.round(f.h * .56), m = Math.min(f.w, f.h), x = f.w / 2, y = f.h * .4, r = m * (.15 + .025 * f.size), far = Math.hypot(f.w, f.h) * .62;
  g.save(); g.beginPath(); g.rect(0, 0, f.w, top); g.clip();
  for (let k = 13; k >= 0; k--) { const q = r * 1.35 + (k + (f.t / 16) % 1) * far / 13; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fillStyle = f.big; g.fill(); g.strokeStyle = f.T[1]; g.lineWidth = 1.25; g.stroke(); }
  const n = Math.round(clamp(f.w * f.h / 720, 420, 1500));
  for (let i = 0; i < n; i++) {
    const { g: q, u } = life(f.t, i, 9, 12, 41), h = k => hash(i, q, k), [a, b] = span(u, .45), th = TAU * (i + .5 * h(42)) / n + f.t * .004, s = r * 1.3 + far * h(43) * .85, l = 24 + 120 * h(44);
    g.beginPath(); g.moveTo(x + (s + l * a) * Math.cos(th), y + (s + l * a) * Math.sin(th)); g.lineTo(x + (s + l * b) * Math.cos(th), y + (s + l * b) * Math.sin(th)); g.lineWidth = i % 5 ? 1.5 : 2.5; g.strokeStyle = i % 6 === 0 ? f.sun : f.T[1 + i % 3]; g.stroke();
  }
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f.sun; g.fill(); g.restore();
  g.fillStyle = f.T[0]; g.fillRect(0, top, f.w, f.h - top); g.fillStyle = f.T[3]; g.fillRect(0, top, f.w, 1.5);
  for (let i = 0; i < Math.round(clamp(f.w * f.h / 780, 420, 1400)); i++) {
    const { g: q, u } = life(f.t, i, 3, 5, 51), h = k => hash(i, q, k), [a, b] = span(u, .5), d = h(52) ** 1.3, yy = top + 5 + (f.h - top) * d, mid = i % 3 === 0, w = mid ? r * (.7 + 1.3 * d) : f.w * .75, l = (10 + 46 * d) * (.5 + h(53));
    const xx = x + w * (h(54) + h(55) - 1) * (mid ? 1 : 1.3) - l / 2; g.fillStyle = mid ? f.sun : f.T[1 + i % 3]; g.fillRect(xx + l * a, yy, l * (b - a), 1.5 + 1.5 * d);
  }
}
// Wind (Energy): many short lines follow one field of wind, which bends slowly
function wind(g, f) {
  const n = Math.round(clamp(f.w * f.h / 800, 380, 900)), S = 18, ds = Math.max(f.w, f.h) * .009;
  const angle = (x, y) => { const u = x / f.w, v = y / f.h; return -.45 + 1.05 * Math.sin(TAU * (.55 * u + .35 * v) + .045 * f.t) + .7 * Math.sin(TAU * (1.1 * v - .45 * u) - .031 * f.t + 1.3) + .3 * Math.sin(TAU * (1.9 * u + 1.6 * v) + .06 * f.t + 4.1); };
  g.lineCap = 'butt';
  for (let i = 0; i < n; i++) {
    const { g: q, u } = life(f.t, i, 5, 6, 61), h = k => hash(i, q, k), [a, b] = span(u, .55); let x = f.w * (1.2 * h(62) - .1), y = f.h * (1.1 * h(63) - .05); const from = a * S, to = b * S; g.beginPath(); let on = false;
    for (let s = 0; s < to; s++) { const th = angle(x, y), k = Math.min(1, to - s); if (s + 1 > from) { if (!on) { const z = Math.max(0, from - s); g.moveTo(x + z * ds * Math.cos(th), y + z * ds * Math.sin(th)); on = true; } g.lineTo(x + k * ds * Math.cos(th), y + k * ds * Math.sin(th)); } x += ds * Math.cos(th); y += ds * Math.sin(th); }
    g.lineWidth = 1 + 2 * h(64) ** 2 + .4 * f.size; g.strokeStyle = i % 8 === 0 ? f.sun : pick([f.T[1], f.T[2], f.T[3]], h(65)); g.stroke();
  }
}
// Ink (Mystic): bands of lines draw themselves over and under each other, and are drawn in again from where they began
function ink(g, f) {
  const N = 9, P = 260, L = 8, gap = clamp(Math.min(f.w, f.h) / 90, 4.5, 7); g.lineJoin = 'round';
  for (let i = 0; i < N; i++) {
    const { g: q, u } = life(f.t + 30, i, 60, 24, 71), h = k => hash(i * 7 + 3, q, k), a = 1.1 + .9 * h(1), p = 6.28 * h(5), lean = 1.57 + 1.5 * (h(7) - .5), b = 1.7 + .5 * h(2), cx = .5 + .5 * (h(3) - .5), cy = .5 + .5 * (h(4) - .5);
    // one long loop, a little out of round: it never turns so tightly that its lines fold over each other
    const at = s => { const z = TAU * s; return [f.w * (cx + (.36 + .2 * h(9)) * Math.sin(a * z + p) + .06 * Math.sin(b * z + 6.28 * h(6))), f.h * (cy + (.3 + .24 * h(10)) * Math.sin(a * z + p + lean) + .06 * Math.sin(b * z + 6.28 * h(8)))]; };
    const from = ease(clamp((u - .72) / .28)) * P, to = ease(clamp(u / .55)) * P, pts = [];
    for (let s = Math.floor(from); s <= Math.ceil(to); s++) { const c = clamp(s, from, to) / P, p = at(c), e = at(c + .002), d = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1; pts.push([p[0], p[1], -(e[1] - p[1]) / d, (e[0] - p[0]) / d]); }
    const run = (a, b, d) => { g.beginPath(); for (let k = a; k <= b; k++) { const p = pts[k]; g[k === a ? 'moveTo' : 'lineTo'](p[0] + p[2] * d, p[1] + p[3] * d); } g.stroke(); };
    for (let k = 0; k < pts.length - 1; k += 4) {
      const end = Math.min(pts.length - 1, k + 5); g.strokeStyle = f.big; g.lineWidth = L * gap + 5; run(k, end, 0);
      for (let j = 0; j < L; j++) { const own = i % 3 === 0 && j === 1; g.strokeStyle = own ? f.sun : f.T[i % 3 === 1 ? 3 : 1 + (j + i) % 2]; g.lineWidth = own ? 2.5 : 1.5; run(k, end, (j - (L - 1) / 2) * gap); }
    }
  }
}
// Drift (Sleep): curtains of upright lines, one before the other, under small still stars. The quietest one
function drift(g, f) {
  for (let i = 0; i < Math.round(clamp(f.w * f.h / 2300, 140, 420)); i++) { const { g: q, u } = life(f.t, i, 24, 40, 81), h = k => hash(i, q, k), r = (1 + 1.6 * h(82)) * ease(clamp(Math.min(u, 1 - u) / .1)); g.fillStyle = i % 14 === 0 ? f.sun : f.T[1 + i % 2]; g.fillRect(f.w * h(83) - r, f.h * h(84) - r, 2 * r, 2 * r); }
  const pitch = 7;
  for (let c = 0; c < 5; c++) {
    const h = k => hash(c, 3, k), base = f.h * (.36 + .15 * c), tall = f.h * (.17 + .1 * h(1)), p = 6.28 * h(2), s = c % 2 ? 1 : -1;
    for (let x = (c % 2) * 3.5; x < f.w; x += pitch) {
      const v = x / Math.max(420, f.w * .8), low = base + f.h * (.05 * Math.sin(TAU * (.9 * v + s * f.t / 80) + p) + .022 * Math.sin(TAU * (2.6 * v - f.t / 104) + 2 * p));
      const H = tall * (.5 + .5 * Math.sin(TAU * (1.3 * v + s * f.t / 92) + p)) * (.72 + .28 * Math.sin(17 * x + p) ** 2) * (.92 + .08 * f.size) + 4;
      g.fillStyle = f.T[c === 2 ? 2 : c % 2]; g.fillRect(x, low - H, 3, H); g.fillStyle = f.T[2]; g.fillRect(x, low - 3, 3, 3);
    }
  }
}
export const SCENES = { tide, rings, light, wind, ink, drift };

// The small pictures of the sounds, one for each lane. much: how loud the background is (0 to 1), as more or fewer marks
export const LANES = {
  rain(g, f) { for (let i = 0; i < 70 * f.much; i++) { const v = 70 + 60 * hash(i, 1, 1), l = 8 + 10 * hash(i, 1, 2), x = f.w * hash(i, 1, 3), y = (f.t * v + 300 * hash(i, 1, 4)) % (f.h + 40) - 20; g.fillStyle = i % 5 ? f.T[2] : f.sun; g.fillRect(x, y, 1.5, l); } },
  leaves(g, f) { g.lineWidth = 2.5; for (let i = 0; i < 40 * f.much; i++) { const x = (f.t * (12 + 14 * hash(i, 2, 1)) + 900 * hash(i, 2, 2)) % (f.w + 40) - 20, y = f.h * hash(i, 2, 3) + 5 * Math.sin(f.t * .8 + i), a = Math.sin(f.t * .7 + i * 2) * .9; g.strokeStyle = i % 5 ? f.T[2] : f.sun; g.beginPath(); g.moveTo(x - 5 * Math.cos(a), y - 5 * Math.sin(a)); g.lineTo(x + 5 * Math.cos(a), y + 5 * Math.sin(a)); g.stroke(); } },
  birds(g, f) { for (let k = 0; k < 9 * f.much; k++) { const { g: q, u } = life(f.t, k, 4, 5, 91), x = f.w * hash(k, q, 92), y = f.h * (.18 + .55 * hash(k, q, 93)); for (let j = 0; j < 5; j++) { const [a, b] = span(clamp(u * 2.2 - j * .16), .4); g.fillStyle = k % 3 ? f.T[3] : f.sun; g.fillRect(x + j * 9 + 7 * a, y + (j % 2 ? -7 : 0) + 3 * (j % 3), 7 * (b - a), 2.5); } } },
  river(g, f) { for (let i = 0; i < 46 * f.much; i++) { const l = 16 + 40 * hash(i, 3, 1), x = (f.t * (34 + 30 * hash(i, 3, 2)) + 900 * hash(i, 3, 3)) % (f.w + 80) - 70, y = f.h * hash(i, 3, 4) + 3 * Math.sin(x / 26 + i); g.fillStyle = i % 5 ? f.T[1 + i % 3] : f.sun; g.fillRect(x, y, l, 2); } },
  waves(g, f) { const n = Math.max(1, Math.round(6 * f.much)); for (let i = 0; i < n; i++) { g.beginPath(); for (let x = 0; x <= f.w + 6; x += 6) g[x ? 'lineTo' : 'moveTo'](x, f.h * (i + .7) / n + 4 * Math.sin(x / 22 + (i % 2 ? 1 : -1) * f.t * .5 + i * 1.7)); g.lineWidth = 1.75; g.strokeStyle = i === 2 ? f.sun : f.T[2]; g.stroke(); } },
  brown(g, f) { for (let x = 3, i = 0; x < f.w; x += 5, i++) { const H = f.h * .8 * f.much * (.35 + .65 * Math.abs(Math.sin(i * .37 + f.t * .35) * Math.sin(i * .11 - f.t * .21) + .3 * Math.sin(i * 1.9 + f.t * .5))); g.fillStyle = i % 9 ? f.T[2] : f.sun; g.fillRect(x, (f.h - H) / 2, 2, H); } },
};
