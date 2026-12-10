import type { Teach } from '../engine/types';
import { t } from './teach-kit';

// Unit 3: comparisons for terms a case is the first to need, keyed by that case. See teach.ts.
export const teachTrain: Record<string, Teach[]> = {
  'model-family-explain': [t('Tree SHAP', 'search', 'splitting a group bill fairly: each feature pays for its share of the score.')],
  'model-family-exam-refusals': [t('ML.GLOBAL_EXPLAIN', 'chart', 'a year\'s spending summary by category.')],
  'model-family-exam-damage': [t('Softmax', 'chart', 'a pie chart of chances that always adds up to 100%.')],
  'overfit-under': [t('Dropout', 'people', 'practicing with a random few teammates benched each time, so nobody leans on one star.')],
  'overfit-flat': [
    t('Regularization', 'dial', 'a word limit on an essay: it keeps the model from saying more than the data supports.'),
    t('L1 and L2 (L1_REG, L2_REG)', 'coin', 'a tax on large weights: L1 can push a weight to zero, L2 keeps every weight small.'),
  ],
  'overfit-data': [t('Learning rate', 'gauge', 'the size of each step downhill: too big and you overshoot, too small and you crawl.')],
  'overfit-bqml': [t('DNN', 'brain', 'a deep neural network: a stack of filters, each one finding a pattern in the last.')],
  'overfit-augment': [t('Data augmentation', 'photo', 'showing a child the same cat from different angles.')],
  'overfit-exam-baskets': [
    t('Keras', 'code', 'a short, friendly way to write TensorFlow models.'),
    t('Tuning job', 'gears', 'a test kitchen that bakes many versions of a recipe and keeps the best.'),
  ],
  'overfit-exam-refills': [t('Hidden units', 'brain', 'the workers on each station of the kitchen line: more of them can handle harder dishes.')],
  'tuning-report': [t('cloudml-hypertune', 'mail', 'the slip each test bake fills in with its score, so the judge can compare.')],
  'train-fail-oom': [t('Data parallel', 'copies', 'several cooks, each with the same recipe and a share of the orders.')],
  'train-fail-nan': [
    t('Checkpoint', 'check', 'saving your game, so a crash costs minutes, not the whole run.'),
    t('NaN, not a number', 'number', 'a calculator showing Error after you divide by zero.'),
  ],
  'tuning-grid': [t('Random search', 'search', 'picking recipes out of a hat instead of learning from the last cake.')],
  'custom-training-tabwf': [t('Tabular Workflows', 'flow', 'AutoML with the kitchen door open: you see and pick each step.')],
  'fine-tune-temp': [t('Temperature', 'dial', 'how adventurous a cook is with the recipe: 0 sticks to it every time.')],
  'train-fail-preempt': [t('Spot VMs', 'coin', 'standby airline seats: far cheaper, and you can be bumped at short notice.')],
  'train-fail-busy': [t('Prefetch', 'cart', 'the next ingredients set out while the cook works on this dish.')],
  'train-fail-fuse': [
    t('Cloud Storage FUSE', 'box', 'a shortcut that makes the file warehouse look like a folder on your own desk.'),
    t('Replica', 'copies', 'another identical copy of the same machine.'),
  ],
  'train-fail-exam-nan': [t('Gradient', 'chart', 'the slope under your feet: which way is downhill, and how steep.')],
  'train-fail-exam-vanish': [
    t('Activation', 'dial', 'the rule each unit uses to pass a signal on, like a dimmer switch.'),
    t('Sigmoid', 'chart', 'a dimmer that squeezes every signal between 0 and 1.'),
    t('ReLU', 'chart', 'a gate that passes any positive signal as it is and blocks the rest.'),
    t('Vanishing gradients', 'chart', 'a whisper passed down a long line until the far end hears nothing.'),
  ],
  'train-fail-exam-spikes': [
    t('Exploding gradients', 'chart', 'a microphone too close to its speaker: each pass gets louder.'),
    t('Gradient clipping', 'dial', 'a speed limiter on each step.'),
  ],
  'train-fail-exam-profile': [
    t('Cloud Profiler', 'gauge', 'a stopwatch on every station of the kitchen line.'),
    t('CPU', 'chip', 'a computer\'s main chip: a few strong all round cooks.'),
  ],
  'custom-training-exam-r': [t('Cloud Run', 'cloud', 'a food truck that only opens when there are customers.')],
  'accelerator-customop': [t('Custom operation', 'gears', 'a special kitchen tool your recipe needs that a standard kitchen does not stock.')],
  'accelerator-exam-accounts': [
    t('MirroredStrategy', 'copies', 'cooks at one big table, each with a copy of the recipe.'),
    t('MultiWorkerMirroredStrategy', 'copies', 'the same, with cooks spread over several kitchens.'),
    t('TPUStrategy', 'chip', 'the same recipe written for a factory row of TPU chips.'),
  ],
  'distributed-reduction': [
    t('Reduction Server', 'server', 'a tally clerk who adds up every cook\'s notes, so cooks stop phoning each other.'),
    t('Worker pool', 'people', 'a group of identical machines given one job to share.'),
    t('All-reduce', 'arrows', 'every cook sharing notes with every other cook, then all agreeing on one total.'),
  ],
  'distributed-multiworker': [t('TF_CONFIG', 'list', 'the seating plan that tells each machine who its neighbours are.')],
  'fine-tune-open': [
    t('Adapter', 'gears', 'a clip on lens trained on top, while the camera stays as it was.'),
    t('Full fine tuning', 'brain', 'retraining every part of the camera, not only adding a lens.'),
  ],
  'fine-tune-memory': [t('QLoRA', 'stack', 'the clip on lens, fitted to a camera packed into a smaller case.')],
  'fine-tune-fewshot': [t('Response schema (schema)', 'list', 'a form with fixed boxes the reply must fill in.')],
  'fine-tune-vectors': [t('Vector Search', 'search', 'finding the nearest pins on a map, among millions, in a blink.')],
};
