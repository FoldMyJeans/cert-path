import type { Teach } from '../engine/types';
import { t } from './teach-kit';

// Unit 2: terms an incident is the first to need. See teach.ts.
export const teachData: Record<string, Teach[]> = {
  'leakage-exam-loans': [t('ML.EXPLAIN_PREDICT', 'search', 'a receipt that itemizes one bill.')],
  'time-split-peek': [
    t('Trial', 'clock', 'one bake of a recipe, with one oven setting tried.'),
    t('Cross validation', 'copies', 'taking turns: each part of the class sits the test once while the rest study.'),
  ],
  'time-split-folds': [t('Folds', 'stack', 'the equal piles you cut a deck into, so each pile takes a turn.')],
  'time-split-exam-tactics': [t('Slice', 'split', 'a school report by class, not only for the whole school.')],
  'time-split-exam-screening': [t('BigQuery DataFrames', 'table', 'giving pandas commands to the warehouse, which runs them on every row.')],
  'time-split-exam-misroutes': [
    t('Downsampling', 'split', 'tasting a spoonful from each big pot instead of the whole pot.'),
    t('Upweighting', 'coin', 'scoring each spoonful as if it were the pot.'),
  ],
  'prep-tool-stream': [t('Managed Service for Apache Spark', 'gears', 'renting a crew of workers with their own tools, who run Spark jobs for you. It used to be called Dataproc.')],
  'prep-tool-sample': [t('CSV', 'table', 'a spreadsheet saved as plain text, one row per line.')],
  'prep-tool-photos': [t('JSON', 'list', 'a form written as text: each field name with its value.')],
  'prep-tool-tft': [
    t('TensorFlow', 'brain', 'a popular toolkit for building neural networks.'),
    t('Vocabulary', 'book', 'the list of every word a model knows, each with its own number.'),
    t('tf.Transform', 'gears', 'a recipe card that works out its numbers once over all the data, then travels with the model.'),
    t('MLTransform', 'flow', 'the factory line step that follows such a recipe card.'),
  ],
  'prep-tool-exam-views': [
    t('Pub/Sub', 'mail', 'a post office: senders drop messages in, and subscribers pick them up.'),
    t('Autoscaling', 'people', 'a store manager who opens checkout lanes as the queue grows.'),
  ],
  'prep-tool-exam-admissions': [t('Colab Enterprise', 'people', 'a car share for notebooks: Google does the servicing.')],
  'prep-tool-exam-suppliers': [t('Cloud Data Fusion', 'flow', 'drawing a conveyor belt on a whiteboard, and the belt gets built.')],
  'pii-reverse': [t('De-identify', 'shield', 'blacking out names on a document before it is passed around.')],
  'pii-exam-doses': [
    t('Differential privacy', 'shield', 'adding a little noise to every answer, so no one person can be picked out.'),
    t('Federated learning', 'people', 'teachers mark papers at each school and send on only the grades.'),
  ],
  'pii-exam-postcodes': [t('Privacy unit', 'person', 'the thing the noise hides: one visit, or one whole person.')],
  'notebook-gpu': [
    t('Compute Engine', 'server', 'renting a bare computer by the hour.'),
    t('Container, and a custom container', 'box', 'a moving box that holds every tool a job needs; a custom one you pack yourself.'),
    t('JAX', 'code', 'a toolkit for fast number crunching on GPUs.'),
    t('scikit-learn', 'code', 'a popular Python library of classic models.'),
  ],
  'notebook-schedule': [
    t('Agent Platform Pipelines', 'flow', 'a recipe that runs its steps in order, the same way every time.'),
    t('Component', 'gears', 'one step of that recipe.'),
    t('Scheduled notebook run', 'clock', 'an oven timer for a notebook.'),
    t('Runtime template', 'gears', 'a saved car setup: seat and mirrors the same every time.'),
    t('Lineage', 'tree', 'a family tree for a model: which data and code made it.'),
  ],
  'notebook-git': [
    t('Git', 'code', 'track changes for code: every saved version, and who changed what.'),
    t('GitHub', 'cloud', 'a shared online shelf for those saved versions.'),
  ],
  'notebook-exam-solver': [t('Cloud Scheduler', 'clock', 'an alarm clock that starts a job at a set time.')],
  'notebook-exam-audit': [t('Conda environment', 'box', 'a separate toolbox for one project, so its tool versions never clash with another\'s.')],
  'experiments-monthly': [t('Artifact', 'box', 'anything a step hands on: a table, a model, a file.')],
  'experiments-judge': [
    t('LLM, large language model', 'brain', 'a model trained on a huge library of text, such as Gemini.'),
    t('LLM judge', 'check', 'a second model marking the first one\'s answers against a checklist.'),
    t('Gen AI evaluation service', 'check', 'an examiner who runs that marking for you.'),
  ],
};
