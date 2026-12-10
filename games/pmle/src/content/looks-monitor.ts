import type { Look } from '../engine/types';

// Picture it for unit 6, Tycho Care's live models. Neutral by rule: a look never says which option is right.
export const looksMonitor: Record<string, Look[]> = {
  'monitor-1': [
    { name: 'Model Monitoring', icon: 'eye', gives: { icon: 'table', text: 'Live inputs, the training data and earlier weeks of live inputs' }, gets: { icon: 'mail', text: 'An email when a feature moves past its threshold' },
      like: 'a weather station that compares today with the season\'s normal.' },
    { name: 'Skew and drift', icon: 'chart', gives: { icon: 'chart', text: '2 spreads of the same feature' }, gets: { icon: 'number', text: 'A distance: skew against training, drift against earlier weeks' },
      like: 'comparing this class\'s heights with last year\'s class, and with last month\'s.' },
    { name: 'Label tracking', icon: 'check', gives: { icon: 'table', text: 'Predictions joined to their true answers, once they arrive' }, gets: { icon: 'chart', text: 'Recall, week by week' },
      like: 'marking a test once the answer key comes back.' },
    { name: 'Scheduled retrain', icon: 'clock', gives: { icon: 'clock', text: 'A day of the week' }, gets: { icon: 'brain', text: 'A new model from the newest rows with answers' },
      like: 'reprinting the timetable every Sunday.' },
  ],
  'monitor-2': [
    { name: 'Data drift', icon: 'chart', gives: { icon: 'mail', text: 'What arrives: the inputs' }, gets: { icon: 'bell', text: 'Seen in input monitors' },
      like: 'a different crowd walking into the same shop.' },
    { name: 'Concept drift', icon: 'arrows', gives: { icon: 'mail', text: 'The same inputs, a new right answer' }, gets: { icon: 'check', text: 'Seen only in the labels' },
      like: 'the same crowd, but the shop changed what counts as a sale.' },
    { name: 'Alert threshold', icon: 'dial', gives: { icon: 'number', text: 'A drift reading, such as 0.12' }, gets: { icon: 'bell', text: 'An alert when it passes the line: 0.3, or 0.1' },
      like: 'the setting on a smoke alarm.' },
    { name: 'Retrain on new labels', icon: 'brain', gives: { icon: 'table', text: 'Recent rows, labeled under the current rule' }, gets: { icon: 'brain', text: 'A model that learns that rule' },
      like: 'a new edition of the textbook after the rules change.' },
  ],
  'monitor-3': [
    { name: 'Slice', icon: 'split', gives: { icon: 'table', text: 'Evaluation rows, and a group column such as channel' }, gets: { icon: 'chart', text: 'The score for each group on its own, against a floor' },
      like: 'a school report by class, not only for the whole school.' },
    { name: 'Dropping columns', icon: 'table', gives: { icon: 'table', text: 'A training table without some columns' }, gets: { icon: 'brain', text: 'A model that never reads them' },
      like: 'grading essays with the names covered.' },
    { name: 'Drift watch on a column', icon: 'eye', gives: { icon: 'chart', text: '1 column\'s live mix, week by week' }, gets: { icon: 'bell', text: 'An alert when the mix shifts' },
      like: 'counting how many visitors come by bus each week.' },
  ],
  'monitor-4': [
    { name: 'ML.EXPLAIN_PREDICT', icon: 'search', gives: { icon: 'doc', text: '1 row, such as one refill' }, gets: { icon: 'list', text: 'Its score, and how much each feature pushed it up or down from a typical score: its feature attributions' },
      like: 'a receipt that itemizes one bill: each line is a feature attribution.' },
    { name: 'ML.GLOBAL_EXPLAIN', icon: 'chart', gives: { icon: 'table', text: 'A trained model and all its rows' }, gets: { icon: 'list', text: 'Features ranked by how much they matter overall' },
      like: 'a year\'s spending summary by category.' },
    { name: 'Logistic regression weights', icon: 'number', gives: { icon: 'brain', text: 'A simple model: one weight per feature' }, gets: { icon: 'list', text: 'The same fixed weights read for every row' },
      like: 'a price list: the same rule for every customer.' },
  ],
  'monitor-5': [
    { name: 'Safety filters', icon: 'shield', gives: { icon: 'chat', text: 'Each reply Gemini writes' }, gets: { icon: 'check', text: 'Blocked if scored as hate, harassment, sexual or dangerous above a level' },
      like: 'a broadcast delay that bleeps certain words.' },
    { name: 'Model Armor', icon: 'shield', gives: { icon: 'chat', text: 'Each prompt in and each reply out' }, gets: { icon: 'check', text: 'Injection, jailbreaks, harmful content and sensitive data blocked or masked' },
      like: 'a security desk that checks what comes in and what goes out.' },
    { name: 'Scoped tool', icon: 'key', gives: { icon: 'person', text: 'The signed in patient' }, gets: { icon: 'lock', text: 'A tool that can read only that patient\'s records' },
      like: 'a hotel key that opens one room.' },
    { name: 'System instruction', icon: 'doc', gives: { icon: 'list', text: 'Rules written in text, sent before every conversation' }, gets: { icon: 'chat', text: 'Replies that follow them, most of the time' },
      like: 'a briefing note handed over before every shift.' },
  ],
  'monitor-6': [
    { name: 'Gen AI evaluation service', icon: 'check', gives: { icon: 'chat', text: 'A set of questions, a model and a prompt, old and new' }, gets: { icon: 'chart', text: 'Rubric based metrics: scores on a checklist, such as grounding and safety, graded by an LLM judge, a model that marks answers' },
      like: 'an examiner marking every answer against a rubric.' },
    { name: 'ROUGE', icon: 'number', gives: { icon: 'doc', text: 'A reply and a reference answer' }, gets: { icon: 'number', text: 'How many words they share' },
      like: 'checking an essay by counting words it shares with the model answer.' },
    { name: 'Model Monitoring on length', icon: 'eye', gives: { icon: 'chat', text: 'Live prompts and replies' }, gets: { icon: 'chart', text: 'How their length moves, week by week' },
      like: 'a postal scale that logs the weight of every letter.' },
  ],
};
