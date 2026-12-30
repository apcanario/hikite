// The offline shell: keeps the files of one build and serves them when there is no network. tools/site.mjs fills the names.
// The folder of the app is in the name of its store: all apps of one GitHub Pages account share one place for stores.
const SCOPE = self.registration.scope, APP = `shell ${new URL(SCOPE).pathname} `, CACHE = APP + '__VERSION__';
const FILES = __FILES__;
// Engine -> its files (`load` of tool.json). A first visit does not fetch them; the page says when one was used (kit/offline.ts), and then they are kept.
const ENGINES = __ENGINES__;
// Folders where each file is kept by itself, when it was used the first time.
const USED = __USED__.map(f => new URL(f, SCOPE).href);
const CACHE_FIRST = '__FIRST__' === 'cache'; // "shell": "cache" in package.json: the start waits for no network, and a new build comes with the start after it

// `reload`: a file from the network, not an older one from the browser's own cache
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(take().then(clean).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(answer(e.request)); });

self.addEventListener('message', e => { const files = ENGINES[e.data?.keep] ?? e.data?.used?.filter(f => USED.some(u => f.startsWith(u))); if (files) e.waitUntil(keep(files)); });

/** Puts the files of an engine into the store. The browser has just loaded them, so most often they come from its own cache. With no network, or no room, the next use tries it again. */
async function keep(files) {
  const store = await caches.open(CACHE), there = await Promise.all(files.map(f => store.match(f)));
  await store.addAll(files.filter((f, i) => !there[i])).catch(() => {});
}
/** A new build takes over each engine file that an older store of this app has: its name, or the ?h= behind it, holds its hash, so the same name is the same file. */
async function take() {
  const store = await caches.open(CACHE);
  for (const key of await caches.keys()) if (key.startsWith(APP) && key !== CACHE) {
    const old = await caches.open(key);
    for (const f of Object.values(ENGINES).flat()) { const hit = await old.match(f); if (hit) await store.put(f, hit); }
    // these names say nothing of what is in the file: with a network the newest one takes the place of this one at its next use (answer)
    if (USED.length) for (const r of await old.keys()) if (USED.some(u => r.url.startsWith(u)) && !await store.match(r)) await store.put(r.url, await old.match(r));
  }
}

/** Deletes the older stores of this app, and of no other one. `shell-` is the name from before: such a store is ours when it holds our first page. */
async function clean() {
  for (const key of await caches.keys()) {
    const old = key.startsWith(APP) ? key !== CACHE : key.startsWith('shell-') && await (await caches.open(key)).match(SCOPE);
    if (old) await caches.delete(key);
  }
}

async function answer(request) {
  const store = await caches.open(CACHE), url = request.url.split(/[?#]/)[0];
  const kept = at => store.match(at.endsWith('/') && at !== SCOPE ? at + 'index.html' : at, { ignoreSearch: true }); // a file with no hash in its name stands there with ?h=
  if (CACHE_FIRST) { const hit = await kept(url); if (hit) return hit; }
  try {
    const fresh = await fetch(request);
    // the list of tools is made new with each tool, and this shell is not: so the newest one is kept
    if (fresh.ok && (USED.some(u => url.startsWith(u)) || FILES.some(f => f.startsWith('../') && new URL(f, SCOPE).href === url))) await store.put(url, fresh.clone()).catch(() => {});
    return fresh;
  } catch {
    const hit = await kept(url);
    if (hit || request.mode !== 'navigate') return hit ?? Response.error();
    return Response.redirect(await kept(url + '/') ? url + '/' : SCOPE); // a folder without its slash; an address that is not there
  }
}
