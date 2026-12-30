// The page of one pair (item 21) is the page of its tool with `data-from` and `data-to` on <html>: tools/pairs.mjs. Here the tool gets ready for it.
import { FORMATS } from './planned.ts';

export interface Ready { from: string; to: string; fromType: string; toType: string }

/** The pair of this page, or null on the page of the whole tool. Of the start, only the line of what goes in stays, with what it becomes here. */
export function pair(): Ready | null {
  const { from, to } = document.documentElement.dataset;
  if (!from || !to || !FORMATS[from] || !FORMATS[to]) return null;
  const forms = document.querySelector<HTMLElement>('#have .formats');
  for (const button of forms?.querySelectorAll('button') ?? []) {
    if (button.querySelector('b')!.textContent !== from) button.remove();
    else button.querySelector('small, span:not(.word)')!.textContent = `to ${to}`;
  }
  forms?.style.setProperty('--forms', '1');
  return { from, to, fromType: FORMATS[from].type, toType: FORMATS[to].type };
}
