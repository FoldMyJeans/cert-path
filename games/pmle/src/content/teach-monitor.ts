import type { Teach } from '../engine/types';
import { t } from './teach-kit';

// Unit 6: comparisons for terms a case is the first to need, keyed by that case. See teach.ts.
export const teachMonitor: Record<string, Teach[]> = {
  'genai-guard-x-bank': [t('Basic or advanced Sensitive Data Protection, in Model Armor', 'lock', 'a guard who only points at a card number (basic), or one who also covers it up (advanced, with your own templates).')],
  'skew-drift-cost': [t('Sampling rate', 'split', 'checking 1 bag in 10 at the airport rather than every bag.')],
  'skew-drift-logs': [t('Container logging', 'list', 'a cook\'s own notebook of what happened in the kitchen.')],
  'skew-drift-x-notify': [
    t('Notification channels', 'mail', 'the ways an alarm reaches you: phone, email, a team chat.'),
    t('Alert threshold', 'dial', 'the setting on a smoke alarm.'),
  ],
  'concept-drift-bank': [t('Continuous evaluation', 'check', 'marking a sample of live answers every week, once the true answers come in.')],
  'concept-drift-x-care': [t('Feature attribution', 'search', 'the line on a receipt for each feature: how much it pushed one score up or down.')],
  'bias-market': [t('Proxy', 'person', 'a stand in: a postcode that tells you as much as the column you dropped.')],
  'bias-metric': [t('Equal opportunity', 'check', 'the same catch rate for every group among the people who truly qualify.')],
  'explain-market': [
    t('Integrated gradients', 'chart', 'slowly turning up a dimmer and noting when each part of the picture starts to matter.'),
    t('XRAI', 'photo', 'highlighting whole regions of a photo, not single pixels.'),
    t('Sampled Shapley', 'people', 'splitting a group bill by trying many orders of who joined the table.'),
  ],
  'guard-x-sa': [t('Service agent', 'person', 'a robot account Google runs for a service, on your behalf.')],
  'guard-x-secret': [t('Secret Manager', 'lock', 'a safe for passwords and keys, with a log of who opened it.')],
  'genai-eval-trajectory': [
    t('Trajectory', 'flow', 'the route an agent took: every tool it called, in order.'),
    t('In order match', 'list', 'checking the route against the expected stops, in the same order.'),
  ],
  'genai-eval-tooluse': [t('Single tool use', 'check', 'did it make the one call it had to make, at all?')],
};
