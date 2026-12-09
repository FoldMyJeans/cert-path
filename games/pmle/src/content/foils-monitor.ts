// Tempting wrong versions of each unit 6 idea, for the match step. Each is the honest case for another option.
export const foilsMonitor: Record<string, { text: string; why: string }[]> = {
  'monitor-1': [
    { text: 'The only true test of a model is whether it was right. Join the 30 day labels to the predictions and track recall each week, so every alert is about real misses and never about noise in the inputs.',
      why: 'Labels arrive 30 days late, so recall shows a change a month after it starts. Input monitors see the 90 day supply change in days.' },
    { text: 'Keep the model fresh instead of watching it: retrain every Sunday on the newest refills with answers, so whatever changed is learned within a week. A model that keeps learning never drifts far, and there are no alerts for anyone to answer.',
      why: 'The newest refills with answers are a month old, so each Sunday retrain learns last month. Nothing tells you when the inputs change.' },
  ],
  'monitor-2': [
    { text: 'If the monitors did not catch the change, they are set too loose. Make every drift alert fire at 0.1 instead of 0.3, so the next shift in messages shows up early. Tighter alerts cost nothing, and the team hears about every change while it is still small.',
      why: 'The messages did not change, so no input monitor moves at any threshold. Only the labels show the new rule.' },
    { text: 'One week of lower scores can be noise. Keep the daily label check and collect another month of proof, so the team retrains only on a change that is real. A retrain on a passing blip could make the model worse.',
      why: 'The rule changed on a known date, so the cause is not in doubt. A month of waiting is a month of urgent messages sorted under the old rule.' },
  ],
  'monitor-3': [
    { text: 'A fair model should not see who is asking. Remove channel, language and age band from the columns it reads, so no group can be treated differently and Yara can sign.',
      why: 'Hiding the columns does not show who gets the worse answer, and voicemail text still differs from typed text. Slicing the evaluation shows it.' },
    { text: 'The voicemails are the risk, so watch them: add channel to Model Monitoring\'s drift watch, and an alert fires if the share of phone messages starts to grow.',
      why: 'A drift watch counts how many voicemails arrive, not how well they are answered. Recall split by channel shows that.' },
  ],
  'monitor-4': [
    { text: 'Show her what drives the model: ML.GLOBAL_EXPLAIN ranks the features that matter most across all refills, so she knows what the model weighs before she calls. One ranking covers every call she makes, and it is cheap to run once a week.',
      why: 'Global importance is about all refills, not R-5521. Her question is about this one refill, which needs a local explanation.' },
    { text: 'A reason you can read needs a model you can read. Retrain as a logistic regression and read her its weights, so every flag follows rules anyone can check. Patients and auditors can see the same numbers, with no extra tool to explain a black box.',
      why: 'Its weights are the same for every refill, so they still do not say why this one. The boosted tree with ML.EXPLAIN_PREDICT answers that today.' },
  ],
  'monitor-5': [
    { text: 'Turn every Gemini safety filter to its strictest: block low and above on every category, so anything risky in a reply is stopped before a patient sees it. It is one setting on the model the team already uses, with no new service to run.',
      why: "Safety filters catch hate, harassment, sexual and dangerous content. Another patient's refill status is none of those, so the 23 leaks pass straight through." },
    { text: 'The model leaked because nobody told it not to. Write a longer system instruction, never share another patient\'s data, and it will refuse when an attack message asks. Rules in plain words are easy to review, and Gemini follows them on every turn.',
      why: 'A jailbreak is exactly a message that talks the model out of its instructions. The tool itself must reach only the signed in patient.' },
  ],
  'monitor-6': [
    { text: 'Compare the new model with answers pharmacists wrote: ROUGE scores word overlap with 300 reference answers, a fixed number that is cheap to run and easy to explain. The answers pharmacists wrote set the standard, so the score measures exactly what Care wants.',
      why: 'A correct answer in different words scores low, and a wrong one in the same words scores high. ROUGE cannot check grounding or safety.' },
    { text: 'Run old and new side by side under Model Monitoring and compare prompt and reply length, so any change in how the assistant behaves shows up at once. It watches questions real patients ask, not a test set, and needs nothing new.',
      why: 'Length says nothing about whether an answer came from the policy pages or is safe. It needs a test that reads the answers.' },
  ],
};
