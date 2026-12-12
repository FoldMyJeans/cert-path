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
      ok('Raise it above 50%, to the lowest cost on the validation set'),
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
      ok('Ground its answers on the policy pages'),
      { text: 'Tune the model on last quarter\'s answered fee questions', why: 'Tuning bakes in the fees as they were last quarter. The pages change every week, and grounding reads the current ones.' },
      { text: 'Switch to a larger Gemini model that knows more about banking', why: 'A larger model has never seen Tycho\'s fee pages either. Grounding hands them to it.' },
      { text: 'Add a line to the prompt telling it to quote only current fees', why: 'The line asks for this week\'s fees but does not hand them over. The model still has no fee pages to read.' },
    ],
  },
  'lowcode-6': {
    ask: 'Tycho Play\'s game helper sends the same 50,000 token game manual with every player question, and players wait in the game for each answer. You need the bill cut the most with answers as fast and as good. What should you do?',
    options: [
      ok('Turn on context caching for the manual'),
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
      { text: 'Retrain on all 5 years of loans, then test again on loans picked at random', why: 'The same random test is just as easy. The fix is in how the test rows are picked.' },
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
    ask: 'Tycho Freight\'s delivery time network trains for 60 epochs. Its training loss keeps falling, but validation loss is lowest at epoch 18 and climbs after that. You need the best results on parcels it has not seen. What should you do?',
    options: [
      ok('Keep the model as it was at epoch 18, or regularize'),
      { text: 'Train to epoch 120, since training loss is still falling', why: 'It is memorizing. More epochs fit the training rows tighter and new rows worse.' },
      { text: 'Add layers so the network can fit the pattern', why: 'A bigger network memorizes even more. That fixes underfitting, where both losses stay high.' },
      { text: 'Add features, so the model has more signal', why: 'Underfitting is when both losses stay high. Here one falls while the other rises: memorizing.' },
    ],
  },
  'train-3': {
    ask: 'Tycho Bank\'s fraud model has 5 settings to tune and a budget of 60 trials. The result is needed next week, not today. You want the best settings that 60 trials can find. How should the tuning job run its trials?',
    options: [
      ok('A few at a time, each round learning from the last'),
      { text: 'All 60 trials at once, so every trial starts on the same day', why: 'Trials that start together cannot learn from each other. That fits only when the deadline is today.' },
      { text: 'A grid over every mix of the 5 settings', why: 'A grid spends trials on settings earlier trials already showed are poor, and 5 settings make a grid far bigger than 60.' },
      { text: 'Settings picked by hand, one run a day', why: '60 runs by hand take months, and each learns only what a person notices.' },
    ],
  },
  'train-5': {
    ask: 'Tycho Care\'s triage model is written in Julia, a numeric language, with 9 packages. You need the triage model trained each week as a managed job on Agent Platform that starts the same way every time. What should the job run in?',
    options: [
      ok('A custom container with Julia and its packages built in'),
      { text: 'Google\'s prebuilt container for the closest Python framework', why: 'Prebuilt training containers hold common Python frameworks. Julia is another language, so it needs its own container.' },
      { text: 'A prebuilt Python container whose start script installs Julia and the 9 packages', why: 'Every run pays for a long install, and an install can fail. A custom container is built once and starts ready.' },
      { text: 'A Workbench notebook that someone runs each week', why: 'A person running a notebook is not a managed job, and it does not start the same way every time.' },
    ],
  },
  'train-6': {
    ask: 'Tycho Market\'s photo model is a large TensorFlow network that uses 2 custom operations written in CUDA, NVIDIA\'s platform for GPU code. You need the photo model trained fastest for the money. Which chips should it use?',
    options: [
      ok('Rent GPUs for the job'),
      { text: 'A TPU slice, built for matrix math in TensorFlow', why: 'TPUs cannot run operations written in CUDA. They suit networks made of standard operations only.' },
      { text: 'A bigger CPU machine with 96 cores', why: 'CPUs suit small models and quick trials. Even 96 cores do this matrix math far slower than a chip built for it.' },
    ],
  },
  'train-8': {
    ask: 'Tycho Bank\'s letter assistant writes payment reminders. The facts in them are right, but customers say they sound cold. Staff picked 2,000 past letters that are warm and clear, and sample letters in the prompt have already been tried. You need letters in that voice with the facts unchanged. What should you do?',
    options: [
      ok('Supervised tuning on the 2,000 picked letters'),
      { text: 'Ground it on the payment policy pages', why: 'Grounding brings facts, and the facts are already right. The voice is what fails, and the rated letters can teach it.' },
      { text: 'Paste 20 more of the warm, clear letters into the prompt', why: 'Samples in the prompt were tried and the letters still sound cold. 2,000 picked letters teach a voice better, and every call pays for pasted ones.' },
      { text: 'Move up to a larger model', why: 'A larger model does not know Tycho\'s voice either. The rated letters do.' },
    ],
  },
  // ---------- Unit 4 ----------
  'serve-1': {
    ask: 'Tycho Market emails each of its 4 million shoppers 5 product picks every Monday morning. The picks model was trained in BigQuery ML. You need the picks ready by 6 am at the lowest cost. How should you serve the model?',
    options: [
      ok('One weekly batch job that scores every shopper'),
      { text: 'Deploy an online endpoint and call it once per shopper', why: 'An endpoint runs all week to serve one burst, and nobody waits on each answer. A batch is for a pile nobody waits for.' },
      { text: 'Score each shopper when they open the email', why: 'The picks must be in the email before it is sent.' },
    ],
  },
  'serve-3': {
    ask: 'Tycho Care\'s triage model v5 has sent too many patients to urgent since this morning. v4 is still in Model Registry, and the deploy step serves whichever version carries the champion alias. You need v4 back in service with the least work. What should you do?',
    options: [
      ok('Move the alias to v4 and redeploy'),
      { text: 'Upload v4\'s model file again as v6', why: 'v4 is already in the registry. Uploading it again is slower and breaks the link to v4\'s scores.' },
      { text: 'Retrain v4 from its code and data', why: 'v4 is already there. Retraining takes hours and may not give the same model.' },
      { text: 'Register v4 as a separate model and point the endpoint at it', why: 'The deploy step follows the champion alias on the triage model. A separate model breaks that.' },
    ],
  },
  'serve-4': {
    ask: 'Tycho Market\'s new search ranking, version 7, beat version 6 offline on last month\'s searches. You want version 7 deciding real searches soon, while few shoppers see it if it goes wrong. What should you run?',
    options: [
      ok('A canary: a small share first, then all'),
      { text: 'Shadow version 7: copy each search to it, and leave its answers unused', why: 'A shadow is safe, but its answers decide nothing, so version 7 never decides a real search.' },
      { text: 'A 50/50 split of the 2 versions for a month', why: 'Half of all shoppers get a version nobody has seen live. A small share shows any surprise just as well.' },
      { text: 'Switch every search to version 7 tonight', why: 'If version 7 fails, every shopper sees it at once.' },
    ],
  },
  'serve-6': {
    ask: 'Tycho Play\'s level picker endpoint runs on 4 replicas. On Friday evenings, requests jump from 60 to 1,500 a second, and the slowest answers pass 500 ms. You need the slowest answers under 500 ms at peak without paying for the peak all week. What should you change?',
    options: [
      ok('Autoscale the replicas, driven by CPU load'),
      { text: 'Run 100 replicas all week', why: 'It meets the peak, and it pays for the peak every hour of the week.' },
      { text: 'Switch every replica to a much larger machine type', why: 'One size, however big, has a ceiling and pays for it all week. Autoscaling adds replicas only when the queue grows.' },
      { text: 'Add a GPU to each replica', why: 'Each answer is already quick. The queue is the problem, and a GPU adds cost without adding replicas.' },
    ],
  },
  'serve-7': {
    ask: 'Tycho Care\'s message triage network is accurate enough, but too slow on its CPU replicas. The serving bill must not grow, and recall is 9 in 10 today and must stay there. You need answers fast enough on the same hardware. What should you do?',
    options: [
      ok('Quantize it to 8 bits'),
      { text: 'Move it to GPU replicas for faster answers', why: 'A GPU speeds it up, and the serving bill grows, which is not allowed.' },
      { text: 'Add more CPU replicas behind the endpoint', why: 'More replicas handle more requests, but each answer is just as slow, and the bill grows.' },
      { text: 'Swap in a small tree model, which is fast on CPUs', why: 'It is fast on CPUs, but the network was chosen for its recall, and a tree may fall below 9 in 10.' },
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
    ask: 'Tycho Bank\'s fraud pipeline retrains every night on a card feed from a partner, whose columns changed twice this year. Last month a renamed column arrived empty, and the new model still went live. You need a run with broken rows stopped before it trains. What should you add?',
    options: [
      ok('A data validation step that checks the rows against a schema'),
      { text: 'An evaluation gate after training', why: 'The test rows come from the same broken feed, so a gate can pass a broken model. Check the rows before training.' },
      { text: 'A drift alert on the live endpoint', why: 'It fires after the broken model is already live. Validation stops the run first.' },
      { text: 'Retraining once a week instead of every night', why: 'Fewer runs, and the same broken rows still get through.' },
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
    ask: 'Tycho Play\'s team changes its level picker pipeline code every day. On Monday a change to the feature code broke the pipeline, and nobody knew until Friday\'s retrain failed. You need a break like this found on the day it is committed. What should you set up?',
    options: [
      ok('CI: Cloud Build runs the tests on each commit'),
      { text: 'CT: rely on the Friday retrain itself', why: 'CT retrains on new data. It found the break days late, and the week\'s retrain was lost.' },
      { text: 'An evaluation gate before deploy', why: 'The gate stops bad models, not broken code. A crashed step makes no model to compare.' },
      { text: 'CD: a trigger that deploys each commit to production', why: 'CD ships the pipeline. Without the tests in CI, it ships the break faster.' },
    ],
  },

  // ---------- Unit 6 ----------
  'monitor-2': {
    ask: 'Tycho Bank changed its rules in March: payments to new overseas accounts now count as fraud. The payment inputs look the same, every input monitor is green, and fraud recall has fallen. You need recall back up under the new rule. What should you do?',
    options: [
      ok('Retrain on payments labeled since March'),
      { text: 'Roll back to the model that served last month', why: 'That model learned the old rule too. The inputs are the same, so recall stays down.' },
      { text: 'Tighten every input drift alert down to 0.1', why: 'The inputs did not change, so no input monitor moves at any threshold.' },
      { text: 'Retrain on all 2 years of payments, for more data', why: 'Old labels outvote the few weeks under the new rule. The model needs data labeled under that rule.' },
    ],
  },

  'monitor-3': {
    ask: 'Tycho Bank\'s model flags risky loan applications for a manual review. Its recall is 0.89 overall, over the 0.80 bar, but branch staff fill in the form differently from the online form. You need any group that falls short found before launch. What should you do?',
    options: [
      ok('Measure recall for each channel against the bar'),
      { text: 'Drop the channel column from the features and retrain', why: 'That hides the groups from you, not from the model. Branch applications still differ, and overall recall still hides the gap.' },
      { text: 'Add channel to the drift watch, with an alert on it', why: 'A drift watch counts how many branch applications arrive, not how well they are judged.' },
      { text: 'Raise the overall bar from 0.80 to 0.92', why: 'A higher overall bar is still an average. A small group can sit far below it while the average passes.' },
    ],
  },

  'monitor-5': {
    ask: 'Tycho Bank\'s chat assistant answers questions about a customer\'s own card, using a tool that can read any customer\'s statements. Testers tricked it into reading out another customer\'s purchases. You need each customer to see only their own statements. What should you do?',
    options: [
      ok('Scope the tool to the signed in customer'),
      { text: 'Screen every message with Model Armor jailbreak detection', why: 'The tool can still read every customer. A trick that slips past the screen still reaches them all.' },
      { text: 'Set every Gemini safety filter to its strictest level', why: 'Safety filters catch hate, harassment and dangerous content. Another customer\'s purchases are none of those.' },
      { text: 'Write a system instruction that forbids sharing data', why: 'A jailbreak is a message that talks the model out of its instructions.' },
    ],
  },

  'monitor-6': {
    ask: 'Tycho Play wants its game helper on a cheaper Gemini model with a new prompt. You need proof, before players see it, that the new setup answers real player questions as well as the old one and keeps to Play\'s content rules. How should you compare them?',
    options: [
      ok('Run rubric tests with an LLM judge, on the same questions'),
      { text: 'Score ROUGE against 500 answers staff wrote', why: 'ROUGE counts shared words. A right answer worded differently scores low, and it cannot check the content rules.' },
      { text: 'Compare player thumbs up rates for the 2 setups over a live week', why: 'That ships the new setup to players before it is shown to keep the rules, and a liked answer can still be wrong.' },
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
