import type { Course } from '../engine/types';

// The Associate Data Practitioner exam guide (v1.0, still current on 2026-12-06) has four sections and 11 objectives.
// Labels here are our own short names, not the guide's wording. Source: docs/exam-guide.md and fact R7.
export const guide: { section: string; weight: number; objectives: Record<string, string> }[] = [
  { section: '1. Data preparation and ingestion', weight: 30, objectives: {
    '1.1': 'Prepare and process data', '1.2': 'Extract and load into the right storage' } },
  { section: '2. Data analysis and presentation', weight: 27, objectives: {
    '2.1': 'Find trends with BigQuery and notebooks', '2.2': 'Dashboards in Looker and Data Studio', '2.3': 'Machine learning models' } },
  { section: '3. Data pipeline orchestration', weight: 18, objectives: {
    '3.1': 'Design and build simple pipelines', '3.2': 'Schedule, automate and monitor' } },
  { section: '4. Data management', weight: 25, objectives: {
    '4.1': 'Access control and sharing', '4.2': 'Lifecycle and storage classes', '4.3': 'Backup and recovery', '4.4': 'Security and encryption' } },
];

/** Objectives each idea teaches, the tour included. The first one is where the level counts in the matrix. */
export const coverage: Record<string, string[]> = {
  'count-once': ['1.1'],
  'three-shapes': ['1.2'],
  'self-schema': ['1.2'],
  'name-destination': ['1.2', '1.1'],
  'elt-first': ['1.1', '3.1'],
  'quality-rules': ['1.1'],
  'read-less': ['2.1'],
  'one-measure': ['2.2'],
  'whose-login': ['2.2', '4.1'],
  arima: ['2.3'],
  'remote-llm': ['2.3'],
  'schedule-sql': ['3.2'],
  'file-event': ['3.2'],
  'sql-home': ['3.1'],
  'steps-order': ['3.2', '3.1'],
  'somebody-hears': ['3.2'],
  'run-read': ['4.1'],
  'policy-tag': ['4.1', '4.4'],
  'cold-class': ['4.2'],
  undo: ['4.3'],
  'own-keys': ['4.4'],
  'share-live': ['4.1'],
};

/** Incidents that reach an objective their idea does not. */
export const incidentCoverage: Record<string, string[]> = {
};

export const objectives = (): string[] => guide.flatMap(g => Object.keys(g.objectives));

/** The coverage matrix as markdown, for docs/coverage.md. A test keeps the file in step. */
export function coverageMarkdown(course: Course): string {
  const levels = [...(course.tour ? [{ unit: 'Tour', l: course.tour }] : []), ...course.units.flatMap(u => u.levels.map(l => ({ unit: u.title, l })))];
  const lines = [
    '# Exam guide coverage',
    '',
    'Generated from `src/content/coverage.ts`. Do not edit by hand: run `UPDATE_DOCS=1 npx vitest run coverage` after changing the map.',
    '',
    'Objective labels are our own short names for the Associate Data Practitioner exam guide v1.0 objectives. Unofficial, not affiliated with Google.',
    '',
  ];
  for (const g of guide) {
    const ids = Object.keys(g.objectives);
    const main = levels.filter(x => ids.includes(coverage[x.l.idea.id]?.[0] ?? ''));
    lines.push(`## ${g.section} (about ${g.weight}% of the exam, ${main.length} of ${levels.length} levels)`, '');
    for (const id of ids) {
      const by = levels.filter(x => coverage[x.l.idea.id]?.includes(id)).map(x => `${x.l.title} (${x.unit})`);
      const inc = Object.entries(incidentCoverage).filter(([, c]) => c.includes(id)).map(([i]) => i);
      const launches = course.units.filter(u => u.levels.some(l => coverage[l.idea.id]?.includes(id))).map(u => u.title);
      lines.push(`- **${id} ${g.objectives[id]}**: ${by.length ? by.join(', ') : 'no level'}${inc.length ? `; incidents ${inc.join(', ')}` : ''}${launches.length ? `; launch ${launches.join(', ')}` : ''}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
