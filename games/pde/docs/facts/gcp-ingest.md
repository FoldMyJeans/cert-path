# GCP ingest facts (Pub/Sub, Dataflow, BigQuery) for the PDE game

Checked against current Google Cloud docs on 2026-12-05. Google docs now live on `docs.cloud.google.com` (old `cloud.google.com/.../docs` URLs redirect with 301). Pricing pages stay on `cloud.google.com`.

Verdict key: TRUE = the claim holds as written. PARTLY = the core is right but a detail is wrong or out of date. FALSE = wrong.

## Summary table

| id | claim as corrected | verdict | source URL | checked |
|---|---|---|---|---|
| F1 | A subscription gets messages published after it was created (older retained messages only through seek). Several clients on the same subscription share the messages, each getting a subset. To give two apps every message, give each app its own subscription (fan out). | TRUE | https://docs.cloud.google.com/pubsub/docs/pubsub-basics | 2026-12-05 |
| F2 | Changing a subscription's message retention does not change how messages are split among its subscribers. Retention default is 7 days, minimum 10 minutes, maximum 31 days. | TRUE | https://docs.cloud.google.com/pubsub/docs/subscription-properties | 2026-12-05 |
| F3 | Adding subscriber instances to the same subscription raises throughput, and the messages are still split among them. | TRUE | https://docs.cloud.google.com/pubsub/docs/pubsub-basics | 2026-12-05 |
| F4 | roles/pubsub.subscriber on one subscription lets a principal pull, ack and modify ack deadlines on that subscription only. roles/pubsub.editor can create, update and delete topics and subscriptions (and publish and consume) but cannot get or set IAM policies. roles/pubsub.admin adds IAM policy management. | TRUE | https://docs.cloud.google.com/pubsub/docs/access-control | 2026-12-05 |
| F5 | Least privilege for a Dataflow worker service account reading an existing subscription: roles/pubsub.subscriber on that subscription (plus roles/dataflow.worker, which every worker account needs). roles/pubsub.viewer is recommended, not required; without it Dataflow assumes the default ack deadline and sends extra modifyAckDeadline calls. | ANSWER | https://docs.cloud.google.com/dataflow/docs/concepts/security-and-permissions | 2026-12-05 |
| F6 | Reading from Pub/Sub needs a streaming pipeline. Java and Go switch to streaming mode automatically; Python needs the streaming option set to true. Writing to Pub/Sub works in batch too. | TRUE | https://docs.cloud.google.com/dataflow/docs/guides/setting-pipeline-options | 2026-12-05 |
| F7 | Fixed windows are fixed size and do not overlap. Sliding windows have a size and a period and overlap. Session windows close after a gap duration with no data and are per key. The global window is the default. On an unbounded PCollection, GroupByKey or CoGroupByKey needs non-global windowing or a non-default trigger, or Beam throws IllegalStateException when the pipeline is built. | PARTLY | https://beam.apache.org/documentation/programming-guide/#groupbykey-and-unbounded-pcollections | 2026-12-05 |
| F8 | The Storage Write API default stream is at-least-once. An application-created committed stream with offsets gives exactly-once. In Dataflow, STORAGE_WRITE_API is exactly-once and STORAGE_API_AT_LEAST_ONCE is at-least-once; Google recommends at-least-once when duplicates are acceptable because it has lower latency, costs less and scales better. | TRUE | https://docs.cloud.google.com/dataflow/docs/guides/write-to-bigquery | 2026-12-05 |
| F9 | BigQuery Storage Write API (gRPC): $0.025 per GiB, first 2 TiB per month free. Streaming inserts, now named Storage Write API (REST) and formerly tabledata.insertAll: $0.01 per 200 MiB, 1 KB minimum per row. Batch loading: free on the shared slot pool. Prices are for us-central1; the ingestion table has no US multi-region entry. | PARTLY | https://cloud.google.com/bigquery/pricing#data_ingestion_pricing | 2026-12-05 |
| F10 | A BigQuery subscription writes each message straight into an existing BigQuery table with no Dataflow job, using the topic schema or the table schema. It cannot aggregate or window. Optional single message transforms (JavaScript UDF, AI Inference) can change one message at a time, up to 5 per topic or subscription. | TRUE | https://docs.cloud.google.com/pubsub/docs/bigquery | 2026-12-05 |
| F11 | Push subscriptions deliver to a public HTTPS endpoint with a non-self-signed certificate, and Pub/Sub controls the rate. Pull subscriptions let the client control flow and ack deadlines. | TRUE | https://docs.cloud.google.com/pubsub/docs/subscriber | 2026-12-05 |
| F12 | A running Dataflow streaming job keeps running until it is cancelled or drained (or fails) and is billed per second for its workers the whole time. A batch job stops on its own once all processing is done. | TRUE | https://docs.cloud.google.com/dataflow/docs/guides/pipeline-workflows | 2026-12-05 |
| F13 | BigQuery primary and foreign keys are not enforced, so a duplicate row stays until you deduplicate. Pub/Sub delivers at least once by default, so a message can arrive more than once. Exactly-once delivery is GA (since 1 December 2022) for pull subscriptions only, and only holds when subscribers connect in the same region. | TRUE | https://docs.cloud.google.com/pubsub/docs/exactly-once-delivery | 2026-12-05 |
| F14 | Current names: Pub/Sub, Dataflow, BigQuery, BigQuery subscription, BigQuery Storage Write API (gRPC) and Storage Write API (REST), Google Skills (formerly Google Cloud Skills Boost), Knowledge Catalog (formerly Dataplex Universal Catalog). Exam guide: Professional Data Engineer Certification exam guide v4.2, five sections. | PARTLY | https://cloud.google.com/learn/certification/data-engineer | 2026-12-05 |

