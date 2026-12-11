# Unknown terms, round 2, p3 (Sam)

Each row: the term, where I first met it (screen), whether it was explained later and where. "Explained" means the game defined or showed it, not just used it. Entry numbers refer to notes.md.

## Intro and tutorial (entries 2-33)

| Term | Where first met | Explained later? | Where / note |
|---|---|---|---|
| cases the model never saw | Intro 4 of 5, "What you will do" (entry 5) | Yes | Tutorial 4 of 6, the holdout/test set card (entry 26) |
| the machine / "Hand it to the machine" | Tutorial 2 of 6, "Your rule" button (entry 19) | Yes | Tutorial 2 of 6 "Your line is a model" and 3 of 6 "The machine" (entries 21, 22) |
| LABEL (table header, "late? LABEL") | Tutorial 3 of 6, the 10,000-parcel table (entry 22) | Yes | Tutorial 3 of 6, "What you just saw": the label (entry 23) |
| training | Tutorial 3 of 6, "Training on the 10,000 past parcels" (entry 22) | Yes | Tutorial 3 of 6, "What you just saw" (entry 23) |
| features | Tutorial 3 of 6 "What you just saw" (entry 23) | Yes, same card | Columns it reads are features |
| example | Tutorial 3 of 6 "What you just saw" (entry 23) | Yes, same card | Each past parcel is an example |
| overfitting | Tutorial 4 of 6, Monday reveal (entry 26) | Yes, same card | "The intern's rule fitted them so tightly it failed on new ones. That is overfitting." |
| training data | Tutorial 4 of 6, Monday reveal (entry 26) | Yes, same card | "The 8 past parcels both rules learned from are the training data." |
| holdout / test set | Tutorial 4 of 6, Monday reveal (entry 26) | Yes, same card | "parcels kept out of training to test a rule before it ships, also called a test set" |
| prediction | Tutorial 4 of 6, Monday reveal (entry 26) | Yes, same card | "Each answer a rule gives for a new parcel is a prediction." |
| 99% (on a notebook claim) | Tutorial 5 of 6, Tycho Freight (entry 29) | Yes, in Unit 2 Level 1 | "99%" is explained as a leakage trap (Unit 2 Level 1, entries 75-78) |
| 100 milliseconds (answer time) | Tutorial 5 of 6, Tycho Bank (entry 30) | Partly | Plain speed; "tightest clock in the course" line at the Care quick check (entry 31); used again in Unit 4 Level 1 |
| triage queue | Tutorial 5 of 6, Tycho Care (entry 31) | Partly | Explained by context in Unit 6 Level 2 ("sorts clinic messages into urgent and routine") |
| SQL | Tutorial 6 of 6, "Your first models" (entry 33) | Partly | Used in Unit 2 Level 3 and Unit 3 Level 2; no definition card seen by Sam. A learner with no coding will be stuck without it. |
| ready made Google model | Tutorial 6 of 6, "Your first models" (entry 33) | Partly | Unit 1 Launch and AutoML-type choices explain it by example |
| Vertex AI / Agent Platform (rename note) | Tutorial 6 of 6, "A note on names" (entry 33) | Partly | Link labels say "(it uses the old name, Vertex AI)" (Unit 3 Level 8, Unit 4, Unit 5); Sam still did not get a definition card. |
| experiments | Tutorial 6 of 6, "The data" unit line (entry 33) | Partly | Shows up in Unit 2 Level 6 as "Experiments on Agent Platform"; no card seen |
| cleaning / splitting (the data) | Tutorial 6 of 6, "The data" unit line (entry 33) | Yes | Unit 2 Level 1-2 (leakage, random split, split by date) |
| drift | Tutorial 6 of 6, "Watching" unit line (entry 33) | Yes | Unit 5 Level 5 (drift score, drift trigger); Unit 6 Level 1 "Skew and drift" card (entries 184-186) |
| unfair results | Tutorial 6 of 6, "Watching" unit line (entry 33) | Yes | Unit 6 Level 3 (slices, floor per slice; entries 193-197) |
| retraining | Tutorial 6 of 6, "Pipelines" unit line (entry 33) | Yes | Unit 5 Level 5 ("Retraining on its own is CT") and Level 6 |
| releases / pipeline | Tutorial 6 of 6, "Pipelines" unit line (entry 33) | Yes | Unit 5 Level 1 (Agent Platform Pipelines) and the "pipeline" definition in Unit 5 Launch |
| serving (as a unit name) | Tutorial 6 of 6 (entry 33) | Yes | Unit line "Putting models where people use them"; Unit 4 Level 1 "100 milliseconds" |

## Unit 1: First models (entries 34-74)

