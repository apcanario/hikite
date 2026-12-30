// The one bar with its menu, for the homes and each tool. Its markup is bar.html, which the build puts into the page (bar.mjs); its places are bar.css.
import '../lib/combobox.js';
import '../lib/sheet.js';
import './title.ts';
import { wayBack } from './back.ts';
import { forget, last } from './last.ts';
import { drawing, make, row } from './lines.ts';
import { PARTS } from './planned.ts';
import { search, shown, ways, type Tool } from './shown.ts';

wayBack(document.documentElement.dataset.home === undefined ? '../' : './'); // at once: the list of tools can come late

/** A file that was opened, and the tool that did it. */
export interface Recent { name: string; at: number; tool: Tool }
const at = (id: string) => document.getElementById(id)!;
const iconOf = (t: Tool, tools: Tool[]) => { const s = shown(t.part, tools).find(l => l.id === t.id), w = ways(tools).find(x => x.tool === t); return s?.icon ?? s?.door ?? w?.door ?? t.part; };

/** The way from this page to a tool or an app: `root` leads to the homes, and an app of create has a full address of its own. */
const way = (root: string, address: string) => address.includes('://') ? address : root + address;

/** The list that the build has made from each tool.json. A home has it as a script (tools.js); a tool, and a home where that did not load, asks for tools.json. */
export const toolsOf = async (root: string): Promise<Tool[]> => (globalThis as { hikiteTools?: Tool[] }).hikiteTools ?? fetch(`${root}tools.json`).then(r => r.json());
/** Makes the search and the recent files work. `root`: the way from this page to the homes. `changed` hears the recent files each time they are read. No list: it did not load, and the search says so. The page calls mount() of lib/core.js itself. */
export function bar(list: Tool[] | null, root = '', changed: (list: Recent[]) => void = () => {}): void {
  const tools = list ?? [];
  if (!list) document.querySelector('#found [data-el="none"]')!.textContent = 'The list of tools did not load. Try it again.';
  recent(tools, root, changed);
  find(tools, root, !!list);
}

/** The recent files of this device, in the menu. */
function recent(tools: Tool[], root: string, changed: (list: Recent[]) => void): void {
  const menu = at('menu') as HTMLDialogElement;
  const box = at('last'), list = box.querySelector('ul')!, all = (): Recent[] => last().flatMap(l => { const tool = tools.find(t => t.id === l.tool); return tool ? [{ ...l, tool }] : []; });
  const line = (l: Recent) => {
    const li = row(l.name, way(root, l.tool.address), iconOf(l.tool, tools)), off = make('button', { class: 'close' }, drawing('sign', 'off'));
    li.dataset.section = PARTS.find(p => p.id === l.tool.part)!.section;
    off.type = 'button'; off.setAttribute('aria-label', `Take ${l.name} off the list`);
    off.addEventListener('click', () => {
      forget(l.tool.id, l.name); changed(all());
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
  const draw = () => { list.replaceChildren(...all().map(line)); box.hidden = !list.children.length; changed(all()); };
  draw();
  at('menu-open').addEventListener('click', draw); // another window can have opened a file since
  // a person came back, and the browser kept the page as it was
  addEventListener('pagehide', () => menu.close());
  addEventListener('pageshow', e => { if (e.persisted) draw(); });
}

/** The search in the bar: the tools, what is planned, and each pair of formats. */
function find(tools: Tool[], root: string, there: boolean): void {
  const box = document.querySelector<HTMLFormElement>('[data-part="combobox"]')!, list = box.querySelector('ul')!;
  box.addEventListener('submit', e => e.preventDefault());
  const go = (href?: string | null) => { if (href && !href.startsWith('later ')) location.href = way(root, href); };
  // only a press or Enter goes on. The part picks an answer too when a person leaves the field with all its words typed: that is no wish to leave the page
  list.addEventListener('click', e => go((e.target as Element).closest<HTMLElement>('[data-el="option"]')?.dataset.value));
  box.addEventListener('keydown', e => {
    const input = e.target as HTMLInputElement;
    if (e.key !== 'Enter' || e.isComposing || !input.value.trim()) return;
    e.preventDefault(); e.stopPropagation(); // the list stays open when the first answer is off
    const marked = list.querySelector<HTMLElement>('[data-now]');
    go(marked ? marked.dataset.value : search(tools, input.value, 1)[0]?.address);
  });
  const answer = (text: string) => {
    list.replaceChildren(...(there ? search(tools, text) : []).map((f, i) => {
      const li = make('li', {}, make('span', { class: 'word' }, f.name, ...f.does ? [' ', make('small', { text: f.does })] : []));
      li.dataset.el = 'option'; li.dataset.value = f.address ?? `later ${i}`;
      if (!f.address) { li.setAttribute('aria-disabled', 'true'); li.append(' ', make('small', { class: 'later', text: 'later' })); }
      return li;
    }));
    list.removeAttribute('aria-busy');
  };
  box.addEventListener('partchange', e => {
    const said = (e as CustomEvent<{ text?: string; value?: string; option?: HTMLElement; valid?: boolean }>).detail;
    if (said.text !== undefined) answer(said.text);
    else if (said.valid !== undefined) e.preventDefault(); // words that are looked for are never wrong
    else if (said.option) e.preventDefault();
  });
  // a tool gets the list after its page stands: the part may have asked before anybody heard it, and it does not ask for the same words again
  const typed = box.querySelector<HTMLInputElement>('[data-el="input"]')!.value;
  if (typed && list.getAttribute('aria-busy') === 'true') answer(typed);
}
