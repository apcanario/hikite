// How much a drawing draws when each copy counts. A small file can name itself over and over, so this is counted and not drawn: the page cannot stop a drawing that it has begun.
import { Refused, MOST_DRAWN } from './file.ts';

/** What a child takes from its parent, and what stays with the element that says it. */
const INHERITED = ['fill', 'stroke', 'marker-start', 'marker-mid', 'marker-end'], OWN = ['mask', 'mask-image', 'clip-path', 'filter'], ALL = [...INHERITED, ...OWN];
const SHAPES = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'textPath']);
const MOST_RULES = 300, MOST_STATES = 400_000;
type Props = Record<string, string[] | undefined>;
const ids = (value: string) => [...value.matchAll(/url\(\s*["']?#([^)"'(]+)/g)].map(m => m[1]!);
const add = (props: Props, name: string, found: string[]) => { props[name] = [...new Set([...props[name] ?? [], ...found])]; };

/** What the style rules of the file give to each element. The browser reads the rules; which of two wins is not asked, so both count. */
function ruled(root: Element, all: Element[]): Map<Element, Props> {
  const given = new Map<Element, Props>(), rules: [string, Props][] = [], kept: string[] = [], vars: string[] = [];
  const walk = (list: CSSRuleList) => {
    for (const rule of list) {
      const { selectorText, style } = rule as CSSStyleRule;
      if (selectorText !== undefined && style) {
        const props: Props = {};
        for (const name of Array.from(style)) if (name.startsWith('--')) vars.push(...ids(style.getPropertyValue(name)));
        for (const name of ALL) { const value = style.getPropertyValue(name); if (value) add(props, name, value.includes('var(') ? ['var('] : ids(value)); }
        if (Object.values(props).some(v => v!.length)) rules.push([selectorText, props]);
      }
      const inside = (rule as CSSGroupingRule).cssRules;
      if (inside) walk(inside);
    }
  };
  for (const el of all) if (el.localName === 'style') kept.push(el.textContent ?? '');
  for (const css of kept) { const sheet = new CSSStyleSheet(); sheet.replaceSync(css); walk(sheet.cssRules); }
  if (rules.length > MOST_RULES) throw new Refused('many');
  for (const [selector, props] of rules) {
    let found: Element[];
    try { found = [...root.parentNode!.querySelectorAll(selector.replaceAll('&', ':is(*)'))]; } catch { found = all; }
    for (const el of found) {
      const own = given.get(el) ?? {};
      for (const [name, list] of Object.entries(props)) add(own, name, list!.flatMap(id => id === 'var(' ? vars : [id]));
      given.set(el, own);
    }
  }
  return given;
}

/** How many elements are drawn: what `use`, a pattern, a mask, a marker or a filter names is drawn again, also when a style or a parent says the name. A marker is drawn at each corner. */
export function drawn(root: Element): number {
  const all = [root, ...root.getElementsByTagName('*')], named = new Map<string, Element>(), index = new Map<Element, number>();
  for (const [i, el] of all.entries()) { index.set(el, i); if (el.id && !named.has(el.id)) named.set(el.id, el); }
  const rules = ruled(root, all), said = new Map<Element, Props>();
  /** What this element says itself: its attributes, the rules that fit it and its `style`. */
  const declares = (el: Element): Props => {
    let props = said.get(el);
    if (props) return props;
    props = {};
    const style = (el as SVGElement).style;
    for (const name of [...ALL, 'marker']) for (const value of [el.getAttribute(name), style?.getPropertyValue(name)]) if (value) for (const to of name === 'marker' ? INHERITED.slice(2) : [name]) add(props, to, ids(value));
    for (const [name, list] of Object.entries(rules.get(el) ?? {})) add(props, name, list!);
    said.set(el, props);
    return props;
  };
  const down = (from: Props, el: Element): Props => { const own = declares(el); return Object.fromEntries(INHERITED.map(n => [n, own[n] ?? from[n]])); };
  const places = new Map<Element, Props>();
  /** What an element takes from those round it, where it stands in the file. */
  const atHome = (el: Element): Props => {
    const way: Element[] = [];
    let up = el.parentElement;
    while (up && !places.has(up)) { way.push(up); up = up.parentElement; }
    let props = up ? places.get(up)! : {};
    for (const one of way.reverse()) places.set(one, props = down(props, one));
    return props;
  };
  const key = (el: Element, from: Props) => `${index.get(el)} ${INHERITED.map(n => from[n]?.join() ?? '').join('|')}`;
  type State = [el: Element, from: Props, times: number];
  const next = (el: Element, from: Props): State[] => {
    const now = down(from, el), own = declares(el), list: State[] = [...el.children].map(c => [c, now, 1]);
    const to = (id: string, times: number, ctx?: Props) => { const target = named.get(id); if (target && times > 0) list.push([target, ctx ?? atHome(target), times]); };
    for (const name of OWN) own[name]?.forEach(id => to(id, 1));
    if (SHAPES.has(el.localName)) {
      for (const name of ['fill', 'stroke']) now[name]?.forEach(id => to(id, 1));
      if (/^(path|line|polyline|polygon)$/.test(el.localName)) {
        const corners = Math.max(2, Math.floor((el.getAttribute('d') ?? el.getAttribute('points') ?? '').split(/[\s,a-z]+/i).length / 2));
        now['marker-start']?.forEach(id => to(id, 1)); now['marker-end']?.forEach(id => to(id, 1)); now['marker-mid']?.forEach(id => to(id, corners));
      }
    }
    for (const at of el.attributes) if (at.localName === 'href' && at.value.trim().startsWith('#')) to(at.value.trim().slice(1), 1, el.localName === 'use' ? now : undefined);
    return list;
  };
  const cost = new Map<string, number>(), open = new Set<string>();
  // no recursion: a file can be very deep
  const stack: [Element, Props][] = [[root, {}]];
  let looked = 0;
  while (stack.length) {
    const [el, from] = stack[stack.length - 1]!, k = key(el, from);
    if (cost.has(k)) { stack.pop(); continue; }
    const list = next(el, from);
    // the lists of all states together: a small file can also make this long
    if ((looked += list.length) > MOST_STATES || cost.size > MOST_STATES) throw new Refused('many');
    if (!open.has(k)) { open.add(k); for (const [c, f] of list) { const one = key(c, f); if (!cost.has(one) && !open.has(one)) stack.push([c, f]); } continue; }
    stack.pop(); open.delete(k);
    // a name that leads back to itself draws nothing
    const sum = list.reduce((n, [c, f, times]) => n + times * (cost.get(key(c, f)) ?? 0), 1);
    if (sum > MOST_DRAWN * 10) throw new Refused('many');
    cost.set(k, sum);
  }
  return cost.get(key(root, {}))!;
}
