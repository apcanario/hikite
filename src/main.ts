// hikiteOS and the homes of converter, editor and create. What stands in them comes from tools.json and kit/planned.ts; no tool is named here.
import '../lib/doors.js';
import { bar, toolsOf, type Recent } from '../kit/bar.ts';
import { remember } from '../kit/last.ts';
import { drawing, isOff, make, row } from '../kit/lines.ts';
import { offline } from '../kit/offline.ts';
import { pass } from '../kit/pass.ts';
import { fit } from '../kit/title.ts';
import { mount } from '../lib/core.js';
import { toast } from '../lib/toast.js';
import { DOORS, PARTS, type Door } from '../kit/planned.ts';
import { steps } from '../kit/steps.ts';
import { accept, front, others, packer, shown, toolsFor, typeByEnd, ways, type Shown, type Tool, type Way } from '../kit/shown.ts';

const home = document.documentElement.dataset.home!, at = (id: string) => document.getElementById(id)!;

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
  let now = all[list.indexOf(first)], big: HTMLElement | null = asked === first.id && wide.matches ? now : null; // the way back of a tool names the door of its area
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
  // nobody pressed: another window is no slide, and the first picture neither
  const still = () => { for (const a of box.getAnimations({ subtree: true })) if (a instanceof CSSTransition) a.finish(); };
  draw(); still();
  box.addEventListener('partchange', e => { now = (e as CustomEvent<{ item: HTMLElement }>).detail.item; if (wide.matches) { big = big === now ? null : now; draw(); } else { for (const one of all) one.toggleAttribute('data-now', one === now); } });
  wide.addEventListener('change', () => { big = null; draw(); still(); });
  addEventListener('resize', () => { fit(box); room(); still(); });
  document.fonts?.ready.then(() => { fit(box); room(); still(); });
}

/** hikiteOS: all doors are closed at the start, and beside them is the room of the logo. A press opens a door, a press on the open one closes it. A phone has room for one, a desk for all three.
    The app draws the state itself (data-controlled), for in the part of armory one door is always open. Each width stands in home.css. */
function closable(box: HTMLElement, list: Door[], rows: (d: Door) => Node[]): void {
  const logo = at('logo'), wide = matchMedia('(min-width: 900px)');
  box.dataset.part = 'doors'; box.dataset.el = 'doors'; box.toggleAttribute('data-controlled', true);
  box.dataset.least = '-Infinity'; // always beside each other: the part would read the strip from the first door, which can be open
  box.style.setProperty('--n', String(list.length));
  box.replaceChildren(logo, ...list.map(d => door(d, false, rows(d))));
  const all = [...box.querySelectorAll<HTMLElement>('.door')], isOpen = (one: HTMLElement) => one.hasAttribute('data-now');
  const nameOf = (one: HTMLElement) => one.querySelector<HTMLElement>('[data-el="name"]')!, bodyOf = (one: HTMLElement) => one.querySelector<HTMLElement>('[data-el="body"]')!;
  for (const one of all) {
    const name = nameOf(one), body = bodyOf(one), id = `door-${one.dataset.value}`;
    name.id = `${id}-name`; body.id = id; name.setAttribute('aria-controls', id); body.setAttribute('role', 'region'); body.setAttribute('aria-labelledby', name.id);
  }
  const draw = () => {
    const many = all.filter(isOpen).length, seen = !many || wide.matches && many === 1; // is there any of the logo to see
    box.dataset.open = String(many); logo.inert = !seen;
    let before = false;
    for (const one of all) {
      const on = isOpen(one);
      if (!on && bodyOf(one).contains(document.activeElement)) nameOf(one).focus({ preventScroll: true }); // the focus does not stay in what closes
      nameOf(one).setAttribute('aria-expanded', String(on)); bodyOf(one).inert = !on;
      one.toggleAttribute('data-back', !on && !seen && !before); // the chevron points the way that the line goes
      before ||= on;
    }
  };
  const press = (one: HTMLElement) => {
    const on = !isOpen(one);
    if (on && !wide.matches) for (const other of all) other.removeAttribute('data-now');
    one.toggleAttribute('data-now', on); draw();
  };
  /** Only a press slides: the class is there as long as the slide, so not the first drawing, not an address and not another window. */
  let last = 0;
  const slide = (one: HTMLElement) => {
    const now = ++last;
    box.classList.add('slides'); void box.offsetWidth; press(one);
    void Promise.allSettled([logo, ...all].flatMap(x => x.getAnimations()).map(a => a.finished)).then(() => { if (now === last) box.classList.remove('slides'); });
  };
  for (const one of all) nameOf(one).addEventListener('click', () => slide(one));
  /** The way back from a tool: /#create has that door open. */
  const asked = () => { const one = all.find(d => `#${d.dataset.value}` === location.hash); if (one && !isOpen(one)) press(one); };
  draw(); asked(); addEventListener('hashchange', asked);
  let width = innerWidth;
  const still = () => { box.classList.remove('slides'); for (const a of box.getAnimations({ subtree: true })) if (a instanceof CSSTransition) a.finish(); };
  addEventListener('resize', () => { if (width !== innerWidth) { width = innerWidth; still(); } });
  wide.addEventListener('change', () => { if (!wide.matches) for (const one of all.filter(isOpen).slice(1)) one.removeAttribute('data-now'); draw(); still(); });
}

