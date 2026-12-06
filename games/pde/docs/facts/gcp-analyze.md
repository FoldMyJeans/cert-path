# GCP analysis facts (materialized views, access, BigQuery ML, sharing) for the PDE game

Checked against current Google Cloud docs on 2026-12-06. These rows back Unit 4, Analyze. Rows F1 to F14 are in gcp-ingest.md, F15 to F26 in gcp-store.md.

Verdict key: TRUE = holds as written. PARTLY = the core is right, a detail needed care (noted).

| id | claim | verdict | source | checked |
|---|---|---|---|---|
| F27 | A materialized view precomputes a query result and refreshes in the background, best effort within 5 to 30 minutes of a change. Queries still get current data: BigQuery combines the view with recent changes. Smart tuning sends matching base table queries to an incremental view. | PARTLY: with max_staleness set, results can be up to that stale | https://docs.cloud.google.com/bigquery/docs/materialized-views-intro | 2026-12-06 |
| F28 | Incremental materialized views support common aggregates and inner joins. Non-deterministic functions (CURRENT_DATE, RAND), window functions and UDFs are not allowed. Non-incremental views with max_staleness allow more SQL, with full refreshes and no smart tuning. | TRUE | https://docs.cloud.google.com/bigquery/docs/materialized-views-create | 2026-12-06 |
| F29 | A scheduled query runs on a schedule and can write its result to a table, which holds the last run's result. | TRUE (staleness between runs is reasoning, not a doc quote) | https://docs.cloud.google.com/bigquery/docs/scheduling-queries | 2026-12-06 |
| F30 | Cached query results are not billed. The cache is not used when a referenced table changed since the result was cached. | TRUE | https://docs.cloud.google.com/bigquery/docs/cached-results | 2026-12-06 |
| F31 | BI Engine is an in-memory reservation, $0.0416 per GiB-hour (US). With on-demand pricing, stages it serves bill 0 scanned bytes. Not available in Standard edition. Still offered in 2026. | TRUE | https://docs.cloud.google.com/bigquery/docs/bi-engine-intro | 2026-12-06 |
| F32 | A row access policy has a grantee list and a filter expression. Users not in any grantee list see no rows once a table has a policy. Up to 400 row access policies per table. | TRUE | https://docs.cloud.google.com/bigquery/docs/row-level-security-intro | 2026-12-06 |
| F33 | On tables with row access policies, materialized views and BI Engine give no speedup; queries run against the base tables. | TRUE | https://docs.cloud.google.com/bigquery/docs/using-row-level-security-with-features | 2026-12-06 |
| F34 | Column-level security: policy tags in taxonomies (Policy Tag Manager, still on the Data Catalog API); readers need Data Catalog Fine-Grained Reader. Dynamic data masking: SHA-256 hash, Nullify, Default masking value and others, for principals with BigQuery Masked Reader. | PARTLY: Data Catalog search moves to Knowledge Catalog; policy tags stay | https://docs.cloud.google.com/bigquery/docs/column-data-masking-intro | 2026-12-06 |
| F35 | An authorized view is granted access to the source dataset, so users query the view without access to the tables under it. An authorized dataset authorizes every view in one dataset. | TRUE | https://docs.cloud.google.com/bigquery/docs/authorized-views | 2026-12-06 |
| F36 | Data Studio data credentials: owner's credentials run every query as the owner; viewer's credentials run each query as the viewer, who needs their own access, so their row policies apply. Service account credentials also exist for BigQuery. | TRUE | https://docs.cloud.google.com/data-studio/data-credentials-article | 2026-12-06 |
| F37 | BigQuery ML: CREATE MODEL in SQL. Built-in models (linear and logistic regression, k-means, ARIMA_PLUS and others) train inside BigQuery; ML.EVALUATE, ML.PREDICT, ML.FORECAST. Boosted tree, random forest, DNN and AutoML train on Agent Platform. On-demand CREATE MODEL for built-in models: $312.50 per TiB (US multi-region), against $6.25 per TiB for queries. Models can be registered in Model Registry. | TRUE | https://docs.cloud.google.com/bigquery/docs/bqml-introduction | 2026-12-06 |
| F38 | Custom training on Agent Platform (serverless training or training clusters) runs your own code, TensorFlow or PyTorch, custom containers, GPUs or TPUs. | TRUE | https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/start/training-methods | 2026-12-06 |
| F39 | BigQuery sharing (formerly Analytics Hub) shares across organizations without copying data. Subscribers get a read-only linked dataset; the publisher pays storage, the subscriber pays its queries. Publishers can restrict egress (copy, clone, export, snapshot). Data clean rooms exist. | TRUE | https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction | 2026-12-06 |
| F40 | A table snapshot is a read-only, point-in-time copy. It is billed only for data not already charged to another table: rows later changed or deleted in the base table are billed to the snapshot. Snapshots can expire. Clones are writable; snapshots suit read-only copies. | TRUE | https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro | 2026-12-06 |

## The Analyze launch

- Par: an authorized view, filtered with SESSION_USER() against a table of shipper emails, over a materialized view, with viewer's credentials and a BigQuery ML model. $200 a month in game prices.
- The level 2 answer (row access policies) works but is not par here: F33 says row policies turn off the materialized view and BI Engine speedups, so every load reads the base table.
- Owner's credentials fail Theo for every access design (F36).
- Game prices are scaled; only their order matters. BI Engine at $760 is 25 GiB x $0.0416 x 730 hours. BigQuery ML at $80 is a monthly CREATE MODEL at $312.50 per TiB plus predictions.

## 2026 names used

BigQuery sharing (formerly Analytics Hub), Agent Platform (Gemini Enterprise Agent Platform, formerly Vertex AI), Data Studio (formerly Looker Studio), Knowledge Catalog (formerly Dataplex; Data Catalog search moves there), Model Registry.
