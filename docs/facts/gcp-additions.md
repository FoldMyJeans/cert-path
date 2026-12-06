# Added incident facts (F68 on) for the PDE game

Checked on 2026-12-06. These back incident variants added after the full-course review: Spark serverless vs clusters, Dataform, Dataflow drain, late data, Spanner hotspots, VPC Service Controls.

| id | claim | verdict | source | checked |
|---|---|---|---|---|
| F68 | Managed Service for Apache Spark runs Spark serverless, billed for the job's run time, or on clusters you create, billed while they are up. Clusters can be created for a job and deleted after. | TRUE | https://docs.cloud.google.com/dataproc/docs/concepts/serverless-spark-compare | 2026-12-06 |
| F69 | Dataform develops and runs SQL workflows in BigQuery: SQL files declare dependencies, assertions test data quality, and code lives in Git with version control. | TRUE | https://docs.cloud.google.com/dataform/docs/overview | 2026-12-06 |
| F70 | Draining a streaming Dataflow job stops reading new data and finishes processing buffered data before it stops. Cancelling stops at once, and data in flight can be lost. | TRUE | https://docs.cloud.google.com/dataflow/docs/guides/stopping-a-pipeline | 2026-12-06 |
| F71 | In Beam, the watermark estimates when all data for a window has arrived. Allowed lateness keeps a window open for late data, which by default fires the window again. | TRUE | https://beam.apache.org/documentation/programming-guide/#watermarks-and-late-data | 2026-12-06 |
| F72 | Spanner splits rows by primary key range. A key that increases steadily, like a counter or timestamp, sends inserts to one split (a hotspot). Google suggests UUID version 4 or bit-reversed sequences. | TRUE | https://docs.cloud.google.com/spanner/docs/schema-design | 2026-12-06 |
| F73 | VPC Service Controls defines service perimeters around projects and services to reduce data exfiltration: data cannot be copied to resources outside the perimeter, even by authorized identities. | TRUE | https://docs.cloud.google.com/vpc-service-controls/docs/overview | 2026-12-06 |