## Detail

### F1. Subscription delivery, load sharing, fan out (TRUE)
- https://docs.cloud.google.com/pubsub/docs/subscription-overview : a new subscription receives only messages published after it was created; a topic can have many subscriptions, each subscription belongs to one topic. Pub/Sub tries not to hand an outstanding (sent, not yet acked) message to another subscriber on the same subscription.
- https://docs.cloud.google.com/pubsub/docs/pubsub-basics ("Choose a Pub/Sub publish and subscribe pattern"): with a shared subscription, subscriber clients split the messages so no two get the same subset; with multiple subscriptions (fan out), each subscription gets its own copy of every message.
- Nuance for the game: an older message can still reach a new subscription if you seek it back in time and the topic retains messages. That is replay, not default delivery.

### F2. Retention (TRUE)
- https://docs.cloud.google.com/pubsub/docs/subscription-properties : message retention default 7 days, minimum 10 minutes, maximum 31 days. Retaining acked messages is optional (off by default) and adds storage cost. Expiration period is a separate setting: default 31 days of inactivity, minimum 1 day, can be set to never expire.
- Retention only controls how long unacked (or acked, if retained) messages stay available. Nothing in the docs ties it to load splitting.

### F3. More subscriber instances (TRUE)
- https://docs.cloud.google.com/pubsub/docs/pubsub-basics : the shared subscription pattern is how you scale out for higher volume; each client still gets only part of the stream.
- https://docs.cloud.google.com/pubsub/docs/subscriber : the comparison table's load balancing row says multiple pull subscribers on one subscription each receive a subset.

### F4. Pub/Sub IAM (TRUE)
- https://docs.cloud.google.com/pubsub/docs/access-control :
  - Subscriber: consume (pull, ack, modify ack deadline), seek to snapshots, attach subscriptions to topics. Grantable on a subscription, topic, snapshot, or higher. Granted on one subscription it applies to that subscription only.
  - Editor: create, read, update, delete topics, subscriptions, snapshots, schemas; also publish and consume. No getIamPolicy or setIamPolicy.
  - Admin: all pubsub permissions, including setIamPolicy on topics, subscriptions, snapshots, schemas.
  - Extra exam trap: creating a subscription needs pubsub.subscriptions.create on the project and pubsub.topics.attachSubscription on the topic. Subscriber alone gives only the second, so it cannot create subscriptions.

