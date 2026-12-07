import type { Course } from '../engine/types';

// The Professional Machine Learning Engineer exam guide (as of June 1, 2026) has six sections, 14 objectives and 52 bullets.
// Labels here are our own short names, not the guide's wording. Source: the guide page, fact R1.

export interface Objective { label: string; bullets: Record<string, string> }
export const guide: { section: string; weight: number; objectives: Record<string, Objective> }[] = [
  { section: '1. Low code AI', weight: 13, objectives: {
    '1.1': { label: 'BigQuery ML and AutoML', bullets: { '1.1a': 'Model type from the business problem', '1.1b': 'Feature engineering and selection in BigQuery ML', '1.1c': 'Predictions in BigQuery ML', '1.1d': 'Training with AutoML', '1.1e': 'Tuning Gemini from BigQuery' } },
    '1.2': { label: 'AI APIs and foundation models', bullets: { '1.2a': 'Picking a model in Model Garden', '1.2b': 'Industry APIs: documents, vision, translation', '1.2c': 'Building and tuning for a use case', '1.2d': 'Gemini apps: cost, latency, availability' } },
  } },
  { section: '2. Data and experiments', weight: 16, objectives: {
    '2.1': { label: 'Exploring and preparing data', bullets: { '2.1a': 'Organizing tabular, text and image data', '2.1b': 'The right preprocessing tool for the scale', '2.1c': 'Features in Feature Store', '2.1d': 'Personal and sensitive data' } },
    '2.2': { label: 'Prototyping in notebooks', bullets: { '2.2a': 'Notebook collaboration and security', '2.2b': 'Frameworks in Workbench and Colab Enterprise', '2.2c': 'Model Garden models in a notebook' } },
    '2.3': { label: 'Tracking experiments', bullets: { '2.3a': 'Where to run experiments', '2.3b': 'Evaluating predictive and generative models', '2.3c': 'Artifacts, versions and lineage' } },
  } },
  { section: '3. Scaling prototypes', weight: 21, objectives: {
    '3.1': { label: 'Choosing the model and product', bullets: { '3.1a': 'Model type: ARIMA, DNN, LLM', '3.1b': 'Product: AutoML, BigQuery ML, Pipelines', '3.1c': 'Deployment strategy', '3.1d': 'Interpretability needs' } },
    '3.2': { label: 'Training', bullets: { '3.2a': 'Organizing training data', '3.2b': 'Getting data into training', '3.2c': 'Training SDKs and custom training', '3.2d': 'Troubleshooting training', '3.2e': 'Hyperparameter tuning', '3.2f': 'Fine tuning foundation models' } },
    '3.3': { label: 'Training hardware', bullets: { '3.3a': 'CPU, GPU or TPU', '3.3b': 'Data and model parallelism' } },
  } },
  { section: '4. Serving and scaling', weight: 20, objectives: {
    '4.1': { label: 'Serving models', bullets: { '4.1a': 'Batch and online inference', '4.1b': 'Prebuilt and custom containers', '4.1c': 'Model Registry versions', '4.1d': 'A/B and canary rollout', '4.1e': 'Pre and postprocessing at inference' } },
    '4.2': { label: 'Scaling online serving', bullets: { '4.2a': 'Serving features from Feature Store', '4.2b': 'Public and private endpoints', '4.2c': 'Serving hardware: CPU, GPU, TPU, edge', '4.2d': 'Scaling with throughput', '4.2e': 'Tuning models for production' } },
  } },
  { section: '5. Pipelines and MLOps', weight: 18, objectives: {
    '5.1': { label: 'End to end pipelines', bullets: { '5.1a': 'Validating data and models', '5.1b': 'Orchestrating: Pipelines, Airflow, Ray', '5.1c': 'Same preprocessing in training and serving' } },
    '5.2': { label: 'Automated retraining', bullets: { '5.2a': 'A retraining policy', '5.2b': 'CI/CD and continuous training' } },
  } },
  { section: '6. Monitoring and responsible AI', weight: 13, objectives: {
    '6.1': { label: 'Risks to AI systems', bullets: { '6.1a': 'Security: leaks, malicious prompts, Model Armor', '6.1b': 'Responsible AI and bias', '6.1c': 'Explainability' } },
    '6.2': { label: 'Monitoring and testing', bullets: { '6.2a': 'Model Monitoring and continuous evaluation', '6.2b': 'Skew, data drift, concept drift, attribution drift', '6.2c': 'Monitoring and testing gen AI' } },
  } },
];

