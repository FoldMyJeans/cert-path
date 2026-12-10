import type { Course } from '../engine/types';
import { lowcode } from './lowcode';
import { data } from './data';
import { train } from './train';
import { serve } from './serve';
import { pipeline } from './pipeline';
import { monitor } from './monitor';
import { withStory } from './story';
import { withLooks } from './looks';
import { withReflect } from './reflect';
import { withBoxes } from './teach';
import { withChecks } from './checks';

export const course: Course = withBoxes({
  id: 'pmle',
  title: 'Professional Machine Learning Engineer',
  // Exam order. Units 4 to 6 answer the turn at the end of unit 3: a live model nobody watched.
  units: [lowcode, data, train, serve, pipeline, monitor].map(withStory).map(withLooks).map(withReflect).map(withChecks),
});
