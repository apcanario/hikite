// Puts the one bar with its menu (bar.html) into a page, where the page has the line <!-- bar name="..." -->. Plain JavaScript, so that vite.config.ts needs no types of Node.
// name: what stands in the bar. as: its element, h1 when the page has no other. root: the way to the homes. back, to: where the arrow goes; hikiteOS has none.
import { readFileSync } from 'node:fs';

const MARK = /<!-- bar ([^>]*?) ?-->/;
export const plugin = {
  name: 'bar',
  transformIndexHtml: { order: 'pre', handler(html) {
    const asked = MARK.exec(html);
    if (!asked) return html;
    const is = { as: 'h1', root: '', ...Object.fromEntries([...asked[1].matchAll(/(\w+)="([^"]*)"/g)].map(m => [m[1], m[2]])) };
    const bar = readFileSync(new URL('bar.html', import.meta.url), 'utf8').replace(is.back ? /$^/ : / *<a class="back"[^\n]*\n/, '');
    return html.replace(MARK, () => bar.trim().replace(/\{(\w+)\}/g, (_, key) => { if (is[key] === undefined) throw new Error(`the bar of this page does not say "${key}"`); return is[key]; }));
  } },
};
