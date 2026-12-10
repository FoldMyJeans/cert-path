// Tempting wrong versions of each unit 5 idea, for the match step. Each is the honest case for another option.
export const foilsPipeline: Record<string, { text: string; why: string }[]> = {
  'pipeline-1': [
    { text: 'When steps must run in order every week, schedule them as a DAG on Managed Service for Apache Airflow. It runs, retries and logs each task, and its run history shows what happened each week.',
      why: 'Airflow knows tasks ran, not which orders and settings made each model. Pipelines record every table and model they make, so a model traces back to its data.' },
    { text: 'Run the 4 steps as Python tasks on a Ray cluster on Agent Platform. Ray spreads the work across machines, so the weekly run finishes fast, and the steps stay plain Python the team already writes.',
      why: 'Ray spreads heavy Python across machines. These 4 steps are BigQuery queries, and Ray records nothing about what made each model.' },
  ],
  'pipeline-2': [
    { text: 'A pipeline you are still editing should start clean each time. Keep caching off, so every step runs fresh and no old output can hide a mistake in the new evaluate code.',
      why: 'The pull reads a dated snapshot, so it gives the same rows every time. Caching reruns the evaluate step she changed and reuses only what did not change.' },
    { text: 'Writing pipelines by hand is where waste creeps in. Rebuild it from a Template Gallery template, so each step is Google\'s tested version and runs as cheaply as it can.',
      why: 'A template still pulls 2 years of orders on every run if caching is off. The waste is the setting, not the steps.' },
  ],
  'pipeline-3': [
    { text: 'A bad model must never reach customers, so add an evaluation gate after training. v7 deploys only if it beats v6 on the same test set orders, and a model trained on broken rows will lose.',
      why: 'The gate helps, but the test set came from the same broken export. Check the rows first, so a bad pull stops before training at all.' },
    { text: 'Problems show up in live data, so watch it: alert on input drift in live orders once a new model is deployed, and roll back when the alert fires. The alert watches what customers really send, which no test on old rows can see.',
      why: 'The alert fires after a broken model is already flagging live orders. A validation step stops the run before anything ships.' },
  ],
  'pipeline-4': [
    { text: 'Write the count once in Python and import it in the training step and in the endpoint\'s preprocess step. One function, one definition, and the 2 paths can never disagree. It is plain Python the team owns, with no new service to run or pay for.',
      why: "The endpoint only has the request. It cannot count a shopper's past returns without reading other rows, so it needs a store that serves them." },
    { text: 'Move the count into TRANSFORM, so the model carries its own prep. Training and every prediction then run exactly the same SQL, with nothing extra to deploy. The count lives with the model it feeds, so a new version can never ship with an old definition.',
      why: "TRANSFORM sees only the row's own columns. A shopper's returns in the last 90 days are built from other rows." },
  ],
  'pipeline-5': [
    { text: 'Retrain when the model gets worse, not before. Track caught on newly labeled orders and start a retrain when it falls under 70, so every retrain answers a real drop. Quality is what Market cares about, so it is the fairest signal to act on, and a retrain never runs for nothing.',
      why: 'Returns land up to 30 days late, so caught falls a month after the shoppers change. Drift in the inputs shows the change in days.' },
    { text: 'Retraining on a calendar is the simplest rule: the 1st of each month, on orders whose returns are final. Every model trains on complete labels, and nobody has to watch anything. A steady rhythm also makes the bill and the review work easy to plan.',
      why: 'The holiday shift came mid month and lasted weeks. A monthly run on month old orders would have trained on shoppers who had already changed.' },
  ],
  'pipeline-6': [
    { text: 'The pipeline already retrains every Sunday, so let continuous training be the test: if new code breaks, the Sunday run fails and shows exactly which step broke. It tests the real pipeline on real data, which no separate test setup can match.',
      why: 'That is what happened this week, and the model missed its retrain. A Cloud Build test on each commit finds the break in minutes, days earlier.' },
    { text: 'Nothing bad ships while the evaluation gate stands: a broken change cannot produce a model that beats the champion, so it never reaches customers. The champion keeps answering, and the team fixes the code on Monday with nobody harmed.',
      why: "The gate stops bad models, not broken code. When the train step crashes, there is no model to compare, and the week's retrain is still lost." },
  ],
};
