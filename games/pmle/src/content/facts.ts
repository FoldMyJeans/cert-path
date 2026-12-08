import type { FactRow } from '../engine/types';
import { factsLowcode } from './facts-lowcode';
import { factsData } from './facts-data';
import { factsTrain } from './facts-train';
import { factsServe } from './facts-serve';
import { factsPipeline } from './facts-pipeline';
import { factsMonitor } from './facts-monitor';

// Every claim in the game traces to one of these rows: a plain claim, the Google page it comes from, and the day it was checked.
// R: the exam and product names. A to F: units 1 to 6, in their own files. A test fails when a row is older than its shelf life.

export const nameFacts: FactRow[] = [
  { id: 'R1', claim: 'The current Professional Machine Learning Engineer exam guide, the PDF the certification page links as its exam guide (file published June 2026), has six sections weighted about 13, 16, 21, 20, 18 and 13 percent, and names Agent Platform, not Vertex AI. The older version 3.1 guide weighted them 13, 14, 18, 20, 22 and 13.', source: 'https://services.google.com/fh/files/misc/professional_machine_learning_engineer_exam_guide_english.pdf', checked: '2026-12-07' },
  { id: 'R2', claim: 'Vertex AI is now called Gemini Enterprise Agent Platform, short Agent Platform. Its features are renamed to match, such as Agent Platform Workbench, Agent Platform Pipelines and Feature Store on Agent Platform.', source: 'https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes', checked: '2026-12-06' },
  { id: 'R3', claim: 'Dataproc is now called Managed Service for Apache Spark (April 2026). API, CLI and IAM names are unchanged.', source: 'https://docs.cloud.google.com/bigquery/docs/release-notes', checked: '2026-12-06' },
  { id: 'R4', claim: 'Cloud Composer is now called Managed Service for Apache Airflow (April 2026).', source: 'https://docs.cloud.google.com/dataform/docs/release-notes', checked: '2026-12-06' },
];

/** The tour's claims about machine learning in general. */
export const tourFacts: FactRow[] = [
  { id: 'T1', claim: 'A model is judged on examples held back from training. A model that does well on its training data and badly on new data is overfitting.', source: 'https://developers.google.com/machine-learning/crash-course/overfitting/overfitting', checked: '2026-12-06' },
  { id: 'T2', claim: 'In supervised learning each training example has features and a label, the answer the model learns to predict.', source: 'https://developers.google.com/machine-learning/crash-course/framing/ml-terminology', checked: '2026-12-06' },
];

export const facts: FactRow[] = [...nameFacts, ...tourFacts, ...factsLowcode, ...factsData, ...factsTrain, ...factsServe, ...factsPipeline, ...factsMonitor];
