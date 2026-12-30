// An SVG from a stranger, made harmless. It is read by DOMParser into a document that runs nothing and fetches nothing, and only the drawing stays:
// no script, no event, no page inside it, no address outside it. What is left is drawn as a picture (draw.ts), never put into the page.
import { drawn } from './count.ts';
import { decode, families, names, prolog, Refused, scrubCss, sizeOf, type Size, MOST_DRAWN, MOST_ELEMENTS } from './file.ts';

const SVG = 'http://www.w3.org/2000/svg', XLINK = 'http://www.w3.org/1999/xlink', XML = 'http://www.w3.org/XML/1998/namespace';
const KEPT = new Set('svg g defs symbol use path rect circle ellipse line polyline polygon text tspan textPath title desc style linearGradient radialGradient stop pattern clipPath mask marker filter image a switch view'.split(' '));
const MOVES = new Set(['animate', 'animateTransform', 'animateMotion', 'animateColor', 'set', 'discard']);
const RASTER = /^\s*data:image\/(png|jpe?g|gif|webp)[;,]/i;

/** What was in the file and is not in the picture. */
export interface Removed { code: number; outside: number; page: number; moving: number; links: number; inner: number }
export interface Drawing {
  root: SVGSVGElement;
  /** Null: the file says no size, so it is measured. */
  size: Size | null;
  removed: Removed;
  /** The lists of families that the text asks for, and of which the file brings none. */
  fonts: string[][];
  /** The letters of the text, each one time, but for those of plain English. */
  letters: string[];
}

export function read(bytes: Uint8Array): Drawing {
  const before = prolog(decode(bytes)), removed: Removed = { code: 0, outside: before.outside, page: 0, moving: 0, links: 0, inner: 0 };
  const parse = (text: string) => new DOMParser().parseFromString(text, 'image/svg+xml');
  let doc = parse(before.text);
  const broken = (d: Document) => d.getElementsByTagName('parsererror').length > 0;
  if (broken(doc)) throw new Refused(/<svg[\s>/]/.test(before.text) ? 'broken' : 'other');
  // a drawing with no namespace is no drawing for a browser: it gets the one that it forgot
  if (doc.documentElement.localName === 'svg' && doc.documentElement.namespaceURI === null) doc = parse(before.text.replace(/<svg(?=[\s>/])/, `<svg xmlns="${SVG}"`));
  const root = doc.documentElement as unknown as SVGSVGElement;
  if (broken(doc) || root.localName !== 'svg' || root.namespaceURI !== SVG) throw new Refused('other');

  const all = Array.from(doc.getElementsByTagName('*'));
  if (all.length > MOST_ELEMENTS) throw new Refused('many');
  const asked: string[][] = [], brought = new Set<string>(), letters = new Set<string>();
  let written = false, animated = false;
  const style = (css: string) => { const clean = scrubCss(css); removed.outside += clean.outside; const found = families(clean.css); asked.push(...found.asked); animated ||= /@keyframes|(^|[;{\s])animation(-name)?\s*:/i.test(clean.css); found.brought.forEach(n => brought.add(n)); return clean.css; };
  for (const el of all) {
    if (el !== root as Element && !root.contains(el)) continue; // it went with what holds it
    const tag = el.localName, ours = el.namespaceURI === SVG;
    if (tag === 'script' || tag === 'handler') removed.code++;
    else if (tag === 'foreignObject') removed.page++;
    else if (ours && MOVES.has(tag)) removed.moving++;
    if (!ours || !KEPT.has(tag) && !/^fe[A-Z]/.test(tag)) { el.remove(); continue; }
    for (const at of Array.from(el.attributes)) {
      const name = at.localName, value = at.value, space = at.namespaceURI;
      if (space && !(space === XLINK && name === 'href') && !(space === XML && (name === 'space' || name === 'lang')) && space !== 'http://www.w3.org/2000/xmlns/') { el.removeAttributeNode(at); continue; }
      if (!space && /^on/i.test(name)) { removed.code++; el.removeAttributeNode(at); }
      else if (name === 'href' && space !== 'http://www.w3.org/2000/xmlns/') {
        const picture = tag === 'image' || tag === 'feImage';
        if (tag !== 'a' && (value.trim().startsWith('#') || picture && RASTER.test(value))) continue;
        if (tag === 'a') removed.links++; else if (/^\s*javascript:/i.test(value)) removed.code++; else if (picture && /^\s*data:image\/svg/i.test(value)) removed.inner++; else removed.outside++;
        el.removeAttributeNode(at);
      } else if (!space && name === 'style') el.setAttribute(name, style(`x{${value}}`).replace(/^x\{|\}$/g, ''));
      else if (!space && /url|\\/i.test(value)) { const clean = scrubCss(value); removed.outside += clean.outside; at.value = clean.css; }
    }
    if (tag === 'style') el.textContent = style(el.textContent ?? '');
    const family = el.getAttribute('font-family');
    if (family) asked.push(names(family));
    if ((tag === 'text' || tag === 'tspan' || tag === 'textPath') && el.textContent?.trim()) written = true;
    if (tag === 'text' || tag === 'tspan' || tag === 'textPath') for (const node of el.childNodes) if (node.nodeType === 3) for (const c of node.nodeValue ?? '') if (c > '~' && letters.size < 500 && !/[\s\p{Cc}\p{Cf}\p{M}\p{Z}]/u.test(c)) letters.add(c);
  }
  if (drawn(root) > MOST_DRAWN) throw new Refused('many');
  if (animated) {
    removed.moving++;
    // each movement stands at its end: a part that fades in is there
    const end = doc.createElementNS(SVG, 'style');
    end.textContent = '*{animation-delay:-100000s!important;animation-iteration-count:1!important;animation-fill-mode:forwards!important;animation-play-state:paused!important}';
    root.append(end);
  }
  // of each list one family is enough; with no text none is needed
  const lists = written ? asked.filter(list => list.length && !list.some(n => brought.has(n))) : [];
  const size = sizeOf(root.getAttribute('width'), root.getAttribute('height'), root.getAttribute('viewBox'));
  return { root, size, removed, fonts: lists, letters: [...letters] };
}
