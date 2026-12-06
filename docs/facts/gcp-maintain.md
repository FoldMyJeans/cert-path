# GCP maintenance facts (orchestration, capacity, monitoring, recovery) for the PDE game

Checked against current Google Cloud and Apache Airflow docs on 2026-12-06. These rows back Unit 5, Maintain. Earlier rows are in gcp-ingest.md, gcp-store.md and gcp-analyze.md. Unit 5 also cites F29 (scheduled queries) and F40 (table snapshots).

2026 names: Managed Service for Apache Airflow (formerly Cloud Composer), Managed Service for Apache Spark (formerly Dataproc).

| id | claim | verdict | source | checked |
|---|---|---|---|---|
| F41 | Managed Service for Apache Airflow (formerly Cloud Composer) runs Apache Airflow DAGs: tasks with dependencies, run on a schedule, created, scheduled, monitored and managed as workflows. | TRUE | https://docs.cloud.google.com/composer/docs/composer-3/composer-overview | 2026-12-06 |
| F42 | GCSObjectExistenceSensor waits for an object in Cloud Storage. With deferrable=True it hands the wait to the triggerer and frees its worker slot. | TRUE | https://airflow.apache.org/docs/apache-airflow-providers-google/stable/operators/cloud/gcs.html | 2026-12-06 |
| F43 | Each Airflow DAG run covers a data interval (its logical date). Clearing task instances or running a backfill reruns the DAG for those past dates. | TRUE | https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html | 2026-12-06 |
| F44 | Workflows chains HTTP-based services, bills per step executed, costs nothing while idle, and has millisecond latency. Managed Airflow bills by provisioned capacity and suits batch data pipelines (ETL/ELT) with seconds between tasks. | TRUE | https://docs.cloud.google.com/workflows/docs/choose-orchestration | 2026-12-06 |
| F45 | Google recommends task retries so one failure does not fail the whole DAG. Retries and the delay between them can be set per task. | TRUE | https://docs.cloud.google.com/composer/docs/composer-3/write-dags | 2026-12-06 |
| F46 | A BigQuery reservation has baseline slots and can autoscale up to a maximum, billed while used. Projects are assigned to a reservation. Idle baseline slots can be borrowed by other reservations of the same edition and region. Baseline and idle slot sharing need Enterprise or Enterprise Plus. Autoscaled slots are not reserved in advance and are not shared as idle slots; only baseline slots are guaranteed. | TRUE | https://docs.cloud.google.com/bigquery/docs/reservations-workload-management | 2026-12-06 |
| F47 | Batch queries have lower priority than interactive ones; when a project or reservation is using all its compute, batch queries are more likely to wait in the queue. | TRUE | https://docs.cloud.google.com/bigquery/docs/running-queries | 2026-12-06 |
| F48 | Per user there is no daily limit by default; QueryUsagePerDay defaults to 200 TiB per project. Custom quotas set query usage per day for a project, or per day per user, and apply only to on-demand pricing. | TRUE | https://docs.cloud.google.com/bigquery/quotas | 2026-12-06 |
| F49 | On-demand pricing bills per TiB scanned. Capacity pricing (editions) bills slot-hours, including autoscaled slots while they run. | TRUE | https://cloud.google.com/bigquery/pricing | 2026-12-06 |
| F50 | Cloud Monitoring alerting policies notify through channels when a metric condition is met. For Pub/Sub, alert on subscription/oldest_unacked_message_age_by_region, before the retention period runs out. | TRUE | https://docs.cloud.google.com/pubsub/docs/monitoring | 2026-12-06 |
| F51 | Log-based alerting policies notify you when a particular message appears in your logs. | TRUE | https://docs.cloud.google.com/logging/docs/alerting/log-based-alerts | 2026-12-06 |
| F52 | Admin Activity audit logs record calls that change resource configuration or metadata, such as deleting a dataset, with the caller. They are always written and cannot be turned off. | TRUE | https://docs.cloud.google.com/logging/docs/audit | 2026-12-06 |
| F53 | INFORMATION_SCHEMA.JOBS lists BigQuery jobs with the user who ran them, total_bytes_billed and total_slot_ms. | TRUE | https://docs.cloud.google.com/bigquery/docs/information-schema-jobs | 2026-12-06 |
| F54 | BigQuery time travel reads a table at any point in its time travel window: 7 days by default, settable from 2 to 7 per dataset. After it, a 7 day fail-safe period keeps deleted data; Cloud Customer Care grants recovery access and you restore with a copy job. After that it is gone. Time travel and fail-safe storage are billed separately only on physical storage billing. | TRUE | https://docs.cloud.google.com/bigquery/docs/time-travel | 2026-12-06 |
| F55 | A Cloud SQL regional (high availability) instance keeps a standby in a second zone and fails over automatically, with connections back in about 60 seconds. Read replicas do not fail over on their own. For a region outage, promote a cross-region replica, manually; replication is asynchronous, so recent writes can be lost. | TRUE | https://docs.cloud.google.com/sql/docs/mysql/high-availability | 2026-12-06 |

## Launch notes

- Game prices are monthly and scaled; their order follows the price pages. An Airflow environment bills all month; Workflows bills per step; an autoscaling reservation bills while the build runs; a 300-slot baseline bills every hour.
- Twist: the fuel file is always in by 4 am, so a fixed start with Workflows is enough. The level answer (an Airflow DAG) passes but is not par.
