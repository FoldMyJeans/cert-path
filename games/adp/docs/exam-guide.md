# Google Cloud Associate Data Practitioner: official exam guide (checked 2026-12-06)

## 1. Sources, version, date checked

- **Date checked:** 2026-12-06
- **Certification page read:** https://cloud.google.com/learn/certification/data-practitioner (also the `?hl=en`, `?hl=ja`, `?hl=de`, `?hl=fr`, `?hl=pt-BR` variants)
- **Exam guide linked from that page, the one read and transcribed below:**
  https://services.google.com/fh/files/misc/v1.0_associate_data_practitioner_exam_guide_english.pdf
  - Version: **v1.0**. The version appears only in the file name. The PDF has no printed date or revision number.
  - PDF title metadata: "Associate Data Practitioner Exam Guide | English". It has 3 pages and was produced by "Skia/PDF m133 Google Docs Renderer", which suggests an export from about Feb to Mar 2025. The server sends no Last-Modified header.
- **Is there a newer version?** No. Every language variant of the certification page still links to v1.0.
  - Tried and got 404: `v1.1_`, `v1.2_`, `v2.0_`, `v2_`, `v1_1_` with `..._associate_data_practitioner_exam_guide_english.pdf`.
  - **Stray older copy:** `https://services.google.com/fh/files/misc/associate_data_practitioner_exam_guide_english.pdf` (no version prefix) returns 200. Search engines surface it, but the cert page does not link to it. It was rendered with Skia m130, so it is **older** (about late 2024, the beta era). It differs from v1.0 in two ways:
    - 1.2's storage list ends "... Firestore, Bigtable, Spanner, AlloyDB)". v1.0 drops AlloyDB.
    - It wrongly labels the last objective "4.2 Apply security measures..." where v1.0 has 4.4.
    - Use v1.0.
  - Japanese guide, linked from `?hl=ja`: https://services.google.com/fh/files/misc/associate_data_practitioner_exam_guide_japanese.pdf
- **Pending refresh notice:** The **German and French** versions of the cert page carry a banner that the English page no longer shows.
  - DE: "Diese Prüfung wird demnächst aktualisiert, um die kürzlich am Branding vorgenommenen Änderungen zu berücksichtigen."
  - FR: "Cet examen sera bientôt mis à jour pour refléter les changements récents apportés au branding."
  - Both say the exam will soon be updated to reflect recent branding changes.
  - So Google has flagged a rename refresh, but as of 2026-12-06 no v1.1 is published and the official guide still uses the old product names.

## 2. Exam facts (from the official certification page)

| Item | Value |
|---|---|
| Length | 2 hours |
| Number / format of questions | 50-60 multiple choice and multiple select questions |
| Registration fee | $125 (plus tax where applicable) |
| Languages | English, Japanese |
| Delivery | (a) online-proctored from a remote location, or (b) onsite-proctored at a testing center (Pearson VUE) |
| Prerequisites | None |
| Recommended experience | 6+ months of experience working with data on Google Cloud ("6+ months hands-on experience with Google Cloud") |
| Renewal | Can renew within the renewal eligibility period (see Renewal FAQs) |
| Role description | "The Associate Data Practitioner secures and manages data on Google Cloud. This individual has experience using Google Cloud data services for tasks like data ingestion, transformation, pipeline management, analysis, machine learning, and visualization. Candidates have a basic understanding of cloud computing concepts like infrastructure as a service (IaaS), platform as a service (PaaS), and software as a service (SaaS)." |
| Assesses ability to | Prepare and ingest data; Analyze and present data; Orchestrate data pipelines; Manage data |

The page also links these official resources:
- Training path: https://www.cloudskillsboost.google/paths/1336, which now redirects to https://www.skills.google/paths/1336
- Partner path: https://partner.cloudskillsboost.google/paths/1337
- Sample questions: a Google Form (not copied here)

## 3. Official outline, verbatim from v1.0

Nesting follows the PDF: "-" is a bullet and an indented "-" is a sub-bullet. The wording is exact, but line wraps are joined.

### Section 1: Data Preparation and Ingestion (~30% of the exam)

**1.1 Prepare and process data. Considerations include:**
- Differentiate between different data manipulation methodologies (e.g., ETL, ELT, ETLT)
- Choose the appropriate data transfer tool (e.g., Storage Transfer Service, Transfer Appliance)
- Assess data quality
- Conduct data cleaning (e.g., Cloud Data Fusion, BigQuery, SQL, Dataflow)