### F5. Dataflow worker roles to read an existing subscription (ANSWER)
- https://docs.cloud.google.com/dataflow/docs/concepts/security-and-permissions (Pub/Sub access section):
  - roles/pubsub.subscriber is required to consume.
  - roles/pubsub.viewer is recommended, not required. It lets Dataflow read topic and subscription configuration, so it can detect unsupported settings and read the real ack deadline. Without it Dataflow assumes the default deadline and sends more modifyAckDeadline requests than needed.
  - roles/pubsub.editor is needed only if Dataflow must create a subscription.
  - With VPC Service Controls on the Pub/Sub project, an ingress rule based on the worker service account is needed for the configuration lookups.
- https://docs.cloud.google.com/dataflow/docs/concepts/streaming-with-cloud-pubsub :
  - If you read from a topic (not a subscription), the connector creates a temporary subscription unique to the pipeline, so subscription create permissions are needed.
  - If you use an event timestamp attribute, Dataflow creates a tracking subscription; the worker account then needs pubsub.subscriptions.create, consume and delete on that project and pubsub.topics.attachSubscription on the topic (a custom role is suggested).
- Least privilege answer: roles/pubsub.subscriber on the subscription (plus roles/dataflow.worker for the worker account in general). Add roles/pubsub.viewer for better ack deadline handling. Add create permissions only when reading from a topic or using a timestamp attribute.

### F6. Batch cannot read Pub/Sub (TRUE)
- https://docs.cloud.google.com/dataflow/docs/guides/setting-pipeline-options : when a Java or Go pipeline reads an unbounded source such as Pub/Sub it runs in streaming mode automatically; in Python you must set the streaming option to true.
- https://beam.apache.org/releases/pydoc/current/apache_beam.io.gcp.pubsub.html : module note says Pub/Sub sources are supported only in streaming pipelines during remote execution; Pub/Sub sinks support both batch and streaming.
- https://docs.cloud.google.com/dataflow/docs/concepts/streaming-pipelines : the reverse also holds; batch sources are not supported in streaming mode.

### F7. Beam windowing (PARTLY)
- Correction: the claim said grouping in the global window on unbounded data is "rejected or never emits". The precise rule is that it is rejected: Beam raises IllegalStateException at pipeline construction time if you apply GroupByKey or CoGroupByKey to an unbounded PCollection without non-global windowing or a non-default trigger.
- https://beam.apache.org/documentation/programming-guide/#groupbykey-and-unbounded-pcollections : the construction time rule above.
- https://beam.apache.org/documentation/programming-guide/#windowing (8.2.1 to 8.2.4): fixed windows are fixed length and non-overlapping; sliding windows have a duration and a period and usually put an element in more than one window; session windows group elements within a minimum gap duration and are per key; the single global window is the default and discards late data. 8.2.4 advises a non-default trigger before GroupByKey or Combine on unbounded data.
- https://beam.apache.org/documentation/programming-guide/#default-trigger : the default trigger fires once when the watermark passes the end of the window; with default allowed lateness of 0, late data is dropped.
- https://docs.cloud.google.com/dataflow/docs/concepts/streaming-pipelines : Dataflow calls fixed windows "tumbling" and sliding windows "hopping"; confirms session windows are per key.

