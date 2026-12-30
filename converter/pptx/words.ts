// What a person reads before the work: what each type is good for, and what this one file loses in it.
import type { Facts, Why } from './read.ts';

export type Goal = 'application/pdf' | 'text/html' | 'text/markdown' | 'text/plain';
export const NAME: Record<Goal, string> = { 'application/pdf': 'PDF', 'text/html': 'HTML', 'text/markdown': 'MD', 'text/plain': 'TXT' };
export const END: Record<Goal, string> = { 'application/pdf': 'pdf', 'text/html': 'html', 'text/markdown': 'md', 'text/plain': 'txt' };
export const GOALS = Object.keys(NAME) as Goal[];
export const PPTX = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';

const GOOD: Record<Goal, string> = {
  'application/pdf': 'To send and to print. The slides stand one after the other, as a text.',
  'text/html': 'One page for a browser, with its pictures in it.',
  'text/markdown': 'Markdown: plain words with small marks, for notes and for programs.',
  'text/plain': 'Only the words. Opens everywhere.',
};
export const count = (n: number) => n.toLocaleString('en');
const some = (n: number, one: string, more = `${one}s`) => n === 1 ? `1 ${one}` : `${count(n)} ${more}`;
const list = (letters: string[]) => letters.slice(0, 8).join(' ') + (letters.length > 8 ? ` and ${count(letters.length - 8)} more` : '');

/** What gets lost, in the words that the result page says again. The first lines are of the words and the pictures: they count most. */
export function about(f: Facts, to: Goal): { good: string; lost: string[] } {
  const lost: string[] = [], pdf = to === 'application/pdf', text = to === 'text/plain', md = to === 'text/markdown';
  if (f.letters) lost.push(`About ${some(f.letters, 'letter')} that hikite cannot read in this file`);
  if (f.hidden) lost.push(`${some(f.hidden, 'hidden slide')}: ${f.hidden === 1 ? 'it stays' : 'they stay'} out`);
  if (f.notes) lost.push(`The notes of the speaker, on ${some(f.notes, 'slide')}: they stay out`);
  if (text && f.pictures) lost.push(`${f.pictures === 1 ? 'The picture' : `The ${count(f.pictures)} pictures`}: a line says where ${f.pictures === 1 ? 'it' : 'each one'} stood`);
  for (const [kind, n] of Object.entries(f.kinds)) lost.push(kind === 'very large' ? `${some(n, 'picture')} that ${n === 1 ? 'is' : 'are'} too large for a browser` : `${some(n, 'picture')} of the kind ${kind}: no browser draws ${n === 1 ? 'it' : 'them'}`);
  if (f.broken) lost.push(`${some(f.broken, 'picture')} that ${f.broken === 1 ? 'is' : 'are'} broken in the file`);
  if (f.away) lost.push(`${some(f.away, 'picture')} that ${f.away === 1 ? 'is' : 'are'} not in the file, only an address`);
  if (f.charts) lost.push(`The drawing of ${some(f.charts, 'chart')}: ${f.charts === 1 ? 'its numbers come' : 'their numbers come'} as a table`);
  if (f.bare) lost.push(`${some(f.bare, 'chart')} with no numbers in the file`);
  if (f.diagrams) lost.push(`The drawing of ${some(f.diagrams, 'diagram')}: ${f.diagrams === 1 ? 'its words come' : 'their words come'} as a list`);
  if (f.cut) lost.push(`${some(f.cut, 'chart')} that ${f.cut === 1 ? 'is very large: only its' : 'are very large: only their'} first 5,000 points and 250 series come`);
  if (f.labels) lost.push(`${some(f.labels, 'label')} that ${f.labels === 1 ? 'was' : 'were'} typed on a chart`);
  if (f.cutDiagrams) lost.push(`${some(f.cutDiagrams, 'diagram')} that ${f.cutDiagrams === 1 ? 'is very large: only its' : 'are very large: only their'} first 5,000 parts come`);
  if (f.inside) lost.push(`${some(f.inside, 'picture')} inside a diagram`);
  if (f.media) lost.push(some(f.media, 'video or sound', 'videos or sounds'));
  if (f.files) lost.push(`${some(f.files, 'file')} inside the presentation, as a sheet: only ${f.files === 1 ? 'its picture can stay' : 'their pictures can stay'}`);
  if (f.shapes) lost.push(`${some(f.shapes, 'drawn shape')}, as a line or an arrow`);
  if (f.signs) lost.push(`${some(f.signs, 'sign')} of a typeface of signs`);
  if (f.design) lost.push('Words that stand in the design behind the slides, as on a logo');
  if (pdf && f.missing.length) lost.push(`Letters that this device cannot draw: ${list(f.missing)}. A box stands in their place`);
  if (f.comments) lost.push(some(f.comments, 'comment'));
  if (f.links) lost.push(`${some(f.links, 'link')} that ${f.links === 1 ? 'is' : 'are'} no address of the web, as a jump to another slide: the words stay`);
  if (f.formulas) lost.push(`The form of ${some(f.formulas, 'formula')}: ${f.formulas === 1 ? 'it stands' : 'they stand'} in one line`);
  if (pdf && f.drawn.length > f.missing.length) lost.push(`Some letters are drawn as small pictures, for the typeface does not have them: ${list(f.drawn.filter(c => !f.missing.includes(c)))}`);
  if (f.numbers) lost.push('The letters and Roman numbers of lists: each list counts 1, 2, 3');
  if (f.joined && (md || text)) lost.push('Joined cells of a table: they come apart');
  if (text && (f.tables || f.charts)) lost.push('The lines of tables: a tab stands between the cells');
  if (f.macros) lost.push('The small programs (macros) in the file');
  lost.push('Dates, footers and slide numbers');
  lost.push(text ? 'The whole look of the slides: only words stay' : 'The look of the slides: places, colours, typefaces, backgrounds and movement');
  return { good: md && f.pictures ? `${GOOD[to]} With its pictures it comes as a ZIP.` : GOOD[to], lost };
}
/** Why a file is not taken, and the way on. */
export const REFUSED: Record<Why, string> = {
  empty: 'There is nothing in this file. Copy it again from where it came.',
  blank: 'There is no text and no picture on the slides of this presentation that hikite can take.',
  locked: 'This presentation asks for a password. Open it in the program that made it, and save it without one.',
  broken: 'This PPTX is broken, or a part of it is missing. Copy it again from where it came.',
  large: 'This presentation is too large for a browser when it is unpacked. Make it smaller in the program that made it.',
  old: 'This is a presentation of the old PowerPoint (PPT). Open it in the program that made it, and save it as PPTX.',
  other: 'Inside, this file is no presentation of PowerPoint. This tool reads PPTX.',
  none: 'This is no PPTX. This tool reads PPTX: save the presentation as one in the program that opens it.',
};
/** The name of the new file, with no end. */
export const base = (name: string) => name.replace(/\.[\p{L}\p{N}]{1,5}$/u, '') || 'presentation';
