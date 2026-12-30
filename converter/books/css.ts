// Reads CSS as a browser reads it (comments, strings, escapes, url()) and keeps an address only when it leads to the book itself. No page in here.
// What this reader does not know as harmless it takes out: @import, image-set() and the others that take a set of addresses, and each url() that `own` does not keep.

/** Whether an address stays. */
export type Own = (address: string) => boolean;
/** A step inside the book, or the data of a picture or of a typeface. No scheme, no host, no backslash, no sign that a browser drops. */
export function local(address: string): boolean {
  const to = address.replace(/^ +| +$/g, '');
  if (/^data:/i.test(to)) return /^data:(?:image\/|font\/|application\/(?:x-)?font)/i.test(to);
  return !/[\0-\x1f\\]|^\/|^[a-z][a-z0-9+.-]*:/i.test(to);
}

/** The signs that the writer of XML leaves out (kit/xml.ts). They go before anything is read: what is checked is what is written. */
export const written = (text: string) => text.replace(/[\x01-\x08\x0b\x0e-\x1f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '');

const ESC = String.raw`\\(?:[\da-fA-F]{1,6}[ \t\n]?|[^\n])`;
const NAME = String.raw`(?:[\w\u0080-\uffff-]|${ESC})`;
const IDENT = String.raw`(?:--|-?(?:[A-Za-z_\u0080-\uffff]|${ESC}))${NAME}*`;
const TOKEN = new RegExp([
  String.raw`(?<comment>\/\*[\s\S]*?(?:\*\/|$))`,
  // one piece, so that the name after it is read from its own first letter
  '(?<mark><!--|-->)',
  String.raw`(?<string>"(?:[^"\\\n]|\\[\s\S])*(?:"|\\?$|(?=\n))|'(?:[^'\\\n]|\\[\s\S])*(?:'|\\?$|(?=\n)))`,
  // a number takes its unit: `5url(` is no url()
  String.raw`(?<number>[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:${IDENT}|%)?)`,
  `(?<at>@${IDENT})`,
  `(?<hash>#${NAME}+)`,
  String.raw`(?<name>${IDENT})(?<call>\()?`,
  String.raw`(?<other>[\s\S])`,
].join('|'), 'y');
const PLAIN_URL = new RegExp(String.raw`[ \t\n]*((?:[^"'()\\ \t\n\0-\x08\x0b\x0e-\x1f\x7f]|${ESC})*)[ \t\n]*(?:\)|$)`, 'y');
const BAD_URL = /(?:\\[\s\S]|[^)\\])*\\?\)?/y;
const unescaped = (text: string) => text.replace(/\\(?:([\da-fA-F]{1,6})[ \t\n]?|\n|([\s\S])|$)/g, (_, hex: string | undefined, one: string | undefined) => {
  if (!hex) return one ?? '';
  const n = parseInt(hex, 16);
  return n && n <= 0x10ffff && !(n >= 0xd800 && n < 0xe000) ? String.fromCodePoint(n) : '\ufffd';
});

interface Token { raw: string; is: 'space' | 'string' | 'url' | 'at' | 'call' | 'open' | 'close' | 'end' | 'word'; value: string }
function* tokens(css: string): Generator<Token, void> {
  const at = (pattern: RegExp, from: number) => { pattern.lastIndex = from; return pattern.exec(css); };
  for (let from = 0; from < css.length;) {
    const found = at(TOKEN, from)!, { comment, string, at: rule, name, call, other } = found.groups!;
    let raw = found[0], is: Token['is'] = 'word', value = '';
    from += raw.length;
    if (comment !== undefined || other !== undefined && /\s/.test(other)) is = 'space';
    else if (string !== undefined) {
      // a string that the end of a line cuts is none
      const closed = string.length > 1 && string.endsWith(string[0]!) && !/(?<!\\)(?:\\\\)*\\.$/s.test(string);
      is = closed || from >= css.length ? 'string' : 'word'; value = unescaped(string.slice(1, closed ? -1 : undefined));
    } else if (rule !== undefined) { is = 'at'; value = unescaped(rule.slice(1)).toLowerCase(); }
    else if (name !== undefined && call !== undefined) {
      is = 'call'; value = unescaped(name).toLowerCase();
      // url( with no quote after it is one piece, in which a comment or a bracket is no such thing
      if (value === 'url' && !at(/[ \t\n]*["']/y, from)) {
        const good = at(PLAIN_URL, from), rest = good ?? at(BAD_URL, from)!;
        is = 'url'; value = good ? unescaped(good[1]!) : '\\'; // a broken one is no address
        raw += rest[0]; from += rest[0].length;
      }
    } else if (other !== undefined) is = '([{'.includes(other) ? 'open' : ')]}'.includes(other) ? 'close' : other === ';' ? 'end' : 'word';
    yield { raw, is, value };
  }
}
/** Functions that take addresses as words of their own, or many at a time. */
const SETS = /(?:^|-)(?:image-set|cross-fade)$|^(?:image|src)$/;

/** The CSS with each address that `own` does not keep taken out, and how many were taken. */
export function quiet(css: string, own: Own = local): { css: string; taken: number } {
  const all = tokens(written(css).replace(/\r\n?|\f/g, '\n').replace(/\0/g, '\ufffd'));
  let out = '', taken = 0;
  /** What stands up to the bracket that closes the one just read. */
  const inner = (): Token[] => {
    const found: Token[] = [];
    for (let deep = 1, next = all.next(); !next.done; next = all.next()) {
      const t = next.value;
      if (t.is === 'call' || t.is === 'open') deep++; else if (t.is === 'close' && !--deep) break;
      found.push(t);
    }
    return found;
  };
  let open = 0; // brackets that are open in what stays
  for (let next = all.next(); !next.done; next = all.next()) {
    const t = next.value;
    if (t.is === 'at' && (t.value === 'import' || t.value === 'charset')) {
      taken++;
      // up to its ; or the end of its block; a } of what stands around it stays
      for (let step = all.next(); !step.done; step = all.next()) {
        const s = step.value;
        if (s.is === 'end') break;
        if (s.raw === '{') { inner(); break; }
        if (s.is === 'call' || s.is === 'open') inner(); else if (s.raw === '}' && open) { out += '}'; open--; break; }
      }
    } else if (t.is === 'url') {
      if (own(t.value)) out += t.raw; else { out += 'none'; taken++; }
    } else if (t.is === 'call' && (t.value === 'url' || SETS.test(t.value))) {
      const found = inner(), words = found.filter(f => f.is !== 'space');
      if (t.value === 'url' && words.length === 1 && words[0]!.is === 'string' && own(words[0]!.value)) out += `${t.raw}${found.map(f => f.raw).join('')})`; else { out += 'none'; taken++; }
    } else {
      if (t.is === 'call' || t.is === 'open') open++; else if (t.is === 'close' && open) open--;
      out += t.raw;
    }
  }
  return { css: out, taken };
}