### F8. Storage Write API semantics and BigQueryIO methods (TRUE)
- https://docs.cloud.google.com/bigquery/docs/write-api : default stream is at-least-once and data is queryable as soon as it is written. Committed type streams with offsets give exactly-once because an append only applies at the expected offset. Pending type streams commit atomically on finalize (batch use). Buffered type is advanced, mainly for Beam.
- https://docs.cloud.google.com/dataflow/docs/guides/write-to-bigquery : STORAGE_WRITE_API gives exactly-once. STORAGE_API_AT_LEAST_ONCE can write duplicates but gives lower latency for most pipelines, is less expensive, more efficient and more scalable. Google recommends it for streaming when duplicates are tolerable, and it is the method to pair with at-least-once streaming mode. STREAMING_INSERTS is not recommended for new projects. FILE_LOADS is the default for bounded input. The page also suggests Managed I/O, which picks the write method for you.
- Both reasons in the claim (lower latency, lower cost) are confirmed.

### F9. Ingestion pricing (PARTLY)
- https://cloud.google.com/bigquery/pricing#data_ingestion_pricing , default region shown is Iowa (us-central1):
  - Batch loading: free using the shared slot pool (named default-pipeline); you pay storage once loaded. Editions reservations are optional for guaranteed capacity.
  - Streaming inserts (Storage Write API (REST)): $0.01 per 200 MiB, billed for rows successfully inserted, each row counted at 1 KB minimum.
  - BigQuery Storage Write API (gRPC): $0.025 per GiB, first 2 TiB per month free (per billing account).
- Corrections:
  - Name: the legacy tabledata.insertAll method is now called Storage Write API (REST). https://docs.cloud.google.com/bigquery/docs/write-api-rest says it was previously known as the legacy tabledata.insertAll method and recommends the gRPC API for new projects (lower price, exactly-once, Iceberg tables). It keeps best effort dedup by insertId for about one minute.
  - Region: the ingestion price selector lists single regions only, no US multi-region. Other US regions checked (for example Oregon us-west1) show the same $0.01 and $0.025 figures; some non-US regions are higher.
  - Units are binary (MiB, GiB, TiB), not MB and GB.

### F10. BigQuery subscription and SMTs (TRUE)
- https://docs.cloud.google.com/pubsub/docs/bigquery : writes messages straight into an existing table with no subscriber client or Dataflow job. Schema options are "use topic schema" or "use table schema". CDC columns (_CHANGE_TYPE, _CHANGE_SEQUENCE_NUMBER) can upsert or delete. Delivery is at-least-once only; failed writes are nacked and can go to a dead letter topic. Writes go through the Storage Write API. For complex transforms, windowing or aggregation, or exactly-once, the page points to Dataflow. An SMT can be attached for light changes.
- https://docs.cloud.google.com/pubsub/docs/smts/smts-overview : SMTs work on one message at a time (no aggregation). Types: JavaScript User Defined Function and AI Inference. Uses: mask or redact PII, convert formats, filter on content or attributes, simple edits, add AI inferences. Up to 5 SMTs per topic or subscription; they attach to topics or subscriptions.
- https://docs.cloud.google.com/pubsub/docs/release-notes : JavaScript UDF SMT went GA in June 2025; AI Inference SMT entry dated 6 April 2026 (GA).

### F11. Push vs pull (TRUE)
- https://docs.cloud.google.com/pubsub/docs/subscriber : push endpoints must be public HTTPS servers with a non-self-signed certificate under a DNS name; in pull the subscriber client controls the delivery rate and can extend ack deadlines. Export subscriptions (BigQuery, Cloud Storage, Bigtable in Preview) are a third kind.
- https://docs.cloud.google.com/pubsub/docs/push : in push, Pub/Sub controls the rate with a slow start push window that grows on success and shrinks on failure.

### F12. Streaming vs batch job lifetime and billing (TRUE)
- https://docs.cloud.google.com/dataflow/docs/guides/pipeline-workflows : streaming jobs in the running state keep running indefinitely until cancelled or drained, unless they fail; batch jobs stop automatically when all processing is done or on an unrecoverable error.
- https://cloud.google.com/dataflow/pricing : usage is billed per second, per job, for worker vCPU and memory (batch and streaming workers have separate rates), plus Persistent Disk, Shuffle (batch) or Streaming Engine compute units (streaming).
- https://docs.cloud.google.com/dataflow/docs/guides/stopping-a-pipeline : drain applies only to streaming; cancel works for both.
- Nuance: "workers always on" means the job always holds at least some workers while running; autoscaling can change the count.

