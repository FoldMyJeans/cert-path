import type { FactRow } from '../engine/types';

// Every claim in the Ingest unit traces to one of these rows. Full notes: docs/facts/gcp-ingest.md.
export const facts: FactRow[] = [
  { id: 'F1', claim: 'Clients on one subscription split its messages. Two apps that each need every message need a subscription each (fan out). A new subscription gets messages published after it was created.', source: 'https://docs.cloud.google.com/pubsub/docs/pubsub-basics', checked: '2026-12-05' },
  { id: 'F2', claim: 'Retention does not change how messages are split. It defaults to 7 days, from 10 minutes up to 31 days.', source: 'https://docs.cloud.google.com/pubsub/docs/subscription-properties', checked: '2026-12-05' },
  { id: 'F3', claim: 'More subscriber instances on one subscription raise throughput; the messages are still split among them.', source: 'https://docs.cloud.google.com/pubsub/docs/pubsub-basics', checked: '2026-12-05' },
  { id: 'F4', claim: 'Subscriber on one subscription can pull, ack and extend deadlines on it only. Editor can create, change and delete topics and subscriptions. Admin also manages access. Creating a subscription needs create rights on the project.', source: 'https://docs.cloud.google.com/pubsub/docs/access-control', checked: '2026-12-05' },
  { id: 'F5', claim: 'A Dataflow worker reading an existing subscription needs Subscriber on it (plus Dataflow Worker). Reading a topic makes Dataflow create a subscription, which needs create rights; Google names Editor for that.', source: 'https://docs.cloud.google.com/dataflow/docs/concepts/security-and-permissions', checked: '2026-12-05' },
  { id: 'F6', claim: 'Reading from Pub/Sub needs a streaming pipeline. A batch job stops when its input is done.', source: 'https://docs.cloud.google.com/dataflow/docs/guides/setting-pipeline-options', checked: '2026-12-05' },
  { id: 'F7', claim: 'Fixed windows do not overlap. Sliding windows overlap. Session windows close after a gap with no data, per key. Grouping an endless stream in the global window with the default trigger is rejected when the pipeline is built.', source: 'https://beam.apache.org/documentation/programming-guide/#groupbykey-and-unbounded-pcollections', checked: '2026-12-05' },
  { id: 'F8', claim: 'Storage Write API: the default stream is at-least-once; streams with offsets give exactly-once. Google recommends at-least-once when duplicates are acceptable: lower latency, lower cost.', source: 'https://docs.cloud.google.com/dataflow/docs/guides/write-to-bigquery', checked: '2026-12-05' },
  { id: 'F9', claim: 'Batch loads are free on the shared slot pool. Storage Write API (gRPC) is $0.025 per GiB after 2 TiB free a month. Storage Write API (REST), formerly insertAll, is $0.01 per 200 MiB with a 1 KB minimum per row (us-central1).', source: 'https://cloud.google.com/bigquery/pricing#data_ingestion_pricing', checked: '2026-12-05' },
  { id: 'F10', claim: 'A BigQuery subscription writes each message into a table with no Dataflow job. It cannot window or aggregate.', source: 'https://docs.cloud.google.com/pubsub/docs/bigquery', checked: '2026-12-05' },
  { id: 'F12', claim: 'A streaming job runs until cancelled or drained and is billed per second the whole time. A batch job stops on its own.', source: 'https://docs.cloud.google.com/dataflow/docs/guides/pipeline-workflows', checked: '2026-12-05' },
  { id: 'F13', claim: 'BigQuery primary keys are not enforced, so a repeated row stays until you remove it.', source: 'https://docs.cloud.google.com/bigquery/docs/primary-foreign-keys', checked: '2026-12-05' },
];

export const factById = (id: string) => facts.find(f => f.id === id);
