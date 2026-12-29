// Living pictures: five drawings in lines and flat planes, made by code. No picture knows a colour: it knows five names (colour.css).
// Built as the scenes of escape are (../escape/scenes.js): each picture is a function of the frame, and the same frame gives the same picture.
//   frame: { w, h, t, C: { paper, plane, mass, line, loud }, thick, dense, keep }   thick and dense are 1, or more with the effect on
//   keep(g, draw): what stands still is drawn once and laid down again. Without it, it is drawn each time
// Nothing fades and nothing is see-through: a mark comes and goes by its edges, and what is in front covers what is behind.
const TAU = Math.PI * 2;
const hash = (n, t = 0, salt = 0) => { const x = Math.sin(n * 12.9898 + t * 78.233 + salt * 37.719) * 43758.5453; return x - Math.floor(x); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
// the lighter and the darker one of paper and line: foam, snow and light are light in the dark too. No sixth colour
const light = c => { const v = c.startsWith('#') ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number); return .3 * v[0] + .6 * v[1] + .1 * v[2]; };
const sides = C => { const dark = light(C.paper) < light(C.line); return { ...C, dark, high: dark ? C.line : C.paper, low: dark ? C.paper : C.line }; };
const unit = f => clamp(Math.min(f.w, f.h) / 390, .55, 2);

// ---- the shared hand: a smooth line through points, water that runs along it, a claw ----
const cat = (a, b, c, d, k) => .5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k ** 3);
// points -> an even list of places, each with its normal and its way from the start
function path(pts, step = 16) {
  const P = []; let len = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)], n = clamp(Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step), 3, 40);
    for (let j = 0, k = 0; j < n + (i === pts.length - 2 ? 1 : 0); k = ++j / n) P.push({ x: cat(a[0], b[0], c[0], d[0], k), y: cat(a[1], b[1], c[1], d[1], k) });
  }
  for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; P[i].nx = -(b.y - a.y) / d; P[i].ny = (b.x - a.x) / d; if (i) len += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); P[i].s = len; }
  P.len = len; return P;
}
const at = (P, s) => { let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], k = clamp((s - a.s) / (b.s - a.s || 1)); return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), nx: mix(a.nx, b.nx, k), ny: mix(a.ny, b.ny, k), s }; };
const trace = (g, P) => { for (let i = 0; i < P.length; i++) g[i ? 'lineTo' : 'moveTo'](P[i].x, P[i].y); };
// one stroke of a brush from a to b along P: it swells and ends in a point. wide: a number, or what the place gives
function stroke(g, P, a, b, wide, tip) {
  a = Math.max(a, 0); b = Math.min(b, P.len); if (b - a < 2) return;
  const Q = [at(P, a)]; for (const p of P) if (p.s > a && p.s < b) Q.push(p); Q.push(at(P, b));
  const W = Q.map(p => (typeof wide === 'number' ? wide : wide(p.s / P.len)) / 2 * Math.sqrt(clamp(Math.min(p.s - a, b - p.s) / tip)));
  for (let i = 0; i < Q.length; i++) g[i ? 'lineTo' : 'moveTo'](Q[i].x + Q[i].nx * W[i], Q[i].y + Q[i].ny * W[i]);
  for (let i = Q.length - 1; i >= 0; i--) g.lineTo(Q[i].x - Q[i].nx * W[i], Q[i].y - Q[i].ny * W[i]);
  g.closePath();
}
// water: strokes run along P for ever. Each has its own length, so no moment comes back
function run(g, P, t, { id, pitch, speed, wide, full = .72, tip = pitch * .3, cut }) {
  const o = speed * t + pitch * 9 * hash(id, 1, 5);
  for (let n = Math.floor((-pitch - o) / pitch); n * pitch + o < P.len; n++) { const a = n * pitch + o + pitch * .25 * hash(n, id, 6); stroke(g, P, a, a + pitch * full * (.55 + .6 * hash(n, id, 7)), wide, tip); cut?.(); }
}
// cut ends one piece and begins the next: many small pieces are far quicker to draw than one with thousands of points
const fill = (g, c, draw) => { g.beginPath(); g.fillStyle = c; draw(() => { g.fill(); g.beginPath(); }); g.fill(); };
const line = (g, c, w, draw) => { g.beginPath(); g.strokeStyle = c; g.lineWidth = w; draw(() => { g.stroke(); g.beginPath(); }); g.stroke(); };
// a talon: a hook that starts broad and ends in a point
function talon(g, x, y, dir, len, curl, broad) {
  const n = 5, L = [], R = [];
  for (let i = 0; i <= n; i++) { const k = i / n, a = dir + curl * k ** 1.4, w = broad * (1 - k) ** 1.05; L.push([x - Math.sin(a) * w, y + Math.cos(a) * w]); R.push([x + Math.sin(a) * w, y - Math.cos(a) * w]); x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; }
  const Q = [...R, ...L.reverse()]; // turned the same way as an arc, so that both join into one form
  for (let i = 0; i < Q.length; i++) g[i ? 'lineTo' : 'moveTo'](...Q[i]); g.closePath();
}