**1.2 Extract and load data into appropriate Google Cloud storage systems. Considerations include:**
- Distinguish the format of the data (e.g., CSV, JSON, Apache Parquet, Apache Avro, structured database tables)
- Choose the appropriate extraction tool (e.g., Dataflow, BigQuery Data Transfer Service, Database Migration Service, Cloud Data Fusion)
- Select the appropriate storage solution (e.g., Cloud Storage, BigQuery, Cloud SQL, Firestore, Bigtable, Spanner)
  - Choose the appropriate data storage location type (e.g., regional, dual-regional, multi-regional, zonal)
  - Classify use cases into having structured, unstructured, or semi-structured data requirements
- Load data into Google Cloud storage systems using the appropriate tool (e.g., gcloud and BQ CLI, Storage Transfer Service, BigQuery Data Transfer Service, client libraries)

### Section 2: Data Analysis and Presentation (~27% of the exam)

**2.1 Identify data trends, patterns, and insights by using BigQuery and Jupyter notebooks. Considerations include:**
- Define and execute SQL queries in BigQuery to generate reports and extract key insights
- Use Jupyter notebooks to analyze and visualize data (e.g., Colab Enterprise)
- Analyze data to answer business questions

**2.2 Visualize data and create dashboards in Looker given business requirements. Considerations include:**
- Create, modify, and share dashboards to answer business questions
- Compare Looker and Looker Studio for different analytics use cases
- Manipulate simple LookML parameters to modify a data model

**2.3 Define, train, evaluate, and use ML models. Considerations include:**
- Identify ML use cases for developing models by using BigQuery ML and AutoML
- Use pretrained Google large language models (LLMs) using remote connection in BigQuery
- Plan a standard ML project (e.g., data collection, model training, model evaluation, prediction)
- Execute SQL to create, train, and evaluate models using BigQuery ML
- Perform inference using BigQuery ML models
- Organize models in Model Registry

### Section 3: Data Pipeline Orchestration (~18% of the exam)

**3.1 Design and implement simple data pipelines. Considerations include:**
- Select a data transformation tool (e.g., Dataproc, Dataflow, Cloud Data Fusion, Cloud Composer, Dataform) based on business requirements
- Evaluate use cases for ELT and ETL
- Choose products required to implement basic transformation pipelines

**3.2 Schedule, automate, and monitor basic data processing tasks. Considerations include:**
- Create and manage scheduled queries (e.g., BigQuery, Cloud Scheduler, Cloud Composer)
- Monitor Dataflow pipeline progress using the Dataflow job UI
- Review and analyze logs in Cloud Logging and Cloud Monitoring
- Select a data orchestration solution (e.g., Cloud Composer, scheduled queries, Dataproc Workflow Templates, Workflows) based on business requirements
- Identify use cases for event-driven data ingestion from Pub/Sub to BigQuery
- Use Eventarc triggers in event-driven pipelines (Dataform, Dataflow, Cloud Functions, Cloud Run, Cloud Composer)

### Section 4: Data Management (~25% of the exam)

**4.1 Configure access control and governance. Considerations include:**
- Establish the principles of least privileged access by using Identity and Access Management (IAM)
  - Differentiate between basic roles, predefined roles, and permissions for data services (e.g., BigQuery, Cloud Storage)
- Compare methods of access control for Cloud Storage (e.g., public or private access, uniform access)
- Determine when to share data using Analytics Hub

**4.2 Configure lifecycle management. Considerations include:**
- Determine the appropriate Cloud Storage classes based on the frequency of data access and retention requirements
- Configure rules to delete objects after a specified period to automatically remove unnecessary data and reduce storage expenses (e.g., BigQuery, Cloud Storage)
- Evaluate Google Cloud services for archiving data given business requirements

**4.3 Identify high availability and disaster recovery strategies for data in Cloud Storage and Cloud SQL. Considerations include:**
- Compare backup and recovery solutions offered as Google-managed services
- Determine when to use replication
- Distinguish between primary and secondary data storage location type (e.g., regions, dual-regions, multi-regions, zones) for data redundancy

**4.4 Apply security measures and ensure compliance with data privacy regulations. Considerations include:**
- Identify use cases for customer-managed encryption keys (CMEK), customer-supplied encryption keys (CSEK), and Google-managed encryption keys (GMEK)
- Understand the role of Cloud Key Management Service (Cloud KMS) to manage encryption keys
- Identify the difference between encryption in transit and encryption at rest

The weights total 100% (30 + 27 + 18 + 25). The outline has 11 objectives in 4 sections.

## 4. Google product names in the v1.0 guide (de-duplicated, spelled as in the guide)

Listed in order of first appearance:

1. Google Cloud
2. Storage Transfer Service
3. Transfer Appliance
4. Cloud Data Fusion
5. BigQuery
6. Dataflow
7. BigQuery Data Transfer Service
8. Database Migration Service
9. Cloud Storage
10. Cloud SQL
11. Firestore
12. Bigtable
13. Spanner
14. gcloud (CLI)
15. BQ CLI
16. Colab Enterprise
17. Looker
18. Looker Studio
19. LookML
20. BigQuery ML
21. AutoML
22. Model Registry
23. Dataproc
24. Cloud Composer
25. Dataform
26. Cloud Scheduler
27. Dataflow job UI
28. Cloud Logging
29. Cloud Monitoring
30. Dataproc Workflow Templates
31. Workflows
32. Pub/Sub
33. Eventarc
34. Cloud Functions
35. Cloud Run
36. Identity and Access Management (IAM)
37. Analytics Hub
38. Cloud Key Management Service (Cloud KMS)

Other terms in the guide:
- Not Google products: Jupyter notebooks, Apache Parquet, Apache Avro, CSV, JSON, SQL.
- Features, not products: scheduled queries, client libraries, Google-managed encryption keys (GMEK), CMEK, CSEK.
- The older unversioned PDF also names AlloyDB. v1.0 does not.

## 5. Product renames since the guide (confirmed on Google pages)

The guide still uses the old names. Each rename below is confirmed on a Google page.

| Name in guide | Current name | Effective | Google source |
|---|---|---|---|
| Looker Studio | **Data Studio** ("Looker Studio is now called Data Studio." The domain moves to datastudio.google.com.) | Apr 22, 2026 | https://docs.cloud.google.com/bigquery/docs/release-notes ; https://docs.cloud.google.com/data-studio/welcome ("In April 2026, the Looker Studio product name returned to its original name: Data Studio.") |
| Dataproc (incl. "Dataproc Workflow Templates") | **Managed Service for Apache Spark** ("Dataproc is now called Managed Service for Apache Spark." The API, client library, CLI and IAM names are unchanged.) | Apr 22, 2026 | https://docs.cloud.google.com/bigquery/docs/release-notes ; the Dataproc release notes page is now titled "Managed Service for Apache Spark release notes" (https://docs.cloud.google.com/dataproc/docs/release-notes) |
| Cloud Composer | **Managed Service for Apache Airflow** ("Cloud Composer is now called Managed Service for Apache Airflow.") | Apr 24, 2026 | https://docs.cloud.google.com/dataform/docs/release-notes |
| Model Registry (Vertex AI Model Registry) | **Model Registry on Gemini Enterprise Agent Platform** ("Vertex AI is now called Gemini Enterprise Agent Platform.") | Apr 24, 2026 | https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes ; https://docs.cloud.google.com/dataform/docs/release-notes |
| AutoML (Vertex AI AutoML) | **AutoML on Gemini Enterprise Agent Platform** | 2026 | https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes |
| Colab Enterprise | **Gemini Enterprise Agent Platform Colab Enterprise**. The short name "Colab Enterprise" is still in use, e.g. the "Colab Enterprise release notes" page title. | 2026 | same name-changes page |
| Analytics Hub | **BigQuery sharing** ("BigQuery sharing (formerly Analytics Hub)") | console May 6, 2025 | https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction ; BigQuery release notes |
| Cloud Functions | **Cloud Run functions** (the comparison table lists "Former product name: Cloud Functions (2nd gen)"; 1st gen is "formerly known as Cloud Functions (1st gen)") | 2024 | https://docs.cloud.google.com/functions/1stgendocs/concepts/version-comparison |
| (training) Google Cloud Skills Boost | **Google Skills**. cloudskillsboost.google/paths/1336 now 308-redirects to skills.google/paths/1336, titled "Associate Data Practitioner Certification \| Google Skills". | by 2026-12 | https://www.skills.google/paths/1336 |

These renames are not in the guide's product list but are relevant to study material:
- Dataplex Universal Catalog is now **Knowledge Catalog** (Apr 22, 2026).
- BigLake is now **Google Cloud Lakehouse** (Apr 22, 2026).
- Cloud Storage "Anywhere Cache" is now **Rapid Cache** (Mar 24, 2026).
- Sources: the BigQuery and Cloud Storage release notes.

These products in the guide have **not** been renamed as of 2026-12-06, judging by their release-notes page titles and a scan for rename notices:
- Dataflow, Cloud Data Fusion, Dataform, Pub/Sub, Eventarc, Cloud Run, Cloud SQL, Spanner, Bigtable, Firestore, Storage Transfer Service, Cloud KMS, Looker, BigQuery

The BigQuery release notes do record feature-level renames:
- "BigQuery workflows" are now "BigQuery pipelines".
- The legacy tabledata.insertAll method is now "Storage Write API (REST)" (Jul 27, 2026).

Gemini in BigQuery and BigQuery Studio do not appear in the v1.0 guide.