| Term | Where first met | Explained later? | Where / note |
|---|---|---|---|
| confusion table, precision, recall | Unit 1 Level 2 Try it (entry 41) | Yes | "What is recall?" card; clue and Done |
| threshold | Unit 1 Level 2 Try it (entry 42) | Yes | Same screen, moving the threshold |
| features | Unit 1 Level 3 (entry 51) | Yes | Level 3 clue |
| Gemini, large language model | Unit 1 Level 5 "The assistant" (entry 61) | Yes | Level 5 cards |
| grounding | Unit 1 Level 5 Try it (entry 64) | Yes | Level 5 Done |
| cost levers | Unit 1 Level 6 (entry 69) | Yes | The sort in Level 6 |

## Unit 2: The data (entries 75-97b)

| Term | Where first met | Explained later? | Where / note |
|---|---|---|---|
| leakage | Unit 2 Level 1 Try it (entry 76) | Yes | Level 1 clue and Done |
| validation set, test set | Unit 2 Level 2 (entries 79-80) | Yes | Level 2 Done |
| random split, split by date | Unit 2 Level 2 Try it (entry 79) | Yes | Same screen |
| BigQuery, Dataflow, Spark, pandas | Unit 2 Level 3 (entry 83) | Partly | Named in one line each; no card seen |
| notebook, kernel | Unit 2 Level 3 Try it (entry 83) | Partly | Named; not defined by a card |
| Sensitive Data Protection, policy tags, CMEK, tokenization, hash | Unit 2 Level 4 (entries 86-88) | Yes | Level 4 Done |
| IAM, service account | Unit 2 Level 5 (entry 91) | Partly | Named |
| Colab Enterprise, Workbench, idle shutdown | Unit 2 Level 5 (entry 91) | Partly | Named |
| Compute Engine, Standard VMs | Unit 2 Launch 2 (entry 97b) | No | Not explained as far as Sam saw |
| Spot VMs, preemption, checkpoint | Unit 2 Launch 2 event (entry 97b) | Partly | Event text explains it by its effect |
| upsampling, class weights | Unit 2 Level 6 (entries 93-95) | Yes | Level 6 Done |
| false positive | Unit 2 Level 6 (entry 93) | Yes | First card |
| ML Metadata, lineage, Experiments | Unit 2 Level 6 (entry 94) | Partly | Named |

## Unit 3: Bigger models (entries 98-133)

| Term | Where first met | Explained later? | Where / note |
|---|---|---|---|
| linear and logistic regression, k-means, boosted trees, deep network | Unit 3 Level 1 (entry 100) | Yes | Level 1 Done |
| epoch, training loss, validation loss | Unit 3 Level 2 (entry 104) | Yes | Level 2 |
| overfitting, underfitting, early stopping | Unit 3 Level 2 (entry 104) | Yes | Level 2 |
| hyperparameter, grid search, tuning job, Vizier, Bayesian optimization | Unit 3 Level 3 (entry 108) | Yes | Level 3 Done |
| learning rate, batch size | Unit 3 Level 3 (entry 108) | Partly | Named |
| GPU, TPU slice | Unit 3 Level 4 and 6 (entries 111-120) | Yes | Level 6 Done |
| JAX, PyTorch, scikit-learn | Unit 3 Level 4 (entry 111) | Partly | Named |
| container, custom container, Artifact Registry, Dockerfile | Unit 3 Level 5 (entries 115-117) | Yes | Level 5 Done |
| TFRecord, prefetch, par | Unit 3 Levels 5 and 7 | Partly | Named |
| Kubeflow, GKE | Unit 3 Level 5 (entry 117) | Partly | Named |
| data parallel, model parallel | Unit 3 Level 7 (entry 124) | Yes | Level 7 |
| dropout, regularize | Unit 3 Level 7 (entry 125) | Partly | Named |
| ARIMA_PLUS, Streaming | Unit 3 Level 6 (entry 120) | Partly | Named |
| PEFT, adapter tuning, supervised tuning, labeled examples | Unit 3 Level 8 (entry 128) | Yes | Level 8 Done |
| Gemini, prompt, quota | Unit 3 Level 8 (entries 127-128) | Yes | Level 8 |
| Model Registry, alias, champion, version | Unit 3 Launch 3 (entries 131-132) | Yes | Launch and later Unit 4 Level 3 |

## Unit 4: Serving (entries 134-159)

