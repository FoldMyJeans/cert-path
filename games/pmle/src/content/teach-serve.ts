import type { Teach } from '../engine/types';
import { t } from './teach-kit';

// Unit 4: comparisons for terms a case is the first to need, keyed by that case. See teach.ts.
export const teachServe: Record<string, Teach[]> = {
  'online-stream': [t('RunInference', 'flow', 'a station on the factory line where the model scores each item as it passes.')],
  'box-cpr': [t('Postprocessing', 'gears', 'the step after cooking: plating the dish before it leaves the kitchen.')],
  'box-x-care': [t('Docker', 'box', 'the standard way to pack and ship a container.')],
  'box-x-local': [t('Local endpoint', 'server', 'a rehearsal on your own stage before opening night.')],
  'reg-retrain': [t('Model version', 'stack', 'editions of the same book: v2 and v3 sit on one shelf.')],
  'roll-shadow': [t('Shadow deployment', 'eye', 'a trainee who answers every question in silence beside the expert.')],
  'feat-pit': [
    t('Feature table', 'table', 'a ledger with one row per customer and date.'),
    t('Point in time lookup', 'clock', 'reading yesterday\'s newspaper to know what was known yesterday.'),
  ],
  'feat-stream': [
    t('Enrichment transform', 'flow', 'a station that staples each customer\'s file to their order as it passes.'),
    t('Bigtable', 'server', 'a huge address book that answers any one lookup in milliseconds.'),
  ],
  'scale-vpcsc': [t('VPC Service Controls, a perimeter', 'shield', 'a fence around a set of buildings: data may move inside it, not out.')],
  'scale-peering': [
    t('VPC Network Peering', 'arrows', 'a private corridor between 2 office buildings.'),
    t('Access logging', 'list', 'a visitors\' book at the front desk.'),
  ],
  'scale-x-region': [t('Quantize', 'photo', 'saving a photo at lower quality: smaller and faster, nearly the same picture.')],
  'hw-edge': [t('Edge', 'truck', 'on the device itself, like a calculator in your pocket instead of one at the office.')],
};
