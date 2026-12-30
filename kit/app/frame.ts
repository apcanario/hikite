// What a sheet cannot say, the same for each app of create in the look of hikite (kit/app/README.md). Nothing here runs while it loads: an app can load its theme in a worker, where there is no page.
import { sign } from './signs.ts';
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const px = (name: string, on: Element) => getComputedStyle(on).getPropertyValue(name).trim();
/** The time and the curve of a door, as the tokens say them. */
const door = () => { const s = px('--door-time', document.documentElement); return { duration: s.endsWith('ms') ? parseFloat(s) : parseFloat(s) * 1000, easing: px('--door-way', document.documentElement) }; };
const copyOf = (c: HTMLCanvasElement) => { const n = c.cloneNode() as HTMLCanvasElement; n.width = c.width; n.height = c.height; if (c.width && c.height) n.getContext('2d')!.drawImage(c, 0, 0); return n; };

/** What was chosen in each row when it was looked at last. */
const chosen = new WeakMap<Element, { on: Element; wide: number }>();
/** The words of a row take less room when all of them then fit. When they do not, the arrows of the lane say that there is more, and one that was chosen now comes out from under them. `runs`: what scrolls; `one`: how the app marks the chosen one. To be called when the words are in. */
export function rooms(runs: Iterable<HTMLElement>, one = '[aria-checked="true"], [aria-selected="true"]'): void {
  for (const r of runs) {
    if (!r.clientWidth) continue;
    const x = r.scrollLeft; // a narrower row moves back by itself
    const at = (v: number) => r.style.setProperty('--room', `${v}px`);
    if (![16, 13, 11, 9].some(v => { at(v); return r.scrollWidth <= r.clientWidth; })) at(16);
    r.scrollLeft = x;
    const on = r.querySelector(one);
    if (!on) continue;
    const was = chosen.get(r), wide = r.scrollWidth; // other letters came in: the same one can stand elsewhere
    if (was?.on === on && was.wide === wide) continue;
    chosen.set(r, { on, wide });
    const a = on.getBoundingClientRect(), b = r.getBoundingClientRect(), key = 56; // an arrow, and a little of the next word
    if (a.left < b.left + key) r.scrollLeft += a.left - b.left - key; else if (a.right > b.right - key) r.scrollLeft += a.right - b.right + key;
  }
}

/** The arrows of a row, for an app that has none itself: `run` scrolls, and `lane` is the box round it that the arrows stand in. To be called when the row is in, also for the same one again. */
export function arrows(lane: HTMLElement, run: HTMLElement): void {
  const now = () => { for (const [name, on] of [['data-left', run.scrollLeft > 2], ['data-right', run.scrollLeft + run.clientWidth < run.scrollWidth - 2]] as const) if (lane.hasAttribute(name) !== on) lane.toggleAttribute(name, on); };
  if (!lane.querySelector(':scope > .more')) for (const [to, d] of [['left', -1], ['right', 1]] as const) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'more'; b.dataset.to = to; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); b.innerHTML = `<span class="sign">${sign('go')}</span>`;
    b.addEventListener('click', () => { const r = runs.get(lane); r?.scrollBy({ left: d * Math.max(90, r.clientWidth - 150), behavior: still() ? 'instant' : 'smooth' }); });
    lane.append(b);
  }
  lane.classList.add('lane');
  if (runs.get(lane) !== run) { runs.set(lane, run); run.addEventListener('scroll', () => { if (runs.get(lane) === run) arrows(lane, run); }, { passive: true }); }
  now();
}
const runs = new WeakMap<HTMLElement, HTMLElement>();

