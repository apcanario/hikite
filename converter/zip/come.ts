// How files and folders come in. Each has the way to it from the folder that was given: "holiday/day 1/photo.jpg".

/** One that was given. With no `file` it is an empty folder. */
export interface Come { path: string; file?: File }

/** The key for a folder: some phones have the word for it in the browser, and open only the window for files (caniuse and MDN, December 2026). `touch`: how many fingers the screen knows, for an iPad says that it is a Mac. */
export function folderKey(has: boolean, agent: string, touch: number): boolean {
  if (!has) return false;
  const from = (is: RegExp, first: number) => { const n = is.exec(agent); return n ? Number(n[1]) + Number(n[2] ?? 0) / 100 >= first : undefined; };
  if (/iPhone|iPad|iPod/.test(agent)) return from(/OS (\d+)_(\d+)/, 18.04) ?? false;
  if (/Macintosh/.test(agent) && touch > 1) return from(/Version\/(\d+)\.(\d+)/, 18.04) ?? false;
  if (/Android/.test(agent)) return from(/SamsungBrowser\/(\d+)/, 29) ?? from(/Firefox\/(\d+)/, 142) ?? from(/Chrome\/(\d+)/, 132) ?? false;
  return true;
}
export const canFolder = () => folderKey('webkitdirectory' in HTMLInputElement.prototype, navigator.userAgent, navigator.maxTouchPoints);

/** A browser gives the files of a folder in the order of the disk: here they stand by name, "letter 2" before "letter 10". */
const letters = new Intl.Collator('en', { numeric: true }), byName = (all: Come[]) => all.sort((a, b) => letters.compare(a.path, b.path));
export function plain(files: Iterable<File>): Come[] {
  const all = Array.from(files, file => ({ path: file.webkitRelativePath || file.name, file }));
  return all.some(one => one.file.webkitRelativePath) ? byName(all) : all;
}

const inside = (dir: FileSystemDirectoryEntry) => {
  const reader = dir.createReader();
  return new Promise<FileSystemEntry[]>((ok, no) => {
    const all: FileSystemEntry[] = [], more = () => reader.readEntries(some => { if (some.length) { all.push(...some); more(); } else ok(all); }, no); // a hundred at a time, until none comes
    more();
  });
};
/** More than one archive holds: nothing of it is taken, for a part of a folder would be a loss that nobody sees. */
export class TooMany extends Error {}
/** What was dropped, with all that is in its folders. It stops at more than `most` (TooMany). A folder that cannot be read is an error, so that nothing is left out in silence. */
export function dropped(data: DataTransfer, most: number): Promise<Come[]> {
  // the list is empty as soon as the browser goes on, so it is read before the first wait
  const entries = [...data.items].filter(i => i.kind === 'file').map(i => i.webkitGetAsEntry?.() ?? null), files = [...data.files];
  if (!entries.some(e => e?.isDirectory)) return Promise.resolve(plain(files));
  const all: Come[] = [];
  const walk = async (entry: FileSystemEntry | null, above: string): Promise<void> => {
    if (!entry) return;
    if (all.length >= most) throw new TooMany();
    const path = above + entry.name;
    if (entry.isFile) { all.push({ path, file: await new Promise<File>((ok, no) => (entry as FileSystemFileEntry).file(ok, no)) }); return; }
    const under = await inside(entry as FileSystemDirectoryEntry);
    if (!under.length) all.push({ path });
    for (const one of under) await walk(one, `${path}/`);
  };
  return (async () => { for (const entry of entries) await walk(entry, ''); return byName(all); })();
}
