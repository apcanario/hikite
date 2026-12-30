// Puts the logo Half into a page, where the page has the line <!-- logo -->. It is the drawing of public/icon.svg without its black ground, so a new colour there comes here by itself. Plain JavaScript, as kit/bar.mjs.
import { readFileSync } from 'node:fs';

const MARK = '<!-- logo -->';
/** The sign alone: the icon has two units of ground on each side. */
export function half(icon) {
  const sign = icon.replace('viewBox="0 0 16 16"', 'viewBox="2 2 12 12" aria-hidden="true"').replace('<path d="M0 0h16v16H0z"/>', '').replaceAll('id="g"', 'id="half"').replaceAll('url(#g)', 'url(#half)').trim();
  if (!sign.includes('viewBox="2 2 12 12"') || sign.includes('M0 0h16') || !sign.includes('url(#half)')) throw new Error('public/icon.svg is drawn in another way: look at tools/logo.mjs');
  return sign;
}
export const plugin = { name: 'logo', transformIndexHtml: { order: 'pre', handler: html => html.includes(MARK) ? html.replace(MARK, () => half(readFileSync(new URL('../public/icon.svg', import.meta.url), 'utf8'))) : html } };
