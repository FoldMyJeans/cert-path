import type { Idea, Unit } from '../engine/types';

// The Done step's last check, by level id. Levels that get an exam check have `check`: a short scenario, the right
// decision first, then the trap, then other real decisions that would be right under some other constraint. Levels
// that get true or false have `tf`: 3 statements, one claim each. Which a level gets is set by trapMode.

type Check = NonNullable<Idea['check']>;
type Tf = NonNullable<Idea['tf']>;
const ok = (text: string) => ({ text, why: '' });
const T = (text: string, why = '') => ({ text, right: true, why });
const F = (text: string, why: string) => ({ text, right: false, why });

export const checks: Record<string, Check> = {
  // ---------- Unit 1 ----------
  'lowcode-2': {
    ask: 'Tycho Freight scores each parcel for a wrong address. Parcels over the threshold get a phone check before loading, which costs $6 of staff time. A wrong address that slips through costs $9 to send again. You need the threshold where mistakes cost the least in total. What should you do?',
    options: [
      ok('Raise the threshold above 50%, to the lowest total cost on the validation set'),
      { text: 'Lower the threshold, so more wrong addresses are caught before loading', why: 'A $6 check pays only on parcels very likely to be wrong, since it saves at most a $9 resend. A lower threshold buys checks that do not pay.' },
      { text: 'Leave the threshold at 50%, the default that balances both kinds of error', why: '50% knows nothing about costs. A $6 check against a $9 resend pays only above about 67%, so the cheapest threshold is higher.' },
      { text: 'Keep 50% and retrain the model with class weights', why: 'Class weights change training, but nobody weighed the $6 check against the $9 resend. The threshold is where that trade is made.' },
    ],
  },
  'lowcode-3': {
    ask: 'Tycho Freight trained a BigQuery ML model with distance scaled by ML.STANDARD_SCALER in the training query. The dashboard team calls ML.PREDICT from its own query, without the scaling, and its delivery times are far off. You need every caller to get training\'s scaling without copying any SQL. What should you do?',
    options: [
      ok('Move the scaling into a TRANSFORM clause in CREATE MODEL'),
      { text: 'Send the dashboard team the scaling SQL to paste into its query', why: 'Every copy can fall out of step, and the scaler run on the dashboard\'s rows works out a new average. TRANSFORM keeps training\'s numbers inside ML.PREDICT.' },
      { text: 'Retrain the model every morning on the newest parcels', why: 'A fresh model still expects scaled distance, and the dashboard query still sends raw distance.' },
      { text: 'Save last week\'s scaled parcels as a table for the dashboard to read', why: 'That covers past parcels only. New parcels still arrive raw at ML.PREDICT.' },
    ],
  },
  'lowcode-5': {
    ask: 'Tycho Bank\'s staff assistant answers questions about account fees. The fees live in 120 policy pages that change every week, and the assistant quotes fees from last year. You need answers that match this week\'s pages. What should you do?',
    options: [
      ok('Ground the assistant on the 120 policy pages, searched at each question'),
      { text: 'Tune the model on last quarter\'s answered fee questions', why: 'Tuning bakes in the fees as they were last quarter. The pages change every week, and grounding reads the current ones.' },
      { text: 'Switch to a larger Gemini model', why: 'A larger model has never seen Tycho\'s fee pages either. Grounding hands them to it.' },
      { text: 'Add a line to the prompt telling it to quote only current fees', why: 'The line asks for this week\'s fees but does not hand them over. The model still has no fee pages to read.' },
    ],
  },
  'lowcode-6': {
    ask: 'Tycho Play\'s game helper sends the same 50,000 token game manual with every player question, and players wait in the game for each answer. You need the bill cut the most with answers as fast and as good. What should you do?',
    options: [
      ok('Cache the 50,000 token manual with context caching'),
      { text: 'Send the questions through batch inference', why: 'A batch answers within hours. Players wait in the game for seconds.' },
      { text: 'Cut the manual down to its 5,000 most read tokens', why: 'It is cheaper, but questions about the rest of the manual get worse answers. Caching keeps the whole manual and bills it at a lower rate.' },
      { text: 'Move to a smaller model that bills less per token', why: 'It lowers the price of every token, and the answers can get worse. Caching cuts the repeated manual and keeps the answers.' },
    ],
  },
  // ---------- Unit 2 ----------
  'data-2': {
    ask: 'Tycho Bank\'s model predicts which loans will not be paid back within a year. Its test rows were picked at random from loans made in 2020 to 2024, and it caught 81 in 100 unpaid loans. On loans made in 2025, now a full year old, it catches 66. You need test results that predict how it does on new loans. What should you change first?',
    options: [
      ok('Split by date: older years train, the newest full year tests'),
      { text: 'Keep the random split and test on 2 times as many loans', why: 'More random rows still mix in every year the model trained on. A date split tests on a year it has not seen, as live use does.' },
      { text: 'Weight unpaid loans more in training, since they are rare', why: 'Rare outcomes are not why the score fell. The random test held loans from every year, so it was easier than the future.' },
      { text: 'Retrain on all 5 years, then test again at random', why: 'The same random test is just as easy. The fix is in how the test rows are picked.' },
    ],
  },
  'data-3': {
    ask: 'Tycho Market keeps 3 years of shopper clicks in BigQuery, 9 TB and growing daily. Before training, each shopper\'s clicks must be counted per week. You need the counts built every night with the least new code, and without moving the data. What should you use?',
    options: [
      ok('A nightly scheduled query, written in SQL'),
      { text: 'pandas in a notebook, reading the clicks in pieces', why: 'Reading 9 TB in pieces is slow code to keep working, and the grouping is plain SQL where the data already sits.' },
      { text: 'A Dataflow pipeline that reads the clicks and writes the counts', why: 'It would work, but it is new pipeline code to run for a grouping SQL does in place.' },
      { text: 'A Spark cluster that copies the clicks out of BigQuery', why: 'Spark fits a team that already has Spark code. Here it copies 9 TB out to do a GROUP BY.' },
    ],
  },
  'data-5': {
    ask: 'Tycho Care\'s 4 analysts run notebooks on their own laptops, with patient extracts saved on each one. You need notebooks that run in Google Cloud, signed in as each analyst, with access set per person and no machines for the team to look after. What should you set up?',
    options: [
      ok('Colab Enterprise, with access granted through IAM'),
      { text: 'One Workbench instance for each analyst', why: 'A Workbench instance is a machine the team sets up and looks after. That is 4 to run, and they want none.' },
      { text: 'One shared Workbench instance with a single login', why: 'One login hides who ran what, and the team still looks after the machine.' },
      { text: 'Keep the laptops and encrypt the extracts', why: 'Encryption protects the files, but patient rows still sit on 4 laptops, and nothing is shared or signed in per person.' },
    ],
  },
  'data-6': {
    ask: 'Tycho Play\'s analyst tries 5 ways to predict which players stop playing, each with different settings, over a week. You need to show on Friday which run caught the most quitting players on held back rows, with its settings and data, without notes kept by hand. What should she use?',
    options: [
      ok('Log every run to Experiments'),
      { text: 'Record each model\'s lineage in ML Metadata', why: 'ML Metadata records where a model came from. Comparing runs side by side is what Experiments does.' },
      { text: 'Turn each of the 5 ideas into a pipeline', why: 'A pipeline repeats a recipe you have settled on. She is still trying settings.' },
      { text: 'Save a copy of the notebook after each run', why: 'A saved notebook keeps the code, not each run\'s settings and scores side by side.' },
    ],
  },
  // ---------- Unit 3 ----------
  'train-2': {
    ask: 'Your model\'s training loss keeps falling, but validation loss turned up at epoch 12. You need the model to do well on rows it has not seen. What should you do?',
    options: [
      ok('Stop at epoch 12, or regularize'),
      { text: 'Train more epochs, since it is still learning', why: 'It is memorizing. More epochs fit the training rows tighter and new rows worse.' },
      { text: 'Give the model more layers to catch the pattern', why: 'A bigger network memorizes even more. That fixes underfitting, where both losses stay high.' },
      { text: 'Add features, so the model has more signal', why: 'Underfitting is when both losses stay high. Here one falls while the other rises: memorizing.' },
    ],
  },
  'train-3': {
    ask: 'A tuning job has a budget of 40 trials, and nobody needs the result today. You want the best settings that 40 trials can find. How should the trials run?',
    options: [
      ok('Run a few at a time, learning as it goes'),
      { text: 'Run all 40 at once, so each gets a fair start', why: 'Trials that start together cannot learn from each other. That fits only when finishing fast matters more.' },
      { text: 'Run a grid that tries every combination once', why: 'A grid spends trials on settings earlier trials already showed are poor.' },
      { text: 'Run 40 random settings at once, then keep the best', why: 'Random picks cannot learn from each other, and nobody is waiting on this. A few at a time finds good settings sooner.' },
    ],
  },
  'train-5': {
    ask: 'Freight\'s route model is written in R, a statistics language, with 12 R packages. It trains every night on Agent Platform. You need each nightly job to start fast and reliably. What should the job run in?',
    options: [
      ok('Use a custom container with R and its packages built in'),
      { text: 'Use Google\'s prebuilt container for the closest Python framework', why: 'Prebuilt training containers hold common Python frameworks. R is another language, so it needs its own container.' },
      { text: 'Run Kubeflow on a new GKE cluster', why: 'It works, but the team would build and run a cluster for this. A custom container on Agent Platform gives the same freedom.' },
      { text: 'Use a prebuilt container that installs R and the 12 packages at each start', why: 'Every night pays for a long install, and an install can fail. A custom container is built once and starts ready.' },
    ],
  },
  'train-6': {
    ask: 'A plain TensorFlow model does huge matrix math in big batches, with no custom operations. You need the model to train fastest for the money. Which chip should you use?',
    options: [
      ok('Train on TPU chips, rented by the hour for this job'),
      { text: 'Train on 4 GPUs, the usual pick for deep learning', why: 'GPUs would work, and they cope better with custom operations. With none here, a TPU does this faster and for less.' },
      { text: 'Train on a bigger CPU machine with 96 cores', why: 'CPUs suit small models and quick trials. Even 96 cores do matrix math far slower than a chip built for it.' },
    ],
  },
  'train-8': {
    ask: 'A support helper\'s facts are right, but its replies do not sound like the brand. The team has 3,000 rated replies. You need replies in the brand\'s voice while the facts stay right. What should you do?',
    options: [
      ok('Tune it on the rated replies'),
      { text: 'Ground it on the help center pages', why: 'Grounding brings facts, and the facts are already right. Style is what fails, and 3,000 rated replies can teach it.' },
      { text: 'Add 40 more sample replies to the prompt', why: 'The prompt already holds samples and still misses. 3,000 rated replies teach a style better than 40 more pasted in.' },
      { text: 'Move up to a larger model', why: 'A larger model does not know the brand\'s voice either. The rated replies do.' },
    ],
  },
  // ---------- Unit 4 ----------
  'serve-1': {
    ask: 'Checkout sends each card swipe to Tycho Bank\'s fraud model. You need a fraud score for each swipe within 100 ms. How should you serve the model?',
    options: [
      ok('Deploy it to an online endpoint that checkout calls for each swipe'),
      { text: 'Score every card each hour in a batch job and look the score up at checkout', why: 'An hourly score knows nothing about this swipe. A batch is for a pile nobody waits for.' },
      { text: 'Run ML.PREDICT in BigQuery on each swipe, where the model sits', why: 'ML.PREDICT runs as a query, which takes seconds, not milliseconds.' },
    ],
  },
  'serve-3': {
    ask: 'Version 3 of a fraud model is catching less fraud, and v2 is still in Model Registry. You need v2 serving again with the least work. What should you do?',
    options: [
      ok('Move the champion alias back to v2, with nothing copied'),
      { text: 'Upload v2\'s file again as v4', why: 'v2 is already there. Uploading it again is slower and loses the link to v2\'s scores.' },
      { text: 'Register v2\'s file as a new model and point the endpoint at it', why: 'The deploy step follows the champion alias on the fraud model. A separate model breaks that.' },
    ],
  },
  'serve-4': {
    ask: 'Version 4 of the fraud model beat v2 offline. You want v4 making real decisions soon while few customers are exposed if it fails. What should you run?',
    options: [
      ok('Run a canary: 5% of swipes to v4, then 100%'),
      { text: 'Shadow v4: copy each swipe to it, and leave its answers unused', why: 'A shadow is safe, but its answers decide nothing, so v4 never makes a real decision.' },
      { text: 'Run a 50/50 A/B test of v2 and v4 for 2 weeks', why: 'Half of all swipes go to a version nobody has seen live. 5% would show any surprise just as well.' },
    ],
  },
  'serve-6': {
    ask: 'At the payday peak an endpoint gets 900 requests a second. The typical answer stays quick, but the slowest ones take over 800 ms. You need the slowest answers back under 800 ms at peak. What should you change?',
    options: [
      ok('Autoscale between 3 and 20 replicas on CPU load'),
      { text: 'Switch to a much larger machine type', why: 'One machine, however big, has a ceiling and no spare if it fails. More replicas share the queue.' },
      { text: 'Add a GPU to each replica to speed up every answer', why: 'A tree model barely speeds up on a GPU, and each request is already fast. The queue is the problem.' },
      { text: 'Move the endpoint to Private Service Connect for a shorter network path', why: 'That keeps traffic off the internet. It adds no throughput.' },
    ],
  },
  'serve-7': {
    ask: 'A boosted tree model answers requests under steady load. You need the model served as cheaply as possible. Which hardware should you use?',
    options: [
      ok('Pick CPU replicas, sized for peak'),
      { text: 'Move to GPU replicas, for faster scoring', why: 'Trees gain little from a GPU. GPUs pay off for big networks under heavy load.' },
      { text: 'Rent a TPU slice, for the heaviest scoring', why: 'TPUs suit large transformers, not a tree model.' },
    ],
  },
  // ---------- Unit 5 ----------
  'pipeline-2': {
    ask: 'Freight\'s pipeline has caching on. Its first step reads the live fuel price table with the same query every night, and since Monday every model has trained on Monday\'s prices. You need each run to train on that night\'s prices at the lowest compute cost. What should you change?',
    options: [
      ok('Turn caching off for the fuel price step only'),
      { text: 'Leave caching on, since the query and its inputs are unchanged', why: 'The query text matches, but the table behind it changes daily. A step that reads something that changes must run fresh.' },
      { text: 'Turn caching off for the whole pipeline', why: 'That fits when every step reads something that changes. Here the later steps get the same inputs and can reuse their outputs.' },
      { text: 'Add a check that fails the run when prices are over a day old', why: 'That catches the stale prices, but then every run fails, because caching keeps handing back Monday\'s output. The step itself must run fresh.' },
    ],
  },
  'pipeline-3': {
    ask: 'A pipeline retrains every week on an export whose columns changed twice this year. You need to stop a bad model before it goes live. What should you do?',
    options: [
      ok('Validate the rows, then compare models on the same test set'),
      { text: 'Validate the rows, then deploy the model with the lower training loss', why: 'Training loss measures fit to rows the model has seen. Both models must be scored on the same test set.' },
      { text: 'Alert on live drift after deploy, then roll back', why: 'The alert fires after a broken model is already live. Validation stops the run first.' },
      { text: 'Add only an evaluation gate after training', why: 'The test set came from the same broken export. Check the rows before training.' },
    ],
  },
  'pipeline-5': {
    ask: 'Care\'s nurses mark each message urgent or not the same day it arrives. Messages shift when a new clinic joins. You need the retrain to start only when the model gets worse, and without waiting. What should you do?',
    options: [
      ok('Start it on a drop in quality, measured on same day labels'),
      { text: 'Start it on input drift in the messages, over a set threshold', why: 'Drift is the early sign when labels come a month late. Here they come the same day, so measure quality itself. Drift can also fire on a shift that does not hurt it.' },
      { text: 'Run it on the 1st of each month, on last month\'s labeled messages', why: 'A calendar run fits slow, steady change. A new clinic can shift messages in a day, and the run waits for the 1st.' },
    ],
  },
  'pipeline-6': {
    ask: 'A commit broke the train step, and nobody knew until Sunday\'s retrain failed. You need a break like this caught on the day of the commit. What should you set up?',
    options: [
      ok('Set up CI: Cloud Build tests the feature code on each commit'),
      { text: 'Rely on CT: the Sunday retrain itself', why: 'CT retrains on new data. It found the break days late, and the week\'s retrain was lost.' },
      { text: 'Add an evaluation gate before deploy', why: 'The gate stops bad models, not broken code. A crashed step makes no model to compare.' },
      { text: 'Set up CD: a trigger that deploys each commit to production', why: 'CD ships the pipeline. Without the tests in CI, it ships the break faster.' },
    ],
  },
  // ---------- Unit 6 ----------
  'monitor-2': {
    ask: 'A new clinic rule makes the same messages urgent. Input monitors stay green, and urgent recall falls. You need recall back up under the new rule. What should you do?',
    options: [
      ok('Retrain on data labeled under the new rule'),
      { text: 'Roll back to the model that served before the rule', why: 'That model learned the old rule too. The messages are the same, so recall stays down.' },
      { text: 'Tighten every drift alert from 0.3 down to 0.1', why: 'The messages did not change, so no input monitor moves at any threshold.' },
      { text: 'Retrain on all 12 months of messages, for more data', why: 'Old labels outvote the few weeks under the new rule. The model needs data labeled under that rule.' },
    ],
  },
  'monitor-3': {
    ask: 'A triage model has high recall overall, but you suspect voicemail patients get worse answers. You need to find and limit any gap before launch. What should you do?',
    options: [
      ok('Slice recall by channel and set a floor'),
      { text: 'Drop the channel column from the features and retrain', why: 'That hides the groups from you, not from the model. Voicemail text still differs, and overall recall still hides the gap.' },
      { text: 'Add channel to Model Monitoring\'s drift watch, with an alert', why: 'A drift watch counts how many voicemails arrive, not how well they are answered.' },
      { text: 'Raise the overall recall bar from 0.85 to 0.90', why: 'A higher overall bar is still an average. A small group can sit far below it while the average passes.' },
    ],
  },
  'monitor-5': {
    ask: 'Attack messages trick a patient assistant into showing other patients\' refills. You need each patient to see only their own refills. What should you do?',
    options: [
      ok('Scope each tool to the signed in patient'),
      { text: 'Screen every message with Model Armor jailbreak detection', why: 'The tools still run as a service account that can see every patient. A trick that slips past the screen still reaches them all.' },
      { text: 'Set every Gemini safety filter to its strictest level', why: 'Safety filters catch hate, harassment and dangerous content. Another patient\'s refill is none of those.' },
      { text: 'Write a longer system instruction that forbids sharing data', why: 'A jailbreak is a message that talks the model out of its instructions.' },
    ],
  },
  'monitor-6': {
    ask: 'Care wants to move its patient assistant to a cheaper model. You need proof that the cheaper model answers real patient questions as well as the old one, grounded and safe, before it ships. How should you compare them?',
    options: [
      ok('Run rubric tests with an LLM judge, on the same questions'),
      { text: 'Score ROUGE against 300 reference answers pharmacists wrote', why: 'ROUGE counts shared words. A right answer worded differently scores low, and it cannot check grounding or safety.' },
      { text: 'Compare patient thumbs up rates for the 2 models over a live week', why: 'That ships the new model to patients before it is shown to be grounded and safe, and a liked answer can still be wrong.' },
    ],
  },
};

