import { useSyncExternalStore } from 'react';
import type { CloudSave, CloudSnapshot } from './cloud';

/** The cloud save's status and user, re-rendering the component whenever either changes. */
export function useCloud(cloud: CloudSave): CloudSnapshot {
  return useSyncExternalStore(cloud.subscribe, cloud.getSnapshot, cloud.getSnapshot);
}
