// Tempting wrong versions of each unit 3 idea, for the match step. Each is the honest case for another option.
export const foilsTrain: Record<string, { text: string; why: string }[]> = {
  'train-1': [
    { text: 'When the question matters, use the most capable model. A deep network in Python learns its own features from the 40 columns, so it finds patterns trees miss, and Agent Platform runs it as a training job.',
      why: "Deep networks shine on images, text or very wide data. On a table of 40 columns, boosted trees do as well or better, and Play's analysts can train them in SQL." },
    { text: 'Players stopping is a pattern over time, so model it over time: ARIMA_PLUS learns the weekly rhythm and the trend, and the weeks when players slip away show up as a falling line.',
      why: 'ARIMA_PLUS forecasts one number over time, such as total players per day. Play wants a name for each player: a yes or no per row.' },
  ],
  'train-2': [
    { text: 'While training loss is still falling, the model is still learning. Train for 80 epochs so it reaches its lowest error, and the held back score will follow once training settles.',
      why: 'Validation loss has climbed since epoch 12. More epochs fit the training rows tighter and the held back rows worse.' },
    { text: 'When a model does worse on new rows than on old ones, it has not learned enough yet. Add 2 more layers, so the network has room for the patterns that carry over to new players.',
      why: 'A bigger network memorizes even more. The gap comes from training past the best epoch, so stop there.' },
  ],
  'train-3': [
    { text: 'A fair search tries every combination once. A grid of 5 learning rates by 8 batch sizes is exactly 40 runs, covers the whole space evenly, and leaves nothing to chance.',
      why: 'A grid spends runs on settings that earlier runs already showed are poor. A tuning job that learns from earlier trials puts the 40 runs where the good settings are.' },
    { text: 'With a budget of 40 runs, start all 40 at once in one tuning job. Every trial still searches the space, and all of them finish in an hour instead of ten.',
      why: "Trials that start together cannot learn from each other, so 40 at once is close to a random search. 4 at a time lets each round learn from the last, and Oskar's budget, not the hour, is the limit." },
  ],
  'train-4': [
    { text: 'When training is too slow, add hardware. 8 GPUs do twice the math of 4, so the 11 hour run drops toward 5 and finishes before the 6:00 refresh.',
      why: 'The 4 GPUs sit 85% idle, waiting for rows from one CSV file read line by line. 8 GPUs would wait too.' },
    { text: 'Each step reads a big batch from a huge file, so steps are slow. Halve the batch, and each step is lighter, quicker to read and quicker to compute.',
      why: 'Half the batch means twice the steps, each still waiting on the same slow read. Many files read in parallel fixes the wait.' },
  ],
  'train-5': [
    { text: "Start from Google's prebuilt PyTorch container and build the private library when each job starts. There is nothing custom to look after, and every job gets the latest library code. Google keeps the base image patched, and the team never has to rebuild an image when the library changes.",
      why: 'Building the library on every job is slow, and it can break or change between nights. A custom container builds it once into an image, the same every night.' },
    { text: 'For full control over how training runs, set up Kubeflow on a new GKE cluster. The team can install any library it likes, and the model trains on machines it owns. Kubeflow is open source, so the same setup can move to any cloud later, and nothing ties the team to one platform.',
      why: 'It works, but the ML team would build and run a cluster just for this. A custom container on Agent Platform gives the same freedom, with Google running the machines.' },
  ],
  'train-6': [
    { text: 'Deep learning runs on GPUs, so 4 GPUs are the safe pick: they handle any operation, run PyTorch or TensorFlow, and cut 30 hours to a few. They are the chip most teams already know, the code needs no changes, and if the model later gains a custom step, it still runs.',
      why: 'GPUs would work, but this model is plain TensorFlow with huge matrix multiplications and big batches, which a TPU slice does faster and for less.' },
    { text: 'CPUs run anything, so take a bigger CPU machine with 96 cores. No code changes, no special chips, and more cores share the 30 hours between them. The team keeps the setup it already knows, and the machine can be resized again in minutes if it is still too slow.',
      why: 'Even 96 CPU cores do matrix math far more slowly than chips built for it, so the clock and the bill stay high.' },
  ],
  'train-7': [
    { text: "With 4 GPUs, split the network's layers across them so each one does a quarter of the work. Each chip then holds only part of the network, so it has memory to spare, and the four together get through each step faster than one could.",
      why: 'The model takes 2 GB of a 16 GB chip, so it already fits. Split across chips, each waits for the one before. Full copies that each take part of the batch run side by side.' },
    { text: 'The run is too long on one GPU, so lighten each step: halve the batch size, and every step finishes sooner. The model stays as it is, nothing has to be split or copied, and the other GPUs stay free for other work tonight.',
      why: 'Half the batch means twice the steps, so the run is not shorter, and 3 free GPUs stay idle.' },
  ],
  'train-8': [
    { text: "Ground the helper on Play's help center pages, so every reply is built from Play's own words and sounds like Play. The pages already use the slang and the short lines, they change whenever support updates them, and nothing has to be trained.",
      why: 'Grounding brings facts, and the facts are already right. The style is what fails, and 3,000 rated replies can teach it through tuning.' },
    { text: 'The prompt holds the rules, so add 20 more until the style is pinned down. Prompts are cheap to change, and no training is needed. Each new rule can come straight from a reply that went wrong, so the prompt learns from the same mistakes a tuned model would.',
      why: 'The rules and 12 samples already miss 1 reply in 5. Hundreds of rated examples teach a style better than more rules.' },
  ],
};
