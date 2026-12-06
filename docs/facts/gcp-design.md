# GCP design facts (keys, sensitive data, migration, governance) for the PDE game

Checked against current Google Cloud docs on 2026-12-06. These rows back the Design unit (exam section 1), played last as the capstone. It also cites F34 (policy tags and masking).

2026 names: Knowledge Catalog (formerly Dataplex Universal Catalog), Sensitive Data Protection (formerly Cloud DLP). Policy tags and the Data Catalog Fine-Grained Reader role are not deprecated, even though Data Catalog search is moving to Knowledge Catalog.

| id | claim | verdict | source | checked |
|---|---|---|---|---|
| F56 | BigQuery encrypts all data at rest by default with Google-managed keys. With customer-managed encryption keys (CMEK) in Cloud KMS, the customer controls the key: rotation, disabling and destroying. A dataset can have a default CMEK key; data under a disabled key cannot be read. | TRUE | https://docs.cloud.google.com/bigquery/docs/customer-managed-encryption | 2026-12-06 |
| F57 | Cloud External Key Manager (Cloud EKM) uses keys whose material resides in a supported external key management partner and is never sent to Google. BigQuery supports Cloud EKM keys through CMEK. | TRUE | https://docs.cloud.google.com/kms/docs/compatible-services | 2026-12-06 |
| F58 | BigQuery does not support customer-supplied encryption keys (CSEK). CSEK is offered by Cloud Storage and Compute Engine (deprecated there), and is not a Cloud KMS feature. | TRUE | https://docs.cloud.google.com/bigquery/docs/customer-managed-encryption | 2026-12-06 |
| F59 | Sensitive Data Protection (formerly Cloud DLP) inspects data for infoTypes such as credit card numbers and de-identifies them. In free text, infoType transformations replace only the matched values, by masking, replacement or tokenization, and leave the rest of the text intact. | TRUE | https://docs.cloud.google.com/sensitive-data-protection/docs/inspect-sensitive-text-de-identify | 2026-12-06 |
| F60 | The Sensitive Data Protection discovery service profiles BigQuery tables and columns across an organization, folder or project, and reports where sensitive data is and its risk. | TRUE | https://docs.cloud.google.com/sensitive-data-protection/docs/data-profiles | 2026-12-06 |
| F61 | Google suggests Transfer Appliance when uploading over the network would take more than a week. At 100 Mbps, 300 TB takes about nine months to upload. | TRUE | https://docs.cloud.google.com/architecture/migration-to-google-cloud-transferring-your-large-datasets | 2026-12-06 |
| F62 | Storage Transfer Service moves data into Cloud Storage from on-premises storage (with agents) and from other clouds such as Amazon S3, once or on a recurring schedule, when bandwidth allows. | TRUE | https://cloud.google.com/storage-transfer/docs/transfer-options | 2026-12-06 |
| F63 | BigQuery Data Transfer Service runs scheduled, managed loads into BigQuery from sources such as Google Ads and YouTube, Cloud Storage and Amazon S3, and data warehouses such as Amazon Redshift and Teradata. | TRUE | https://docs.cloud.google.com/bigquery/docs/dts-introduction | 2026-12-06 |
| F64 | Datastream is serverless change data capture and replication. It reads MySQL binary logs, PostgreSQL logical decoding and Oracle logs, and can replicate changes directly into BigQuery. | TRUE | https://docs.cloud.google.com/datastream/docs/overview | 2026-12-06 |
| F65 | Database Migration Service migrates databases to Cloud SQL and AlloyDB with continuous replication, so the final cutover needs minimal downtime. | TRUE | https://docs.cloud.google.com/database-migration/docs | 2026-12-06 |
| F66 | Knowledge Catalog (formerly Dataplex Universal Catalog, renamed in 2026) provides search and discovery across projects, business glossaries, data profiling, data quality scans and data lineage. | TRUE | https://docs.cloud.google.com/dataplex/docs/introduction | 2026-12-06 |
| F67 | Data lineage records how data moves and is transformed between BigQuery tables and jobs. Data quality scans check data against rules on a schedule and can notify on failure. Data profiling reports statistics such as null percentage, uniqueness and value distributions. | TRUE | https://docs.cloud.google.com/knowledge-catalog/docs/about-data-lineage | 2026-12-06 |

## Launch notes

- Game prices are for the first month and scaled; their order follows the price pages.
- Twist: a 10 Gbps Cloud Interconnect is already live, so Storage Transfer Service moves 300 TB in about three days. Transfer Appliance (the level answer) passes but is not par.
