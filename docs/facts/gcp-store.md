# GCP storage facts (BigQuery layout, Bigtable, Spanner, Cloud SQL, Cloud Storage) for the PDE game

Checked against current Google Cloud docs on 2026-12-05. These rows back Unit 3, Store. Rows F1 to F14 are in gcp-ingest.md.

Verdict key: TRUE = holds as written. PARTLY = the core is right, a detail needed care (noted).

| id | claim | verdict | source | checked |
|---|---|---|---|---|
| F15 | A BigQuery table is partitioned on one column: a DATE, TIMESTAMP or DATETIME column, ingestion time, or integer ranges. A table holds at most 10,000 partitions. | TRUE | https://docs.cloud.google.com/bigquery/docs/partitioned-tables | 2026-12-05 |
| F16 | A filter on the partition column prunes partitions, so the query reads and bills less. With require partition filter set, a query without that filter fails. Results served from the query cache are not billed. | TRUE (cache: https://docs.cloud.google.com/bigquery/docs/cached-results) | https://docs.cloud.google.com/bigquery/docs/querying-partitioned-tables | 2026-12-05 |
| F17 | Clustering sorts storage blocks by up to four columns, in the order given, and works with partitioning. Block pruning happens while a query runs. | TRUE | https://docs.cloud.google.com/bigquery/docs/clustered-tables | 2026-12-05 |
| F18 | LIMIT does not reduce the bytes read on a table that is not clustered. Google suggests clustering instead of partitioning when partitions would hold under about 10 GB each. A dry run on a clustered table gives an upper bound; partitioning gives a firm (Google: strict) estimate before the query runs. | TRUE | https://docs.cloud.google.com/bigquery/docs/best-practices-costs | 2026-12-05 |
| F19 | Partition expiration deletes each partition when it reaches the set age. Table expiration deletes the whole table and takes precedence. A dataset default table expiration applies to tables created after it is set. Partition expiration works on time-unit and ingestion-time partitions; integer-range tables do not support it. | TRUE | https://docs.cloud.google.com/bigquery/docs/managing-partitioned-tables | 2026-12-05 |
| F20 | A table or partition left unmodified for 90 consecutive days is billed at the long-term rate, about half the active rate (exactly half in the US multi-region), automatically and with the same performance. Modifying it starts the 90 days again. | PARTLY: "about half" varies by region | https://cloud.google.com/bigquery/pricing#storage | 2026-12-05 |
| F21 | Bigtable is a NoSQL wide-column database with low latency at high throughput. The row key is its only built-in index (secondary indexes exist through continuous materialized views). Changes are atomic per row; its SQL is read only with no joins. Adding nodes adds capacity. | PARTLY: GoogleSQL for Bigtable is SELECT only | https://docs.cloud.google.com/bigtable/docs/overview | 2026-12-05 |
| F22 | Bigtable stores rows sorted by row key. A key that starts with a timestamp sends new writes to one node (a hotspot); put an id first. | TRUE | https://docs.cloud.google.com/bigtable/docs/schema-design | 2026-12-05 |
| F23 | Spanner is a relational database with strongly consistent transactions that scales horizontally, in one region or across several. | TRUE | https://docs.cloud.google.com/spanner/docs/instance-configurations | 2026-12-05 |
| F24 | Cloud SQL runs managed MySQL, PostgreSQL and SQL Server for transactional apps; it scales up the machine and adds read replicas, with an optional HA standby. BigQuery is for analytics, not row by row transactions. | TRUE | https://docs.cloud.google.com/sql/docs/introduction | 2026-12-05 |
| F25 | Cloud Storage minimum storage durations: Nearline 30 days, Coldline 90, Archive 365; deleting sooner is charged as if kept. Colder classes cost less to store and more to read; reads are still immediate. Guidance: Nearline about monthly, Coldline about quarterly, Archive under once a year. | TRUE | https://docs.cloud.google.com/storage/docs/storage-classes | 2026-12-05 |
| F26 | Object Lifecycle Management rules can delete objects or change their storage class, with conditions such as age (counted from when the object was created). | TRUE | https://docs.cloud.google.com/storage/docs/lifecycle | 2026-12-05 |

## Review notes

- Nearline beats Coldline for files deleted early only below about 36 days (45 days in Nearline costs more than Coldline billed for 90), so the Nearline incident uses 30 days.
- LIMIT can cut bytes on a clustered table; the game says "on a table that is not clustered".
- Bigtable latest-scan reads use a reversed timestamp after the id, so the newest scan sorts first.

## Prices used to order the Launch bills

List prices, checked 2026-12-05. The game scales them for Morris; only their order matters.

- BigQuery, US multi-region: active logical storage $0.02 per GiB a month, long-term $0.01, on-demand queries $6.25 per TiB.
- Cloud Storage, us-central1: Standard $0.020 per GB a month, Nearline $0.010, Coldline $0.004, Archive $0.0012.
- So a year of data nobody reads costs less in Coldline than in BigQuery's long-term rate. That is why the Store launch par moves year two to Coldline once reports read only 12 months.
