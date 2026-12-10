import { facts } from '../content/facts';
import { pageTitles } from '../content/pagetitles';
import type { Level } from './types';

/** A readable name for a Google docs link, from its path: product, then topic. "bigquery/.../bigqueryml-syntax-create-glm" reads "BigQuery: create linear and logistic regression". */
const PRODUCTS: Record<string, string> = {
  'gemini-enterprise-agent-platform': 'Agent Platform', 'vertex-ai': 'Agent Platform', bigquery: 'BigQuery', architecture: 'Architecture Center',
  dataflow: 'Dataflow', colab: 'Colab Enterprise', tpu: 'Cloud TPU', blog: 'Google Cloud blog', 'sensitive-data-protection': 'Sensitive Data Protection',
  'document-ai': 'Document AI', 'machine-learning': 'Google ML guides', translate: 'Cloud Translation', 'model-armor': 'Model Armor',
  'kubernetes-engine': 'GKE', build: 'Cloud Build', vision: 'Cloud Vision', 'speech-to-text': 'Speech to Text', run: 'Cloud Run', 'natural-language': 'Natural Language', fh: 'Google',
  'secret-manager': 'Secret Manager', kubeflow: 'Kubeflow',
};
const WORDS: Record<string, string> = { ai: 'AI', ml: 'ML', bqml: 'BigQuery ML', bigqueryml: '', syntax: '', glm: 'linear and logistic regression', kmeans: 'k means', gpu: 'GPU', gpus: 'GPUs', tpu: 'TPU', tpus: 'TPUs', automl: 'AutoML', llm: 'LLM', rag: 'RAG', vpc: 'VPC', sc: 'Service Controls', api: 'API', sdk: 'SDK', xai: 'Explainable AI', pca: 'PCA', arima: 'ARIMA', tf: 'TensorFlow', tfx: 'TFX', kfp: 'Kubeflow Pipelines', mlops: 'MLOps', bigquery: 'BigQuery', vertex: 'Vertex', gemini: 'Gemini' };

/** Who runs a host, for a link's label. Google's own hosts say Google; anything else says its own name, never "Google". */
export function hostOwner(u: string): 'google' | string {
  let h = '';
  try { h = new URL(u).hostname.replace(/^www\./, ''); } catch { return u; }
  if (/(^|\.)(google\.com|googleapis\.com|withgoogle\.com)$/.test(h)) return 'google';
  return h;
}

export function pageName(u: string): string {
  if (pageTitles[u]) return pageTitles[u];
  let path = '';
  try { path = new URL(u).pathname; } catch { return u; }
  const owner = hostOwner(u);
  const parts = path.replace(/\.(md|html|txt|pdf)$/, '').split('/').filter(Boolean);
  const words = (seg: string) => seg.split(/[-_]+/).map(w => WORDS[w] ?? w).filter(Boolean).join(' ');
  const last = parts[parts.length - 1] ?? '';
  const generic = /^(overview|intro|introduction|docs|index)$/.test(last);
  // A page on another site is named by that site, never "Google".
  const product = owner === 'google'
    ? (parts.map(x => PRODUCTS[x]).find(Boolean) ?? 'Google')
    : owner === 'kubeflow.org' ? 'Kubeflow' : owner;
  const topicParts = parts.filter(x => x !== 'docs');
  const topic = generic && topicParts.length > 1 ? `${words(topicParts[topicParts.length - 2])} overview` : generic && topicParts.length === 1 ? `${words(topicParts[0])} overview` : words(last);
  return topic && topic !== product ? `${product}: ${topic}` : product;
}

const STOP = new Set('about after again also because before being between both could does each from have here into just like make many more most much only other over same some such than that their them then there these they this those through under until very what when where which while with without would your will can are for and the not but how one two out use used using its via per'.split(' '));
const words = (s: string) => (s.toLowerCase().match(/[a-z][a-z0-9_]{3,}/g) ?? []).filter(w => !STOP.has(w)).map(w => w.replace(/(ing|ed|es|s)$/, ''));

/** Everything a level puts in front of the player to teach its idea: the brief, the pictures, the options and the idea itself. */
export function teachingText(l: Level): string {
  const a = l.idea.attempt;
  const looks = (a.look ?? []).map(k => `${k.name} ${k.gives.text} ${k.gets.text} ${k.like}`);
  return [l.hook, l.hookPlain ?? '', l.brief ?? '', l.proof ?? '', l.idea.idea, l.idea.part, a.setup, a.ask, ...a.options.map(o => `${o.label} ${o.consequence}`), ...looks].join(' ');
}

export interface SourceLink { url: string; label: string; /** Who runs the page: "Google" or its host. */ site: string; /** Why to click, in a line. */ why: string }

const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '')}...`);

/** How much of a fact's claim this level actually says: the share of the claim's words the level's own text uses. */
export function taughtShare(claim: string, level: string): number {
  const c = new Set(words(claim));
  if (c.size === 0) return 0;
  const l = new Set(words(level));
  let hit = 0;
  c.forEach(w => { if (l.has(w)) hit++; });
  return hit / c.size;
}

/** A source counts as taught when the level says at least this share of the words of a claim it backs. */
export const TAUGHT_AT = 0.2;
/** Or when the level names the page's own subject: this share of the title's words (minus generic ones) appear in the level. */
export const TITLE_AT = 0.6;
const GENERIC_TITLE = new Set('overview introduction basics statement function create model models using guide agent platform gemini enterprise google cloud'.split(' '));
function titleShare(title: string, level: string): number {
  const t = words(title.replace(/^[^:]+:\s*/, '')).filter(w => !GENERIC_TITLE.has(w));
  if (t.length === 0) return 0;
  const l = new Set(words(level));
  return t.filter(w => l.has(w)).length / t.length;
}
/** At most this many links show without opening the Sources disclosure. */
export const VISIBLE_LINKS = 2;

/** The pages this level's idea was checked against, only for what the level teaches, best match first. The first VISIBLE_LINKS are the ones worth a click. */
export function sourceLinks(l: Level, debug?: string[]): SourceLink[] {
  const own = `${l.idea.idea} ${l.idea.part} ${l.proof ?? ''}`;
  const best = new Map<string, { share: number; own: number; claim: string }>();
  const text = teachingText(l);
  for (const id of l.idea.facts) {
    const f = facts.find(x => x.id === id);
    if (!f?.source) continue;
    const share = taughtShare(f.claim, teachingText(l));
    const mine = taughtShare(f.claim, own);
    const cur = best.get(f.source);
    if (!cur || share + mine > cur.share + cur.own) best.set(f.source, { share, own: mine, claim: f.claim });
  }
  if (debug) best.forEach((b, u) => { if (b.share < TAUGHT_AT && titleShare(pageName(u), text) < TITLE_AT) debug.push(`${l.id} DROP ${b.share.toFixed(2)} ${pageName(u)} | ${b.claim.slice(0, 90)}`); });
  return [...best.entries()]
    .filter(([u, b]) => b.share >= TAUGHT_AT || titleShare(pageName(u), text) >= TITLE_AT)
    .sort((a, b) => (b[1].own + b[1].share) - (a[1].own + a[1].share))
    .map(([url, b]) => ({ url, label: pageName(url), site: hostOwner(url) === 'google' ? 'Google' : hostOwner(url), why: `Why click: the page says ${clip(b.claim.split(/;|\.\s/)[0].replace(/\.$/, '').trim(), 110)}` }));
}
