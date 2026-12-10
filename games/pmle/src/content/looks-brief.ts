// Pictured tools a level names on its Brief page, in that page's "New on this page" box, rather than on Try it. A level
// with 3 or more new terms spreads them over the two pages, so no page names more than 2 (teachorder.test.ts).
// By level id, the tool's name as in looks-*.ts.
export const briefLooks: Record<string, string[]> = {
  'lowcode-1': ['BigQuery', 'Classification'],
  'lowcode-2': ['Threshold', 'Class weights'],
  'lowcode-3': ['TRANSFORM clause'],
  'lowcode-4': ['Prebuilt API', 'Agent Platform'],
  'lowcode-5': ['Grounding', 'Model Garden'],
  'lowcode-6': ['Global endpoint', 'Tokens'],
  'data-4': ['Policy tags'],
  'data-6': ['Experiments on Agent Platform'],
  'train-1': ['Deep network', 'ARIMA_PLUS'],
  'train-2': ['Training and validation loss', 'Epoch'],
  'train-3': ['Hyperparameter', 'Grid search'],
  'train-4': ['One big CSV file'],
  'train-5': ['Custom container in Artifact Registry'],
  'train-7': ['Data parallel'],
  'serve-2': ['Custom inference routine'],
  'serve-3': ['Model Registry'],
  'serve-6': ['Replica', 'Autoscaling'],
  'serve-7': ['Distillation (distill)'],
  'pipeline-1': ['DAG on Managed Service for Apache Airflow'],
  'pipeline-3': ['Drift alert', 'Data validation'],
  'monitor-4': ['ML.EXPLAIN_PREDICT'],
  'monitor-5': ['Safety filters', 'Model Armor'],
};
