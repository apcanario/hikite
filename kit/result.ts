// The result page: the most important screen, for here a person goes on or leaves. All tools share it: how a tool uses it stands in kit/README.md.
// The door over the result, what was lost, Save, at most three next steps from tools.json, and another file.
import './result.css';
import '../lib/button.js';
import { place } from '../lib/compare.js';
import { sync } from '../lib/core.js';
import { sizeOf } from '../lib/file-preview.js';
import { pass } from './pass.ts';
import { nameOf, steps, type Tool } from './steps.ts';

export interface Result {
  /** The new file, with its name and its true type. The tool has opened it again and checked it. */
  file: File;
  /** The original, with its true type. */
  was: Blob;
  /** The measures, as "1,500 by 1,000". */
  size?: string;
  /** For a file that was made smaller: how many bytes went in. The page then says the size before and after. */
  before?: number;
  /** What this one file lost, in the words that were said before the work. Empty: nothing. */
  lost: string[];
  /** Both are pictures that a browser shows: then the door lies over them. */
  seen: boolean;
  /** Pictures that stand in for them on the door, for a type that no browser draws, as HEIC and TIFF. Save and the next steps take the file itself. */
  look?: { file?: Blob; was?: Blob };
  /** For a file that is no picture, as a PDF: a picture of the new one and one of the original, and a name for each. The door lies over these, and all of each is seen. */
  pages?: { pictures: [Blob, Blob]; names: [string, string] };
}
/** `show` waits until both pictures can be drawn, and gives false when hide() or a newer result came before that. */
export interface ResultPage { show(result: Result): Promise<boolean>; hide(): void }

/** Where the door stands at first: most of the new one, and a piece of the original (design/approved/result-*). */
const REST = 78, TIME = 680;
/** A long name keeps its start and its end, so that it takes one line. Save gives the whole name. */
const short = (name: string) => name.length > 32 ? `${name.slice(0, 20)}…${name.slice(-10)}` : name;
const PAGE = `<div class="view"><div data-part="compare" data-el="compare"><div data-el="names"><button type="button" data-part="button" data-kind="quiet" data-controlled data-el="first-name"></button><button type="button" data-part="button" data-kind="quiet" data-controlled data-el="second-name"></button></div>
<div data-el="stage"><div data-el="first"></div><div data-el="second"></div><input type="range" data-el="line" min="0" max="100" value="100"></div></div><p class="kind" aria-hidden="true"></p></div>
<div class="foot"><div class="facts" role="group" aria-label="The new file"><h2></h2><p class="data"></p><p class="lost"></p><p class="said"></p></div>
<button type="button" data-part="button" data-kind="main" data-wide value="save"></button><div class="steps"></div><button type="button" data-part="button" class="line" value="another">Another file</button></div>`;

