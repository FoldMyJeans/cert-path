# Unknown terms, Sam's playtest (p3)

Sam: 38, project manager, no ML or code background. This file lists every term she met before the game explained it, where she met it, and whether it was explained later. "Before" means on the screen where she first saw it, with no definition on that screen. Terms are grouped by when Sam first met them.

Key: **Later: yes** = explained on a later screen or in a reveal. **Later: partly** = explained only in a reveal after she had already guessed, or only in a term button she did not open. **Later: no** = never explained in a way Sam could use.

## Tutorial and the first unit

| Term | Where first met | Before explained? | Later |
|---|---|---|---|
| model | Tour step 3 "The machine" (defined as "a rule that predicts the next one") | Defined on the same screen, one sentence | yes |
| training | Tour step 3 | Defined on the same screen | yes |
| features | Tour step 2 and 3 | Used before defined on the first screen; defined in the tour | yes |
| label | Unit 1 Level 1 Try it | Used before defined; reveal explains "the answer you want to predict" | yes |
| overfitting | Tour step 4 "Which rule ships" | Used in the card; the trap is explained in the same card | yes |
| test set / holdout | Unit 1 Level 1 intro | Two names shown for one thing; Sam asked which | partly (not reconciled on the same screen) |
| confusion matrix | Unit 1 Level 2 Try it | Shown as a grid with no name in text first | partly |
| threshold | Unit 1 Level 2 Try it | Slider label is clear; reveal says "the threshold, also called the threshold" (copy bug) | yes |
| recall, precision | Unit 1 Level 2 Try it | Used as bars with no definition on first screen | yes (reveal) |
| TRANSFORM clause | Unit 1 Level 3 Try it | Dense paragraph, no definition before | yes (glossary card "like a recipe card") |
| training-serving skew | Unit 1 Level 3 Try it | Used before defined | yes (reveal) |
| one hot encoding, scaled, mean 0, spread, edges, bands | Unit 1 Level 3 Try it | Used without definition | partly (table shows values, no definition) |
| Agent Platform (formerly Vertex AI) | Unit 1 Level 4 intro | Two names for one product; the video link uses the old name | partly |
| AutoML | Unit 1 Level 4 Try it | Used as a choice before defined | yes (reveal) |
| prebuilt API, custom training | Unit 1 Level 4 Try it | Used before defined | yes (why-not) |
| generative assistant, grounding | Unit 1 Level 5 | Used before defined | yes (reveal "ground vs tune") |
| supervised tuning, LoRA, parameter-efficient | Unit 1 Level 5 and Unit 3 | Used without definition | partly |
| cost levers, tokens | Unit 1 Level 6 | "token" used without first definition | yes (level reveal) |

## Data and features (Unit 2)

| Term | Where first met | Before explained? | Later |
|---|---|---|---|
| class weights | Unit 2 Level 2 Find the clue and Done | Used with no definition | no (Sam noted "unexplained class weights") |
| SELECT * | Unit 2 Level 3 | Used without definition | partly |
| Spark | Unit 2 Level 3 Try it | Used without definition | partly (Sam noted "Spark not explained before the exam") |
| batch vs streams | Unit 2 Level 3 | Used without definition | partly |
| BigQuery query, scheduled query | Unit 2 Level 3 | Used with a click target, no definition | partly |
| Cloud Storage | Unit 2 Launch | Used without definition | partly |
| Known at pickup, point-in-time lookup | Unit 2 Launch and Unit 5 | Used as a choice | yes (reveal) |

## Training and tuning (Unit 3)

| Term | Where first met | Before explained? | Later |
|---|---|---|---|
| loss by epoch, epoch | Unit 3 Level 2 Try it | Used without definition | partly |
| overfit / underfit, regularize | Unit 3 Level 2 | Used without definition | partly |
| Bayesian optimization | Unit 3 Level 3 | Used without definition | partly |
| hyperparameter tuning trials | Unit 3 Level 3 | Used without definition | partly |
| container image, Dockerfile, Artifact Registry | Unit 3 Level 5 | Used without definition | partly |
| GPU, TPU, TPU slice | Unit 3 Level 6 | Used as a choice; reveal explains | yes (reveal) |
| TFRecord, shards | Unit 3 Level 6 Launch | Used without definition | partly |
| prefetch | Unit 3 Level 4 | Used without definition | partly |
| batch size | Unit 3 Level 4 | Used without definition | partly |
| matrix multiplication | Unit 3 Level 4 | Used without definition | partly (GPU reveal) |
| AUC | Unit 3 Level 7 | Inline definition present | yes |
| Kubeflow, GKE, Ray | Unit 3 and Unit 5 | Used without definition | partly |
| custom operations, JAX | Unit 3 Level 4 | Used without definition | partly |

## Serving (Unit 4)