// ---- 1. The wave. It stands, as a wave stands in a river, and the water runs through it: out of the trough, up the face, over the crest, into the claws ----
// Four lines carry it, from the hollow face (first) to the back (last). x to the right, y up from the sea, 1 is the width of a phone
const WAVE = [
  [[1.9, -.02], [1.2, -.13], [.76, -.12], [.47, .04], [.335, .29], [.33, .54], [.42, .72], [.565, .79], [.70, .74]],
  [[1.8, -.62], [1.05, -.5], [.58, -.30], [.31, .02], [.21, .32], [.225, .60], [.335, .81], [.54, .885], [.735, .80]],
  [[.5, -1.5], [.22, -.80], [.10, -.32], [.06, .08], [.08, .42], [.14, .70], [.29, .92], [.53, .975], [.765, .85]],
  [[-1.6, -.3], [-.95, -.02], [-.50, .26], [-.20, .54], [.0, .78], [.20, .965], [.45, 1.05], [.66, 1.0], [.80, .87]],
];
const LIP = [[.02, .80], [.17, .955], [.33, 1.045], [.51, 1.065], [.675, 1.0], [.79, .88], [.80, .755], [.715, .70], [.60, .745], [.49, .745]];
function wave(g, f) {
  const C = sides(f.C), t = f.t, u = unit(f), tall = f.h > f.w, S = tall ? Math.min(f.w * .93, f.h * .60) : Math.min(f.h * .70, f.w * .56), X = tall ? 0 : f.w * .13, Y = tall ? f.h * .5 + S * .34 : f.h * .83, lw = 1.4 * u * f.thick;
  const go = (p, k = 0) => [X + S * (p[0] + .008 * Math.sin(t * .11 + p[1] * 3 + k)), Y - S * (p[1] + .010 * Math.sin(t * .083 + p[0] * 2.4 + k))];
  const end = (f.w - X) / S + .35, far0 = p => p[0] > 1.5 ? [Math.max(p[0], end), p[1] - .06] : p; // the sea goes on to the edge of a wide window
  const flow = v => { const z = v * 3, i = Math.min(2, Math.floor(z)), k = z - i; return path(WAVE[0].map((_, j) => go([0, 1].map(c => cat(...[Math.max(0, i - 1), i, i + 1, Math.min(3, i + 2)].map(w => far0(WAVE[w][j])[c]), k)))), 11 * u); };
  const face = flow(0), back = flow(1);
  // the mountain, small and far, and the far sea
  const m = tall ? .80 : 1.30, sea = Y + S * .03, [mx, my] = [X + S * m, sea], mw = S * .21, mh = S * .155;
  const cone = (k, y0) => { g.moveTo(mx - mw * k, y0); g.quadraticCurveTo(mx - mw * .3 * k, my - mh * .55 - (1 - k) * mh * .3, mx - mw * .07, my - mh); g.lineTo(mx + mw * .07, my - mh); g.quadraticCurveTo(mx + mw * .3 * k, my - mh * .55 - (1 - k) * mh * .3, mx + mw * k, y0); };
  fill(g, C.mass, () => { cone(1, my); g.closePath(); });
  fill(g, C.high, () => { g.moveTo(mx - mw * .07, my - mh); g.lineTo(mx + mw * .07, my - mh); g.lineTo(mx + mw * .27, my - mh * .60); g.lineTo(mx + mw * .13, my - mh * .68); g.lineTo(mx + mw * .04, my - mh * .50); g.lineTo(mx - mw * .08, my - mh * .68); g.lineTo(mx - mw * .27, my - mh * .60); g.closePath(); });
  line(g, C.line, lw, () => cone(1, my));
  fill(g, C.plane, () => g.rect(0, sea, f.w, f.h - sea)); line(g, C.line, lw, () => { g.moveTo(0, sea); g.lineTo(f.w, sea); });
  // the body
  const body = () => { trace(g, back); for (let i = face.length - 1; i >= 0; i--) g.lineTo(face[i].x, face[i].y); g.lineTo(f.w + 40, f.h + 40); g.lineTo(-40, f.h + 40); g.closePath(); };
  fill(g, C.mass, body);
  const n = Math.round(15 * f.dense), quiet = [], strong = [], loud = [];
  for (let i = 0; i < n; i++) { const v = (i + .5) / n, P = flow(v); (i % 5 === 3 ? loud : i % 2 ? strong : quiet).push([P, i, v]); }
  const room = k => S * mix(.075, .017, clamp(k * 1.25) ** .8) * 15 / n;
  // fine lines along the water fill the body, as raked
  line(g, C.low, lw * .8, () => { for (const set of [quiet, strong, loud]) for (const [, , v] of set) trace(g, flow(v + .5 / n)); });
  for (const [set, c, w] of [[quiet, C.plane, 1], [strong, C.high, .5], [loud, C.loud, .42]]) fill(g, c, cut => { for (const [P, i] of set) run(g, P, t, { cut, id: i, pitch: S * (c === C.loud ? 1.1 : .8), speed: S * (.045 + .02 * hash(i, 3)), wide: k => room(k) * w * Math.min(1.5, .6 + .4 * f.thick), full: c === C.loud ? .4 : .85, tip: S * .22 }); });
  line(g, C.line, lw * 1.5, () => { trace(g, back); }); line(g, C.line, lw * 1.5, () => trace(g, face));
  // the foam: hands of claws go along the lip as on a band. Each grows, reaches down, bends, and is drawn in again at the end
  const lip = path(LIP.map(p => go(p)), 9 * u);
  const band = (slots, pace, salt) => { const o = t * pace + salt * .37, list = []; for (let k = 0; k < slots; k++) { const q = (k + o % 1) / slots, id = k - Math.floor(o); list.push({ q, h: s => hash(id, salt, s), p: at(lip, lip.len * q), grow: ease(clamp(q / .45)) * ease(clamp((1 - q) / .14)) }); } return list; };
  const puffs = (list, big) => { for (const { p, h, grow } of list) { const r = S * big * (.7 + .6 * h(1)) * grow; if (r > .5) { g.moveTo(p.x + r, p.y); g.arc(p.x, p.y, r, 0, TAU); } } };
  const REACH = [[0, -1.2], [.28, -.75], [.46, -.15], [.6, .55], [.74, 1.15], [1, 1.45]], reach = q => { let i = 0; while (i < 4 && REACH[i + 1][0] < q) i++; const [a, b] = [REACH[i], REACH[i + 1]]; return mix(a[1], b[1], (q - a[0]) / (b[0] - a[0])); };
  const hands = (list, big, cut) => { for (const { p, q, h, grow } of list) {
    const len = S * big * (.75 + .5 * h(2)) * grow * mix(1, .62, clamp((q - .62) / .25)), dir = reach(q) + .24 * (h(3) - .5), curl = .95 + .45 * h(4); if (len < 2) continue;
    g.moveTo(p.x + len * .24, p.y); g.arc(p.x, p.y, len * .24, 0, TAU); talon(g, p.x, p.y, dir, len, curl, len * .24);
    for (const [k, l] of [[.28, .62], [.55, .52], [.78, .34]]) { const e = dir + curl * k ** 1.4, a = dir + curl * .35 * k; talon(g, p.x + Math.cos(a) * len * k * .97, p.y + Math.sin(a) * len * k * .97, e - .95, len * l, 1.5, len * l * .27); }
    cut();
  } };
  const tip = lip.filter(p => p.s > lip.len * .56), [p0, p1] = [tip[tip.length - 1], tip[0]];
  const cap = () => { trace(g, tip); g.closePath(); for (let k = 0; k <= 7; k++) { const q = (k + t * .15 % 1) / 8, r = S * (.030 + .022 * hash(k - Math.floor(t * .15), 4)) * Math.sin(Math.PI * q) ** .4, x = mix(p0.x, p1.x, q) - S * .03 * Math.sin(Math.PI * q), y = mix(p0.y, p1.y, q); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } };
  const layer = (c, w, draw, edge = C.line) => { line(g, edge, w * 2, draw); fill(g, c, draw); };
  g.lineJoin = 'round';
  const far = band(10, .07, 1), near = band(11, .07, 2), foam = band(26, .20, 3);
  layer(C.plane, lw, cut => { cap(); cut(); hands(far, .30, cut); puffs(foam, .062); });
  layer(C.high, lw, cut => { cap(); cut(); hands(near, .25, cut); puffs(foam, .043); });
  line(g, C.dark ? C.mass : C.line, lw, () => { for (const { p, q, h, grow } of near) { if (q > .72 || q < .26) continue; const len = S * .25 * (.75 + .5 * h(2)) * grow, dir = reach(q) + .24 * (h(3) - .5), curl = .95 + .45 * h(4); // a line in each hand, from its root to its claws
    for (const [side, l] of [[-.055, .62], [.055, .46]]) { let x = p.x - Math.sin(dir) * S * side, y = p.y + Math.cos(dir) * S * side; g.moveTo(x, y); for (let k = 1; k <= 6; k++) { const a = dir + curl * (k / 6 * l) ** 1.4; x += Math.cos(a) * len * l / 6; y += Math.sin(a) * len * l / 6; g.lineTo(x, y); } } } });
  // drops: they leave the claws and fall towards the mountain
  const drops = () => { for (let i = 0; i < 15; i++) { const L = 9 + 6 * hash(i, 0, 21), z = t / L + hash(i, 0, 22), id = Math.floor(z), k = z - id, h = s => hash(i, id, s), x = X + S * (.70 + .30 * h(23) + .06 * k), y = Y - S * (.68 + .12 * h(23) - .50 * k), r = S * (.004 + .008 * h(24)) * ease(clamp(k / .12)) * ease(clamp((1 - k) / .2)); if (r > .3) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } } };
  line(g, C.line, lw * 1.6, drops); fill(g, C.high, drops);
}