export const tfs: Record<string, Tf> = {
  'lowcode-1': [
    T('"Will this order be returned?" is a classification question.'),
    F('Predicting what a return will cost is classification.', 'A number is regression. Classification picks between answers like yes or no.'),
    F('Finding orders that look alike, with no answer column, is forecasting.', 'With no answer column, grouping alike rows is clustering. Forecasting predicts a number over time.'),
  ],
  'lowcode-4': [
    T('A prebuilt API labels shoes and shirts out of the box.'),
    F('A prebuilt API can learn your own return reasons from your photos.', 'A prebuilt API knows only the general labels Google trained it on. AutoML learns your own labels.'),
    F('AutoML needs you to write model code.', 'AutoML learns from your labeled examples with no model code.'),
  ],
  'data-1': [
    T('A model should train only on what is known at the moment of prediction.'),
    F('A column filled in after the prediction, like delivery time, is safe to train on.', 'It hands the model the answer. The live model never gets that column, so live recall falls.'),
    F('Very high test set recall means live recall will be high too.', 'A leaked column makes test set recall soar while live recall does not follow.'),
  ],
  'data-4': [
    T('An access rule leaves every name in the table.', 'It only controls who opens the table. Anyone let in still sees the names.'),
    F('Encryption stops allowed users from reading the names.', 'Encryption protects data from outsiders. Everyone allowed in still reads every name.'),
    F('A token in place of the driver id stops rows from joining.', 'The same driver always gets the same token, so rows still join.'),
  ],
  'train-1': [
    T('On an ordinary table, boosted trees usually do best.'),
    F('ARIMA_PLUS gives a yes or no for each player.', 'ARIMA_PLUS forecasts one number over time, such as players per day.'),
    F('A deep network is the first pick for a table of 40 columns.', 'Deep networks earn their cost on images, text and very wide data. On a table, boosted trees do as well or better.'),
  ],
  'train-4': [
    T('GPUs that sit mostly idle usually mean the input is too slow.'),
    F('When GPUs sit waiting on data, adding more GPUs speeds the run up.', 'More GPUs only wait more. Make the input faster first.'),
    F('A loss that stops being a number means the batch is too small.', 'It means steps that are too big, or bad inputs.'),
  ],
  'train-7': [
    T('A model that fits on one device can be copied onto every device.'),
    F('Model parallel is the usual choice when a model fits on one device.', 'Model parallel is for a model too big for one device. A model that fits is copied: data parallel.'),
    F('Halving the batch size makes a run finish sooner.', 'Half the batch means twice the steps, so the run is not shorter.'),
  ],
  'serve-2': [
    T('Care\'s scikit-learn model, saved as model.joblib, has a prebuilt serving container too.'),
    F('A model with no extra code around it needs a custom container.', 'With no extra code, the prebuilt container for its framework already runs it.'),
    T('A framework with no prebuilt container can be served from a custom container.'),
  ],
  'serve-5': [
    T('Feature Store serves a card\'s last 30 days of spending at prediction time.'),
    F('Rebuilding features in the calling app keeps them in step with training.', 'A second copy of the feature code can fall out of step with training. That gap is training serving skew.'),
    F('A BigQuery query is fast enough for a 100 ms checkout.', 'A query takes seconds. Feature Store serves the values in milliseconds.'),
  ],
  'pipeline-1': [
    T('Agent Platform Pipelines records what made each model.'),
    F('Airflow keeps a record of the data behind each model.', 'Airflow knows which tasks ran, not what made each model.'),
    F('Ray is a scheduler for weekly data jobs.', 'Ray spreads Python code across many machines. It is not a schedule.'),
  ],
  'pipeline-4': [
    T('A feature built in 2 places can drift apart between training and serving.'),
    F('TRANSFORM can count a shopper\'s returns in the last 90 days.', 'TRANSFORM sees only the row being scored. A count over other rows belongs in Feature Store.'),
    T('Feature Store can serve a value built from other rows.'),
  ],
  'monitor-1': [
    T('Skew measures how far live inputs are from the training data.'),
    F('Drift is measured against the training data.', 'Drift compares live inputs with earlier weeks of live inputs. The gap from the training data is skew.'),
    F('With labels 30 days late, recall shows a change within days.', 'Recall needs the labels, so it shows a change a month late. Input monitors see it in days.'),
  ],
  'monitor-4': [
    T('A question about one prediction needs a local explanation.'),
    F('Global importance explains why one refill was flagged.', 'Global importance is an average over every row. It cannot say why this one was flagged.'),
    F('A linear model\'s weights change from one refill to the next.', 'Its weights are the same for every refill, so they do not explain one refill.'),
  ],
};

/** Puts each level's written check on its idea. */
export function withChecks(u: Unit): Unit {
  return { ...u, levels: u.levels.map(l => ({ ...l, idea: { ...l.idea, check: checks[l.id] ?? l.idea.check, tf: tfs[l.id] ?? l.idea.tf } })) };
}
