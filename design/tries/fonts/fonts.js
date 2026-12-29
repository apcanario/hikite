// which letters (1 to 6) and which mode (light, dark): from the address, for example #3-dark; kept while one goes from screen to screen
const root = document.documentElement;
const set = () => {
  let k = location.hash.slice(1);
  try { if (/^[1-6]-(light|dark)$/.test(k)) sessionStorage.setItem('fonts', k); else k = sessionStorage.getItem('fonts'); } catch { /* no storage: the address alone */ }
  if (/^[1-6]-(light|dark)$/.test(k ?? '')) [root.dataset.fonts, root.dataset.theme] = k.split('-');
};
set();
addEventListener('hashchange', set);
