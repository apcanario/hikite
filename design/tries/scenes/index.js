// Eleven scenes in lines, and all that an app needs of them. This folder knows nothing of the page around it.
//   import { SCENES, STILL } from './scenes/index.js';
//   SCENES.wave(g, { w, h, t, big, T, sun });
// g      the 2d context of a canvas. It may be scaled (two pixels for a px), not turned
// w, h   the size of the frame in px.  t  the moment in seconds; the same t gives the same picture. STILL is the moment for a picture that stands
// big    the ground.  T  four steps of tone from quiet to strong.  sun  the strong colour. All opaque
// Not needed: size, the breath from 0 to 1, for the six; notes, the last notes [{ n, t }], for rings; part { x, y, w, h }, all that is seen of the frame; thick and dense, 1 or more, for the five
import { sheet } from './sheet.js';
import { SIX } from './six.js';
import { FIVE } from './five.js';

const onSheet = (id, draw) => (g, f) => { const S = sheet(g, f), { w, h, thick = 1, dense = 1, big, T, sun } = f; draw(S, { ...f, thick, dense, keep: (_, still) => S.keep([id, w, h, thick, dense, big, T, sun].join(), still) }); S.show(); };
const six = Object.fromEntries(Object.entries(SIX).map(([id, draw]) => [id, (g, f) => draw(g, { size: .5, notes: [], ...f })]));
export const SCENES = { ...six, ...Object.fromEntries(Object.entries(FIVE).map(([id, draw]) => [id, onSheet(id, draw)])) };
// the names, for people
export const NAMES = { tide: 'Tide', rings: 'Rings', light: 'Light', wind: 'Wind', ink: 'Ink', drift: 'Drift', wave: 'Wave', aurora: 'Aurora', mountain: 'Sun', river: 'River', whirl: 'Whirl' };
export const STILL = 40;
