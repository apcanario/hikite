// The new file is opened again before a person hears "done". A DOCX is read here; all other types by kit/doc-check.ts.
import { letters, missing } from '../../kit/doc.ts';
import { check as checkRest, type Must } from '../../kit/doc-check.ts';
import { docxHolds } from './docx.ts';
import { DOCX, type Goal } from './words.ts';

/** null: it is not right. `pages`: of a PDF. */
export async function check(made: Blob, to: Goal, must: Must, off: AbortSignal): Promise<{ pages?: number } | null> {
  if (to !== DOCX) return checkRest(made, to, must, off);
  const is = await docxHolds(made).catch(() => null);
  return is && is.pictures >= must.pictures && !missing(must.letters, letters(is.words)) ? {} : null;
}
