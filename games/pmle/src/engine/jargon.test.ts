import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { define, namedAt } from '../content/glossary';
import { levelText, termsIn } from './terms';

// Zero knowledge assumed: a word a beginner cannot know is defined where it first appears, and never later.
const MUST_DEFINE = ['SQL', 'BigQuery', 'CREATE MODEL', 'logistic regression', 'linear regression', 'k-means', 'ARIMA_PLUS', 'forecast',
  'cutoff', 'threshold', 'false alarm', 'false alarms', 'recall', 'precision', 'PR AUC', 'ROC AUC', 'accuracy', 'class weights',
  'classification', 'regression', 'clustering', 'leakage', 'epochs', 'drift', 'skew', 'pipeline', 'endpoint', 'latency', 'Gemini',
  'AutoML', 'Cloud Storage', 'API', 'PyTorch', 'TensorFlow', 'XGBoost', 'scikit-learn', 'Docker', 'CSV', 'replicas', 'tokens', 'CMEK'];

const order = ['tour', ...course.units.flatMap(u => u.levels.map(l => l.id))];
const at = (id: string) => order.indexOf(id);
const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\/]/g, (m) => '\\' + m);
const has = (text: string, w: string) => new RegExp(String.raw`(?<![\w-])` + esc(w) + String.raw`(?![\w-])`, 'i').test(text);

describe('jargon', () => {
  it('every glossary term is named no later than the first level that uses it', () => {
    const late: string[] = [];
    for (const u of course.units) for (const l of u.levels) for (const k of termsIn(levelText(l))) if (at(namedAt[k]) > at(l.id)) late.push(`${k}: named ${namedAt[k]}, used ${l.id}`);
    expect([...new Set(late)]).toEqual([]);
  });
  it('every beginner hard word a level uses is in the glossary', () => {
    const missing: string[] = [];
    for (const u of course.units) for (const l of u.levels) for (const w of MUST_DEFINE) if (has(levelText(l), w) && !define(w)) missing.push(`${w} in ${l.id}`);
    expect(missing).toEqual([]);
  });
  it('every code name a level shows (ML.EVALUATE, ARIMA_PLUS) is in the glossary', () => {
    const missing: string[] = [];
    for (const u of course.units) for (const l of u.levels) for (const m of levelText(l).matchAll(/\b[A-Z][A-Z0-9]*(?:[._][A-Z0-9_]+)+\b/g)) if (!define(m[0])) missing.push(`${m[0]} in ${l.id}`);
    expect([...new Set(missing)]).toEqual([]);
  });
});
