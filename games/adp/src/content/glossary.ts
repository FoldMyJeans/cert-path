import { termsIntake } from './terms-intake';
import { termsBoard } from './terms-board';
import { termsNight } from './terms-night';
import { termsWindow } from './terms-window';

// One plain line per term, and the level where the game first names it. A term is underlined only from that level on.
// Keys are matched case-insensitively, longest first, whole words only.

/** Named in the tour, "From a mess to an answer". */
const tourTerms: Record<string, [string, string]> = {
  'record': ['One thing that happened, written down: one ride, one payment.', 'tour'],
  'file': ['Records saved together, like a page of a logbook.', 'tour'],
  'CSV': ['A plain text file: one record per line, values split by commas.', 'tour'],
  'row': ['One record in a table.', 'tour'],
  'column': ['One kind of value in every row, like start time or minutes.', 'tour'],
  'duplicate': ['The same record written twice. Counted twice unless you remove it.', 'tour'],
  'null': ['A blank: the value is unknown. Sums and averages skip it.', 'tour'],
  'data type': ['What a column may hold: whole numbers, text, dates.', 'tour'],
  'cleaning': ['Fixing records before you count them: drop copies, blank unknowns.', 'tour'],
  'bucket': ['A named place in Cloud Storage that holds files.', 'tour'],
  'Cloud Storage': ['Google\'s file store. Files sit in buckets.', 'tour'],
  'load': ['Copy a file into a table so it can be asked questions.', 'tour'],
  'schema': ['The list of a table\'s columns and their data types.', 'tour'],
  'table': ['Rows and columns, like a spreadsheet the computer can search fast.', 'tour'],
  'dataset': ['A folder of tables in BigQuery.', 'tour'],
  'BigQuery': ['Google\'s data warehouse. You ask its tables questions in SQL.', 'tour'],
  'warehouse': ['A store of tables built for asking questions over a lot of data.', 'tour'],
  'query': ['A question asked of a table, written in SQL.', 'tour'],
  'SQL': ['The language for asking tables questions: SELECT this FROM that.', 'tour'],
  'dashboard': ['A page of live numbers and charts, read from tables.', 'tour'],
  'Data Studio': ['Google\'s free dashboard tool (was Looker Studio).', 'tour'],
  'pipeline': ['The steps data goes through, in order, every time.', 'tour'],
  'par': ['The cheapest design that passes every check. Matching it is the best possible launch.', 'tour'],
};

export const terms: Record<string, [string, string]> = { ...tourTerms, ...termsIntake, ...termsBoard, ...termsNight, ...termsWindow };
export const glossary: Record<string, string> = Object.fromEntries(Object.entries(terms).map(([k, [d]]) => [k, d]));
/** Where each term is first named: a level id, or 'tour'. */
export const namedAt: Record<string, string> = Object.fromEntries(Object.entries(terms).map(([k, [, at]]) => [k, at]));

const keys = Object.keys(glossary).sort((a, b) => b.length - a.length);
const esc = (k: string) => k.replace(/[.*+?^${}()|[\]\/]/g, '\\$&');
// Inside a template literal a lone backslash is dropped, so \w must be written \\w to reach the RegExp.
export const termPattern = new RegExp(`(?<![\\w-])(${keys.map(esc).join('|')})(?![\\w-])`, 'gi');
export function define(word: string): string | undefined {
  const k = keys.find(x => x.toLowerCase() === word.toLowerCase());
  return k ? glossary[k] : undefined;
}