/** The filled field: on when there is something that it can do. */
const main = at('main') as HTMLButtonElement;
function files(tools: Tool[]): (only?: Way) => void {
  const input = document.getElementById('file') as HTMLInputElement | null, takers = tools.filter(t => t.part !== 'create' && (home === 'os' || t.part === home) && t.takes?.length && (t.part === 'editor' || t.gives?.length));
  const on = !!input && takers.some(t => home === 'editor' || t.part === 'converter'); // hikiteOS opens a file from the first converter on
  let asked: Way | undefined;
  const pack = packer(takers);
  main.disabled = !on;
  const choose = (only?: Way) => { asked = only; input!.accept = only?.any || !only && pack ? '' : accept(takers, only?.name); input!.value = ''; input!.click(); };
  if (on) main.addEventListener('click', () => choose());
  input?.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    const go = async (to: Tool, into = '') => {
      const address = await pass(file, 'home', to.address);
      remember(to.id, file.name);
      location.href = into ? `${address}${address.includes('#') ? '&' : '#from=&'}to=${into}` : address;
    };
    if (pack && asked?.any) return go(pack.tool, pack.into[0]);
    const ofFormat = toolsFor(file, takers, asked && !asked.any ? asked.name : undefined);
    // a format was pressed, and the file is not of that format: every tool that takes the file
    const found = ofFormat.length || !asked || asked.any ? ofFormat : toolsFor(file, takers);
    const lines = found.map(to => ({ words: wordsFor(to, file), go: () => go(to) }));
    const named = lines.map((w, i) => lines.filter(o => o.words === w.words).length > 1 ? { ...w, words: `${w.words} · ${found[i]!.name}` } : w);
    // a file or a format that two tools take, or any file that can be packed: a person says what it becomes
    if (named.length > 1 || pack && !asked) return offer(file.name, [...named, ...pack && !asked ? pack.into.map(to => ({ words: `Pack it into a ${to}`, go: () => go(pack.tool, to) })) : []]);
    if (!found[0]) return say(`hikite cannot read this file yet: ${file.name}`);
    await go(found[0]);
  });
  return choose;
}

/** What a tool does with this file, in the words of a next step: "Turn it into JPEG, PNG or another". */
const wordsFor = (tool: Tool, file: File): string => tool.next ?? steps([tool], { type: tool.takes?.includes(file.type) ? file.type : typeByEnd(file.name), was: '', from: '' })[0]?.words ?? `Open it in ${tool.name}`;
/** What a file can become: a sheet from the foot, with one line for each way. */
function offer(name: string, all: { words: string; go(): void }[]): void {
  const title = make('h2', { class: 'name', text: name }), shut = make('button', { class: 'close' }, drawing('sign', 'off')), body = make('div'), sheet = make('dialog', { class: 'leaf offer' }, title, shut, body), cell = make('div', {}, sheet);
  cell.dataset.cell = 'sheet'; sheet.dataset.part = sheet.dataset.el = 'sheet'; sheet.id = 'offer'; title.dataset.el = 'heading'; title.id = 'offer-name'; sheet.setAttribute('aria-labelledby', title.id);
  shut.type = 'button'; shut.dataset.el = 'close'; shut.setAttribute('aria-label', 'Close, and choose no way'); body.dataset.el = 'body';
  body.append(...all.map(({ words, go }) => { const b = make('button', { class: 'row' }, make('span', { class: 'word', text: words })); b.type = 'button'; b.append(drawing('sign', 'go')); b.addEventListener('click', () => { sheet.close(); go(); }); return b; }));
  document.body.append(cell); // the library sees a new part by itself
  sheet.addEventListener('close', () => cell.remove());
  sheet.showModal();
}