### F13. Duplicates and exactly-once delivery (TRUE)
- https://docs.cloud.google.com/bigquery/docs/primary-foreign-keys : primary and foreign keys are not enforced; they are used by the optimizer (join elimination and reordering); violating data can give wrong query results.
- https://docs.cloud.google.com/pubsub/docs/pubsub-basics : an unacked message after its ack deadline may be delivered more than once (at-least-once by default).
- https://docs.cloud.google.com/pubsub/docs/exactly-once-delivery : pull subscriptions only (StreamingPull included); not push or export. Guarantee is within one region and only when subscribers connect in the same region. Higher publish to subscribe latency, extra quotas, publish side duplicates still possible (client retries make new message IDs), acks need the ack with response API. GA since 1 December 2022 per https://docs.cloud.google.com/pubsub/docs/release-notes .
- https://docs.cloud.google.com/dataflow/docs/concepts/streaming-with-cloud-pubsub : Dataflow already deduplicates by message ID and advises against turning on Pub/Sub exactly-once delivery for Dataflow pipelines.

### F14. Names and exam guide (PARTLY)
- Confirmed current names: Pub/Sub, Dataflow, BigQuery, BigQuery subscription (an export subscription type).
- Storage Write API now comes in two named flavours: BigQuery Storage Write API (gRPC) and Storage Write API (REST), the latter being the renamed tabledata.insertAll. Use "Storage Write API (gRPC)" when you mean the exactly-once, 2 TiB free tier API. Source: https://docs.cloud.google.com/bigquery/docs/write-api-rest
- Google Skills: https://cloud.google.com/blog/topics/training-certifications/google-skills-new-home-AI-learning (9 October 2025) says Google kept the best of Google Cloud Skills Boost in the new Google Skills platform. It does not say "renamed" outright. Note the official product name was "Google Cloud Skills Boost". The certification page's "Train for the exam" link still points to cloudskillsboost.google/paths/16.
- Knowledge Catalog: https://docs.cloud.google.com/knowledge-catalog/docs/release-notes says Dataplex Universal Catalog is called Knowledge Catalog as of 10 April 2026; API, client library, CLI and IAM names did not change.
- Exam page: https://cloud.google.com/learn/certification/data-engineer . Standard exam: 2 hours, 40 to 50 questions, $200, English and Japanese, valid 2 years. Renewal exam: 1 hour, 20 questions, $100.
- Exam guide PDF: https://services.google.com/fh/files/misc/professional_data_engineer_exam_guide_english.pdf , title "Professional Data Engineer Certification exam guide", version v4.2. Sections:
  1. Designing data processing systems (~22%): 1.1 security and compliance, 1.2 reliability and fidelity, 1.3 flexibility and portability, 1.4 data migrations.
  2. Ingesting and processing the data (~25%): 2.1 planning the data pipelines, 2.2 building the pipelines, 2.3 deploying and operationalizing the pipelines.
  3. Storing the data (~20%): 3.1 selecting storage systems, 3.2 planning for using a data warehouse, 3.3 using a data lake, 3.4 designing for a data platform.
  4. Preparing and using data for analysis (~15%): 4.1 preparing data for visualization, 4.2 preparing data for AI and ML, 4.3 sharing data.
  5. Maintaining and automating data workloads (~18%): 5.1 optimizing resources, 5.2 designing automation and repeatability, 5.3 organizing workloads based on business requirements, 5.4 monitoring and troubleshooting processes, 5.5 maintaining awareness of failures and mitigating impact.
- Doc disagreement to flag: guide v4.2 still says "Dataplex, Dataplex Catalog" (3.4) and "BigQuery sharing (Analytics Hub)" (4.3). Use Knowledge Catalog in the game but expect older names in exam wording.
