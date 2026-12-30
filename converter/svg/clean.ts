// An SVG from a stranger, made harmless. It is read by DOMParser into a document that runs nothing and fetches nothing, and only the drawing stays:
// no script, no event, no page inside it, no address outside it. What is left is drawn as a picture (draw.ts), never put into the page.
import { decode, families, names, prolog, Refused, scrubCss, sizeOf, type Size, MOST_DRAWN, MOST_ELEMENTS } from './file.ts';

const SVG = 'http://www.w3.org/2000/svg', XLINK = 'http://www.w3.org/1999/xlink', XML = 'http://www.w3.org/XML/1998/namespace';
const KEPT = new Set('svg g defs symbol use path rect circle ellipse line polyline polygon text tspan textPath title desc style linearGradient radialGradient stop pattern clipPath mask marker filter image a switch view'.split(' '));
const MOVES = new Set(['animate', 'animateTransform', 'animateMotion', 'animateColor', 'set', 'discard']);
const RASTER = /^\s*data:image\/(png|jpe?g|gif|webp)[;,]/i;

/** What was in the file and is not in the picture. */
export interface Removed { code: number; outside: number; page: number; moving: number; links: number }
export interface Drawing {
  root: SVGSVGElement;
  /** Null: the file says no size, so it is measured. */
  size: Size | null;
  removed: Removed;
  /** The families that the text asks for and the file does not bring. */
  fonts: string[];
  /** The letters of the text, each one time, but for those of plain English. */
  letters: string[];
}

export function read(bytes: Uint8Array): Drawing {
  const before = prolog(decode(bytes)), removed: Removed = { code: 0, outside: before.outside, page: 0, moving: 0, links: 0 };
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
  const asked = new Set<string>(), brought = new Set<string>(), letters = new Set<string>();
  const style = (css: string) => { const clean = scrubCss(css); removed.outside += clean.outside; const found = families(clean.css); found.asked.forEach(n => asked.add(n)); found.brought.forEach(n => brought.add(n)); return clean.css; };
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
        if (tag === 'a') removed.links++; else if (/^\s*javascript:/i.test(value)) removed.code++; else removed.outside++;
        el.removeAttributeNode(at);
      } else if (!space && name === 'style') el.setAttribute(name, style(`x{${value}}`).replace(/^x\{|\}$/g, ''));
      else if (!space && /url|\\/i.test(value)) { const clean = scrubCss(value); removed.outside += clean.outside; at.value = clean.css; }
    }
    if (tag === 'style') el.textContent = style(el.textContent ?? '');
    const family = el.getAttribute('font-family');
    if (family) names(family).forEach(n => asked.add(n));
    if (tag === 'text' || tag === 'tspan' || tag === 'textPath') for (const node of el.childNodes) if (node.nodeType === 3) for (const c of node.nodeValue ?? '') if (c > '~' && letters.size < 500 && !/[\s\p{Cc}\p{Cf}\p{M}\p{Z}]/u.test(c)) letters.add(c);
  }
  if (drawn(root) > MOST_DRAWN) throw new Refused('many');
  const size = sizeOf(root.getAttribute('width'), root.getAttribute('height'), root.getAttribute('viewBox'));
  return { root, size, removed, fonts: [...asked].filter(n => !brought.has(n)), letters: [...letters] };
}

/** How many elements are drawn when each copy counts: what `use`, a pattern, a mask or a marker names is drawn again. A marker is drawn at each corner.
    A small file can name itself over and over, so this is counted and not drawn. */
function drawn(root: Element): number {
  const ids = new Map<string, Element>();
  for (const el of [root, ...root.getElementsByTagName('*')]) if (el.id && !ids.has(el.id)) ids.set(el.id, el);
  const named = (el: Element): [Element, number][] => [...el.attributes].flatMap(at => {
    const found = at.localName === 'href' ? [at.value.trim().slice(1)] : [...at.value.matchAll(/url\(\s*["']?#([^)"']+)/g)].map(m => m[1]!);
    const times = at.localName.startsWith('marker') ? Math.max(1, Math.floor((el.getAttribute('d') ?? el.getAttribute('points') ?? '').split(/[\s,a-z]+/i).length / 2)) : 1;
    return found.flatMap(id => { const to = ids.get(id); return to ? [[to, times] as [Element, number]] : []; });
  });
  const cost = new Map<Element, number>(), open = new Set<Element>();
  // no recursion: a file can be very deep
  const stack: Element[] = [root];
  while (stack.length) {
    const el = stack[stack.length - 1]!;
    if (cost.has(el)) { stack.pop(); continue; }
    const next = [...[...el.children].map(c => [c, 1] as [Element, number]), ...named(el)];
    if (!open.has(el)) { open.add(el); stack.push(...next.map(n => n[0]).filter(n => !cost.has(n) && !open.has(n))); continue; }
    stack.pop(); open.delete(el);
    // a name that leads back to itself draws nothing
    cost.set(el, Math.min(1e12, next.reduce((sum, [to, times]) => sum + times * (cost.get(to) ?? 0), 1)));
  }
  return cost.get(root)!;
}
