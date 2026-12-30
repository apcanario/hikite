// groove: the app groovebox with the theme of hikite. What a theme can say stands in src/look.ts and docs/for-hikite.md of groovebox; where things stand and how they look: kit/app/frame.css, and style.css beside this file. Nothing here makes a sound or saves anything.
import { arrows, edge, rooms, slideAway } from '../../kit/app/frame.ts';
import { BACK, sign, type Sign } from '../../kit/app/signs.ts';
import { offline } from '../../kit/offline.ts';

const PIC: Record<string, Sign> = { casino: 'dice', play: 'play', stop: 'pause', chevron_left: 'back' };
const pic = (name: Sign) => `<span class="sign">${sign(name)}</span>`;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The rows that scroll to the side. The app draws them itself, so the arrows of each stand in a box of ours that lies over it. */
const RUNS = '.shell > .tabs, .body .chips, .body .seg', over = new Map<HTMLElement, HTMLElement>();
function rows(): void {
  for (const [run, box] of over) if (!run.isConnected) { box.remove(); over.delete(run); }
  const all = [...document.querySelectorAll<HTMLElement>(RUNS)];
  rooms(all, '[aria-current="true"], [aria-checked="true"], [aria-selected="true"], .on');
  for (const run of all) {
    let box = over.get(run);
    if (!box) { box = document.createElement('div'); box.className = 'edge'; over.set(run, box); }
    if (box.parentElement !== run.parentElement) run.parentElement!.append(box);
    const strip = parseFloat(getComputedStyle(run).marginRight) || 0; // a desktop keeps a strip free for the arrows of the sounds
    Object.assign(box.style, { left: `${run.offsetLeft + (strip ? run.offsetWidth : 0)}px`, top: `${run.offsetTop + run.clientTop}px`, width: `${strip || run.offsetWidth}px`, height: `${run.clientHeight}px` });
    arrows(box, run);
  }
}
/** A panel can draw itself again when `drawn` has been called already: then the arrows come with the next picture. */
let wait = 0;
/** The notes of another vibe slide over those that were there, lane by lane. */
let vibe = '';
function notes(): void {
  const name = document.querySelector('#vibe-open:not(.pending) > b')?.textContent ?? '';
  if (!name || name === vibe) return;
  if (vibe && !still()) { const css = getComputedStyle(document.documentElement); document.querySelectorAll('.nowlist .lin, .deskgrid .padnotes').forEach(l => {
    const lane = l.closest<HTMLElement>('[data-lane], [data-cell]')!, at = ['drums', 'bass', 'synth', 'layer1', 'layer2'].indexOf(lane.dataset.lane ?? lane.dataset.cell!.split(':')[1]!);
    l.animate([{ clipPath: 'inset(-40% 0 -40% 100%)' }, { clipPath: 'inset(-40% 0)' }], { duration: 680, delay: at * 60, easing: css.getPropertyValue('--door-way').trim(), fill: 'backwards' });
  }); }
  vibe = name;
}

/** While a section plays, the app writes "Playing" in the place of its name. Here the line at its foot says that, and the name stays, as in the drawing. */
function sections(): void {
  for (const b of document.querySelectorAll<HTMLElement>('.sec')) {
    const name = b.classList.contains('playing') && !b.classList.contains('pending') && /^Section [A-D] (.*): playing/i.exec(b.getAttribute('aria-label')!)?.[1];
    if (name) b.dataset.says = name; else delete b.dataset.says;
  }
}

/** The name of the vibe in its large letters, smaller when it is long, down to 16 px (DESIGN.md). */
function name(): void {
  const b = document.querySelector<HTMLElement>('#vibe-open > b'), box = b?.parentElement;
  if (!b || !box?.clientWidth) return;
  b.style.fontSize = ''; const css = getComputedStyle(box), room = box.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight), r = document.createRange(); r.selectNodeContents(b);
  const wide = r.getBoundingClientRect().width; if (wide > room) b.style.fontSize = `${Math.max(16, Math.floor(parseFloat(getComputedStyle(b).fontSize) * room / wide))}px`;
}

export default {
  key: 'hikite.groove', slots: { 'bar-start': BACK }, links: { privacy: '../privacy.html' }, lab: false,
  words: { 'New jam': 'new jam', Songs: 'songs', Advanced: 'advanced', DROP: 'Drop', Morph: 'morph', Record: 'record' },
  icon: (name: string) => name === 'chevron_right' ? pic('back').replace('sign', 'sign on') : PIC[name] ? pic(PIC[name]) : null,
  wordmark: 'all', mode: 'one', drop: 'foot', morph: 'transport', harmony: 'views', heads: 'start', transport: 'side', clips: 'all', dials: 'line', chips: 0,
  scrolls: '.tabs, .chips, .seg, .sheet, .body', guard: true, fit: false,
  size: (w: number, h: number) => w >= 900 && h >= 600 ? 'landscape' : 'phone',
  start() {
    offline(); // the app has no shell of its own for a time with no network
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', edge); addEventListener('resize', () => requestAnimationFrame(() => { name(); rows(); })); void document.fonts.ready.then(() => { name(); rows(); });
    // the app takes a sheet off the page at once; a copy of it slides away
    new MutationObserver(all => { for (const m of all) for (const n of m.removedNodes) if (n instanceof HTMLElement && n.matches('.shade:not(.gone)')) slideAway(n); if (!wait) wait = requestAnimationFrame(() => { wait = 0; rows(); }); }).observe(document.querySelector('#app')!, { childList: true, subtree: true });
  },
  drawn() { edge(); sections(); name(); rows(); notes(); },
};
