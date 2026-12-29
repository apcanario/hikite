// A line of the look: its icon, its words and its sign. The homes and the menu draw them.
const ICONS = import.meta.glob<string>('../design/icons/line/*.svg', { query: '?raw', import: 'default', eager: true });
const SIGNS = { go: 'M4 12h16M13 5l7 7-7 7', add: 'M12 4v16M4 12h16', off: 'M5 5l14 14M19 5L5 19' };

export function make<K extends keyof HTMLElementTagNameMap>(tag: K, more: { class?: string; text?: string } = {}, ...inside: (Node | string)[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (more.class) el.className = more.class;
  if (more.text !== undefined) el.textContent = more.text;
  el.append(...inside);
  return el;
}
/** A drawing of the line set, or one of the signs. Both are our own files, never words of a tool. */
export function drawing(kind: 'icon' | 'sign', name: string): Node {
  const box = document.createElement('template');
  box.innerHTML = kind === 'icon' ? ICONS[`../design/icons/line/${name}.svg`] ?? '' : `<svg viewBox="0 0 24 24"><path d="${SIGNS[name as keyof typeof SIGNS]}"/></svg>`;
  const svg = box.content.firstElementChild;
  svg?.setAttribute('class', kind); svg?.setAttribute('aria-hidden', 'true');
  return box.content;
}
/** A line that leads to somewhere; or one that is off: no address, so no press and no key, and it says "later". */
export function row(name: string, address: string | undefined, icon?: string, does?: string): HTMLLIElement {
  const link = make('a', { class: 'row' }, ...icon ? [drawing('icon', icon)] : [], make('span', { class: 'word' }, name, ...does ? [make('small', { text: does })] : []));
  if (address) { link.href = address; link.append(drawing('sign', 'go')); } else { isOff(link); link.append(' ', make('small', { class: 'later', text: 'later' })); }
  return make('li', {}, link);
}
export function isOff(link: HTMLAnchorElement): void { link.setAttribute('role', 'link'); link.setAttribute('aria-disabled', 'true'); }