/** Guide bullets each level's idea teaches. The first one is where the level counts in the matrix. */
export const coverage: Record<string, string[]> = {
  // Unit 1, Tycho Market
  'model-type': ['1.1a', '3.1a'],
  threshold: ['1.1c', '2.3b'],
  transform: ['1.1b', '5.1c'],
  'automl-or-api': ['1.1d', '1.2b', '2.1a'],
  'pick-gemini': ['1.2a', '1.2c', '1.1e'],
  'gemini-cost': ['1.2d'],
  // Unit 2, Tycho Freight
  leakage: ['2.1a', '2.3b'],
  'time-split': ['3.2a', '2.1a'],
  'prep-tool': ['2.1b', '3.2b'],
  pii: ['2.1d', '6.1a'],
  notebook: ['2.2a', '2.2b', '2.2c'],
  experiments: ['2.3a', '2.3c'],
  // Unit 3, Tycho Play
  'model-family': ['3.1a', '3.1b', '3.1d'],
  overfit: ['3.2d'],
  tuning: ['3.2e'],
  'train-fail': ['3.2d', '3.2b'],
  'custom-training': ['3.2c', '3.2a'],
  accelerator: ['3.3a'],
  distributed: ['3.3b'],
  'fine-tune': ['3.2f', '1.2c'],
  // Unit 4, Tycho Bank
  'batch-online': ['4.1a', '3.1c'],
  containers: ['4.1b'],
  registry: ['4.1c', '2.3c'],
  rollout: ['4.1d', '3.1c'],
  'serve-features': ['4.2a', '2.1c', '4.1e'],
  'endpoint-scale': ['4.2d', '4.2b'],
  'serve-hardware': ['4.2c', '4.2e'],
  // Unit 5, Kepler
  orchestrate: ['5.1b', '2.3a'],
  'pipeline-cache': ['5.1b'],
  validate: ['5.1a'],
  'same-prep': ['5.1c', '4.1e'],
  'retrain-policy': ['5.2a'],
  'cicd-ct': ['5.2b'],
  // Unit 6, Tycho Care
  'skew-drift': ['6.2a', '6.2b'],
  'concept-drift': ['6.2b'],
  bias: ['6.1b'],
  explain: ['6.1c', '3.1d'],
  'genai-guard': ['6.1a'],
  'genai-eval': ['6.2c', '2.3b'],
};