// ---- 2. The aurora: one curtain that winds from the horizon to over our heads. Its foot is a flat band, its rays are lines that get fewer with the height ----
function aurora(g, f) {
  const C = sides(f.C), t = f.t, u = unit(f), lw = 1.5 * u * f.thick, sea = f.h * .88, N = Math.round(460 * clamp(f.w / 390, 1, 2.4) * f.dense), Q = [];
  const sky = C.dark ? C.paper : C.mass; if (!C.dark) fill(g, sky, () => g.rect(0, 0, f.w, f.h));
  fill(g, C.plane, () => { for (let i = 0; i < 60; i++) { const r = (1.2 + 1.4 * hash(i, 2)) * u; g.rect(f.w * hash(i, 0, 3), sea * hash(i, 0, 4), r, r); } });
  for (let i = 0; i <= N; i++) { const s = i / N, near = s ** 1.25, a = TAU * s;
    Q.push([f.w * (.50 + (.16 + .52 * near) * Math.sin(a * 1.55 + .6 + .12 * Math.sin(t * .05)) + .105 * near ** .6 * Math.sin(a * 6.1 - t * .115) + .02 * Math.sin(a * 13 - t * .19)),
      mix(sea - f.h * .035, f.h * .40, near) + f.h * near * (.045 * Math.cos(a * 6.1 - t * .115) + .02 * Math.sin(a * 2.3 + t * .06)),
      f.h * mix(.05, .42, near) * (.74 + .16 * Math.sin(a * 3.1 - t * .09) + .10 * Math.sin(a * 7.3 + t * .13)), s]); }
  const runs = []; let k = 0; while (k < N) { const way = Q[k + 1][0] >= Q[k][0]; let e = k + 1; while (e < N && (Q[e + 1][0] >= Q[e][0]) === way) e++; runs.push([k, e, way]); k = e; }
  const strip = (a, b, lo, hi) => { for (let i = a; i <= b; i++) g[i > a ? 'lineTo' : 'moveTo'](Q[i][0], Q[i][1] - Q[i][2] * lo); for (let i = b; i >= a; i--) g.lineTo(Q[i][0], Q[i][1] - Q[i][2] * hi); g.closePath(); };
  for (const [a, b, front] of runs) {
    const c = C.dark ? C.mass : C.plane;
    line(g, c, lw, cut => { for (let i = a; i <= b; i++) { if (i % 24 === 0) cut(); const top = (i % 2 ? .72 : 1) * (.80 + .13 * Math.sin(i * 43 / N + t * .21) + .07 * Math.sin(i * 101 / N - t * .16)); g.moveTo(Q[i][0], Q[i][1]); g.lineTo(Q[i][0], Q[i][1] - Q[i][2] * top); } });
    fill(g, c, () => strip(a, b, 0, .34)); if (front) fill(g, C.high, () => strip(a, b, 0, .20)); fill(g, front ? C.loud : C.high, () => strip(a, b, 0, front ? .09 : .04));
  }
  // the land: low hills, flat
  fill(g, C.dark ? C.plane : C.line, () => { const n = 9; g.moveTo(0, f.h); for (let i = 0; i <= n; i++) g.lineTo(f.w * i / n, sea - f.h * (.006 + .040 * hash(i, 5, 6) * (i % 2 ? 1 : .2))); g.lineTo(f.w, f.h); g.closePath(); });
}

