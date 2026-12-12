import type { Level, Unit } from '../engine/types';

// The options under each level's reflection question ("The question" on the Done step). Each set answers that exact
// question: the right answer, with both halves when the question asks 2 things, and 2 tempting wrong answers to the
// same question, each a reason a learner might really give. A player who answered right in their own words should
// recognize the right one as theirs. Lengths are kept close so the right one never stands out (reflect.test.ts).
// The level's idea is still shown after the pick. See docs/qa-map.md.

type Opts = NonNullable<Level['reflectOptions']>;
const o = (right: string, ...wrong: [string, string][]): Opts => ({ right, wrong: wrong.map(([text, why]) => ({ text, why })) });

export const reflectOptions: Record<string, Opts> = {
  // Unit 1
  'lowcode-1': o(
    'Market wanted a yes or no for each order, will it come back, and past orders already held that answer.',
    ['Market wanted to know how many orders come back each day, and a daily count is a number to predict, which is what the stock team plans around.', 'A daily count is a forecast. Market asked about each single order, so it needed a yes or no per order.'],
    ['Market had no answer column yet, so the model had to sort orders into groups that look alike.', 'Past orders already said which ones came back. Grouping lookalikes is for tables with no answer at all.'],
  ),
  'lowcode-2': o(
    'Returns are rare, 4 in 100, so a model that flags nothing is still 96% right. What matters is how many returns it catches.',
    ['96% is fine for most models, but Market had promised its team 99% before it would trust the scores, so the model needed more training first.', 'A higher accuracy would hide the same problem. A model can flag nothing and still have high accuracy.'],
    ['It was trained on too few orders, so the 96% would drop as soon as it met new orders in the shop.', 'The number was not wrong. It measured the wrong thing for a rare event: it says nothing about returns caught.'],
  ),
  'lowcode-3': o(
    'TRANSFORM saves the band edges and the average from training with the model, so every 6 am order gets the same ones.',
    ['TRANSFORM works out the bands again from each morning\'s orders, so they always fit the new day of sales, whatever prices that morning brings.', 'That is what broke it. Edges worked out from new rows move; TRANSFORM keeps the edges training used.'],
    ['It made the scoring query much faster, so the 6 am job finished before its time limit ran out.', 'Speed was never the problem. The scoring rows were missing the columns the model was trained on.'],
  ),
  'lowcode-4': o(
    'The return reasons are Market\'s own labels, which a ready made API does not know, and Market had labeled photos to learn from.',
    ['A ready made vision API cannot read photos of clothes at all, so AutoML was the only tool left to try for sorting the returned items.', 'It can name a shirt or a shoe. What it cannot learn is Market\'s own reasons, like a torn seam.'],
    ['AutoML is always more accurate than a ready made API, because it trains a fresh model for every job.', 'For general labels the ready made API is the better pick. AutoML wins here because the labels are Market\'s own.'],
  ),
  'lowcode-5': o(
    'The answers come from Market\'s own help pages, and they change, so the model should read them each time, not learn them once.',
    ['Tuning cannot teach a model anything new, so it would have changed nothing about the answers, however many past chats it saw.', 'Tuning can teach a task or a style. It is the wrong fix for facts that change every month.'],
    ['Grounding makes the model write in Market\'s own friendly voice, which is what shoppers were missing.', 'Grounding adds facts at answer time. A voice or style is what tuning is for.'],
  ),
  'lowcode-6': o(
    'The same pages went with every question. The cache bills that repeated part for less, and the model still reads them, so answers stay the same.',
    ['The cache keeps the answers to common questions, so Gemini returns a saved answer instead of writing a new one, and most questions repeat.', 'The cache holds the repeated input, the help pages, not answers. Every question is still answered fresh.'],
    ['Caching holds the questions and runs them later as one batch, at half price, so each answer costs less.', 'That is batch inference, and shoppers are waiting. Caching keeps answers live and only cuts the cost of the repeated pages.'],
  ),
  // Unit 2
  'data-1': o(
    'A column filled in after delivery handed the model the answer. With only what is known at 8 am, the test sees what the live model sees.',
    ['Dropping columns made the model simpler, so it stopped memorizing the training rows and did as well live as it had on the test set.', 'The problem was not too many columns. One column held the answer, and the live model never gets it at 8 am.'],
    ['The test set rows had been picked at random. Testing on later days instead made test set and live recall agree.', 'A date split makes the test fairer but keeps the column with the answer in it, so recall still lies.'],
  ),
  'data-2': o(
    'The model will be used on next month, so the test must use months after the training months, the way it runs live.',
    ['Random days left too few late parcels in the test, so recall jumped around from one run to the next and hid the honest number.', 'The number of late parcels was not the gap. Random days let the model learn from weeks after the ones it was tested on.'],
    ['A split by date gives each set the same share of late parcels, so recall is measured the same way in each.', 'It does not balance the sets. It keeps the test after the training, the way the model meets the future.'],
  ),
  'data-3': o(
    'The 6 TB log is already a table in BigQuery and the work is grouping and counting, so SQL does it where the data sits.',
    ['SQL is the only tool that can read a table stored in BigQuery, so every other choice needed an export of the whole 6 TB first.', 'Dataflow, Spark and pandas can all read it. SQL fits because the work is grouping and the data need not move.'],
    ['BigQuery loads the whole log into memory at once, which a notebook machine has no room to do.', 'It is the other way round. BigQuery runs the query next to the data; loading 6 TB into memory is what pandas would fail at.'],
  ),
  'data-4': o(
    'The model needs a driver to join on, not a name. A token keeps the join and drops the people; hidden columns still hold them.',
    ['Hiding the columns would have broken the joins between tables, and the model needs those joins to learn which driver ran late.', 'The joins use the driver id, which policy tags would leave alone. The problem is that the names are still in the table.'],
    ['A token is locked so nobody can read or join on it again, which is safer than letting HR read the names.', 'A token is consistent, so rows still join. That is why it fits: the link stays and the person goes.'],
  ),
  'data-5': o(
    'The team needed to share notebooks and see who ran what, without looking after machines, since Google runs Colab Enterprise.',
    ['Colab Enterprise is the only notebook that shuts down idle machines, and the 62 hour weekend bill was the problem it had to fix.', 'Workbench can stop idle machines too. The difference is sharing and who looks after the machines.'],
    ['Colab Enterprise lets the team bring its own software setup and service account, which Freight needed.', 'That is Workbench\'s strength. Colab Enterprise fits when sharing matters more than control.'],
  ),
  'data-6': o(
    'While ideas change, each run needs its data, settings and metrics side by side. A pipeline repeats a run once it is chosen.',
    ['Experiments reruns the best try again on its own, so nobody has to remember the settings, data and notebook version that made it.', 'Experiments reruns nothing. It records each run so you can compare them.'],
    ['A pipeline cannot run code from a notebook, so Experiments was the only place her runs could go.', 'Notebook code can become a pipeline. It is just too early to fix the steps while ideas still change.'],
  ),
  // Unit 3
  'train-1': o(
    'It is a table with a yes or no per player. Trees do best on tables; deep networks pay off on images or text; a forecast is one number over time.',
    ['A deep network would get a higher AUC on this table, but the team writes SQL, so BigQuery ML was easier for them to build and keep running.', 'On this table a deep network gets no better AUC. Boosted trees win on tables, not only because of the team\'s SQL.'],
    ['Boosted trees are the only kind of model BigQuery ML can train, so the choice was made by the tool.', 'BigQuery ML trains forecasts, linear models and more. Boosted trees fit because the data is a table with one answer per player.'],
  ),
  'train-2': o(
    'Validation loss turned up while training loss fell: it began memorizing. The best epoch is the model from just before.',
    ['Training for longer let both curves come down together, until they met at the same low loss and the gap closed on its own.', 'Training longer widened the gap. The fix was to stop at the best epoch, not to keep going.'],
    ['The model was too simple for the data, and keeping the best epoch gave it the capacity it was missing.', 'Too simple is when both curves stay high. Here training kept falling, so the model was memorizing.'],
  ),
  'train-3': o(
    'With 40 trials, a few at a time lets each round learn from the last. A grid spends trials evenly; all 40 at once learns nothing.',
    ['Running all 40 at once would have cost far more machines at the same moment, and the budget for this tuning job was tight.', 'Trials cost the same either way. The point is that trials run at once cannot learn from each other.'],
    ['A grid only tests settings along one line, so it skips most of the values worth trying.', 'A grid covers every corner evenly, hopeless ones included. What wins is a search that learns from earlier trials.'],
  ),
  'train-4': o(
    'The GPUs were 30% busy, waiting for data. More GPUs would wait too; parallel reads and prefetching fed the ones there.',
    ['The model was too small to keep 4 GPUs busy, so reading more data at a time gave each GPU more work to do.', 'The model was not the bottleneck. The GPUs sat idle waiting for the input.'],
    ['More GPUs would have run out of memory with this batch size, so the input had to be split up first.', 'Memory was never the symptom. 30% busy means waiting for data, and more GPUs only wait more.'],
  ),
  'train-5': o(
    'The code needs a private library no prebuilt image has. Built into a custom container once, every run starts ready.',
    ['Prebuilt containers cannot run PyTorch code, so a custom container was needed for the model to start on Agent Platform.', 'They can. What they do not have is this team\'s private library.'],
    ['A custom container trains the model faster, since it skips the layers a prebuilt image carries.', 'Training speed is the same. The gain is a library built in once, so no job spends time installing it.'],
  ),
  'train-6': o(
    'Large batches of matrix math, big tables of learned numbers, no custom operations: the work a TPU is built for.',
    ['TPUs are always faster than GPUs for training, so a TPU is the right default for any model of this size, whatever its math.', 'Not for every model. GPUs win when custom operations must run partly on the CPU.'],
    ['The model had custom operations that only a TPU can run, so CPUs and GPUs could not train it at all.', 'It is the other way round. Custom operations that need the CPU point to GPUs.'],
  ),
  'train-7': o(
    'It fit on 1 GPU, so a full copy on each with a quarter of the rows keeps all 4 busy. Splitting it is for a model too big to fit.',
    ['Data parallel adds no cost of its own, so every GPU you add makes each step that much faster, with nothing lost.', 'Each extra worker spends part of every step sharing updates. More workers is never free.'],
    ['Model parallel only works on TPUs, so on 4 GPUs data parallel was the only split there was.', 'Model parallel works on GPUs too. It just makes GPUs take turns when the model already fits on one.'],
  ),
  'train-8': o(
    'The facts were fine and a longer prompt did not fix the voice. A voice is learned from examples, and there were 3,000 rated replies.',
    ['Grounding failed because the help center pages were out of date, and tuning taught the model the newer facts that grounding kept missing.', 'The pages were fine. Grounding fixes facts, and the problem here was the voice.'],
    ['Tuning was cheaper and quicker than writing and testing a longer prompt with more examples in it.', 'Tuning costs more. It was worth it because good prompting could not reach the voice, and there were rated examples to learn from.'],
  ),
  // Unit 4
  'serve-1': o(
    'Fraud shows in this swipe, with the shopper waiting. A nightly job scored the card before the swipe; an endpoint scores it in 100 ms.',
    ['A batch job cannot read card data during the day, so an endpoint was the only way to reach the card while the shop is open.', 'A batch job reads card data fine. It just runs before this swipe exists.'],
    ['An endpoint costs less per answer than a batch job once there are more than a few swipes a second.', 'It costs more. It is worth it because the answer must come during the swipe.'],
  ),
  'serve-2': o(
    'XGBoost has a prebuilt container that serves model.bst as it is. A framework with none, or extra code around the model, needs a custom one.',
    ['The prebuilt one runs faster than any custom server. Only a very large model, too big for the prebuilt one, would need a custom container.', 'Size does not decide it. A custom container is for a framework with none, or extra code around the model.'],
    ['model.bst is a small file, so it fits the prebuilt one. A custom one is for when the bank wants its own server name.', 'File size and naming do not matter. What matters is whether the framework has a prebuilt container and whether extra code is needed.'],
  ),
  'serve-3': o(
    'The alias only points at a version, so moving it is instant. Uploading v2 again makes a new copy under a new number, with no evaluation.',
    ['Uploading v2 again would have lost its training data and its evaluation metrics, so the old version could not come back as it was before.', 'The data is not touched. Uploading again is slower and leaves the same model under 2 numbers.'],
    ['Moving the alias copies v2\'s files back over v3 in one step, instead of a slow upload of the whole model.', 'An alias stores no files. It only points, so moving it copies nothing.'],
  ),
  'serve-4': o(
    'v4 had already won on the test set; only the live risk was left. A canary shows it to 5% of swipes, not half.',
    ['A 50/50 test cannot run on 1 endpoint, and a second endpoint would have doubled the serving bill for 2 weeks.', 'It can. It was the wrong tool because there was nothing left to compare, only a risk to limit.'],
    ['A canary never sends real swipes to the new version, so no customer is at risk while v4 is checked.', 'That is a shadow. A canary sends real swipes to v4, just a small share first.'],
  ),
  'serve-5': o(
    'The model learned from those numbers. Counted another way at checkout, the live inputs move away from what it learned.',
    ['The checkout app has no access to the card history, so the numbers had to come from somewhere else that already stored them.', 'The app could count it. A second count is the problem: it drifts from the tables training used.'],
    ['Reading the training tables is simply faster than counting at checkout, and the swipe has 100 ms.', 'Speed helps, but the reason is agreement: the model must get the same numbers it learned from.'],
  ),
  'serve-6': o(
    'The slow tail was a queue: too few copies for 900 swipes a second. Autoscaling adds copies at the peak; one big machine still caps out.',
    ['A bigger machine cannot load this model at all, so more small replicas were the only way to serve it at payday noon.', 'It can. It just still caps out at the peak and bills the same at 3 am.'],
    ['Autoscaling gives each copy more memory as load climbs, so every single answer comes back faster.', 'Each copy is the same. Throughput comes from more copies side by side.'],
  ),
  'serve-7': o(
    'Numbers in 8 bits shrink the model enough for 100 ms on CPUs already paid for. GPUs make 100 ms too, at 4 times the bill.',
    ['GPUs could not reach 100 ms for this network, because sending each swipe to a GPU adds too much delay on every request.', 'They could. Quantizing wins because it reaches 100 ms without the 4 times bill.'],
    ['Quantizing trains a new, smaller model to copy the big one, so it needs less hardware to answer.', 'That is distilling. Quantizing keeps the same model and stores its numbers in fewer bits.'],
  ),
  // Unit 5
  'pipeline-1': o(
    'The whole job was ML steps, and the team had to know what made each model. Pipelines records every input and output; Airflow and Ray do not.',
    ['Airflow cannot run Python code, so the 4 ML steps had to move to a tool that could run them and keep a record.', 'Airflow runs Python fine. It suits an ML step inside a wider data schedule, not a record of what made each model.'],
    ['Pipelines spreads training across many machines at once, which neither Airflow nor Ray can do.', 'Spreading Python across machines is Ray\'s job. The need here was a record of each run.'],
  ),
  'pipeline-2': o(
    'The pull reads a dated snapshot, so the same inputs always give the same rows, and the earlier output is still right.',
    ['The step had the same name as last week, so the cache could tell it was the same step and skip it without running the pull.', 'The name is not checked. The cache matches inputs and settings, and here they gave the same rows.'],
    ['Caching is always safe, since a pipeline only reuses outputs that passed every test the first time.', 'It is wrong for a step that reads something that changes, like today\'s orders. Here the snapshot does not change.'],
  ),
  'pipeline-3': o(
    'Nobody watches it, and 2 things can go wrong: bad rows, stopped before training, and a worse model from clean data, stopped before deploy.',
    ['The gate alone is enough, since a model trained on bad rows always has lower recall than the one live, so the gate catches bad rows too.', 'Not always, and it would not say what broke. The data check stops bad rows first and names the column.'],
    ['The data check alone is enough, since clean data always trains a model at least as good as the last.', 'Clean data can still make a worse model. The gate compares it with the champion on the same test set rows.'],
  ),
  'pipeline-4': o(
    'The count comes from other orders. A table gives both paths one stored number, fast; a function rebuilt 90 days of history per request.',
    ['A shared function cannot be called from both the training step and the endpoint, so it was never really shared, and the 2 copies drifted apart.', 'It can. The problem is that it still has to rebuild the history from other rows on every request.'],
    ['The table makes the count more accurate, because it is built with SQL instead of Python.', 'The count is the same. The table gives both paths one stored value, fast enough while the shopper waits.'],
  ),
  'pipeline-5': o(
    'Quality only shows once the returns are in, a month late. Inputs are known the day an order lands, so drift starts it in time.',
    ['Drift always means the model has got worse, so it is a surer trigger than any quality number, even with labels on time.', 'Drift is an early warning, not proof. It fits here because the labels that would show quality come too late.'],
    ['Drift is far cheaper to check than quality, so it suits a pipeline that runs every day.', 'Cost is not why. Quality cannot be measured until the late labels arrive.'],
  ),
  'pipeline-6': o(
    'The retrain checks the model, not the code. A test on each commit catches a broken change the day it is made.',
    ['Testing each commit makes the Sunday retrain run faster, since the code arrives already checked and the pipeline skips its own tests.', 'It does not speed up training. It catches broken code days earlier than the Sunday run would.'],
    ['A retrain would learn from the bad code, so each commit should retrain the model to check it.', 'A commit should run the code tests, not a retrain. Retraining is what new data or drift starts.'],
  ),
  // Unit 6
  'monitor-1': o(
    'Labels 30 days late only tell you about last month. Inputs can be checked today, so a change shows the day it happens.',
    ['Inputs show exactly how accurate the model is today, so the labels are not needed at all to know when to act.', 'Inputs do not give accuracy. They are an early sign that something changed, while labels are a month away.'],
    ['Waiting for labels costs more, since joining them to predictions every week is an expensive query.', 'Cost is not the reason. The labels arrive a month after the harm.'],
  ),
  'monitor-2': o(
    'The messages looked the same, but the new rule changed what counts as urgent. Only labels under the rule could show that.',
    ['The input monitors were set up wrong, so they missed a change in the messages, and retraining on new ones covered for them.', 'They worked. The inputs really did not change; their meaning did.'],
    ['The alert thresholds were too loose, and retraining reset them to the tighter values they needed.', 'No threshold catches a change that is not in the inputs. The answer changed, so the model needed new labels.'],
  ),
  'monitor-3': o(
    'An overall 0.86 hid phone messages at 0.60. A floor per channel shows the gap; dropping columns hides it from us, not the model.',
    ['Dropping the group columns makes the model ignore the channel, so it already treats every group the same and the gap closes.', 'The transcript still gives the channel away. The gap stays and nobody can measure it.'],
    ['Slicing raises overall recall by fixing the worst channel, so the board sees a better number.', 'Slicing changes no metric. It shows which group is failing and holds each to a floor.'],
  ),
  'monitor-4': o(
    'The question was about one refill. A local explanation shows what moved that score; a ranking across all refills is an average.',
    ['The ranking across all refills is not accurate enough to show a nurse in a clinic setting, so it had to be replaced.', 'It is accurate, for a different question: what matters across all refills.'],
    ['A local explanation retrains the model on this one refill, so its next score is easier to read.', 'Nothing is retrained. It explains the score this refill already got.'],
  ),
  'monitor-5': o(
    'An injection argues with any instruction, and safety filters judge harm, not whose data. Model Armor screens in and out; a tool for one patient has nothing else to leak.',
    ['Safety filters already block harmful text, so the tool scope was the only part missing to stop one patient seeing the records of another.', 'Safety filters judge harm categories, not whose data a reply shows.'],
    ['A stricter instruction would work too, but it makes every reply slower and longer to read.', 'It does not work every time. An injection can argue a model out of any instruction.'],
  ),
  'monitor-6': o(
    'A patient question has no one right wording, so word overlap can score an opposite reply almost the same. Grounding tests check meaning.',
    ['Writing 300 reference answers takes the pharmacists too long, so an automatic test that needs no reference answers is quicker to run.', 'Speed is not why. Even with reference answers, word overlap misses meaning.'],
    ['Word overlap only works in English, and Care\'s patients write in many languages.', 'Language is not the problem. Word overlap counts shared words and cannot tell when the meaning flips.'],
  ),
};

/** Puts each level's own reflection options on it. */
export function withReflect(u: Unit): Unit {
  return { ...u, levels: u.levels.map(l => (reflectOptions[l.id] ? { ...l, reflectOptions: reflectOptions[l.id] } : l)) };
}
