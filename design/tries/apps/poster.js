// poster: rstr. The sheets were made by the live app and are shown as they came; the drawing chooses among them.
import { el, row, sign } from './kit.js';
import LIST from './posters/list.json';
const files = import.meta.glob('./posters/*.webp', { eager: true, query: '?url', import: 'default' }), url = id => files[`./posters/${id}.webp`];
const cap = w => w[0].toUpperCase() + w.slice(1), MOODS = ['clean', 'geometric', 'text only', 'quirky', 'raw', 'dreamy'], PARTS = ['layout', 'colour', 'graphic', 'type'], TREAT = ['Auto', 'Colour', 'Mono', 'Duotone', 'Halftone', 'Threshold', 'Posterise', 'Dither'];
export const poster = {
  id: 'poster', s: { mood: 'quirky', energy: 'Bold', form: '3:4', at: 0, past: [], kept: 3, held: {}, level: 'Headline', look: 'Clean', marks: 'Off', treat: 'Auto', dark: 'Light', words: { Headline: 'Signal and noise', Subhead: 'A modular identity system', Data: 'Where: Lisboa · When: 23 Nov 2026', Caption: 'Vol. 01 — generated, not drawn' }, size: '1x', file: 'JPEG' },
  now() { const l = LIST.filter(p => p.mood === this.s.mood && p.form === this.s.form); return l[this.s.at % l.length]; },
  stage(box) { this.box = el('div', { class: 'sheet' }); box.append(this.box); this.show(); },
  show() { const p = this.now(), img = el('img', { src: url(p.id), alt: `Poster: Signal and noise. ${cap(p.mood)}, ${p.layout}, ${p.colour}`, class: this.box.children.length ? 'come' : undefined }); img.addEventListener('animationend', () => { while (this.box.firstChild !== img) this.box.firstChild.remove(); }); this.box.append(img); if (matchMedia('(prefers-reduced-motion: reduce)').matches) this.box.replaceChildren(img); },
  go(f) { const { mood, form, at } = this.s; this.s.past.push({ mood, form, at }); f(); this.show(); this.draw(); },
  bar() { const s = this.s; return [{ html: sign('undo'), label: 'Undo', press: () => { const p = s.past.pop(); if (p) { Object.assign(s, p); this.show(); this.draw(); } } }, { html: sign('keep'), label: 'Keep', press: () => { s.kept++; this.draw(); } }, { html: `kept ${s.kept}`, wide: 2, press: () => this.open('menu') }]; },
  own() { const p = this.now(); return PARTS.map(k => ({ on: this.s.held[k], label: `${cap(k)}: ${p[k]}. Hold it`, html: `<span><span class="held">${sign('lock')}</span>${cap(k)}</span><small>${p[k]}</small>`, press: () => { this.s.held[k] = !this.s.held[k]; this.draw(); } })); },
  groups: [['mood', 'Mood'], ['text', 'Text'], ['photo', 'Photo'], ['colour', 'Colour'], ['look', 'Look']],
  view(g) {
    const s = this.s, one = (list, key, then) => list.map(v => ({ id: v, html: v, on: s[key] === v, press: () => { s[key] = v; then?.(); this.draw(); } }));
    if (g === 'mood') return { tiles: row('Mood', MOODS.map(m => ({ id: m, html: `<img class="thumb" alt="" src="${url(LIST.find(p => p.mood === m).id)}">${cap(m)}`, label: cap(m), on: s.mood === m, press: () => this.go(() => { s.mood = m; s.at = 0; }) })), { tall: true }), line: row('Energy', one(['Soft', 'Bold', 'Wild'], 'energy'), { cols: 3 }) };
    if (g === 'text') return { tiles: row('Layer of words', one(Object.keys(s.words), 'level')), line: el('div', { class: 'write' }, el('input', { value: s.words[s.level], 'aria-label': s.level, oninput: e => { s.words[s.level] = e.target.value; } })) };
    if (g === 'photo') return { tiles: row('Photo', [{ id: 'add', html: 'Add photo', press() {} }, { id: 'crop', html: 'New crop', press() {} }, { id: 'remove', html: 'Remove', press() {} }], { acts: true }), line: row('Treatment', one(TREAT, 'treat')) };
    if (g === 'colour') { const l = LIST.filter(p => p.mood === s.mood && p.form === s.form); return { tiles: row('Colours', l.map((p, i) => ({ id: p.id, html: p.colour, on: i === s.at % l.length, press: () => this.go(() => { s.at = i; }) }))), line: row('Ground', [...one(['Light', 'Dark'], 'dark'), { id: 'new', html: 'New palettes', press: () => this.go(() => s.at++) }], { cols: 3 }) }; }
    return { tiles: row('Look', one(['Clean', 'Grain', 'Grunge', 'VHS', 'Glitch'], 'look')), line: row('Marks', one(['Off', 'Light', 'Full'], 'marks').map(i => ({ ...i, html: i.id === 'Off' ? 'No marks' : `${i.id} marks` })), { cols: 3 }) };
  },
  black: { word: 'Export', sign: 'save', press() { this.open('export'); } }, main() { return this.side === 'export' ? ['Save 1 file', 'save'] : ['Shuffle', 'shuffle']; },
  /** a held part stays: only the sheets that share it come. The file has some for each mood */
  act() { if (this.side) { this.open(null); return; } const s = this.s, p = this.now(), held = PARTS.filter(k => s.held[k]), l = LIST.filter(q => q.mood === s.mood && q.form === s.form), i = l.indexOf(p); for (let n = 1; n < l.length; n++) if (held.every(k => l[(i + n) % l.length][k] === p[k])) { this.go(() => { s.at = (i + n) % l.length; }); return; } },
  sides: { menu() { const s = this.s; return ['poster', [['Mode', 'Simple', ['Simple', 'Advanced']], ['Kept', `${s.kept}`], ['Seed', '#7FDF-715A, copy'], ['New', '', ['Layout', 'Graphic', 'Type']], ['Your own fonts and palettes', 'on this device'], ['Privacy policy', '']]]; },
    export() { const s = this.s, set = (k, list, then) => list.map(v => ({ id: v, html: v, on: s[k] === v, press: () => { if (then) this.go(() => { s[k] = v; s.at = 0; }); else s[k] = v; this.draw(); } })); return ['Export', [['Format', s.form, set('form', ['1:1', '3:4', '9:16', 'A'], true)], ['Size', s.size, set('size', ['1x', '2x', '3x'])], ['File', s.file, set('file', ['JPEG', 'PNG', 'WebP'])], ['Look at it in full', '']]]; } },
};
