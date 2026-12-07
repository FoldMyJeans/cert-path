import type { FactRow } from '../engine/types';
import { factsIntake } from './facts-intake';
import { factsBoard } from './facts-board';
import { factsNight } from './facts-night';
import { factsWindow } from './facts-window';

// Every claim in the game traces to one of these rows: a plain claim, the Google page it comes from, and the day it was checked.
// T: the tour. R: product names. A to D: units 1 to 4, in their own files.

export const tourFacts: FactRow[] = [
  { id: 'T1', claim: 'SAFE_CAST returns NULL instead of an error when a value cannot be converted, so "N/A" in a number column becomes NULL.', source: 'https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/conversion_functions#safe_casting', checked: '2026-12-06' },
  { id: 'T2', claim: 'AVG, SUM and COUNT(column) ignore NULL values. A 0 is a value and is counted.', source: 'https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/aggregate_functions#avg', checked: '2026-12-06' },
  { id: 'T3', claim: 'A CSV file in Cloud Storage loads into a BigQuery table with a schema you give or one BigQuery detects.', source: 'https://docs.cloud.google.com/bigquery/docs/loading-data-cloud-storage-csv', checked: '2026-12-06' },
  { id: 'T4', claim: 'Cloud Storage keeps files as objects inside buckets.', source: 'https://docs.cloud.google.com/storage/docs/buckets', checked: '2026-12-06' },
  { id: 'T5', claim: 'A BigQuery dataset is a container for tables and views, in one location.', source: 'https://docs.cloud.google.com/bigquery/docs/datasets-intro', checked: '2026-12-06' },
  { id: 'T6', claim: 'In April 2026 Looker Studio went back to its original name, Data Studio.', source: 'https://docs.cloud.google.com/data-studio/welcome', checked: '2026-12-06' },
  { id: 'T7', claim: 'On demand, BigQuery bills the bytes in the columns a query reads. Selecting fewer columns reads less.', source: 'https://docs.cloud.google.com/bigquery/docs/best-practices-costs', checked: '2026-12-06' },
];

export const nameFacts: FactRow[] = [
  { id: 'R1', claim: 'Dataproc is now called Managed Service for Apache Spark (April 2026). API, CLI and IAM names are unchanged.', source: 'https://docs.cloud.google.com/bigquery/docs/release-notes', checked: '2026-12-06' },
  { id: 'R2', claim: 'Cloud Composer is now called Managed Service for Apache Airflow (April 2026).', source: 'https://docs.cloud.google.com/dataform/docs/release-notes', checked: '2026-12-06' },
  { id: 'R3', claim: 'Vertex AI is now called Gemini Enterprise Agent Platform (April 2026).', source: 'https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes', checked: '2026-12-06' },
  { id: 'R4', claim: 'Analytics Hub is now BigQuery sharing.', source: 'https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction', checked: '2026-12-06' },
  { id: 'R5', claim: 'Cloud Functions is now Cloud Run functions.', source: 'https://docs.cloud.google.com/functions/1stgendocs/concepts/version-comparison', checked: '2026-12-06' },
  { id: 'R6', claim: 'Dataplex Universal Catalog is now Knowledge Catalog (April 2026).', source: 'https://docs.cloud.google.com/bigquery/docs/release-notes', checked: '2026-12-06' },
  { id: 'R7', claim: 'The Associate Data Practitioner exam guide v1.0 is still the current guide and still uses the older product names.', source: 'https://cloud.google.com/learn/certification/data-practitioner', checked: '2026-12-06' },
];

export const facts: FactRow[] = [...tourFacts, ...nameFacts, ...factsIntake, ...factsBoard, ...factsNight, ...factsWindow];
