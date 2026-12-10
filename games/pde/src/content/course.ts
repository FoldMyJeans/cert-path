import type { Course } from '../engine/types';
import { ingest } from './ingest';
import { store } from './store';
import { analyze } from './analyze';
import { maintain } from './maintain';
import { design } from './design';
import { withStory } from './story';

export const course: Course = {
  id: 'pde',
  title: 'Professional Data Engineer',
  // Design (exam section 1) comes last: its launch draws on every unit before it.
  units: [ingest, store, analyze, maintain, design].map(withStory),
};