/** Makes the page over `over`, the box with the tool, and keeps it closed. `id`: that of the tool. `another` gets the file that a person drops here, or nothing: then the tool opens its window for files. `given`: for a tool that takes more than one file, or folders: it gets all that is dropped or pasted here, and `another` then gets no file. `back`: for a tool where one can go on with the same file, the words of that line and what it does. */
export function resultPage(over: HTMLElement, { id, another, given, back }: { id: string; another: (file?: File) => void; given?: (data: DataTransfer) => void; back?: { words: string; go: () => void } }): ResultPage {
  const page: HTMLElement = Object.assign(document.createElement('section'), { className: 'result', innerHTML: PAGE, hidden: true, ariaLabel: 'The result' });
  const live = Object.assign(document.createElement('p'), { className: 'result-live' });
  live.setAttribute('role', 'status');
  over.after(page, live);
  const at = <T extends HTMLElement = HTMLElement>(what: string) => page.querySelector<T>(what)!;
  const view = at('.view'), facts = at('.facts'), foot = at('.foot'), save = at<HTMLButtonElement>('[value="save"]'), list = at('.steps'), said = at('.said');
  /** Each result has a door of its own: the library keeps for each one how near a person came. */
  let door = at('[data-part="compare"]');
  const blank = door.cloneNode(true) as HTMLElement;
  /** The new one and the original. They stand in the page only while there is a result. */
  let pictures: HTMLImageElement[] = [];
  const curve = getComputedStyle(document.documentElement).getPropertyValue('--a-ease').trim() || 'ease', still = matchMedia('(prefers-reduced-motion: reduce)');
  let result: Result | null = null, saved = 0, checked = '', busy = false, frame = 0, urls: string[] = [];

  // the list comes with the page, so that no step comes in under a finger. With no network, or no way to pass a file, there are no steps
  let tools: Tool[] = [];
  const known = typeof navigator.storage?.getDirectory !== 'function' ? Promise.resolve() : fetch('../tools.json').then(r => r.ok ? r.json() : []).then((all: Tool[]) => { tools = all; }).catch(() => {});

  const say = (words: string) => { said.textContent = words; live.textContent = words; said.scrollIntoView({ block: 'nearest' }); };
  // where the words do not fit they scroll, and then the keys reach them
  const fits = () => { facts.tabIndex = facts.scrollHeight > facts.clientHeight ? 0 : -1; }, sizes = new ResizeObserver(fits);
  for (const el of [facts, ...facts.children]) sizes.observe(el);
  const free = () => { for (const picture of pictures) picture.remove(); for (const url of urls) URL.revokeObjectURL(url); pictures = []; urls = []; };
  /** false: this browser cannot draw one of them. */
  const draw = (blobs: Blob[]) => {
    urls = blobs.map(blob => URL.createObjectURL(blob));
    pictures = urls.map(src => Object.assign(new Image(), { src }));
    return Promise.all(pictures.map(picture => picture.decode())).then(() => true, () => false);
  };

  /** The door that ran over the picture as the work comes back a piece, to show that it slides. A person who takes it has it at once. */
  function slide(): void {
    cancelAnimationFrame(frame);
    if (still.matches) return place(door, REST);
    place(door, 100);
    const start = performance.now(), tick = (t: number) => {
      const part = Math.min(1, Math.max(0, (t - start) / TIME));
      place(door, 100 - (100 - REST) * (1 - (1 - part) ** 3));
      if (part < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  for (const type of ['pointerdown', 'keydown']) view.addEventListener(type, () => cancelAnimationFrame(frame), true);

  function drawSteps({ file, was }: Result): void {
    list.replaceChildren(...steps(tools, { type: file.type, was: was.type, from: id }).map(step => {
      const button = Object.assign(document.createElement('button'), { type: 'button', className: 'line', textContent: step.words });
      button.dataset.part = 'button';
      button.addEventListener('click', () => void go(step.address, step.name));
      return button;
    }));
  }
  async function go(address: string, name: string): Promise<void> {
    if (!result || busy) return;
    busy = true;
    say('Passing the file on.');
    const mine = result, to = await pass(mine.file, id, `../${address}`);
    busy = false;
    if (mine !== result) return;
    // never an app without the file
    if (to.includes('#from=')) location.assign(to); else say(`This browser has no room to pass the file on. Save it, then open it in ${name}.`);
  }
  function keep(): void {
    if (!result) return;
    // a download: the browser never writes it over a file that is there
    const { file } = result, url = URL.createObjectURL(file);
    Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    say(`${saved++ ? 'Saved again' : 'Saved'}. Look for ${short(file.name)} in your downloads. It stays here too, until you leave.`);
  }
  if (back) {
    const line = Object.assign(document.createElement('button'), { type: 'button', className: 'line', value: 'back', textContent: back.words });
    line.dataset.part = 'button';
    line.addEventListener('click', back.go);
    at('[value="another"]').before(line);
  }
  // back from the next tool: the browser can bring this page as it was
  addEventListener('pageshow', e => { if (e.persisted && result) say(checked); });
  save.addEventListener('click', keep);
  at('[value="another"]').addEventListener('click', () => another());
  // this page lies over the place for files of the tool, and a browser would open what is dropped and leave
  page.addEventListener('dragover', e => e.preventDefault());
  page.addEventListener('drop', e => { e.preventDefault(); const file = e.dataTransfer?.files[0]; if (!file) return; if (given) given(e.dataTransfer!); else another(file); });
  document.addEventListener('paste', e => { const file = page.hidden ? undefined : e.clipboardData?.files[0]; if (file) { e.preventDefault(); if (given) given(e.clipboardData!); else another(file); } });

  return {
    async show(next) {
      const { file, was, size, lost } = next, name = nameOf(file.type), old = nameOf(was.type), mine = result = next;
      saved = 0; free();
      const { pages } = next;
      let seen = next.seen || !!pages;
      if (seen) {
        // what this browser cannot draw is saved all the same: then its type stands there in large letters
        seen = await draw(pages?.pictures ?? [next.look?.file ?? file, next.look?.was ?? was]);
        if (mine !== result) return false;
        if (!seen) free();
      }
      const high = over.querySelector<HTMLElement>('[data-el="area"]')?.offsetHeight ?? 0, focus = over.contains(document.activeElement) || page.contains(document.activeElement);
      const fresh = blank.cloneNode(true) as HTMLElement;
      door.replaceWith(fresh); door = fresh;
      const [first, second] = pages?.names ?? [name, old];
      door.toggleAttribute('data-whole', !!pages);
      door.hidden = !seen; at('.kind').hidden = seen; at('.kind').textContent = name;
      if (seen) {
        for (const [i, [box, alt]] of [['first', `The new ${name}`], ['second', pages ? 'The original' : `The original ${old}`]].entries()) { pictures[i]!.alt = alt!; at(`[data-el="${box}"]`).replaceChildren(pictures[i]!); }
        at('[data-el="first-name"]').textContent = first; at('[data-el="second-name"]').textContent = second;
        door.ariaLabel = `${first} and ${second}`; at('[data-el="line"]').ariaLabel = `The door between the new ${name} and the original${pages ? '' : ` ${old}`}`;
      }
      at('h2').textContent = short(file.name); at('h2').title = file.name;
      at('.data').textContent = [name, size, next.before === undefined ? sizeOf(page, file.size) : `${sizeOf(page, next.before)} before, ${sizeOf(page, file.size)} now`].filter(Boolean).join(', ');
      const loss = lost.length ? `Lost: ${lost.join('. ')}.` : 'Nothing is lost.';
      at('.lost').textContent = loss;
      said.textContent = checked = `Opened and checked. The original is not changed.${seen ? ` Slide the door to see the ${second}.` : ''}`;
      save.textContent = `Save ${name}`;
      drawSteps(next);
      if (!tools.length) void known.then(() => { if (mine === result && tools.length) drawSteps(mine); });
      page.hidden = false; over.inert = true;
      facts.scrollTop = 0;
      live.textContent = `The ${name} is ready: ${file.name}. ${loss} Opened and checked. The original is not changed.`;
      if (focus) save.focus({ preventScroll: true });
      if (seen) { sync(door); slide(); }
      if (still.matches) return true;
      // what stands at the foot slides over the picture, and the edge of the picture goes with it
      const low = view.offsetHeight, wide = view.offsetWidth < page.offsetWidth, move = { duration: TIME, easing: curve };
      foot.animate([{ translate: `0px ${wide ? foot.offsetHeight : Math.max(0, high - low)}px` }, { translate: '0px 0px' }], move);
      if (!wide && high > low) view.firstElementChild!.animate([{ height: `${high}px` }, { height: `${low}px` }], move);
      return true;
    },
    hide() {
      if (!result) return;
      cancelAnimationFrame(frame);
      result = null; page.hidden = true; over.inert = false; live.textContent = '';
      free();
    },
  };
}