| Term | Where first met | Before explained? | Later |
|---|---|---|---|
| batch prediction, online endpoint | Unit 4 Level 1 Try it | Used as choices | yes (reveal) |
| BigQuery ML.PREDICT | Unit 4 Level 1 | Used without definition | partly |
| prebuilt XGBoost container, container | Unit 4 Level 2 | Used without definition | partly (named in result) |
| model.bst, scikit-learn | Unit 4 Level 2 | Named as file types, no definition | partly |
| Model Registry, version, alias, champion | Unit 4 Level 3 | Used without definition | yes (registry table) |
| rollback | Unit 4 Level 3 | Plain word, clear | yes |
| canary, A/B test, shadow | Unit 4 Level 4 exam | Used before defined | yes (exam reveal) |
| Feature Store | Unit 4 Level 5 | Used without definition | partly |
| Private Service Connect | Unit 4 Level 6 | Reveal only | yes (reveal only) |
| autoscaling, min replicas, replica | Unit 4 Level 6 | Used before defined | partly |
| quantize, 8 bit, distill | Unit 4 Level 7 | Used before defined | partly |
| p95 | Unit 4 Level 6 and Unit 5 | Used without definition | partly |

## Pipelines (Unit 5)

| Term | Where first met | Before explained? | Later |
|---|---|---|---|
| DAG | Unit 5 Level 1 Try it | Used as a choice | yes (reveal) |
| Airflow, Cloud Composer | Unit 5 Level 1 | Named without definition | partly |
| Agent Platform Pipelines | Unit 5 Level 1 | Named; Sam guessed | yes (reveal) |
| component, Kubeflow Pipelines SDK, ML Metadata, lineage, artifact | Unit 5 Level 2 | Used without definition | partly |
| execution caching, enable_caching=False | Unit 5 Level 2 | Used without definition | yes (card sort and result) |
| champion, evaluation gate | Unit 5 Level 3 | Used before defined | yes (reveal) |
| data validation, schema | Unit 5 Level 3 | Used before defined | yes (reveal) |
| point-in-time lookup | Unit 5 Level 4 | Used before defined | yes (reveal) |
| training-serving skew | Unit 5 Level 4 | Used before defined | yes (reveal) |
| drift, drift trigger, quality trigger, schedule trigger | Unit 5 Level 5 | Used before defined | yes (slider reveal) |
| Pub/Sub | Unit 5 Launch | Used as a choice | partly |
| Cloud Build, CI/CD/CT | Unit 5 Level 6 | Used before defined | yes (exam reveal) |
| label window | Unit 5 Level 6 | Used before defined | yes (table) |
| recall (in Unit 5 terms) | Unit 5 Level 6 | Defined in earlier units | yes |

## Watching (Unit 6)

| Term | Where first met | Before explained? | Later |
|---|---|---|---|
| Model Monitoring | Unit 6 Level 1 Try it | Term button only | yes (reveal) |
| skew, drift | Unit 6 Level 1 Try it | Term button; reveal swaps them in one statement | partly (the true/false statement swapped them) |
| label tracking | Unit 6 Level 1 | Used with a term button | yes (reveal) |
| scheduled retrain | Unit 6 Level 1 | Used without definition | yes (reveal) |
| data drift, concept drift | Unit 6 Level 2 | Term buttons; reveal gives analogies | yes |
| alert threshold | Unit 6 Level 2 | Analogy only (smoke alarm) | yes |
| retrain on new labels | Unit 6 Level 2 | Analogy only (textbook) | yes |
| precision | Unit 6 Level 3 Incident | Term button; not opened | no (not explained for Sam) |
| slice (slicing by group) | Unit 6 Level 3 Try it | Analogy (school report by class) | yes |
| dropping columns | Unit 6 Level 3 | Analogy (grading essays with names covered) | yes |
| ML.EXPLAIN_PREDICT | Unit 6 Level 4 Try it | Analogy (receipt) on the screen; Sam guessed before reading it | yes (reveal) |
| ML.GLOBAL_EXPLAIN | Unit 6 Level 4 | Analogy (year's summary) | yes |
| logistic regression, weights, features | Unit 6 Level 4 | Analogy (price list) | yes |
| proxy (a column that carries the same signal) | Unit 6 Level 4 Incident | Used without definition; reveal explains | partly |
| Model Armor | Unit 6 Level 5 | Analogy (security desk) | yes |
| scoped tool, system instruction, safety filters | Unit 6 Level 5 | Analogies (hotel key, briefing note, broadcast delay) | yes |
| jailbreak, prompt injection | Unit 6 Level 5 | Plain-English gloss on the screen | yes |
| least privilege, service account | Unit 6 Level 5 exam | Used before defined | partly |
| Gemini Flash, Flash Lite, Gemini Pro | Unit 6 Level 5 and 6 | Named; no definition of "Flash" | partly |
| ROUGE | Unit 6 Level 6 Try it | Analogy (essay word count) | yes |
| Gen AI evaluation service | Unit 6 Level 6 | Analogy (examiner) | yes |
| grounding | Unit 6 Level 6 Try it | Term button; not opened before the pick | yes (reveal) |
| rubric, LLM judge | Unit 6 Level 6 Find the clue | Used before defined; defined in reveal | yes (reveal) |
| DAG (again) | Unit 6 Level 6 Incident | Term button; reveal says "a list of tasks and the order they run in" | yes (reveal) |
| Ray | Unit 6 Level 6 Incident | Term button | partly |
| Spark, BigQuery merges | Unit 6 Level 6 Incident | Named without definition | partly |

## Summary for Sam

- Terms first met and not explained on the same screen: about 40 across the game.
- Terms that were never explained in a way Sam could use: **class weights**, **precision** (Unit 6 Level 3, never opened), and the **Flash** naming (Gemini Flash vs Flash Lite vs Pro).
- The reveal explained most terms only after Sam had already guessed. That is the main reason her guesses in Units 4 to 6 were "right" without knowledge.
