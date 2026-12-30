// What other sites and search machines read in the head of a page. The build writes it from the title and the description of the page, so a page that a later tool brings has it too.
//   Always: the picture, the title and the line that a chat or a network shows for a link.
//   With PUBLIC: the one address of each page (canonical), what it is (JSON-LD), robots.txt and sitemap.xml, and no `noindex` (tools/noindex.mjs).
import { readFileSync } from 'node:fs';
import { pairs } from '../kit/shown.ts';

/** Item 26, go public, makes this `true`. Pedro does that, nobody else. */
export const PUBLIC = false;

export const SITE = 'https://hikite.org/';
/** The pictures of a link, public/link*.png: approved by Pedro, 30 December 2026. Each with the line that stands on it. */
const PICTURES = {
  home: ['link.png', 'Free tools for files, in the browser.'],
  converter: ['link-converter.png', 'Any file into another one.'],
  editor: ['link-editor.png', 'Change what is in the file.'],
  create: ['link-create.png', 'Make something new.'],
};
export const PICTURE = /^link(-[a-z]+)?\.png$/;
/** The homes and the pages of words, in the order of the sitemap. */
const HOMES = ['', 'converter.html', 'editor.html', 'create.html', 'info.html', 'privacy.html'];

const read = name => readFileSync(new URL(`./when-public/${name}`, import.meta.url), 'utf8');
const plain = html => html.replace(/&(amp|lt|gt|quot|#39);/g, (_, c) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[c]);
/** The tags of this file, and nothing beside them. */
const OLD = /\s*<(?:meta (?:property="og:|name="twitter:)[^"]*" content="[^"]*"|link rel="canonical" href="[^"]*"|script type="application\/ld\+json">.*?<\/script)>/g;
const TITLE = /<title>([^<]*)<\/title>/, ABOUT = /<meta name="description" content="([^"]*)">/;

/** The page with its tags, in place of those that it had. `path`: its address on the site. `name`: only a tool has one here, that of its tool.json. */
export function tagged(html, { part, path, name }, open = PUBLIC) {
  const page = html.replace(OLD, ''), title = TITLE.exec(page), about = ABOUT.exec(page), [picture, alt] = PICTURES[part];
  if (!title) throw new Error(`${path || 'index.html'}: a page needs a title`);
  // both stand in the page as HTML already; only a quotation mark means something else in an attribute
  const og = (key, content) => `<meta property="og:${key}" content="${content}">`, words = title[1].replaceAll('"', '&quot;');
  const tags = [
    og('type', 'website'), og('title', words), about && og('description', about[1]), og('url', SITE + path),
    og('image', SITE + picture), og('image:width', 1200), og('image:height', 630), og('image:alt', alt),
    '<meta name="twitter:card" content="summary_large_image">',
    open && `<link rel="canonical" href="${SITE}${path}">`, open && what(path, name, about?.[1]),
  ].filter(Boolean);
  const last = [title, about].filter(Boolean).sort((a, b) => b.index - a.index)[0], at = last.index + last[0].length;
  return page.slice(0, at) + tags.map(t => `\n  ${t}`).join('') + page.slice(at);
}

/** What the page is, for a search machine: the home, or a tool. The other pages say nothing. The name has a capital, as in the approved pattern. */
function what(path, name, about = '') {
  const is = path === '' ? JSON.parse(read('home.json')) : name && { ...JSON.parse(read('tool.json')), url: SITE + path, name: name[0].toUpperCase() + name.slice(1), description: plain(about) };
  return is && `<script type="application/ld+json">${JSON.stringify(is).replaceAll('<', '\\u003c')}</script>`;
}

/** For the build. A tool says what it is; a page of the home is known by its address. */
export const share = tool => ({
  name: 'share',
  transformIndexHtml: (html, { path }) => {
    const page = path.slice(1).replace(/^index\.html$/, ''), home = page.replace('.html', '');
    return tagged(html, tool ? { part: tool.part, path: `${tool.id}/`, name: tool.name } : { part: home in PICTURES ? home : 'home', path: page });
  },
});

export const robots = () => read('robots.txt');
/** Each page of the site: the homes, the tools, and the pairs of the converter. An app at another address is not ours to list. */
export function sitemap(tools) {
  const own = tools.map(t => t.address).filter(a => !a.includes(':')), all = [...HOMES, ...own, ...pairs(tools).map(p => p.path)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map(p => `<url><loc>${SITE}${p}</loc></url>\n`).join('')}</urlset>\n`;
}