// ---- 3. Mountain, sun and calm water ----
function mountain(g, f) {
  const C = sides(f.C), t = f.t, u = unit(f), tall = f.h > f.w, M = tall ? f.w : Math.min(f.h * 1.05, f.w * .7), X = (f.w - M) / 2, sea = f.h * .68, r = M * .267, sx = X + M * .30, sy = sea - r, lw = 1.3 * u * f.thick;
  const ax = X + M * .68, ay = sea - M * .507, half = [M * .18, M * .22];
  fill(g, C.loud, () => g.arc(sx, sy, r, 0, TAU));
  // the sun is filled with circles that all stand on the water. They grow out of it, close together at first and then wider apart
  const rings = Math.round(9 * f.dense), apart = 1.35 + .35 * Math.sin(t * .05);
  line(g, C.paper, lw, () => { for (let i = 0; i < rings; i++) { const q = r * ((i + t * .045 % 1) / rings) ** apart; if (q > 2 && q < r - lw) { g.moveTo(sx + q, sea - q); g.arc(sx, sea - q, q, 0, TAU); } } });
  fill(g, C.line, () => { g.moveTo(ax, ay); g.lineTo(ax + half[1], sea); g.lineTo(ax - half[0], sea); g.closePath(); });
  // the mountain is filled with lines along its slopes
  const folds = Math.round(8 * f.dense); line(g, C.paper, lw, () => { for (let i = 1; i < folds; i++) { const q = (i / folds) ** (1 + .22 * Math.sin(t * .06 + 1)); g.moveTo(ax + half[1] * (1 - q), ay + (sea - ay) * (1 - q)); g.lineTo(ax - half[0] + (half[0] + half[1]) * (1 - q), sea); } });
  // mist: flat bands that slide over sun and mountain
  for (let i = 0; i < 3; i++) { const h = 9 * u + 7 * u * hash(i, 1, 2), y = sea - M * (.10 + .15 * i), L = M * (.5 + .4 * hash(i, 1, 3)), span = f.w + L * 1.6, x = ((t * (3 + 2.5 * hash(i, 1, 4)) * u * (i % 2 ? 1 : -1) + span * hash(i, 1, 5)) % span + span) % span - L * 1.2; fill(g, C.paper, () => g.rect(x, y, L, h)); }
  fill(g, C.mass, () => g.rect(0, sea, f.w, f.h - sea));
  const n = Math.round((tall ? 15 : 12) * f.dense), gap = (f.h - sea) / n;
  for (let j = 0; j < n; j++) { const y = sea + (f.h - sea) * ((j + .7) / n) ** (1.35 + .18 * Math.sin(t * .07)), P = path([[-20, y], [f.w * .33, y], [f.w * .66, y], [f.w + 20, y]], 60);
    fill(g, C.plane, () => run(g, P, t, { id: j, pitch: M * .9, speed: (j % 2 ? 1 : -1) * (5 + 4 * hash(j, 1)) * u, wide: lw * 1.5, full: .95, tip: 30 })); }
  // the light of the sun lies on the water, line by line
  for (let j = 0; j < n; j++) { const y = sea + (f.h - sea) * ((j + .7) / n) ** (1.35 + .18 * Math.sin(t * .07)), w = r * (1.75 - 1.1 * (j / n)) * (.8 + .2 * Math.sin(t * .31 + j * 1.9)), x = sx + r * .10 * Math.sin(t * .23 + j * 2.4); const high = gap * (.16 + .30 * j / n); fill(g, C.loud, () => g.rect(x - w / 2, y - high / 2, w, high)); }
}

