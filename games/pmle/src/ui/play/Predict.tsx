import type { ReactElement } from 'react';
import type { PlayProps } from './types';

/** Not built yet: null makes Try it fall back to the option list. Replace with the component. */
export const Predict: ((p: PlayProps<'predict'>) => ReactElement) | null = null;
