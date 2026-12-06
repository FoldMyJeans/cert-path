import type { Course } from '../engine/types';
import { ingest } from './ingest';
import { store } from './store';

export const course: Course = {
  id: 'pde',
  title: 'Professional Data Engineer',
  units: [ingest, store],
};
