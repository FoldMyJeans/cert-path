import type { Course } from '../engine/types';
import type { Stop } from '../ui/Route';
import { tour } from './tour';
import { intake } from './intake';
import { board } from './board';
import { night } from './night';
import { window as cityWindow } from './window';

export const course: Course = {
  id: 'adp',
  title: 'Associate Data Practitioner',
  tour,
  // Exam order: each launch builds a place the next unit's incidents happen in.
  units: [intake, board, night, cityWindow],
};

/** The four stops of the route, one per exam section, with the section's share of the exam. */
export const stops: Stop[] = [
  { id: 'intake', title: 'The Intake', sub: 'Get the data in, clean', weight: 30 },
  { id: 'board', title: 'The Depot Board', sub: 'Ask it, show it', weight: 27 },
  { id: 'night', title: 'The Night Run', sub: 'Make it run itself', weight: 18 },
  { id: 'window', title: 'The City Window', sub: 'Share it safely', weight: 25 },
];
