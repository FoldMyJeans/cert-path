import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { glossary } from '../content/glossary';
import { levelText, newWords } from './terms';

describe('new words', () => {
  const words = newWords(course);
  it('every level brief brings at most 4 new words, each with a definition', () => {
    const over = [...words].filter(([, w]) => w.length > 4).map(([id, w]) => `${id}: ${w.join(', ')}`);
    expect(over).toEqual([]);
    for (const w of words.values()) for (const t of w) expect(glossary[t]).toBeTruthy();
  });
});

describe('jargon', () => {
  // Units, SQL keywords and plain abbreviations a reader meets as text, not as ideas.
  const plain = new Set(['ID', 'TB', 'GB', 'MB', 'TiB', 'EU', 'US', 'HR', 'BI', 'ML', 'CI', 'CD', 'CPU', 'KMS', 'EKM', 'VPC', 'SHA', 'HMAC', 'XXXXX', 'S3', 'ProRes',
    'SELECT', 'LIMIT', 'CREATE', 'TABLE', 'ORDER', 'BY', 'UPDATE', 'CURRENT_DATE', 'RAND', 'SESSION_USER', 'TRUE', 'MODEL', 'ERROR', 'DROP', 'DELETE', 'WHERE', 'FOR', 'SYSTEM_TIME', 'AS', 'OF',
    'CREDIT_CARD_NUMBER', 'CUSTOMER_ID']);
  it('every product name or code word in a level or incident has a glossary line', () => {
    const g = new Set(Object.keys(glossary).map(k => k.toLowerCase()));
    const missing = new Set<string>();
    for (const u of course.units) for (const l of u.levels) {
      const texts = [levelText(l), ...l.idea.incidents.map(v => [v.report, v.ask, ...v.options.map(o => `${o.label}. ${o.consequence}`), v.why].join(' '))];
      for (const t of texts) for (const m of t.matchAll(/\b([A-Z][a-z]+[A-Z][A-Za-z]*|[A-Z][A-Z0-9_]{1,}[A-Z0-9_.]*)\b/g)) {
        if (!g.has(m[1].toLowerCase()) && !plain.has(m[1])) missing.add(`${m[1]} (${l.id})`);
      }
    }
    expect([...missing]).toEqual([]);
  });
});
