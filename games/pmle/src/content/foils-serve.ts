// Tempting wrong versions of each unit 4 idea, for the match step. Each is the honest case for another option.
export const foilsServe: Record<string, { text: string; why: string }[]> = {
  'serve-1': [
    { text: 'Score every card in a nightly batch job, which is far cheaper than a server that runs all day. Checkout then reads last night\'s score for the card, a quick lookup well inside 100 milliseconds.',
      why: "Last night's score knows nothing about this swipe: its amount, its merchant, how far from home it is. Fraud happens in the swipe itself." },
    { text: 'The model already lives in BigQuery ML, so keep it there. Write each swipe to BigQuery and run ML.PREDICT on it, with no new service to deploy and the predictions stored next to the data.',
      why: 'ML.PREDICT runs as a query, which takes seconds, not milliseconds. At 400 swipes a second, checkout would time out.' },
  ],
  'serve-2': [
    { text: 'Write your own small Python server and Dockerfile for the model. You control every line, it can do anything the team asks later, and you are never limited by what Google happens to support.',
      why: 'XGBoost has a prebuilt container, so your own server is code to write, test and keep up for nothing extra. Build one only for a framework without one.' },
    { text: 'Wrap the model in a custom inference routine with preprocess and postprocess steps, so the container is built for you and the model is ready for any cleanup the team needs later.',
      why: 'model.bst takes rows and returns a score, with nothing to do before or after. A routine adds code nobody needs; the prebuilt container already runs it.' },
  ],
  'serve-3': [
    { text: 'The safest rollback is a clean one: find v2\'s file and upload it again as v4. The newest version is then the good one, the deploy step picks it up, and the history shows exactly what happened.',
      why: 'v2 is still in Model Registry with its scores. Uploading it again copies it as v4, which is slower and loses the link to v2\'s evaluation. Moving the alias is the rollback.' },
    { text: 'Keep the broken model apart from the good one: register v2\'s file as a separate model, fraud-rollback, and point the endpoint at it, so v3 cannot be picked up by accident.',
      why: "Tycho's deploy step deploys whatever carries the champion alias on the fraud model. A separate model breaks that, and v2 is already there." },
  ],
  'serve-4': [
    { text: 'The fair way to know which version is better is a real experiment: split traffic 50/50 between v3 and v4 for two weeks, then compare fraud caught and false alarms between the halves.',
      why: 'v4 already beat v3 offline. A 50/50 split sends 600,000 swipes a day to a version nobody has seen live, when 5% would show any surprise just as well.' },
    { text: 'Send v4 a copy of every swipe for two weeks while only v3\'s answers are used, so no customer is ever affected and the two versions can be compared on every swipe.',
      why: "A shadow is safe, but v4's answers decide nothing, so it takes two weeks to learn what a 5% canary shows in a day, with v4 already ahead." },
  ],
  'serve-5': [
    { text: 'Checkout already sees every swipe, so let the checkout app count each card\'s history and send it with the swipe. No new service is needed, and the number is there in time.',
      why: "The app's count would come from different code than training used, so the model gets numbers it never learned from. That gap is training serving skew." },
    { text: 'The training features were computed in BigQuery, so read them from there: query the card\'s rows on every swipe, and the model gets exactly the numbers training used.',
      why: 'A BigQuery query takes seconds, and checkout waits 100 ms. Feature Store serves the same tables by card ID in milliseconds.' },
  ],
  'serve-6': [
    { text: 'The replicas are overloaded, so give each one a much bigger machine. Each copy then handles more swipes, and the 2 replicas that already exist are enough for payday noon. Fewer machines also means fewer things to watch, and night traffic costs no more than before.',
      why: 'One request takes 31 ms on the small machine already. The trouble is the queue at 900 a second, and 2 replicas cannot share that, however big.' },
    { text: 'Answers slow down when the server works hard, so add a GPU to each replica. The model\'s math runs in parallel, and each swipe gets its answer sooner under load. The 2 replicas stay as they are, so nothing about the endpoint setup changes.',
      why: 'This is a tree model, which a GPU barely speeds up. More copies sharing the load fix the queue; a GPU adds cost without fixing it.' },
  ],
  'serve-7': [
    { text: 'Deep networks are built for GPUs, so serve this one on GPU replicas. Its math runs in parallel, p95 drops well under 100 ms, and recall stays at 87. The network itself is untouched, so there is no risk of losing the 3 extra frauds it catches.',
      why: 'GPUs add $2,100 a month to a $700 bill, more than the extra frauds caught save. Quantizing gets under 100 ms on the CPUs Tycho already pays for.' },
    { text: 'To make a model much faster, distill it: train a small student model to copy the network\'s answers. The student is tiny, runs on the same CPUs, and keeps most of the accuracy. It is the standard way to put a big model where a big model will not fit.',
      why: 'Distilling is a new training project, and the student may lose more recall than 85 allows. 8 bits already reaches 72 ms at 86 in 100.' },
  ],
};
