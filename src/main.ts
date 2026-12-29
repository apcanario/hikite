// hikiteOS and the homes of converter, editor and create. What stands in them comes from tools.json and src/planned.ts; no tool is named here.
import '../lib/combobox.js';
import '../lib/doors.js';
import '../lib/sheet.js';
import { forget, last, remember } from '../kit/last.ts';
import { pass } from '../kit/pass.ts';
import { mount } from '../lib/core.js';
import { toast } from '../lib/toast.js';
import { DOORS, PARTS, type Door } from './planned.ts';
import { accept, front, search, shown, toolFor, ways, type Shown, type Tool, type Way } from './tools.ts';

const ICONS = import.meta.glob<string>('../design/icons/line/*.svg', { query: '?raw', import: 'default', eager: true });
const SIGNS = { go: 'M4 12h16M13 5l7 7-7 7', add: 'M12 4v16M4 12h16', off: 'M5 5l14 14M19 5L5 19' };
const home = document.documentElement.dataset.home!, at = (id: string) => document.getElementById(id)!;

function make<K extends keyof HTMLElementTagNameMap>(tag: K, more: { class?: string; text?: string } = {}, ...inside: (Node | string)[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (more.class) el.className = more.class;
  if (more.text !== undefined) el.textContent = more.text;
  el.append(...inside);
  return el;
}
/** A drawing of the line set, or one of the signs. Both are our own files, never words of a tool. */
function drawing(kind: 'icon' | 'sign', name: string): Node {
  const box = document.createElement('template');
  box.innerHTML = kind === 'icon' ? ICONS[`../design/icons/line/${name}.svg`] ?? '' : `<svg viewBox="0 0 24 24"><path d="${SIGNS[name as keyof typeof SIGNS]}"/></svg>`;
  const svg = box.content.firstElementChild;
  svg?.setAttribute('class', kind); svg?.setAttribute('aria-hidden', 'true');
  return box.content;
}
/** A line that leads to somewhere; or one that is off: no address, so no press and no key, and it says "later". */
function row(name: string, address: string | undefined, icon?: string, does?: string): HTMLLIElement {
  const link = make('a', { class: 'row' }, ...icon ? [drawing('icon', icon)] : [], make('span', { class: 'word' }, name, ...does ? [make('small', { text: does })] : []));
  if (address) { link.href = address; link.append(drawing('sign', 'go')); } else { isOff(link); link.append(' ', make('small', { class: 'later', text: 'later' })); }
  return make('li', {}, link);
}
function isOff(link: HTMLAnchorElement): void { link.setAttribute('role', 'link'); link.setAttribute('aria-disabled', 'true'); }

/** A format: what one gives, and all that it can become. */
function format(way: Way, choose: (only: Way) => void): HTMLLIElement {
  const on = !!way.tool, box = on ? make('button', { class: 'row format' }) : make('a', { class: 'row format' });
  const to = [way.now.length ? `to ${way.now.join(' ')}` : '', way.later.length ? `${on ? 'later' : 'to'} ${way.later.join(' ')}` : ''].filter(Boolean);
  box.append(make('span', { class: 'word' }, make('b', { text: way.name }), ' ', ...on ? [] : [make('small', { class: 'later', text: 'later' })], ...to.flatMap(t => [make('br'), make('small', { text: t })])));
  if (box instanceof HTMLButtonElement) {
    box.type = 'button';
    box.setAttribute('aria-label', `${way.name}: choose a file. It can become ${way.now.join(', ')}${way.later.length ? `. Later also ${way.later.join(', ')}` : ''}`);
    box.append(drawing('sign', 'add'));
    box.addEventListener('click', () => choose(way));
  } else isOff(box);
  return make('li', {}, box);
}

/** A picture of what is made behind a door of the editor. It is a drawing, and no work of anybody. */
const MINI: Record<string, string> = {
  text: '<div class="mini"><b>Dear Mr Almeida,</b>The tap in the kitchen has been leaking since Monday. I closed the valve under the sink.</div>',
  pdf: '<div class="mini form"><b>Rental agreement</b><u>Name</u><u>Date</u><svg viewBox="0 0 120 40" preserveAspectRatio="xMinYMid"><path d="M4 30C14 4 24 4 22 22s-10 14-2 4 14-18 16-8-4 14 4 8 10-14 14-6 2 10 12 2 14-10 20-4 14 6 26-2"/></svg></div>',
  sheets: '<div class="mini grid"><span>Rent</span><span>850</span><span>Power</span><span>62</span><span>Water</span><span>24</span><span>Sum</span><span>936</span></div>',
  slides: '<div class="mini slide"><b>What we learned in the first year</b><i></i></div>',
};

function door(d: Door, open: boolean, rows: Node[]): HTMLElement {
  const name = make('button', {}, drawing('icon', d.icon), make('span', { class: 'word', text: d.name })), head = make('div', {}, name), box = make('section', { class: 'door' });
  name.type = 'button'; name.dataset.el = 'name'; name.setAttribute('aria-expanded', String(open)); head.dataset.el = 'head';
  // a heading by its role and no h2: the rule pack reads the letters of a name that stands upright in a strip as lines that touch (tests/page.spec.mjs looks at these names itself)
  head.setAttribute('role', 'heading'); head.setAttribute('aria-level', '2');
  const list = make('ul', { class: 'rows' }, ...rows), body = make('div', {}, make('p', { text: d.does }), list);
  if (home === 'editor' && MINI[d.id]) { const mini = document.createElement('template'); mini.innerHTML = MINI[d.id]; mini.content.firstElementChild!.setAttribute('aria-hidden', 'true'); list.before(mini.content); }
  body.dataset.el = 'body'; body.inert = !open; box.dataset.el = 'door'; box.dataset.section = d.section; box.dataset.value = d.id;
  box.append(head, body);
  return box;
}

/** On a phone one door is open and the others are strips: that is the part of armory. On a desk all are open: the pressed one takes room, each neighbour keeps the room of its own name, and a second press gives it back. */
function doorsOf(box: HTMLElement, list: Door[], rows: (d: Door) => Node[]): void {
  const asked = location.hash.slice(1), first = list.find(d => d.id === asked) ?? list[0], wide = matchMedia('(min-width: 900px)');
  box.dataset.part = 'doors'; box.dataset.el = 'doors'; box.dataset.least = '120';
  box.style.setProperty('--n', String(list.length));
  box.replaceChildren(...list.map(d => door(d, d === first, rows(d))));
  const all = [...box.children] as HTMLElement[], nameOf = (one: HTMLElement) => one.querySelector<HTMLElement>('[data-el="name"]')!;
  let now = all[list.indexOf(first)], big: HTMLElement | null = null;
  const room = () => {
    const own = all.map(one => { const s = getComputedStyle(nameOf(one)), word = nameOf(one).querySelector<HTMLElement>('.word')!; return Math.min(box.clientWidth / all.length, Math.max(all.length > 4 ? 178 : 200, word.getBoundingClientRect().left - one.getBoundingClientRect().left + word.scrollWidth + parseFloat(s.paddingRight))); });
    all.forEach((one, i) => { const rest = own.reduce((sum, w, n) => all[n] === big ? sum : sum + w, 0); one.style.flexGrow = wide.matches ? String(big ? one === big ? Math.max(own[i], box.clientWidth - rest) : own[i] : 1) : ''; });
  };
  const draw = () => {
    box.toggleAttribute('data-controlled', wide.matches);
    for (const one of all) {
      const name = nameOf(one), body = one.querySelector<HTMLElement>('[data-el="body"]')!;
      one.toggleAttribute('data-now', one === now);
      if (wide.matches) { name.removeAttribute('aria-expanded'); name.removeAttribute('aria-disabled'); name.setAttribute('aria-pressed', String(one === big)); body.inert = false; } else { name.removeAttribute('aria-pressed'); name.setAttribute('aria-expanded', String(one === now)); }
    }
    room();
  };
  draw();
  box.addEventListener('partchange', e => { now = (e as CustomEvent<{ item: HTMLElement }>).detail.item; if (wide.matches) { big = big === now ? null : now; draw(); } else { for (const one of all) one.toggleAttribute('data-now', one === now); } });
  // nobody pressed: another window is no slide
  const still = () => { for (const a of box.getAnimations({ subtree: true })) if (a instanceof CSSTransition) a.finish(); };
  wide.addEventListener('change', () => { big = null; draw(); still(); });
  addEventListener('resize', () => { room(); still(); });
  document.fonts?.ready.then(room);
}

/** The filled field: on when there is something that it can do. */
const main = at('main') as HTMLButtonElement;
function files(tools: Tool[]): (only?: Way) => void {
  const input = document.getElementById('file') as HTMLInputElement | null, takers = tools.filter(t => t.part !== 'create' && (home === 'os' || t.part === home) && t.takes?.length && (t.part === 'editor' || t.gives?.length));
  const on = !!input && takers.some(t => home === 'editor' || t.part === 'converter'); // hikiteOS opens a file from the first converter on
  let asked: Tool | undefined;
  main.disabled = !on;
  const choose = (only?: Way) => { asked = only?.tool; input!.accept = accept(takers, only?.name); input!.value = ''; input!.click(); };
  if (on) main.addEventListener('click', () => choose());
  input?.addEventListener('change', async () => {
    const file = input.files?.[0], tool = file && (toolFor(file, asked ? [asked] : []) ?? toolFor(file, takers));
    if (!file) return;
    if (!tool) return say(`hikite cannot read this file yet: ${file.name}`);
    const address = await pass(file, 'home', tool.address);
    remember(tool.id, file.name);
    location.href = address;
  });
  return choose;
}

/** Words about what just happened: a plate over the panels, until a person closes it. */
function say(text: string): void { toast(at('said'), text, main); }

/** The line about hikite comes one time on a device. Closed in any way, or left by its link, it never comes again: `free` in `hikite.closed`. */
const CLOSED = 'hikite.closed', hello = at('hello') as HTMLDialogElement, menu = at('menu') as HTMLDialogElement;
function greet(): void {
  const known = () => { try { return !!JSON.parse(localStorage.getItem(CLOSED) ?? '{}')?.free; } catch { return false; } };
  const never = () => { try { localStorage.setItem(CLOSED, '{"free":true}'); } catch { /* no storage: it is closed until the next load */ } };
  if (known()) return;
  hello.addEventListener('close', never);
  hello.querySelector('a')!.addEventListener('click', () => { never(); hello.close(); });
  hello.showModal();
}

/** The recent files of this device, in the menu of each home; and the filled field of create goes on with the newest one of its own. */
function lastOf(tools: Tool[], icon: (t: Tool) => string): void {
  const box = at('last'), list = box.querySelector('ul')!, all = () => last().flatMap(l => { const tool = tools.find(t => t.id === l.tool); return tool ? [{ ...l, tool }] : []; });
  const field = () => {
    if (home !== 'create') return;
    const newest = all().find(l => l.tool.part === 'create');
    main.disabled = !newest; main.toggleAttribute('data-long', !!newest);
    main.querySelector('span')!.textContent = newest ? `Go on with ${newest.name}` : 'Go on';
    main.onclick = newest ? () => { location.href = newest.tool.address; } : null;
  };
  const line = (l: ReturnType<typeof all>[number]) => {
    const li = row(l.name, l.tool.address, icon(l.tool)), off = make('button', { class: 'close' }, drawing('sign', 'off'));
    li.dataset.section = PARTS.find(p => p.id === l.tool.part)!.section;
    off.type = 'button'; off.setAttribute('aria-label', `Take ${l.name} off the list`);
    off.addEventListener('click', () => {
      forget(l.tool.id, l.name); field();
      const others = [...list.children].filter(o => o !== li && !(o as HTMLElement).inert), next = others.find(o => li.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_FOLLOWING) ?? others.at(-1);
      (next ?? menu).querySelector<HTMLElement>('.close')!.focus({ preventScroll: true });
      li.inert = true;
      const gone = () => { li.remove(); box.hidden = !list.children.length; };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return gone();
      // its place gets lower and what is under it slides over it, as a door does
      li.animate([{ height: `${li.offsetHeight}px` }, { height: '0px' }], { duration: 680, easing: getComputedStyle(li).getPropertyValue('--a-ease').trim() || 'ease' }).finished.then(gone, gone);
    });
    li.append(off);
    return li;
  };
  const draw = () => { list.replaceChildren(...all().map(line)); box.hidden = !list.children.length; field(); };
  draw();
  at('more').addEventListener('click', draw); // another window can have opened a file since
  // a person came back, and the browser kept the page as it was
  addEventListener('pagehide', () => menu.close());
  addEventListener('pageshow', e => { if (e.persisted) draw(); });
}

function find(tools: Tool[]): void {
  const box = document.querySelector<HTMLFormElement>('[data-part="combobox"]')!, list = box.querySelector('ul')!;
  box.addEventListener('submit', e => e.preventDefault());
  const go = (href?: string | null) => { if (href && !href.startsWith('later ')) location.href = href; };
  // only a press or Enter goes on. The part picks an answer too when a person leaves the field with all its words typed: that is no wish to leave the page
  list.addEventListener('click', e => go((e.target as Element).closest<HTMLElement>('[data-el="option"]')?.dataset.value));
  box.addEventListener('keydown', e => {
    const input = e.target as HTMLInputElement;
    if (e.key !== 'Enter' || e.isComposing || !input.value.trim()) return;
    e.preventDefault(); e.stopPropagation(); // the list stays open when the first answer is off
    const marked = list.querySelector<HTMLElement>('[data-now]');
    go(marked ? marked.dataset.value : search(tools, input.value, 1)[0]?.address);
  });
  box.addEventListener('partchange', e => {
    const said = (e as CustomEvent<{ text?: string; value?: string; option?: HTMLElement; valid?: boolean }>).detail;
    if (said.text !== undefined) {
      list.replaceChildren(...search(tools, said.text).map((f, i) => {
        const li = make('li', {}, make('span', { class: 'word' }, f.name, ...f.does ? [' ', make('small', { text: f.does })] : []));
        li.dataset.el = 'option'; li.dataset.value = f.address ?? `later ${i}`;
        if (!f.address) { li.setAttribute('aria-disabled', 'true'); li.append(' ', make('small', { class: 'later', text: 'later' })); }
        return li;
      }));
      list.removeAttribute('aria-busy');
    } else if (said.valid !== undefined) e.preventDefault(); // words that are looked for are never wrong
    else if (said.option) e.preventDefault();
  });
}

const tools: Tool[] = await fetch('./tools.json').then(r => r.json()).catch(() => { say('The list of tools did not load. Try it again.'); return []; });
const choose = files(tools);
const iconOf = (t: Tool) => { const s = shown(t.part, tools).find(l => l.id === t.id), w = ways(tools).find(x => x.tool === t); return s?.icon ?? s?.door ?? w?.door ?? t.part; };
const inDoor = (list: Shown[], id: string) => list.filter(l => l.door === id).map(l => row(l.name, l.address));
if (home === 'os') doorsOf(at('doors'), PARTS, p => [...front(p.id, tools).map(l => row(l.name, l.address, p.id === 'converter' ? undefined : l.icon ?? p.icon)), row(PARTS.find(x => x.id === p.id)!.all, `${p.id}.html`)]);
else if (home === 'converter') { const all = ways(tools); doorsOf(at('doors'), DOORS.converter, d => all.filter(w => w.door === d.id).map(w => format(w, choose))); }
else if (home === 'editor') { const all = shown('editor', tools); doorsOf(at('doors'), DOORS.editor, d => inDoor(all, d.id)); }
else at('rows').replaceWith(Object.assign(make('ul', { class: 'apps' }, ...shown('create', tools).map(l => row(l.name, l.address, l.icon ?? 'create', l.does)))));
lastOf(tools, iconOf);
find(tools);
mount(document);
greet();
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
console.log('release: page ready'); // the emulator smoke waits for this line: keep it where the first screen is drawn
