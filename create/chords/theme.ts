// chords: the app rdr with the theme of hikite. What a theme can say stands in look.js and docs/themes.md of rdr; where things stand and how they look: kit/app/frame.css, and style.css beside this file. No note is played and nothing is saved here.
import { edge, rooms } from '../../kit/app/frame.ts';
import { BACK, sign, type Sign } from '../../kit/app/signs.ts';
import { offline } from '../../kit/offline.ts';

const $$ = (s: string) => document.querySelectorAll<HTMLElement>(s);
const pic = (name: Sign) => `<span class="sign">${sign(name)}</span>`, both = (word: string, name: Sign) => `<span>${word}</span>${pic(name)}`;
/** Both words of the main action stand in its field; the filled one slides away while it plays. */
const FIELD = `<span class="calm">${both('Stop', 'stop')}</span><span class="full">${both('Start', 'play')}</span>`;
const FACES: Record<string, (word: string) => string> = {
  play: () => FIELD, stop: () => FIELD, blocked: word => `<span class="calm">${both(word, 'play')}</span>`, dice: word => `${pic('dice')}<span>${word}</span>`, done: word => `<span class="sign">${word}</span>`,
  menu: () => pic('bars'), left: () => pic('go'), right: () => pic('go'), open: () => pic('back'), back: () => pic('back'),
  ...Object.fromEntries((['radar', 'pad', 'bloom'] as const).map(v => [v, (word: string) => `${pic(v)}<span>${word}</span>`])),
};
const three = (v: number, a: string, b: string, c: string) => v < .35 ? a : v < .7 ? b : c;
/** What stands behind a slider, where a word says more than the number of rdr. */
const SAYS: Record<string, (v: number) => string> = {
  spread: v => three(v, 'even', 'loose', 'scattered'), drift: v => v < 0 ? 'slower out' : v > 0 ? 'faster out' : 'together', dLen: v => v < .25 ? 'short' : v < .5 ? 'middle' : 'long',
  span: String, hSpan: String, dHits: String, dBpm: String, loop: v => `${v} s`, wlen: v => `${v} s`, len: v => `${v.toFixed(1)} s`, fine: v => `${v > 0 ? '+' : ''}${v}`,
};
const fit = () => rooms([...$$('.lane > .run')].filter(r => !r.closest('[data-wide]')), '[aria-pressed="true"], [aria-selected="true"]');

export default {
  key: 'hikite.chords', privacy: '../privacy.html', slots: { 'bar-start': BACK },
  words: { play: 'Start', reset: 'reset', done: 'done', bdel: 'Delete', hCentre: 'Pad centre', hSpan: 'Pad octaves', hGap: 'Pad gap', dBpm: 'Beats a minute', minorPent: 'minor pentatonic', majorPent: 'major pentatonic' },
  value: (slider: string, v: number, text: string) => SAYS[slider]?.(v) ?? text,
  face: (key: string, word: string) => FACES[key]?.(word) ?? null,
  // the colours stand in style.css
  colours: { voices: [1, 2, 3, 4, 5, 6].map(n => `var(--voice-${n})`), ink: 'var(--word)', line: 'var(--seam)', field: 'var(--field)', sun: 'var(--sun)', quiet: 'var(--soft)' },
  start() {
    offline(); // rdr has no shell of its own for a time with no network
    // the rows of rdr are the lanes of the frame, with its arrows
    for (const r of $$('.lane > .names')) r.classList.add('run');
    for (const b of $$('.lane > .go')) { b.classList.add('more'); b.dataset.to = b.dataset.key; }
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', edge); addEventListener('resize', fit);
  },
  drawn() { edge(); fit(); },
};