/** A copy of the picture that is there now, at its place. */
function was(stage: HTMLCanvasElement): HTMLCanvasElement {
  const c = copyOf(stage), r = stage.getBoundingClientRect(), box = stage.parentElement!.getBoundingClientRect();
  c.className = 'was'; c.removeAttribute('role'); c.removeAttribute('aria-label'); c.removeAttribute('tabindex'); delete c.dataset.testid; c.setAttribute('aria-hidden', 'true');
  Object.assign(c.style, { left: `${r.left - box.left}px`, top: `${r.top - box.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  return c;
}
/** For an app that draws its next picture a moment later, in a worker: the picture of now stays on top and goes away from its foot, so the new one comes from there. To be called before the change. */
export function rise(stage: HTMLCanvasElement): void {
  if (stage.width < 2 || still()) return;
  for (const c of stage.parentElement!.querySelectorAll('.was')) c.remove();
  const c = was(stage), gone = () => c.remove();
  stage.after(c);
  c.animate([{ clipPath: 'inset(0)' }, { clipPath: 'inset(0 0 100% 0)' }], { ...door(), delay: 60, fill: 'both' }).finished.then(gone, gone);
}
/** A new picture slides over the old one from the right. `paint` draws it at once, so nothing waits for the movement. */
export function slideOver(stage: HTMLCanvasElement, paint: () => void, fresh: boolean): void {
  for (const c of stage.parentElement!.querySelectorAll('.was')) c.remove();
  if (!fresh || stage.width < 2 || still()) return paint();
  const old = was(stage), gone = () => old.remove();
  paint();
  stage.after(old);
  stage.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0)' }], door()).finished.then(gone, gone);
}

/** The app takes a door off the page at once; a copy of it slides away. `into`: where the sheet of the app finds it. It hears nothing and says nothing. */
export function slideAway(d: HTMLElement, into: HTMLElement = document.body): void {
  if (still()) return;
  const copy = d.cloneNode(true) as HTMLElement, from = d.querySelectorAll('canvas'), top = d.scrollTop;
  copy.querySelectorAll('canvas').forEach((c, i) => c.replaceWith(copyOf(from[i]!)));
  copy.removeAttribute('data-part'); copy.setAttribute('open', ''); copy.inert = true; copy.setAttribute('aria-hidden', 'true'); copy.classList.add('gone');
  into.append(copy); copy.scrollTop = top;
  const gone = () => copy.remove();
  copy.animate([{ transform: 'none' }, { transform: 'translateX(101%)' }], { ...door(), fill: 'forwards' }).finished.then(gone, gone);
}

/** The doors of an app, for the hand. The second tap of a double tap is not for the ground beside the door that the first one opened; and the black square that such a door shows at its foot shuts it, as it opened it. `shut`: the app shuts its door. It gives back what to call when a door has opened. */
export function doors(shut: () => void): () => void {
  let since = -1e9;
  const hear = (e: MouseEvent) => {
    const d = e.target as HTMLElement;
    if (!d.matches?.('dialog[open]')) return;
    const r = d.getBoundingClientRect(), side = parseFloat(getComputedStyle(d, '::after').width) || 0, square = e.clientX >= r.left && e.clientX < r.left + side && e.clientY > r.bottom - side && e.clientY <= r.bottom;
    if (performance.now() - since < 350) { e.preventDefault(); e.stopImmediatePropagation(); } else if (square && e.type === 'click') shut();
  };
  for (const type of ['pointerdown', 'click'] as const) addEventListener(type, hear, true); // before the parts of the app, which listen on the document
  return () => { since = performance.now(); };
}

/** The quiet word at the right of a line of a door: kit/app/frame.css shows it. */
export const says = (row: Element | null | undefined, word: string | number | undefined): void => { if (row) { const w = String(word ?? ''); if (row.getAttribute('data-says') !== w) row.setAttribute('data-says', w); } };

/** What the eye reads on a button is its name too, for a voice that says "press done". */
export const called = (buttons: Iterable<Element>, name: string): void => { for (const b of buttons) if (b.getAttribute('aria-label') !== name) b.setAttribute('aria-label', name); };

/** The browser colours its own bar as ours. */
export function edge(): void {
  const m = document.querySelector('meta[name="theme-color"]'), c = getComputedStyle(document.body).backgroundColor;
  if (m && m.getAttribute('content') !== c) m.setAttribute('content', c);
}

/** On a first visit the shell (tools/sw.js) comes later than the first files of `folder`, and keeps only what goes through it. So the page tells it their names, and it keeps them, also when the page is left at once. */
export function keepUsed(folder: string): void {
  // the shell of the home holds each page below it, and keeps nothing of an app: only our own counts
  const ours = () => navigator.serviceWorker.controller?.scriptURL === new URL('sw.js', document.baseURI).href;
  if (!('serviceWorker' in navigator) || ours()) return;
  const at = new URL(folder, document.baseURI).href, waits: string[] = [];
  let since = Infinity; // from here on all goes through the shell
  const tell = () => { if (since < Infinity && waits.length) navigator.serviceWorker.controller?.postMessage({ used: waits.splice(0) }); };
  // a file is in this list when it has come: that can be after the shell took over, for one that was asked for before
  new PerformanceObserver(l => { for (const r of l.getEntries()) if (r.name.startsWith(at) && r.startTime < since) waits.push(r.name); tell(); }).observe({ type: 'resource', buffered: true });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (ours()) since = Math.min(since, performance.now()); tell(); });
}
