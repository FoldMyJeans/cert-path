// The Google pages an idea was checked against, named so a link reads as a page, not a URL.
import { facts } from '../content/facts';

const PRODUCTS: Record<string, string> = {
  bigquery: 'BigQuery', pubsub: 'Pub/Sub', dataflow: 'Dataflow', storage: 'Cloud Storage', spanner: 'Spanner', 'sensitive-data-protection': 'Sensitive Data Protection',
  composer: 'Managed Airflow', sql: 'Cloud SQL', logging: 'Cloud Logging', monitoring: 'Cloud Monitoring', firestore: 'Firestore', dataproc: 'Dataproc', 'data-fusion': 'Cloud Data Fusion',
  bigtable: 'Bigtable', workflows: 'Workflows', 'vpc-service-controls': 'VPC Service Controls', 'transfer-appliance': 'Transfer Appliance', 'resource-manager': 'Resource Manager',
  memorystore: 'Memorystore', 'managed-service-for-apache-kafka': 'Managed Kafka', 'knowledge-catalog': 'Knowledge Catalog', kms: 'Cloud KMS', datastream: 'Datastream',
  dataplex: 'Knowledge Catalog', dataform: 'Dataform', 'database-migration': 'Database Migration Service', 'data-studio': 'Looker Studio', alloydb: 'AlloyDB',
  'storage-transfer': 'Storage Transfer Service', iam: 'IAM', 'gemini-enterprise-agent-platform': 'Agent Platform', 'cloud-build': 'Cloud Build', build: 'Cloud Build',
};
const WORDS: Record<string, string> = { bigquery: 'BigQuery', sql: 'SQL', api: 'API', iam: 'IAM', ml: 'ML', bqml: 'BigQuery ML', cmek: 'CMEK', kms: 'KMS', dag: 'DAG', dags: 'DAGs', cdc: 'CDC', bi: 'BI', vpc: 'VPC', faq: 'FAQ' };

const TOPICS: Record<string, string> = { 'pubsub basics': 'basics', 'dts introduction': 'Data Transfer Service', 'inspect sensitive text de identify': 'de identifying text', '4.0 overview': 'overview', 'composer overview': 'overview', 'database migration overview': 'overview', 'memorystore for redis overview': 'Redis overview', 'serverless spark compare': 'Serverless for Apache Spark compared', 'DAG cicd github': 'DAG testing and deploys', 'data credentials article': 'data credentials' };

export function pageName(u: string): string {
  let url: URL;
  try { url = new URL(u); } catch { return u; }
  const parts = url.pathname.replace(/\.(md|html|txt|pdf)$/, '').split('/').filter(Boolean);
  if (url.hostname.includes('apache.org')) return `Apache ${url.hostname.split('.')[0][0].toUpperCase()}${url.hostname.split('.')[0].slice(1)} docs`;
  const product = parts.map(x => PRODUCTS[x]).find(Boolean) ?? 'Google Cloud';
  const words = (seg: string) => seg.split(/[-_]+/).map(w => WORDS[w] ?? w).join(' ');
  const last = parts[parts.length - 1] ?? '';
  const generic = /^(overview|intro|introduction|docs|index|pricing)$/.test(last);
  const topic = generic && parts.length > 1 ? `${words(last === 'pricing' ? 'pricing' : parts[parts.length - 2])}${last === 'pricing' ? '' : ' overview'}` : words(last);
  const t = TOPICS[topic] ?? topic.replace(/^docs overview$/, 'overview');
  return t && t.toLowerCase() !== product.toLowerCase() ? `${product}: ${t}` : product;
}

/** The distinct pages behind an idea's fact rows, in the order the rows are cited. */
export function sourcesOf(factIds: string[]): string[] {
  const byName = new Map<string, string>();
  for (const id of factIds) {
    const u = facts.find(f => f.id === id)?.source;
    if (u && !byName.has(pageName(u))) byName.set(pageName(u), u);
  }
  return [...byName.values()];
}
