import type { Teach } from '../engine/types';
import { t } from './teach-kit';

// Unit 5: comparisons for terms a case is the first to need, keyed by that case. See teach.ts.
export const teachPipeline: Record<string, Teach[]> = {
  'orch-tfx': [
    t('TFX', 'flow', 'a boxed kit of standard kitchen stations for TensorFlow recipes.'),
    t('Kubeflow Pipelines SDK', 'doc', 'the Python kit for writing a pipeline step by step.'),
  ],
  'orch-exam-freight': [t('Eventarc', 'bell', 'a doorbell that starts a job when something happens.')],
  'orch-x-notify': [t('Exit handler', 'bell', 'the last person out, who always locks up whatever happened in the day.')],
  'orch-x-retry': [t('Execution caching', 'copies', 'reusing yesterday\'s stock when the ingredients have not changed.')],
  'cache-share': [t('Pipeline template', 'doc', 'a printed recipe card others can cook from.')],
  'cache-gcpc': [t('Google Cloud Pipeline Components', 'box', 'ready made kitchen stations Google built for common steps.')],
  'cache-x-parallel': [t('ParallelFor', 'copies', 'the same recipe cooked at 8 stoves at once.')],
  'cache-x-labels': [t('Resource labels', 'tag', 'name tags on every item, so the bill can be split by team.')],
  'val-bq': [t('Model Monitoring', 'eye', 'a weather station that compares today with the season\'s normal.')],
  'retrain-x-gcs': [t('Cloud Build', 'gears', 'a workshop that tests and packs your code each time it changes.'), t('Build trigger', 'bell', 'a doorbell that starts a build when new code arrives.')],
};
