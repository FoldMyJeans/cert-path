import { termsLowcode } from './terms-lowcode';
import { termsData } from './terms-data';
import { termsTrain } from './terms-train';
import { termsServe } from './terms-serve';
import { termsPipeline } from './terms-pipeline';
import { termsMonitor } from './terms-monitor';

// One plain line per term, and the level where the game first names it (jargon.test checks no level uses a term before that).
// Keys are matched case-insensitively, longest first, whole words only. Earlier units win a clash.

/** Named in the tour, "How a model learns". */
export const tourTerms: Record<string, [string, string]> = {
  'model': ['A rule learned from examples. It takes what you know about a parcel or an order and gives an answer, like your line on the distance chart.', 'tour'],
  'example': ['One past case the model learns from, with its answer: one past parcel, one past order.', 'tour'],
  'feature': ['A column the model looks at to decide, like distance or weather.', 'tour'],
  'features': ['The columns the model looks at to decide, like distance or weather.', 'tour'],
  'label': ['The answer the model learns to give, like late or on time.', 'tour'],
  'training': ['Trying rule after rule on the examples and keeping the one that gets fewest wrong.', 'tour'],
  'training data': ['The past examples a model learns from, like the 8 past parcels in the tour.', 'tour'],
  'prediction': ["The model's answer for a case it has not seen, like a new parcel.", 'tour'],
  'overfitting': ["Fitting the past examples so tightly that the model fails on new ones, like the intern's rule.", 'tour'],
  'test set': ['Rows set aside before training, so the model never sees them. Its results on them show how it will do on new cases, like the 8 new parcels in the tour. Also called the holdout.', 'tour'],
  'holdout': ['Another name for the test set: rows kept out of training for the final check of a model.', 'tour'],
  'par': ['The design that passes every check at the lowest cost, counting the losses the brief puts a price on. Matching it is the best possible launch.', 'tour'],
};

const units = [termsLowcode, termsData, termsTrain, termsServe, termsPipeline, termsMonitor];
export const terms: Record<string, [string, string]> = {};
for (const t of [tourTerms, ...units]) for (const [k, v] of Object.entries(t)) if (!Object.keys(terms).some(x => x.toLowerCase() === k.toLowerCase())) terms[k] = v;

export const glossary: Record<string, string> = Object.fromEntries(Object.entries(terms).map(([k, [d]]) => [k, d]));
/** Where each term is first named: a level id, or 'tour'. */
export const namedAt: Record<string, string> = Object.fromEntries(Object.entries(terms).map(([k, [, at]]) => [k, at]));

const keys = Object.keys(glossary).sort((a, b) => b.length - a.length);
const esc = (k: string) => k.replace(/[.*+?^${}()|[\]\/]/g, '\\$&');
// Inside a template literal a lone backslash is dropped, so \w must be written \w to reach the RegExp.
export const termPattern = new RegExp(`(?<![\\w-])(${keys.map(esc).join('|')})(?![\\w-])`, 'gi');
export function define(word: string): string | undefined {
  const k = keys.find(x => x.toLowerCase() === word.toLowerCase());
  return k ? glossary[k] : undefined;
}
/** Where a word in any case is first named, or undefined when it is no term. */
export function namedFor(word: string): string | undefined {
  const k = keys.find(x => x.toLowerCase() === word.toLowerCase());
  return k ? namedAt[k] : undefined;
}
/** The term as the glossary spells it, so a list of terms keeps product names in their own case. */
export function termKey(word: string): string {
  return keys.find(x => x.toLowerCase() === word.toLowerCase()) ?? word;
}
