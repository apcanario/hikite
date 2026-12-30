// The page of one pair of formats (item 21), made from the built page of its tool: the same code and files, by way of <base>, and its own words.
// The words come from the names of the formats by one pattern. The sentence about where the file stays is that of the tool, as it stands there.
import { short } from '../kit/shown.ts';
import { tagged } from './share.mjs';

const ARROW = '<svg class="sign" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7"/></svg>';
const STAYS = /[^.">]*\bstays? on your device\./;
const safe = text => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function pairPage(html, { from, to, tool, path }) {
  const name = `${short(from)} to ${short(to)}`, about = /<meta name="description" content="([^"]*)">/, stays = STAYS.exec(about.exec(html)?.[1] ?? '')?.[0].trim();
  const line = `<meta name="description" content="${[`Turn ${short(from)} into ${short(to)}.`, stays].filter(Boolean).join(' ')}">`;
  const is = `data-from="${from}" data-to="${to}"`;
  let page = /<html[^>]*>/.test(html) ? html.replace(/<html([^>]*)>/, `<html$1 ${is}>`) : html.replace(/^(<!doctype html>)?/i, `$&<html ${is}>`);
  // before all that has an address
  page = page.replace(page.includes('<meta charset="utf-8">') ? '<meta charset="utf-8">' : /<html[^>]*>/, '$&<base href="../">');
  page = about.test(page) ? page.replace(about, () => line) : page.replace('<base href="../">', `$&${line}`);
  page = page
    .replace(/<title>[^<]*<\/title>/, () => `<title>${name} · hikite converter</title>`)
    .replace(/(<h1[^>]*>)[^<]*(<\/h1>)/, `$1${name}$2`)
    .replace(/(<h2 id="have-title">)[^<]*(<\/h2>)/, `$1${name}$2`)
    // the way to the whole tool, at the foot of the start
    .replace(/(<section id="have"[^]*?)(<\/section>)/, (_, start, end) => `${start}<a class="row" href="./">All of ${safe(tool.name)}${ARROW}</a>${end}`);
  return tagged(page, { part: tool.part, path }); // its own words and address in the tags of a link, too
}