/** Words about what just happened: a plate over the panels, until a person closes it. */
function say(text: string): void { toast(at('said'), text, main.inert ? at('note').querySelector<HTMLElement>('.shut')! : main); }

/** The note of the first visit stands in the place of the filled field, one time on a device; it covers and dims nothing else. Closed, or left by its link, it never comes again: `free` in `hikite.closed`. */
const CLOSED = 'hikite.closed';
function greet(): void {
  const note = at('note'), foot = note.parentElement!, calm = matchMedia('(prefers-reduced-motion: reduce)');
  try { if (JSON.parse(localStorage.getItem(CLOSED) ?? '{}')?.free) return; } catch { /* no storage, or not ours: the note comes */ }
  const never = () => { try { localStorage.setItem(CLOSED, '{"free":true}'); } catch { /* no storage: it is closed until the next load */ } };
  // a message stands over the foot, which is higher with the note
  const root = document.documentElement, high = new ResizeObserver(() => root.style.setProperty('--foot-high', `${foot.offsetHeight}px`));
  const end = () => { high.disconnect(); root.style.removeProperty('--foot-high'); note.hidden = true; note.classList.remove('goes'); foot.classList.remove('goes'); foot.style.height = ''; };
  const close = () => {
    if (note.inert) return;
    const from = foot.offsetHeight;
    never(); main.inert = false; note.inert = true;
    (main.disabled ? [...document.querySelectorAll<HTMLElement>('main .row[href], main [data-el="name"]')].find(e => !e.closest('[inert]')) : main)?.focus({ preventScroll: true });
    if (calm.matches) return end();
    // the note slides out at the foot, and the doors come down with its edge
    foot.style.height = `${from}px`; void foot.offsetHeight; foot.classList.add('goes'); note.classList.add('goes'); foot.style.height = getComputedStyle(foot).minHeight;
    void Promise.allSettled([...foot.getAnimations(), ...note.getAnimations()].map(a => a.finished)).then(end);
  };
  main.inert = true; note.hidden = false; high.observe(foot); // what lies under it is out of reach
  note.querySelector('.shut')!.addEventListener('click', close);
  note.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  // left by its link, also into another tab: it is gone when a person comes back to this page
  for (const type of ['click', 'auxclick']) note.querySelector('a')!.addEventListener(type, e => { if ((e as MouseEvent).button > 1) return; never(); main.inert = false; note.inert = true; end(); });
}

/** In create the filled field goes on with the newest work of its own. */
function goOn(list: Recent[]): void {
  if (home !== 'create') return;
  const newest = list.find(l => l.tool.part === 'create');
  main.disabled = !newest; main.toggleAttribute('data-long', !!newest);
  main.querySelector('span')!.textContent = newest ? `Go on with ${newest.name}` : 'Go on';
  main.onclick = newest ? () => { location.href = newest.tool.address; } : null;
}

const tools: Tool[] = await toolsOf('').catch(() => { say('The list of tools did not load. Try it again.'); return []; });
const choose = files(tools);
/** The last line of a door of hikiteOS leads to all that the part has, and its words are bold: the lines above it are only a few of them. */
const whole = (line: HTMLLIElement) => { line.firstElementChild!.classList.add('all'); return line; };
const inDoor = (list: Shown[], id: string) => list.filter(l => l.door === id).map(l => row(l.name, l.address));
if (home === 'os') closable(at('doors'), PARTS, p => [...front(p.id, tools).map(l => row(l.name, l.address, p.id === 'converter' ? undefined : l.icon ?? p.icon)), whole(row(PARTS.find(x => x.id === p.id)!.all, `${p.id}.html`))]);
else if (home === 'converter') { const all = ways(tools), more = others(tools); doorsOf(at('doors'), DOORS.converter, d => [...all.filter(w => w.door === d.id).map(w => format(w, choose)), ...inDoor(more, d.id)]); }
else if (home === 'editor') { const all = shown('editor', tools); doorsOf(at('doors'), DOORS.editor, d => inDoor(all, d.id)); }
else at('rows').replaceWith(Object.assign(make('ul', { class: 'apps' }, ...shown('create', tools).map(l => row(l.name, l.address, l.icon ?? 'create', l.does)))));
bar(tools, '', goOn);
mount(document);
greet();
offline();
console.log('release: page ready'); // the emulator smoke waits for this line: keep it where the first screen is drawn
