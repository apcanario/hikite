// which scheme: from the address (#l1 to #l4, #d1 to #d4), then kept while one goes from screen to screen
const root = document.documentElement;
const set = () => {
  let k = location.hash.slice(1);
  try { if (/^[ld][1-4]$/.test(k)) sessionStorage.setItem('scheme', k); else k = sessionStorage.getItem('scheme'); } catch { /* no storage: the address alone */ }
  if (/^[ld][1-4]$/.test(k ?? '')) root.dataset.scheme = k;
};
set();
addEventListener('hashchange', set);