// ---- 4. A river through raked gravel: the gravel is still, the water runs ----
function river(g, f) {
  const C = sides(f.C), t = f.t, u = unit(f), lw = 1.3 * u * f.thick, wide = Math.min(f.w * .34, 210 * u), mid = y => f.w * (.5 + (f.h > f.w ? .20 : .13) * Math.sin(y / f.h * TAU * .95 + .5) + .03 * Math.sin(y / f.h * TAU * 2.1));
  const gap = 11 * u / f.dense, N = Math.ceil(f.w / gap);
  const bank = d => { const pts = []; for (let i = -1; i <= 13; i++) { const y = f.h * i / 12, m = mid(y), far = Math.abs(d) - wide / 2, k = Math.exp(-far / (f.w * .5)); pts.push([mix(f.w / 2, m, d && far > 0 ? k : 1) + d, y]); } return path(pts, 9 * u); };
  const gravel = g => {
    line(g, C.line, lw, () => { for (let i = 0; i < N; i++) for (const s of [-1, 1]) trace(g, bank(s * (wide / 2 + gap * (i + 1)))); });
    const stones = f.h > f.w ? [[.17, .24, .062], [.80, .62, .085], [.70, .70, .04]] : [[.17, .35, .06], [.80, .62, .09], [.72, .74, .04]], m = Math.min(f.w, f.h);
    for (const [x, y, r] of stones) for (let k = 5; k >= 0; k--) { g.beginPath(); g.arc(x * f.w, y * f.h, r * m + k * gap, 0, TAU); g.fillStyle = k ? C.paper : C.line; g.fill(); g.strokeStyle = C.line; g.lineWidth = lw; g.stroke(); }
  };
  if (f.keep) f.keep(g, gravel); else gravel(g);
  const L = bank(-wide / 2), R = bank(wide / 2);
  fill(g, C.mass, () => { trace(g, L); for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i].x, R[i].y); g.closePath(); });
  const n = Math.round(9 * f.dense);
  for (let i = 0; i < n; i++) { const v = (i + .5) / n - .5, P = bank(v * wide), c = i % 4 === 2 ? C.loud : i % 2 ? C.high : C.plane; fill(g, c, cut => run(g, P, t, { cut, id: i, pitch: 300 * u, speed: (30 - 40 * v * v) * u, wide: wide / n * (c === C.plane ? .7 : .34) * Math.min(1.5, .5 + .5 * f.thick), full: c === C.loud ? .45 : .85, tip: 70 * u })); }
  line(g, C.line, lw * 1.8, () => { trace(g, L); trace(g, R); });
}

