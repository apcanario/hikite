// A title of a page, a door or a sheet has the size that its look gives it, or a smaller one: that at which its longest word fits on one line of its box. So no title breaks inside a word.
// It works by itself, also for a title that comes later: bar.ts takes it in for each page with the bar, and the pages of words have it as their script. The box that a title may fill: bar.css.
const TITLES = 'h1, h2, h3, [data-part="top-bar"] > [data-el="name"], .bar > .here, .apps .word, .logo .name, [data-part="doors"] [data-el="name"] > .word';
/** px: a title does not get smaller than this. One that is so small in its look stays as it is: that is the name of a file, which can be of any length and may break. */
const LEAST = 16;

/** How much of its size a title can keep: 1 when each word fits. */
function part(title: HTMLElement): number {
  const s = getComputedStyle(title), up = s.writingMode !== 'horizontal-tb'; // a strip: its name goes up, and may not be thicker than the strip
  const room = up ? title.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom) : title.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
  if (room <= 0) return 1; // it is not in sight: its box says when it is
  let longest = 0, thick = 0;
  const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT), range = document.createRange();
  while (walk.nextNode()) {
    const text = walk.currentNode as Text;
    if (text.parentElement!.closest('small')) continue;
    for (const { 0: word, index } of text.data.matchAll(/\S+/g)) {
      range.setStart(text, index); range.setEnd(text, index + word.length);
      const lines = [...range.getClientRects()];
      longest = Math.max(longest, lines.reduce((sum, r) => sum + (up ? r.height : r.width), 0));
      if (up) thick = Math.max(thick, ...lines.map(r => r.width));
    }
  }
  // half a px: the browser gives the room in whole ones
  return Math.min(1, longest > room + .5 ? room / longest : 1, thick ? title.parentElement!.clientWidth / thick : 1);
}

/** Gives each title in `root` its size, now. */
export function fit(root: ParentNode = document): void { size([...root.querySelectorAll<HTMLElement>(TITLES)]); }
function size(titles: HTMLElement[]): void {
  for (const t of titles) t.style.fontSize = '';
  // a smaller word can get a smaller box, where the box is as wide as its words: so it looks again
  for (let round = 0, left = titles; left.length && round < 5; round++) {
    const small = left.map(t => ({ t, now: parseFloat(getComputedStyle(t).fontSize), part: part(t) })).filter(x => x.part < 1 && x.now > LEAST);
    for (const { t, now, part } of small) t.style.fontSize = `${Math.max(LEAST, Math.floor(now * part * 10) / 10)}px`;
    left = small.map(x => x.t);
  }
}

/** The box whose size counts. For a door it is that of all doors: a door that slides changes no letter. */
const boxOf = (title: HTMLElement) => title.closest<HTMLElement>('[data-part="doors"]') ?? title.parentElement!;
const sizes = new ResizeObserver(list => size([...new Set(list.flatMap(({ target }) => [...target.querySelectorAll<HTMLElement>(TITLES)].filter(t => boxOf(t) === target)))]));
const watch = (titles: Iterable<HTMLElement>) => { for (const t of titles) sizes.observe(boxOf(t)); };

// other words, a title that comes in, or a door that opens: a name that lies has another size than one that goes up
new MutationObserver(list => {
  const changed = new Set<HTMLElement>();
  for (const { type, target, addedNodes } of list) {
    const at = target instanceof HTMLElement ? target : target.parentElement;
    if (type === 'attributes') { if (at?.dataset.el === 'name') for (const t of at.querySelectorAll<HTMLElement>(TITLES)) changed.add(t); continue; }
    const own = at?.closest<HTMLElement>(TITLES);
    if (own) changed.add(own);
    for (const n of addedNodes) if (n instanceof HTMLElement) { if (n.matches(TITLES)) changed.add(n); for (const t of n.querySelectorAll<HTMLElement>(TITLES)) changed.add(t); }
  }
  const there = [...changed].filter(t => t.isConnected);
  if (there.length) { watch(there); size(there); }
}).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-expanded'] });

watch(document.querySelectorAll<HTMLElement>(TITLES));
fit();
document.fonts?.ready.then(() => fit());
