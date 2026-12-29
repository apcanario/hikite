// Passing a file from one page to the next, by way of the private storage of the browser (OPFS). The form: kit/README.md.
const DAY = 864e5;
interface Note { name: string; type: string; from: string; time: number }

async function shelf(): Promise<FileSystemDirectoryHandle> {
  const root = await navigator.storage.getDirectory(), own = await root.getDirectoryHandle('hikite', { create: true });
  return own.getDirectoryHandle('pass', { create: true });
}
const noteOf = async (dir: FileSystemDirectoryHandle): Promise<Note | null> => { try { return JSON.parse(await (await (await dir.getFileHandle('note.json')).getFile()).text()); } catch { return null; } };
async function put(dir: FileSystemDirectoryHandle, name: string, what: Blob | string): Promise<void> {
  const to = await (await dir.getFileHandle(name, { create: true })).createWritable();
  await to.write(what); await to.close();
}
/** What nobody came for goes after a day. A folder with no note is being written, or it broke off: its name begins with its time. */
async function clean(all: FileSystemDirectoryHandle): Promise<void> {
  for await (const [id, one] of (all as unknown as { entries(): AsyncIterable<[string, FileSystemHandle]> }).entries()) {
    const note = one.kind === 'directory' ? await noteOf(one as FileSystemDirectoryHandle) : null, time = note?.time ?? Number.parseInt(id, 36);
    if (!(Date.now() - time < DAY)) await all.removeEntry(id, { recursive: true }).catch(() => {});
  }
}

/** Puts the file down for another page and gives the address to open. With no such storage it is the plain address: there the person chooses the file again. */
export async function pass(file: File, from: string, address: string): Promise<string> {
  const id = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}`;
  let all: FileSystemDirectoryHandle | undefined;
  try {
    all = await shelf();
    await clean(all);
    const dir = await all.getDirectoryHandle(id, { create: true });
    await put(dir, 'file', file);
    await put(dir, 'note.json', JSON.stringify({ name: file.name, type: file.type, from, time: Date.now() } satisfies Note));
    return `${address}#from=${id}`;
  } catch { // full, or not there: nothing half stays
    await all?.removeEntry(id, { recursive: true }).catch(() => {});
    return address;
  }
}

/** The file that another page has put down for this one, or null. It is taken once: the folder is deleted, and the mark leaves the address. */
export async function passed(): Promise<File | null> {
  const id = new URLSearchParams(location.hash.slice(1)).get('from');
  if (!id) return null;
  try {
    const all = await shelf(), dir = await all.getDirectoryHandle(id), note = await noteOf(dir);
    if (!note) return null;
    const bytes = await (await (await dir.getFileHandle('file')).getFile()).arrayBuffer(); // a copy: the folder goes now
    await all.removeEntry(id, { recursive: true });
    history.replaceState(null, '', location.pathname + location.search);
    return new File([bytes], note.name, { type: note.type });
  } catch { return null; }
}
