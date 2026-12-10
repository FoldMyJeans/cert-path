import type { Look } from '../engine/types';

// Picture it for unit 5, Market's returns pipeline. Neutral by rule: a look never says which option is right.
export const looksPipeline: Record<string, Look[]> = {
  'pipeline-1': [
    { name: 'DAG on Managed Service for Apache Airflow', icon: 'clock', gives: { icon: 'list', text: 'Tasks across many services, and the order they run in' }, gets: { icon: 'flow', text: 'Each task run on schedule, retried when it fails' },
      like: "an airport's departure board, timing flights across many airlines." },
    { name: 'Agent Platform Pipelines', icon: 'flow', gives: { icon: 'code', text: 'ML steps written as components in Python, with the Kubeflow Pipelines SDK' }, gets: { icon: 'tree', text: 'Each run in order, every table, model and metric it made or read recorded' },
      like: 'a lab notebook that writes itself as each experiment runs.' },
    { name: 'Ray cluster', icon: 'people', gives: { icon: 'code', text: 'Python work too big for one machine' }, gets: { icon: 'copies', text: 'The work spread across many machines at once' },
      like: 'a big job split among a crew, each taking a share.' },
  ],
  'pipeline-2': [
    { name: 'Execution caching', icon: 'copies', gives: { icon: 'flow', text: 'A step whose inputs and settings match an earlier run' }, gets: { icon: 'check', text: "That run's outputs reused, the step not run again" },
      like: 'a cook who reuses this morning\'s stock instead of boiling bones again.' },
    { name: 'enable_caching=False', icon: 'gears', gives: { icon: 'flow', text: 'A pipeline run sent with this setting' }, gets: { icon: 'flow', text: 'Every step runs again, every time' },
      like: 'boiling fresh stock for every dish.' },
    { name: 'Template Gallery', icon: 'book', gives: { icon: 'search', text: 'A common task: train, evaluate, score' }, gets: { icon: 'flow', text: 'A pipeline Google wrote, to run as is or build on' },
      like: 'a recipe book of tested dishes.' },
  ],
  'pipeline-3': [
    { name: 'Data validation', icon: 'shield', gives: { icon: 'table', text: 'New rows, and the training data\'s columns, ranges and missing values' }, gets: { icon: 'check', text: 'The run goes on, or stops with the column that broke' },
      like: 'checking the ingredients before cooking.' },
    { name: 'Evaluation gate', icon: 'check', gives: { icon: 'brain', text: 'A new model and the live one, scored on the same test set rows' }, gets: { icon: 'arrows', text: 'Deploy only if the new one wins' },
      like: 'tasting the new dish against the old one before it goes on the menu.' },
    { name: 'Drift alert', icon: 'bell', gives: { icon: 'chart', text: 'Live inputs to a deployed model, week by week' }, gets: { icon: 'mail', text: 'An alert when they move far from before' },
      like: 'a thermometer on the fridge that beeps when it warms up.' },
  ],
  'pipeline-4': [
    { name: 'Feature table and Feature Store', icon: 'stack', gives: { icon: 'code', text: 'One definition of a feature, computed into one table' }, gets: { icon: 'table', text: 'The same values read by training, and served by ID in milliseconds' },
      like: 'one master price list that every till and every report reads.' },
    { name: 'TRANSFORM clause', icon: 'gears', gives: { icon: 'table', text: 'Prep steps written inside CREATE MODEL, on a row\'s own columns' }, gets: { icon: 'brain', text: 'The same prep run at training and at every ML.PREDICT' },
      like: 'a recipe that includes its own chopping steps.' },
    { name: 'Shared preprocessing code', icon: 'code', gives: { icon: 'code', text: 'One Python function, imported by training and by the endpoint' }, gets: { icon: 'check', text: 'The same math on both paths, on the fields each one is given' },
      like: 'one measuring cup used in both kitchens.' },
  ],
  'pipeline-5': [
    { name: 'Quality trigger', icon: 'gauge', gives: { icon: 'table', text: 'Predictions joined to their true answers, once they arrive' }, gets: { icon: 'bell', text: 'A retrain when the score falls under a line' },
      like: 'a teacher who reteaches when test scores drop.' },
    { name: 'Drift trigger', icon: 'chart', gives: { icon: 'table', text: 'Live inputs compared with training inputs, every day' }, gets: { icon: 'bell', text: 'A retrain when the gap crosses a line' },
      like: 'a teacher who reteaches when a new kind of class walks in.' },
    { name: 'Schedule trigger', icon: 'clock', gives: { icon: 'clock', text: 'A date and time' }, gets: { icon: 'flow', text: 'A retrain then, whatever happened' },
      like: 'a teacher who reteaches on the 1st of each month.' },
  ],
  'pipeline-6': [
    { name: 'Cloud Build trigger', icon: 'gears', gives: { icon: 'code', text: 'A code commit' }, gets: { icon: 'check', text: 'Tests run and step images built (CI), then the pipeline deployed (CD)' },
      like: 'a spell checker that runs every time you save.' },
    { name: 'Continuous training', icon: 'flow', gives: { icon: 'bell', text: 'New data, drift or a schedule' }, gets: { icon: 'brain', text: 'The pipeline retrains the model by itself' },
      like: 'a bakery that bakes when the shelves run low.' },
    { name: 'Evaluation gate', icon: 'check', gives: { icon: 'brain', text: 'A newly trained model and the live one' }, gets: { icon: 'arrows', text: 'Deploy only if the new one wins' },
      like: 'tasting the new dish against the old one before it goes on the menu.' },
  ],
};
