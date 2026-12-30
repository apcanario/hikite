// The living pictures (design/tries/living-pictures/): a colour stands in one place, colour.css, and a palette changes a whole picture at once.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EFFECTS, frame, NAMES } from '../design/tries/living-pictures/living.js';
import { FIVE as PICTURES } from '../kit/scenes/five.js';

const read = f => readFileSync(new URL(`../design/tries/living-pictures/${f}`, import.meta.url), 'utf8');
const bare = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
const COLOUR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color|color-mix)\(|\b(?:white|black|red|orange|yellow|blue|green|gr[ae]y|navy|coral|gold|pink|purple|brown|cyan|teal)\b/gi;
const DAY = { paper: '#f0f0f0', plane: '#d0d0d1', mass: '#808082', line: '#101013', loud: '#ff8804' }, NIGHT = { paper: '#000001', plane: '#202022', mass: '#606063', line: '#e0e0e4', loud: '#ffaa05' };

// a canvas that draws nothing and writes down each call and each colour
function pen() {
  const log = [], used = new Set(), g = {};
  return { log, used, g: new Proxy(g, { get: (_, k) => (...a) => { log.push([k, ...a]); }, set: (_, k, v) => { if (k === 'fillStyle' || k === 'strokeStyle') used.add(v); log.push([k, v]); return true; } }) };
}
const draw = (id, C, o = {}, t = 40, size = { w: 390, h: 844 }) => { const p = pen(); PICTURES[id](p.g, frame({ accent: true, ...o }, C, size, t)); return p; };
const shape = p => JSON.stringify(p.log.filter(([k]) => k !== 'fillStyle' && k !== 'strokeStyle'));

describe('one place for a colour', () => {
  it('no colour stands in a picture, in the player or in the page', () => { for (const f of ['../../../kit/scenes/five.js', '../../../kit/scenes/sheet.js', '../../../kit/scenes/hand.js', '../../../kit/scenes/index.js', 'living.js', 'page.js', 'page.css', 'index.html']) expect([f, bare(read(f)).replace(/^\/\/.*$/gm, '').replace(/href="[^"]*"/g, '').match(COLOUR)]).toEqual([f, null]); });
  it('three palettes, and each gives all five names', () => {
    const rules = [...bare(read('colour.css')).matchAll(/\.lp\[data-palette="(\w+)"\] \{([^}]*)\}/g)];
    expect(rules.map(r => r[1])).toEqual(['stone', 'indigo', 'dusk']);
    for (const [, , body] of rules) expect([...body.matchAll(/--lp-(\w+):/g)].map(m => m[1])).toEqual(NAMES);
  });
  it('stone has no colour of its own: it is the tokens of hikite', () => expect(bare(read('colour.css')).match(/"stone"\] \{([^}]*)\}/)[1].match(COLOUR)).toBeNull());
});

describe.each(Object.keys(PICTURES))('%s', id => {
  it('draws with the five colours and no other, in the light and in the dark', () => {
    for (const C of [DAY, NIGHT]) { const { used } = draw(id, C); expect([...used].filter(c => !Object.values(C).includes(c))).toEqual([]); expect(used.has(C.loud)).toBe(true); expect(used.size).toBeGreaterThan(2); }
  });
  it('one colour changed is changed in the whole picture, and no line moves', () => {
    for (const name of NAMES) { const a = draw(id, DAY), b = draw(id, { ...DAY, [name]: DAY[name].replace(/.$/, '9') }); expect(b.used.has(DAY[name])).toBe(false); expect(shape(b)).toBe(shape(a)); }
  });
  it('takes each effect', () => {
    const plain = draw(id, DAY);
    expect(shape(draw(id, DAY, { thick: true }))).not.toBe(shape(plain));
    expect(draw(id, DAY, { dense: true }).log.length).toBeGreaterThan(plain.log.length);
    expect(draw(id, DAY, { accent: false }).used.has(DAY.loud)).toBe(false);
    expect(EFFECTS.fast).toBeGreaterThan(1);
  });
  it('moves, gives the same picture for the same moment, and does not come back in ten minutes', () => {
    const first = shape(draw(id, DAY)); expect(shape(draw(id, DAY))).toBe(first);
    for (let t = 41; t <= 640; t += 7) expect(shape(draw(id, DAY, {}, t))).not.toBe(first);
  });
  it('nothing fades: no see-through, no shadow, no gradient, no blur', () => { const names = new Set(draw(id, NIGHT).log.map(l => l[0])); for (const k of ['globalAlpha', 'shadowBlur', 'shadowColor', 'filter', 'createLinearGradient', 'createRadialGradient', 'globalCompositeOperation']) expect(names.has(k)).toBe(false); });
  it('has a place for each line in a strip, a square and a wide window', () => { for (const [w, h] of [[90, 640], [320, 320], [390, 844], [1440, 900], [2560, 700]]) expect(draw(id, DAY, {}, 40, { w, h }).log.flat().some(v => typeof v === 'number' && !Number.isFinite(v))).toBe(false); });
});
