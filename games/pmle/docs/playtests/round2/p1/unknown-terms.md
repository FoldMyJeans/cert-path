# Unknown terms (Maya, round 2 p1)

Format: term | where first met | explained before use? | explained later? (where)

- SQL | Tour 6/6 "Your job" roadmap ("a few lines of SQL") | no | (tbd)
- drift | Tour 6/6 roadmap ("Watching live models for drift") | no | (tbd)
- Vertex AI / Agent Platform | Tour 6/6 rename note | no, and the note assumes I knew the old name | (tbd)
- serving | Tour 6/6 roadmap ("Serving. Putting models where people use them") | explained inline in the same line, OK | -
- pipelines | Tour 6/6 roadmap | half: "retraining and releases run by themselves" | (tbd)
- experiments ("keeping track of experiments") | Tour 6/6 roadmap | no | (tbd)
- fraud check | Tour 5/6 quick check feedback | plain English, OK | -
- regression | U1 L1 Try it ("a number (regression)") | glossary underline only, no lesson | (tbd)
- logistic_reg / CREATE MODEL / input_label_cols | U1 L1 result code block | no | (tbd)
- ARIMA_PLUS | U1 L1 link text "forecasting with ARIMA_PLUS" | no | (tbd)
- multi-class (4 return reasons) | U1 L1 sort | sort gave no feedback, analogy says two slots | (tbd)
- BigQuery ML | U1 L1 Done | implied (models inside BigQuery) | -
- AI.FORECAST, TimesFM, k-means, matrix factorization | U1 L1 Done "Checked against" sources | no | (tbd)
- recall, precision, accuracy | U1 L2 Try it paragraph | defined in the same paragraph as the question (4 terms at once) | reinforced in result, OK
- false positive | U1 L2 Try it 2x2 table label | no | (tbd)
- break-even "precision above 27" | U1 L2 Try it | math not shown | not shown in result either
- rare class / "ranks returns well" | U1 L2 why-not | no | (tbd)
- cutoff | U1 L2 result ("also called the cutoff") | yes, synonym | -
- ML.ROC_CURVE | U1 L2 Done "Built" line | no | (tbd)
- f1_score, log_loss, roc_auc, AutoML, ML.EVALUATE, ML.PREDICT, generalized linear models | U1 L2 Done sources | no | (tbd)
- ML.PREDICT, TRANSFORM clause | U1 L3 intro | analogy given on the same screen | (tbd)
- scheduled query | U1 L3 intro | yes inline ("a saved query that runs on a timer") | -
- price_band (column name) | U1 L3 incident | yes inline | -
- linear regression, boosted tree, decision trees | U1 L3 incident step | one-line analogies, then immediately a question | partly in why-nots
- scaling / "scaled so 0 means average" / "typical spread" (standard deviation) | U1 L3 Try it | partly, one line; "typical spread" not explained | (tbd)
- ML.QUANTILE_BUCKETIZE, ML.STANDARD_SCALER, OVER () | U1 L3 result code | no | (tbd)
- view | U1 L3 Try it | yes, "saved filter" analogy on the same screen | -
- "turns categories into 1 or 0 columns" (one-hot encoding) | U1 L3 result status | no | (tbd)
- AutoML, Custom training, Prebuilt API, Agent Platform | U1 L4 | analogies on the same screen before the question | OK
- "label detection" (Vision API) vs "label" (answer column) | U1 L4 option C | collision, never reconciled | no
- confidence score "0.93" | U1 L4 result diagram | no | (tbd)
- RAG (retrieval augmented generation) | U1 L5 result picture card | one-line footnote only | (tbd)
- Gemini Flash vs Pro | U1 L5 | yes inline (fast/cheap vs bigger/slower) | -
- prompt | U1 L5 | yes inline | -
- token | U1 L6 intro | yes, analogy + "about 4 characters" | -
- context caching, batch inference, Provisioned Throughput, global endpoint | U1 L6 | analogies on the same screen | OK
- scaling (proper definition) | first needed U1 L3, properly defined U1 L6 incident | late | yes, U1 L6
- ROC AUC | U1 section check Q2 | one-line analogy in the test itself | explained in the review
- AUTO_CLASS_WEIGHTS, ML.MIN_MAX_SCALER, ML.BUCKETIZE vs ML.QUANTILE_BUCKETIZE ("quantile") | U1 section check Q2-Q3 | no / analogy only; "quantile" never explained | review explains quantile = "cut where the data falls"
- object detection vs image classification | U1 section check Q4 | no | review explains (boxes vs whole image)
- RAG Engine, function calling | U1 section check Q5 | analogy only in the test | review explains
- Cloud Storage | U1 section check Q4 | analogy | -
Kepler (my team?) | U2L1 team panel "teams Kepler builds for" | no | not yet
Document AI / Form Parser | U2L1 incident, claims it was taught in Torn seam | glossed on the same page only | gloss gives away the answer
notebook | U2L1 intro | yes, glossed on page | yes, lab notebook analogy
data leakage | U2L1 Try it result | named after the experience | yes, well
training serving skew | U2L1 Done, Google link blurb | no | not yet
split by date | U2L1 Try it option A | glossed on page | partly, in "why not"
validation set | U2L2 Try it | glossed on page | yes, in the split table ("choosing settings")
upsampling | U2L2 Try it gloss, used in exam trap | glossed only | partly, in the trap explanation
confusion grid (caught/missed/false positive) | U2L2 Done | not named, plain labels | self-explaining
BigQuery DataFrames | U2L2 Done sources list | no | no
kernel / MemoryError | U2L3 intro | explained in plain words in Try it | yes
Dataflow | U2L3 Try it | glossed (factory line) | yes
Spark / Managed Service for Apache Spark | U2L3 Try it | gloss unclear (furniture) | partly, in result card
Cloud Data Fusion, MLTransform, %%bigquery | U2L3 Done sources | no | no
Flash Lite | U2L4 incident | glossed on page | yes
Sensitive Data Protection / tokenize | U2L4 Try it | glossed | yes, animation shows it
Policy tags | U2L4 intro | glossed (locked drawer) | yes
CMEK | U2L4 Try it | glossed (safe deposit box) | yes, in "why not"
us-central1 / region | U2L4 clue | explained inline | n/a
Workbench instance / idle shutdown | U2L5 intro | explained inline | yes
Colab Enterprise / runtime template | U2L5 Try it | glossed (car share) | yes
IAM / service account | U2L5 Try it | IAM glossed, service account not | service account: no
public IP | U2L5 Try it | no | no (Maya knows roughly from work)
lineage | U2L6 intro | explained inline | yes
Experiments / ML Metadata / Agent Platform Pipelines | U2L6 Try it | glossed (analogies) | yes
Agent Platform (what it is overall) | since tour | never explained as a product | no
Kubeflow Pipelines / TFX | U2L6 Done source blurb | no | no
Kepler | U3L1 intro "Kepler moves to Tycho Play" | finally implied in Unit 3 | yes (late)
streaming | U3L1 incident | glossed (live captions) | yes
deep network / boosted trees (2nd gloss) / ARIMA_PLUS | U3L1 | glossed | yes
AUC | U1 section check (untaught) | defined inline U3L1 Try it | yes, late
SDP discovery | U3L2 incident | no | in result only
epoch / training and validation loss / early stopping / more layers | U3L2 | glossed | yes, drawn
underfitting | U3L2 Try it | defined inline | yes
regularize | U3L2 exam check | no | no
JAX / PyTorch / scikit-learn / container / Compute Engine | U3L4 incident | glossed (5 at once) | yes
TFRecord / batch size / prefetch | U3L4 Try it | glossed | yes
out of memory error | U3L4 T/F | no | in answer only
loss "stops being a number" (NaN) | U3L4 T/F | no | in answer only
Vizier | U3L3 result | no | named only
data parallel / model parallel / dropout | U3L7 | glossed | yes
TensorFlow | U3L6 | glossed via tap | partly
supervised tuning / prompt | U3L8 | glossed | yes (tuning met in U1)
tuned adapter | U3L8 Done | no | no
Tycho Bank | U3L8 incident | introduced as "New team" mid-unit | yes
online endpoint / batch job | U4L1 | glossed (barista vs bakery) | yes
health check / predict route | U4L2 | inline | yes
Model Registry / version / alias / champion | U4L3 | glossed | yes
shadow / canary / A/B test | U4L4 | glossed | yes
Feature Store | U4L5 | glossed (pharmacist) | yes
replica / autoscaling / p50 / p95 / Private Service Connect | U4L6 | glossed/inline | yes
quantization / distillation / Cloud Run | U4L7 | glossed | yes
custom inference routine | U4L2 | glossed, never used | n/a
LightGBM / ONNX / ML.PREDICT | U5L1 incident | ONNX and ML.PREDICT not explained (only in options) | no
DAG / Managed Service for Apache Airflow / Ray cluster / component | U5L1 | glossed (departure board, crew) | yes
CREATE MODEL / TRANSFORM bands / lineage | U5L1 | CREATE MODEL inline; TRANSFORM bands not explained | partly
TRANSFORM (BigQuery ML) | U5L1 lineage card, U5L4 option + T/F | never explained | no (asked in T/F)
point in time lookup / feature table | U5L4 | glossed (newspaper, ledger) | yes
shared preprocessing code / preprocess step | U5L4 | glossed (measuring cup) | yes
execution caching / enable_caching / Template Gallery | U5L2 | glossed | yes
data validation / evaluation gate / drift alert / schema | U5L3 | glossed | yes
CI / CD (as labels) | U5L6 exam check | not before; glossary "i" in options only | no
Artifact Registry | U5L6 Built line | never | no
KeyError | U5L6 run log | inline | yes
Cloud Build trigger | U5L6 | glossed (spell checker) | yes
skew vs drift | U6L1 New on this page | yes (one-line class-heights analogy, too compressed) | T/F tested it right after
Model Monitoring / label tracking | U6L1 Try it | yes (analogies) | yes
concept drift vs data drift | U6L2 | yes, excellent paired analogies | yes
alert threshold | U6L2 | yes (smoke alarm) | -
slice / sliced evaluation | U6L3 | yes (school report by class) | yes
ML.EXPLAIN_PREDICT / ML.GLOBAL_EXPLAIN / feature attribution | U6L4 intro | analogies yes; never said these are BigQuery ML SQL functions until the story | partly
logistic regression weights | U6L4 | yes (price list) | yes
jailbreak / prompt injection | U6L5 | jailbreak defined in story text; "prompt injection" only in the result log | partly
Model Armor / safety filters / system instruction / scoped tool | U6L5 | yes (analogies) | yes
service account | U6L5 exam check option | NO, first appears inside a wrong option | no
Gemini Flash | U6L5 clue | no ("Flash" never explained, but it was background) | no
LLM judge / rubric metrics | U6L6 exam check option | no, only "examiner marking against a rubric" analogy for Gen AI evaluation service | inferred
grounding | U6L6 Try it | partly (story: "every answer must come from Care's policy pages") | yes in result
RMSLE | Practice check Q15 (correct answer) | NO - never taught, not in the question's term list or its "New on this page" box | only in the answer review
Bayesian optimization | Practice check Q5 review | no ("the default search" in the option) | review only
ML Metadata | Practice check Q7 review | no | review only