// ---- 5. Grass and moon: the wind is seen in the grass. A gust runs through it from the left to the right ----
function grass(g, f) {
  const C = sides(f.C), t = f.t, u = unit(f), lw = 1.4 * u * f.thick, m = Math.min(f.w, f.h), tall = f.h > f.w, r = m * (tall ? .31 : .29), n = Math.round(clamp(f.w / 390, 1, 3.2) * 52 * f.dense), H = Math.min(f.h * .50, m * 1.1);
  fill(g, C.dark ? C.mass : C.plane, () => g.arc(f.w * (tall ? .60 : .66), f.h * (tall ? .36 : .42), r, 0, TAU));
  // rings go out through the moon, slowly
  const mx = f.w * (tall ? .60 : .66), my = f.h * (tall ? .36 : .42), K = Math.round(9 * f.dense); line(g, C.paper, lw * .9, () => { for (let i = 0; i < K; i++) { const q = r * ((i + t * .035 % 1) / K) ** (.85 + .2 * Math.sin(t * .045)); if (q > 2 && q < r - lw) { g.moveTo(mx + q, my); g.arc(mx, my, q, 0, TAU); } } });
  const gust = (x, k) => .32 + .24 * Math.sin(x / (190 * u) - t * .38 + k) + .15 * Math.sin(x / (97 * u) - t * .67 + 2 * k);
  // rows: the back one is quiet, the front one strong. A blade is one line that bends more towards its tip
  [[C.mass, .78, 1, 1], [C.line, 1, 1.25, 2]].forEach(([c, high, w, row]) => {
    const B = []; for (let i = 0; i < n; i++) { const h = s => hash(i, row, s), x0 = f.w * (1.25 * (i + h(1)) / n - .20), len = H * high * (.45 + .75 * h(2)), P = []; let x = x0, y = f.h + 6, a = -Math.PI / 2 + .10 * (h(3) - .3); const q = 12, b = gust(x0 + len * .3, row) + .30 * h(4);
      P.push([x, y]); for (let k = 1; k <= q; k++) { const z = a + (b + .25) * 1.5 * (k / q) ** 2; x += Math.cos(z) * len / q * 1.15; y += Math.sin(z) * len / q * 1.15; P.push([x, y, z]); } B.push([P, i, len, h]); }
    line(g, c, lw * w, cut => { for (const [P] of B) { g.moveTo(P[0][0], P[0][1]); for (let k = 1; k < 12; k++) g.quadraticCurveTo(P[k][0], P[k][1], (P[k][0] + P[k + 1][0]) / 2, (P[k][1] + P[k + 1][1]) / 2); g.lineTo(P[12][0], P[12][1]); cut(); } });
    for (const loud of [0, 1]) line(g, loud ? C.loud : c, lw * w, cut => { for (const [P, i, len, h] of B) { if (i % 3 || (i % 9 === 0) !== !!loud) continue;
      for (let k = 0; k < 8; k++) { const p = P[12 - Math.floor(k / 2)], z = p[2] + (k % 2 ? .34 : -.10) + .05 * k, l = len * (.10 + .012 * k); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + Math.cos(z) * l * .6, p[1] + Math.sin(z) * l * .6, p[0] + Math.cos(z + .5) * l, p[1] + Math.sin(z + .5) * l); } cut(); } });
  });
}
export const PICTURES = { wave, aurora, mountain, river, grass };
// the moment that all show when they stand still, and where they begin to move
export const STILL = 40;
