import type { Course } from '../engine/types';

// The Professional Data Engineer exam guide (v4.2) has five sections and 19 objectives.
// Labels here are our own short names, not the guide's wording. Source: docs/facts/gcp-ingest.md, F14.
export const guide: { section: string; weight: number; objectives: Record<string, string> }[] = [
  { section: '1. Designing data processing systems', weight: 22, objectives: {
    '1.1': 'Security and compliance', '1.2': 'Reliability and fidelity', '1.3': 'Flexibility and portability', '1.4': 'Data migrations' } },
  { section: '2. Ingesting and processing the data', weight: 25, objectives: {
    '2.1': 'Planning pipelines', '2.2': 'Building pipelines', '2.3': 'Deploying and running pipelines' } },
  { section: '3. Storing the data', weight: 20, objectives: {
    '3.1': 'Choosing storage', '3.2': 'Using a data warehouse', '3.3': 'Using a data lake', '3.4': 'Designing a data platform' } },
  { section: '4. Preparing and using data for analysis', weight: 15, objectives: {
    '4.1': 'Preparing data for visualization', '4.2': 'Preparing data for AI and ML', '4.3': 'Sharing data' } },
  { section: '5. Maintaining and automating data workloads', weight: 18, objectives: {
    '5.1': 'Optimizing resources', '5.2': 'Automation and repeatability', '5.3': 'Organizing workloads by business need', '5.4': 'Monitoring and troubleshooting', '5.5': 'Handling failures' } },
];

/** Objectives each level's idea teaches. The first one is where the level counts in the matrix. */
export const coverage: Record<string, string[]> = {
  fanout: ['2.1', '2.2'],
  'least-access': ['1.1'],
  'fixed-windows': ['2.2'],
  'alo-vs-eo': ['2.2', '1.2'],
  partition: ['3.2', '5.1'],
  cluster: ['3.2', '5.1'],
  lookups: ['3.1'],
  lifecycle: ['3.3', '1.1'],
  matview: ['4.1', '5.1'],
  rowsec: ['1.1', '4.3'],
  bqml: ['4.2'],
  sharing: ['4.3'],
  orchestrate: ['5.2', '2.3'],
  capacity: ['5.3', '5.1'],
  monitor: ['5.4'],
  recover: ['5.5', '1.2'],
  keys: ['1.1'],
  pii: ['1.1', '4.2'],
  migrate: ['1.4'],
  govern: ['3.4', '1.3', '1.2'],
};

/** Incidents that reach an objective their idea does not. */
export const incidentCoverage: Record<string, string[]> = {
  'sec-biglake': ['3.3'],
  'win-late': ['2.2'],
  'orch-dataform': ['2.3'],
  'cap-spark': ['2.3'],
  'mig-cdc': ['2.1'],
  'life-coldline': ['3.3'],
  'look-firestore': ['3.1'],
  'look-memorystore': ['3.1'],
  'look-alloydb': ['3.1'],
  'look-acid': ['1.2'],
  'mig-kafka': ['2.2'],
  'mig-hadoop': ['2.2'],
  'orch-cicd': ['2.3'],
  'orch-fusion': ['2.2', '1.2'],
  'ml-rag': ['4.2'],
  'enc-residency': ['1.1', '1.3'],
};

export const objectives = (): string[] => guide.flatMap(g => Object.keys(g.objectives));

/** The coverage matrix as markdown, for docs/coverage.md. A test keeps the file in step. */
export function coverageMarkdown(course: Course): string {
  const levels = course.units.flatMap(u => u.levels.map(l => ({ unit: u.title, l })));
  const lines = [
    '# Exam guide coverage',
    '',
    'Generated from `src/content/coverage.ts`. Do not edit by hand: run `UPDATE_DOCS=1 npx vitest run coverage` after changing the map.',
    '',
    'Objective labels are our own short names for the Professional Data Engineer exam guide v4.2 objectives. Unofficial, not affiliated with Google.',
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
