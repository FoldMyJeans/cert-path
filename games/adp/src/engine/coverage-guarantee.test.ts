import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { levelsOf, newCases } from './course';

// Every exam guide consideration a player is sure to meet: in a Try it, a launch column, or one of the two
// new cases each level plays. Cases a player may never meet do not count (backlog 7).
const considerations: Record<string, RegExp> = {
  'ETLT': /ETLT/,
  'Transfer Appliance': /Transfer Appliance/,
  'Database Migration Service': /Database Migration/,
  'Firestore': /Firestore/,
  'Bigtable': /Bigtable/,
  'Spanner': /Spanner/,
  'zonal locations': /zonal|one zone/i,
  'semi-structured data': /semi.?structured/i,
  'gcloud CLI': /gcloud/,
  'bq CLI': /\bbq (load|query|mk)/,
  'client libraries': /client librar/i,
  'Colab Enterprise notebooks': /Colab/,
  'Looker and Data Studio': /Data Studio/,
  'LookML': /LookML/,
  'AutoML': /AutoML/,
  'remote LLMs in BigQuery': /remote model/i,
  'ML.EVALUATE': /ML\.EVALUATE/,
  'ML project steps': /evaluate, predict|Collect, train/i,
  'Model Registry': /Model Registry/,
  'Dataproc': /Dataproc/,
  'Dataform': /Dataform/,
  'Cloud Scheduler': /Cloud Scheduler/,
  'Dataflow job UI': /job (UI|page|graph)/i,
  'Cloud Logging': /Cloud Logging|Logs Explorer/,
  'Cloud Monitoring': /Cloud Monitoring|alerting polic/i,
  'Dataproc Workflow Templates': /workflow template/i,
  'Workflows': /\bWorkflows\b/,
  'Pub/Sub': /Pub\/Sub/,
  'Eventarc': /Eventarc/,
  'Cloud Run': /Cloud Run/,
  'basic roles': /basic role|\bEditor\b/,
  'predefined roles': /predefined|Data Viewer/i,
  'uniform bucket access': /uniform/i,
  'public access': /public access|allUsers/i,
  'Analytics Hub (BigQuery sharing)': /Analytics Hub|BigQuery sharing/i,
  'storage classes': /Nearline|Coldline|Archive class|storage class/i,
  'lifecycle rules': /lifecycle|expiration/i,
  'replication': /replica|replication/i,
  'backup and recovery': /backup|time travel|point.in.time/i,
  'CMEK': /CMEK/,
  'CSEK': /CSEK/,
  'Cloud KMS': /Cloud KMS|Key Management/,
  'in transit and at rest': /in transit/i,
};

// Known gaps, shrinking loop by loop. A name here that is now covered fails the test, so the list stays honest.
const gaps = new Set<string>([
  'client libraries',
]);

function guaranteed(): Set<string> {
  const text: string[] = course.units.map(u => JSON.stringify(u.launch.columns));
  for (const l of levelsOf(course)) {
    text.push(JSON.stringify(l.idea.attempt));
    // What the player is sure to read as the lesson: the case, its right option and its why. Distractors do not count.
    for (const v of newCases(l.idea)) {
      const right = v.options.find(o => o.id === v.correct)!;
      text.push([v.report, v.ask, right.label, right.consequence, v.why].join(' '));
    }
  }
  const all = text.join('\n');
  return new Set(Object.keys(considerations).filter(k => considerations[k].test(all)));
}

describe('exam coverage a player is sure to meet', () => {
  it('names only cases that exist in their idea', () => {
    for (const l of levelsOf(course)) for (const id of l.idea.cases ?? []) expect(l.idea.incidents.some(v => v.id === id), `${l.id}: ${id}`).toBe(true);
  });
  const met = guaranteed();
  it('covers every consideration outside the known gaps', () => {
    expect(Object.keys(considerations).filter(k => !gaps.has(k) && !met.has(k))).toEqual([]);
  });
  it('lists no gap that is already covered', () => {
    expect([...gaps].filter(k => met.has(k))).toEqual([]);
  });
});
