# Exam guide coverage

Generated from `src/content/coverage.ts`. Do not edit by hand: run `UPDATE_DOCS=1 npx vitest run coverage` after changing the map.

Objective labels are our own short names for the Professional Data Engineer exam guide v4.2 objectives. Unofficial, not affiliated with Google.

## 1. Designing data processing systems (about 22% of the exam, 5 of 20 levels)

- **1.1 Security and compliance**: Just enough access (Ingest), Two years, then gone (Store), Only your own parcels (Analyze), Whose keys? (Design), Numbers in the words (Design); incidents enc-residency; launch Ingest, Store, Analyze, Design
- **1.2 Reliability and fidelity**: What a repeat costs (Ingest), Undo (Maintain), Which table? (Design); incidents look-acid, orch-fusion; launch Ingest, Maintain, Design
- **1.3 Flexibility and portability**: Which table? (Design); incidents enc-residency; launch Design
- **1.4 Data migrations**: Moving in (Design); launch Design

## 2. Ingesting and processing the data (about 25% of the exam, 3 of 20 levels)

- **2.1 Planning pipelines**: Two apps, one queue (Ingest); incidents mig-cdc; launch Ingest
- **2.2 Building pipelines**: Two apps, one queue (Ingest), One dot per minute (Ingest), What a repeat costs (Ingest); incidents win-late, mig-kafka, mig-hadoop, orch-fusion; launch Ingest
- **2.3 Deploying and running pipelines**: One step after another (Maintain); incidents orch-dataform, cap-spark, orch-cicd; launch Maintain

## 3. Storing the data (about 20% of the exam, 5 of 20 levels)

- **3.1 Choosing storage**: Ten milliseconds (Store); incidents look-firestore, look-memorystore, look-alloydb; launch Store
- **3.2 Using a data warehouse**: Yesterday, not forever (Store), One truck, one day (Store); launch Store
- **3.3 Using a data lake**: Two years, then gone (Store); incidents sec-biglake, life-coldline; launch Store
- **3.4 Designing a data platform**: Which table? (Design); launch Design

## 4. Preparing and using data for analysis (about 15% of the exam, 3 of 20 levels)

- **4.1 Preparing data for visualization**: Same answer, all day (Analyze); launch Analyze
- **4.2 Preparing data for AI and ML**: Who will be late? (Analyze), Numbers in the words (Design); incidents ml-rag; launch Analyze, Design
- **4.3 Sharing data**: Only your own parcels (Analyze), Outside the walls (Analyze); launch Analyze

## 5. Maintaining and automating data workloads (about 18% of the exam, 4 of 20 levels)

- **5.1 Optimizing resources**: Yesterday, not forever (Store), One truck, one day (Store), Same answer, all day (Analyze), Slots for the deadline (Maintain); launch Store, Analyze, Maintain
- **5.2 Automation and repeatability**: One step after another (Maintain); launch Maintain
- **5.3 Organizing workloads by business need**: Slots for the deadline (Maintain); launch Maintain
- **5.4 Monitoring and troubleshooting**: Someone hears (Maintain); launch Maintain
- **5.5 Handling failures**: Undo (Maintain); launch Maintain
