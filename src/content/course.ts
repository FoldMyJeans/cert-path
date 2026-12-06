import type { Course } from '../engine/types';
import { ingest } from './ingest';
import { store } from './store';
import { analyze } from './analyze';

export const course: Course = {
  id: 'pde',
  title: 'Professional Data Engineer',
  units: [ingest, store, analyze],
};
