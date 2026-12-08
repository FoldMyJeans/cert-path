// Terms unit 1, The Intake, names for the first time: [plain one line definition, level where it is first named].
export const termsIntake: Record<string, [string, string]> = {
  // intake-1
  'structured': ['Data in fixed columns and rows, the same shape every time: a table.', 'intake-1'],
  'semi-structured': ['Data with labels but no fixed shape, like JSON: each record can carry different fields.', 'intake-1'],
  'unstructured': ['Data with no rows or fields at all: photos, voice notes, free text.', 'intake-1'],
  'JSON': ['A text format of labelled values in braces: {"station": "Harbour St"}.', 'intake-1'],
  'Cloud SQL': ['Google\'s managed database for an app\'s day to day records, one change at a time.', 'intake-1'],
  'Firestore': ['Google\'s document database: each record is a JSON like document an app reads and writes.', 'intake-1'],
  'Bigtable': ['Google\'s database for huge streams of small readings, looked up by key in milliseconds.', 'intake-1'],
  'Spanner': ['Google\'s database for app records that must stay right across many regions at once.', 'intake-1'],
  'job': ['One piece of work a service runs for you, such as a query, a load or a clean up.', 'intake-1'],
  'region': ['One area where Google runs data centers, such as Iowa. Each has several zones.', 'intake-1'],
  'regional': ['Kept in one region: cheapest, close to the work that reads it.', 'intake-1'],
  'dual-region': ['Kept in two regions at once, so the files stay readable if one region goes down.', 'intake-1'],
  'multi-region': ['Spread over a large area with two or more regions, such as the US.', 'intake-1'],
  'JSON column': ['A BigQuery column that holds JSON as it came. Each row can carry different fields, and SQL reads any of them.', 'intake-1'],
  'repeated record': ['A BigQuery column that holds a list inside one row, such as a ride\'s stops, each stop with the same typed fields.', 'intake-1'],
  'nested and repeated fields': ['Columns that hold a list of records inside one row, with types BigQuery checks.', 'intake-1'],
  'zonal': ['Kept in one zone, one data center area of a region. Cheapest, and down when that zone is.', 'intake-1'],
  // intake-2
  'Avro': ['A file format that carries its own schema, so it loads with no guessing.', 'intake-2'],
  'Parquet': ['A file format stored column by column, with its schema inside. Fast to read a few columns.', 'intake-2'],
  // intake-3
  'Cloud Data Fusion': ['Google\'s point and click tool for building pipelines without code.', 'intake-3'],
  'BigQuery Data Transfer Service': ['Scheduled loads into BigQuery from apps like Google Ads, set up once.', 'intake-3'],
  'Storage Transfer Service': ['Google\'s service that copies large amounts of files into Cloud Storage over the network.', 'intake-3'],
  'Transfer Appliance': ['A storage device Google ships to you: fill it with data and send it back.', 'intake-3'],
  'Database Migration Service': ['Google\'s service that moves a whole database to Cloud SQL with little downtime.', 'intake-3'],
  'command line': ['Typing a command in a terminal instead of clicking through a web page.', 'intake-3'],
  'gcloud storage cp': ['A command that copies files to or from a Cloud Storage bucket.', 'intake-3'],
  'bq load': ['A command that loads a file, from your computer or a bucket, into a BigQuery table.', 'intake-3'],
  'client library': ['Code Google publishes so your own program can call a Google Cloud service in its own language, such as Python.', 'intake-3'],
  // intake-4
  'Dataflow': ['Google\'s service that runs data jobs with code: read, reshape, write, on a stream or a batch.', 'intake-4'],
  'ETL': ['Extract, transform, load: clean the data before it reaches the warehouse.', 'intake-4'],
  'ELT': ['Extract, load, transform: load the raw data first, then clean it inside the warehouse with SQL.', 'intake-4'],
  'ETLT': ['A light clean on the way in, then the rest inside the warehouse.', 'intake-4'],
  'SAFE_CAST': ['A SQL function that turns a value into a number or date, or gives NULL if it cannot.', 'intake-4'],
  // intake-5
  'data quality scan': ['Rules checked against a table on a schedule, such as "no empty station".', 'intake-5'],
  'Knowledge Catalog': ['Google\'s catalog for finding data, checking its quality and seeing where it came from. Was Dataplex.', 'intake-5'],
};
