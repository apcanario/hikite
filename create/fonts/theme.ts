// fonts: the app fnt with the theme of hikite. What a theme can say stands in src/look.ts of fnt and in its docs/themes.md; where things stand and how they look: kit/app/frame.css, and style.css beside this file. No letter is drawn, no font is made and nothing is saved here.
import { edge, rooms } from '../../kit/app/frame.ts';
import { BACK, sign, type Sign } from '../../kit/app/signs.ts';

const SIGNS: Record<string, Sign> = { menu: 'bars', left: 'go', right: 'go' }, BESIDE: Record<string, Sign> = { page: 'eye', save: 'save', making: 'save', saved: 'done' };
/** What the two ends of a slider are called; one that is not here goes from none to much. */
const ENDS: Record<string, [string, string]> = { weight: ['light', 'heavy'], width: ['narrow', 'wide'], contrast: ['even', 'strong'], spacing: ['tight', 'open'], xh: ['low', 'high'], asc: ['short', 'long'], desc: ['short', 'long'], cap: ['low', 'high'], capw: ['narrow', 'wide'], thick: ['thin', 'thick'], intensity: ['soft', 'strong'] };
const boxed = (s: string) => `<span class="sign">${s}</span>`;

/** The rows of fnt are those of the frame: what scrolls, and an arrow at each end. */
function lanes(root: HTMLElement) {
  for (const l of root.querySelectorAll('.lane')) { l.querySelector(':scope > .names')!.classList.add('run'); for (const b of l.querySelectorAll<HTMLElement>(':scope > .go')) { b.classList.add('more'); b.dataset.to = b.dataset.key; } }
}
/** The words take less room when all of them then fit, and the chosen one is in sight. In a row where many can be on, none is looked for: the row would jump under the finger. */
function fit(root: HTMLElement) {
  const wide = root.hasAttribute('data-wide'), all = [...root.querySelectorAll<HTMLElement>('.lane > .run')].filter(r => !wide || r.closest('[data-slot="own"]')), many = (r: HTMLElement) => r.matches('#ten, .boxes');
  rooms(all.filter(r => !many(r)), '[aria-pressed="true"]'); rooms(all.filter(many), ':not(*)');
}

export default {
  key: 'hikite.fonts', offline: true, slots: { 'bar-start': BACK },
  words: { link: 'copy link', copied: 'copied', hold: 'hold it to copy', done: 'done' },
  value(slider: string, v: number, text: string) {
    if (!/^\d+$/.test(text)) return text;
    const ends = ENDS[slider], [low, high] = ends ?? ['little', 'much'];
    return v === 0 && !ends ? 'none' : v < 12 ? `very ${low}` : v < 40 ? low : v < 60 ? 'middle' : v < 88 ? high : `very ${high}`;
  },
  face: (key: string, word: string) => key === 'done' ? boxed(word) : SIGNS[key] ? boxed(sign(SIGNS[key])) : BESIDE[key] ? `${boxed(sign(BESIDE[key]))}<span>${word}</span>` : null,
  start(root: HTMLElement) {
    lanes(root);
    // one colour for the bar of the browser, that of the page as it is now
    const [one, ...rest] = document.querySelectorAll('meta[name="theme-color"]'); one?.removeAttribute('media'); for (const m of rest) m.remove();
    edge(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', edge);
    const again = () => fit(root); addEventListener('resize', () => requestAnimationFrame(again)); document.fonts.addEventListener('loadingdone', again); void document.fonts.ready.then(again);
  },
  drawn: fit,
};
