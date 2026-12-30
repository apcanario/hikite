// The way back of a page: the key in its bar goes back the way a person came (DESIGN.md). One time for the bar (bar.ts) and for the apps of create (kit/app/signs.ts).
// Opened from one of the four homes, the key does what the back of the browser does: that home comes again with its door open and at its place, which it keeps itself (src/main.ts). Opened by its address, from another site or from any other page, the key is the link that the page has: to the home of its group.
// The way is chosen from HOMES alone. An address that comes from outside, the one of the page before too, only says which of them it was; it is never where the key leads.

/** The homes by their file, and what each is called. */
const HOMES = { '': 'hikiteOS', converter: 'converter', editor: 'editor', create: 'create' } as const;
export type Home = keyof typeof HOMES;

/** Which home an address is. `root`: the full address of the folder of the homes. A server gives create.html as /create too. */
export function homeOf(address: string | null | undefined, root: string): Home | undefined {
  if (!address || !URL.canParse(address)) return undefined;
  const at = new URL(address), folder = new URL(root);
  if (at.origin !== folder.origin || !at.pathname.startsWith(folder.pathname)) return undefined;
  const name = at.pathname.slice(folder.pathname.length).replace(/^index(\.html)?$/, '').replace(/^(\w+)\.html$/, '$1');
  return Object.hasOwn(HOMES, name) ? name as Home : undefined;
}
/** Where the key leads and what it is called. `from`: the home that a person came from; `group`: the part of this page. In hikiteOS the door of the group is open, for a browser that cannot go back to the place itself, and for a new tab. */
export const wayTo = (root: string, from: Home, group = ''): { href: string; name: string } => ({ href: from ? `${root}${from}.html` : root + (group && `#${group}`), name: HOMES[from] });

const folder = (root: string) => new URL(root, document.baseURI).href;
/** The home before this page, when a link or the search there led here: an address that a person typed has no page before it. */
const came = (root: string) => { const from = homeOf(document.referrer, folder(root)); return from === homeOf(location.href, folder(root)) ? undefined : from; };
/** The step of the browser that leads to this home: the one before this page, and before the steps that the page made in itself. */
function step(from: Home, root: string): string | undefined {
  const all = globalThis.navigation?.entries() ?? [], now = globalThis.navigation?.currentEntry, path = (e: NavigationHistoryEntry) => e.url && new URL(e.url).pathname;
  let i = (now?.index ?? 0) - 1;
  while (now && all[i] && path(all[i]!) === path(now)) i--;
  const before = all[i];
  return before && homeOf(before.url, folder(root)) === from ? before.key : undefined;
}

/** Hears the key `data-back` of this page, also when an app draws it again. `root`: the way to the homes. */
function hear(from: Home, root: string): void {
  document.addEventListener('click', e => {
    if (!(e.target as Element).closest?.('a[data-back]') || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // a new tab is the browser's own
    const to = step(from, root);
    if (!to) return; // no step to go back to: the link leads there
    e.preventDefault();
    const { committed, finished } = navigation.traverseTo(to); // this page goes away before they are kept
    committed?.catch(() => {}); finished?.catch(() => {});
  }, true);
}
/** For the bar: its key is in the page already, as the link to the home of the group. */
export function wayBack(root: string): void {
  const key = document.querySelector<HTMLAnchorElement>('a[data-back]'), from = came(root);
  if (!key || from === undefined) return;
  const { href, name } = wayTo(root, from, document.documentElement.dataset.home ?? homeOf(key.href, folder(root)));
  key.setAttribute('href', href); key.setAttribute('aria-label', `Back to ${name}`);
  hear(from, root);
}
/** For an app of create, which gets its key as words for its bar. An app can load its theme in a worker, where there is no page. */
export function keyOf(inside: string, look = ''): string {
  const from = typeof document === 'undefined' ? undefined : came('../'), { href, name } = from === undefined ? { href: '../create.html', name: 'create' } : wayTo('../', from, 'create');
  if (from !== undefined) hear(from, '../');
  return `<a${look && ` class="${look}"`} data-back href="${href}" aria-label="Back to ${name}">${inside}</a>`;
}