/** Incidents and the bullets they teach: ones their idea does not, and ones an exam gap incident adds practice for. */
export const incidentCoverage: Record<string, string[]> = {
  // Unit 1
  'threshold-automl': ['1.1d'], 'automl-mixed': ['3.2c'], 'gemini-style': ['3.2f'], 'cost-router': ['1.2a'],
  // Unit 2
  'leakage-skew': ['5.1c'], 'time-split-peek': ['2.3b'], 'prep-tool-photos': ['3.2a', '1.1d'], 'experiments-judge': ['2.3b', '6.2c'],
  'experiments-computed': ['2.3b', '6.2c'], 'experiments-monthly': ['5.1b'],
  // Unit 5
  'orch-lineage': ['2.3c'], 'val-samerows': ['2.3b'], 'val-bq': ['6.2b'], 'prep-skewcheck': ['6.2b'], 'prep-pit': ['2.1c'],
  'retrain-pubsub': ['6.2a'], 'retrain-mature': ['3.2a'], 'cache-gcpc': ['3.2c'],
  'prep-two': ['5.1c', '2.1c'], 'retrain-two': ['5.2a', '6.2b'], 'ci-two': ['5.2b', '5.2a'],
  // Unit 4
  'online-bq': ['1.1c'], 'online-tf': ['1.1c'], 'online-near': ['3.1c'], 'reg-eval': ['2.3b'], 'feat-scale': ['5.1c'], 'feat-pit': ['2.3b'], 'roll-shadow': ['6.1b'],
  'feat-two': ['4.2a', '2.1c'], 'scale-both': ['4.2d'], 'hw-two': ['4.2c', '4.2e'],
  // Unit 6
  'concept-drift-trigger': ['5.2a'], 'explain-drift': ['6.2b'], 'genai-guard-regex': ['2.1d'], 'genai-eval-continuous': ['6.2a'],
  'concept-drift-two': ['6.2b', '6.2a'], 'bias-two': ['6.1b'], 'genai-guard-two': ['6.1a'],
  'skew-drift-freight': ['5.1c'], 'concept-drift-freight': ['5.1c'], 'genai-eval-computed': ['2.3b'],
  // Exam gaps filled as incidents: regression metrics, RAG, agents and prompts, small image sets, streaming, logging, preprocessing at scale, feature basics.
  'metric-mae': ['2.3b', '1.1d'], 'metric-mape': ['2.3b', '1.1d'], 'metric-rmse': ['2.3b', '1.1d'], 'transform-cross': ['1.1b'], 'automl-transfer': ['3.2c'],
  'gemini-search': ['1.2c'], 'gemini-tools': ['1.2c'], 'gemini-agent': ['1.2c'], 'cost-chunks': ['1.2c', '1.2d'],
  'time-split-folds': ['2.3b', '3.2a'], 'prep-tool-tft': ['2.1b', '5.1c'],
  'model-family-embed': ['2.1a', '3.1a'], 'overfit-augment': ['3.2d', '3.2a'], 'train-fail-scale': ['3.2d', '5.1c'],
  'fine-tune-fewshot': ['1.2c'], 'fine-tune-temp': ['1.2c'], 'fine-tune-vectors': ['1.2c'],
  'online-stream': ['4.1a', '2.1b'], 'feat-stream': ['4.2a', '4.1e'], 'prep-tft': ['5.1c', '2.1b'],
  'skew-drift-logs': ['6.2a'], 'concept-drift-join': ['6.2a', '6.2b'],
  // Round 2 gaps: notebooks, industry APIs, endpoints, tf.distribute, agent evaluation, RAG chunks, few shot, streaming.
  'notebook-schedule': ['2.2a', '2.2b'], 'notebook-git': ['2.2a'], 'notebook-component': ['2.2b', '5.1b'],
  'api-sentiment': ['1.2b'], 'api-speech': ['1.2b'], 'api-invoice': ['1.2b'], 'api-glossary': ['1.2b'],
  'scale-vpcsc': ['4.2b', '6.1a'], 'scale-two': ['4.2b', '6.1a'], 'scale-peering': ['4.2b', '4.1d'],
  'distributed-mirrored': ['3.3b', '3.2c'], 'distributed-multiworker': ['3.3b', '3.2c'], 'distributed-tpu': ['3.3b', '3.3a'],
  'genai-eval-trajectory': ['6.2c', '2.3b'], 'genai-eval-tooluse': ['6.2c', '2.3b'],
  'gemini-chunks': ['1.2c'], 'fine-tune-varied': ['1.2c'], 'cost-stream': ['1.2d'],
  // Pick two cases, units 1 to 3: two fixes both needed.
  'transform-two': ['1.1b', '5.1c'], 'api-two': ['1.2b'], 'cost-two': ['1.2d'],
  'leakage-two': ['2.1a', '2.3b'], 'pii-two': ['2.1d'], 'notebook-two': ['2.2a'],
  'tuning-two': ['3.2e'], 'train-fail-two': ['3.2d', '3.3a'], 'fine-tune-two': ['3.2f', '1.2c'],
};

export const objectives = (): string[] => guide.flatMap(g => Object.keys(g.objectives));
export const bullets = (): string[] => guide.flatMap(g => Object.values(g.objectives).flatMap(o => Object.keys(o.bullets)));
const objectiveOf = (b: string) => b.replace(/[a-z]$/, '');

/** The coverage matrix as markdown, for docs/coverage.md. A test keeps the file in step. */
export function coverageMarkdown(course: Course): string {
  const levelOf = new Map(course.units.flatMap(u => u.levels.map(l => [l.idea.id, l] as const)));
  const out = ['# Exam guide coverage', '', 'Generated by `npm test` from `src/content/coverage.ts`. Every bullet of the June 1, 2026 guide is taught by at least one level or incident.', ''];
  for (const g of guide) {
    out.push(`## ${g.section} (${g.weight}%)`, '');
    for (const [id, o] of Object.entries(g.objectives)) {
      out.push(`### ${id} ${o.label}`, '', '| Bullet | Taught by |', '|---|---|');
      for (const [b, label] of Object.entries(o.bullets)) {
        const by = Object.entries(coverage).filter(([, bs]) => bs.includes(b)).map(([i]) => `${levelOf.get(i)?.id ?? '?'} ${levelOf.get(i)?.title ?? i}`);
        const inc = Object.entries(incidentCoverage).filter(([, bs]) => bs.includes(b)).map(([i]) => `incident ${i}`);
        out.push(`| ${b} ${label} | ${[...by, ...inc].join('; ') || '**gap**'} |`);
      }
      out.push('');
    }
  }
  void objectiveOf;
  return out.join('\n');
}
