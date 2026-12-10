import type { Icon, Teach } from '../engine/types';

/** One term for a "New on this page" box: its name, a drawing and an everyday comparison. */
export const t = (name: string, icon: Icon, like: string): Teach => ({ name, icon, like });