| Term | Where first met | Explained later? | Where / note |
|---|---|---|---|
| endpoint, online endpoint, batch job, route | Unit 4 Levels 1-2 (entries 134-138) | Yes | Level 1 and 2 Done |
| health check, predict route, serving container | Unit 4 Level 2 (entries 137-138) | Yes | Level 2 |
| XGBoost, custom inference routine | Unit 4 Level 2 (entry 138) | Partly | Named |
| Replica, autoscaling, canary, A/B test, shadow, traffic split | Unit 4 Levels 3-6 (entries 140-152) | Yes | Level 6 Done (autoscaling); A/B in Unit 5 Level 4 |
| Private Service Connect, internal IP, Cloud Run | Unit 4 Level 3 (entry 140) | Partly | Named |
| Quantization, distillation | Unit 4 Level 7 (entries 155-156) | Yes | Level 7 |
| GPU replicas, bigger machine | Unit 4 Level 4 (entry 144) | Partly | Named |
| Feature Store, feature table | Unit 4 Level 5 (entry 148) | Yes | Level 5 Done; Unit 5 Level 4 card |
| pharmacist analogy (Replica) | Unit 4 Level 5 (entry 148) | Yes | Analogy |
| RAG, grounding | Unit 4 Level 6 (entry 151) | Yes | Level 6 Done |

## Unit 5: Pipelines (entries 160-183)

| Term | Where first met | Explained later? | Where / note |
|---|---|---|---|
| Agent Platform Pipelines, Kubeflow Pipelines SDK | Unit 5 Level 1 (entries 160-161) | Yes | Level 1 Done |
| DAG, Managed Service for Apache Airflow | Unit 5 Level 2 (entry 163) | Partly | Named; Airflow option cost on Launch 5 |
| execution caching, enable_caching=False | Unit 5 Level 2 (entry 164) | Yes | Level 2 Done |
| component, Ray cluster, Template Gallery | Unit 5 Level 2 and Launch 5 | Partly | Named |
| data validation, schema | Unit 5 Level 3 (entries 166-169) | Yes | Level 3 Done |
| evaluation gate, model version | Unit 5 Level 3 (entries 167-169) | Yes | Level 3 Done |
| A/B test, traffic split | Unit 5 Level 4 (entry 170) | Yes | Incident Done line |
| Feature table, Feature Store, shared preprocessing code | Unit 5 Level 4 (entry 171) | Yes | "New on this page" cards |
| point-in-time, online lookup | Unit 5 Level 4 (entry 171) | Partly | Named in the Try-it; Unit 6 Level 1 card |
| drift score, CT (continuous training), drift trigger | Unit 5 Level 5 (entries 174-175) | Partly | CT spelled out in the same paragraph |
| quality trigger, drift trigger, schedule trigger | Unit 5 Level 5 (entry 174) | Yes | Analogy cards on the page |
| label | Unit 5 Level 5 Try it (entry 175) | Partly | Shown in tables |
| threshold (drift) | Unit 5 Level 5 (entry 175) | Partly | Named |
| CI, CD, Cloud Build trigger, Artifact Registry | Unit 5 Level 6 (entries 178-182) | Yes | Level 6 Done |
| Pub/Sub | Unit 5 Launch 5 (entry 183) | Yes | "like a post office" card |
| LABEL (column header in Unit 6 incident) | Unit 5 Level 6 incident (entry 179) | Partly | Shown as "returned? LABEL" in a table |

## Unit 6: Watching (entries 184-197)

| Term | Where first met | Explained later? | Where / note |
|---|---|---|---|
| point-in-time lookup | Unit 6 Level 1 incident (entry 185) | Yes | "New on this page" card (newspaper analogy) |
| feature table | Unit 6 Level 1 incident (entry 185) | Yes | Ledger card |
| skew, drift | Unit 6 Level 1 (entries 184-188) | Yes | Class-heights analogy and T/F |
| Model Monitoring | Unit 6 Level 1 (entry 184) | Yes | Weather-station card |
| label tracking, recall, scheduled retrain | Unit 6 Level 1 (entry 186) | Yes | Done card |
| Data drift, concept drift | Unit 6 Level 2 (entries 189-190) | Yes | Crowd analogy and the Try-it card |
| alert threshold | Unit 6 Level 2 (entry 189) | Yes | Smoke-alarm card |
| Retrain on new labels | Unit 6 Level 2 (entry 189) | Yes | Textbook card |
| dropping columns | Unit 6 Level 3 (entry 193) | Yes | Grading-essays card |
| slice, drift watch on a column | Unit 6 Level 3 (entry 195) | Yes | School-report and bus cards |
| 0.82 trigger, 0.85 floor | Unit 6 Levels 2-3 | Partly | Named in the Done cards |
| precision | Unit 6 Level 3 incident (entry 194) | Partly | A Terms button shows it |

## Still open

- Not defined in any card Sam saw: Compute Engine, Standard VMs, Cloud Run (beyond one line), Ray cluster, Kubeflow (beyond one line), notebook, Dataflow, Spark, SQL, experiments.
- Not reached: Unit 6 Levels 4-6 and Launch 6 terms, and the ending.
