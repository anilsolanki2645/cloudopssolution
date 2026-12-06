export type TutorialPlatform = 'Snowflake' | 'AWS' | 'Azure' | 'GCP' | 'Databricks' | 'dbt';

export interface TutorialStep {
  stepNumber: number;
  title: string;
  explanation: string;
  language: 'sql' | 'python' | 'bash';
  code: string;
  tip?: string;
}

export interface PlatformTutorial {
  id: string;
  platform: TutorialPlatform;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  durationMinutes: number;
  title: string;
  summary: string;
  prerequisites: string[];
  outcome: string;
  steps: TutorialStep[];
}

export const PLATFORM_TUTORIALS: PlatformTutorial[] = [
  {
    id: 'snowflake-s3-json-pipeline',
    platform: 'Snowflake',
    category: 'Data Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Load & Flatten S3 Parquet/JSON Data in Snowflake',
    summary:
      'Step-by-step official-style Snowflake tutorial: create a Warehouse, External S3 Stage, bulk load with COPY INTO, flatten nested JSON with LATERAL FLATTEN, and automate refreshes with Dynamic Tables.',
    prerequisites: ['Snowflake trial or Snowsight account', 'AWS S3 bucket with sample JSON/Parquet files'],
    outcome: 'A production-ready Bronze -> Silver Snowflake pipeline with zero manual CSV imports.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Database, Schema & Virtual Warehouse',
        explanation:
          'Separate compute (Warehouse) from storage (Database/Schema) and enable auto-suspend so you never pay for idle compute.',
        language: 'sql',
        code: `CREATE OR REPLACE WAREHOUSE de_wh
  WAREHOUSE_SIZE = 'XSMALL'
  AUTO_SUSPEND = 60
  AUTO_RESUME = TRUE;

CREATE OR REPLACE DATABASE retail_db;
CREATE OR REPLACE SCHEMA retail_db.bronze;
CREATE OR REPLACE SCHEMA retail_db.silver;
USE WAREHOUSE de_wh;`,
        tip: 'AUTO_SUSPEND = 60 pauses billing after 60 seconds of inactivity.',
      },
      {
        stepNumber: 2,
        title: 'Create File Format & External Stage Pointing to S3',
        explanation:
          'Define how Snowflake parses incoming JSON and point an External Stage at your S3 prefix using a Storage Integration.',
        language: 'sql',
        code: `CREATE OR REPLACE FILE FORMAT retail_db.bronze.json_fmt
  TYPE = 'JSON'
  STRIP_OUTER_ARRAY = TRUE;

CREATE OR REPLACE STAGE retail_db.bronze.s3_orders_stage
  URL = 's3://acme-data-lake/bronze/orders/'
  STORAGE_INTEGRATION = aws_s3_int
  FILE_FORMAT = retail_db.bronze.json_fmt;

LIST @retail_db.bronze.s3_orders_stage;`,
      },
      {
        stepNumber: 3,
        title: 'Bulk Load Raw JSON Into a VARIANT Bronze Table',
        explanation:
          'Store raw semi-structured payloads safely in a VARIANT column using COPY INTO (Snowflake tracks loaded files automatically to avoid duplicates).',
        language: 'sql',
        code: `CREATE OR REPLACE TABLE retail_db.bronze.raw_orders (
  ingested_at TIMESTAMP_LTZ DEFAULT CURRENT_TIMESTAMP(),
  payload VARIANT
);

COPY INTO retail_db.bronze.raw_orders (payload)
FROM @retail_db.bronze.s3_orders_stage
ON_ERROR = 'CONTINUE';`,
      },
      {
        stepNumber: 4,
        title: 'Flatten Nested Arrays & Build an Auto-Refreshing Dynamic Table',
        explanation:
          'Use LATERAL FLATTEN to explode line-item arrays into clean relational Silver rows and let Snowflake refresh them automatically every 5 minutes.',
        language: 'sql',
        code: `CREATE OR REPLACE DYNAMIC TABLE retail_db.silver.order_items
  TARGET_LAG = '5 minutes'
  WAREHOUSE = de_wh
AS
SELECT
  payload:order_id::STRING AS order_id,
  payload:customer_id::STRING AS customer_id,
  item.value:sku::STRING AS sku,
  item.value:qty::INT AS quantity,
  item.value:price::NUMBER(10,2) AS unit_price
FROM retail_db.bronze.raw_orders,
LATERAL FLATTEN(input => payload:items) item;`,
        tip: 'Dynamic Tables replace custom Streams + Tasks boilerplate for declarative SQL transformations!',
      },
    ],
  },
  {
    id: 'aws-glue-athena-lakehouse',
    platform: 'AWS',
    category: 'Data Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 30,
    title: 'Serverless S3 -> AWS Glue PySpark ETL -> Amazon Athena Lakehouse',
    summary:
      'Build an end-to-end AWS Data Lakehouse: upload raw CSVs to S3, transform to partitioned Parquet in AWS Glue, catalog schemas, and query in Athena.',
    prerequisites: ['AWS Account with S3, Glue, and Athena IAM permissions'],
    outcome: 'Partitioned Parquet data lake on S3 queryable in seconds via serverless SQL.',
    steps: [
      {
        stepNumber: 1,
        title: 'Upload Raw Bronze Data to Amazon S3',
        explanation: 'Stage raw incoming files in a date-partitioned Bronze prefix.',
        language: 'bash',
        code: `aws s3 mb s3://acme-lakehouse-demo-2026
aws s3 cp ./orders_2026_12_06.csv s3://acme-lakehouse-demo-2026/bronze/orders/dt=2026-12-06/orders.csv`,
      },
      {
        stepNumber: 2,
        title: 'Transform Bronze CSV to Silver Partitioned Parquet (AWS Glue PySpark)',
        explanation:
          'Clean nulls, enforce types, and write Snappy-compressed Parquet partitioned by date (`dt`) to slash Athena scan costs.',
        language: 'python',
        code: `from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("glue-bronze-to-silver").getOrCreate()

raw_df = spark.read.option("header", True).csv("s3://acme-lakehouse-demo-2026/bronze/orders/")
clean_df = (
    raw_df
    .filter(F.col("order_id").isNotNull())
    .withColumn("amount", F.col("amount").cast("double"))
    .withColumn("dt", F.lit("2026-12-06"))
)

clean_df.write.mode("overwrite").partitionBy("dt").parquet("s3://acme-lakehouse-demo-2026/silver/orders/")`,
      },
      {
        stepNumber: 3,
        title: 'Register Table & Query Directly With Amazon Athena',
        explanation:
          'Create an External Table pointing at the Silver Parquet folder, load partitions, and run serverless SQL.',
        language: 'sql',
        code: `CREATE EXTERNAL TABLE IF NOT EXISTS retail_silver_orders (
  order_id STRING,
  customer_id STRING,
  amount DOUBLE
)
PARTITIONED BY (dt STRING)
STORED AS PARQUET
LOCATION 's3://acme-lakehouse-demo-2026/silver/orders/';

MSCK REPAIR TABLE retail_silver_orders;

SELECT dt, COUNT(*) AS orders, ROUND(SUM(amount), 2) AS revenue
FROM retail_silver_orders
WHERE dt = '2026-12-06'
GROUP BY dt;`,
        tip: 'Always filter on the partition column `dt` in WHERE so Athena skips older folders!',
      },
    ],
  },
  {
    id: 'azure-adls-synapse-pipeline',
    platform: 'Azure',
    category: 'Data Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Azure ADLS Gen2 -> Synapse PySpark -> Serverless SQL Analytics',
    summary:
      'Ingest raw files into Azure Data Lake Storage Gen2, clean them with Synapse Spark, and query Parquet directly with Synapse Serverless SQL.',
    prerequisites: ['Azure Subscription', 'Azure Synapse Workspace & ADLS Gen2 account'],
    outcome: 'Zero-cluster-idle Azure Lakehouse querying ADLS Gen2 with T-SQL.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create ADLS Gen2 Container & Upload Raw Data',
        explanation: 'Use Azure CLI to create the hierarchical `lakehouse` container and upload raw JSON.',
        language: 'bash',
        code: `az storage fs create -n lakehouse --account-name acmelakegen2 --auth-mode login
az storage fs file upload -f lakehouse -s ./events.json -p bronze/events/2026-12-06/events.json --account-name acmelakegen2 --auth-mode login`,
      },
      {
        stepNumber: 2,
        title: 'Clean & Write Delta/Parquet in Synapse Spark Notebook',
        explanation: 'Read from `abfss://` using Managed Identity and persist deduplicated Silver Parquet.',
        language: 'python',
        code: `df = spark.read.json("abfss://lakehouse@acmelakegen2.dfs.core.windows.net/bronze/events/*/*.json")
silver_df = df.dropDuplicates(["event_id"]).filter("event_type IS NOT NULL")
silver_df.write.mode("overwrite").parquet("abfss://lakehouse@acmelakegen2.dfs.core.windows.net/silver/events/")`,
      },
      {
        stepNumber: 3,
        title: 'Query ADLS Parquet Directly via Synapse Serverless SQL (`OPENROWSET`)',
        explanation: 'Pay only per TB processed without spinning up a dedicated SQL pool.',
        language: 'sql',
        code: `SELECT
  event_type,
  COUNT(*) AS total_events
FROM OPENROWSET(
  BULK 'https://acmelakegen2.dfs.core.windows.net/lakehouse/silver/events/*.parquet',
  FORMAT = 'PARQUET'
) AS rows
GROUP BY event_type
ORDER BY total_events DESC;`,
      },
    ],
  },
  {
    id: 'gcp-pubsub-bigquery-streaming',
    platform: 'GCP',
    category: 'Streaming & Analytics',
    difficulty: 'Beginner',
    durationMinutes: 20,
    title: 'GCP Pub/Sub -> BigQuery Partitioned & Clustered Streaming Pipeline',
    summary:
      'Stream real-time JSON events from Google Cloud Pub/Sub directly into a partitioned BigQuery table with zero custom Dataflow code.',
    prerequisites: ['Google Cloud Project with Pub/Sub & BigQuery APIs enabled'],
    outcome: 'Sub-second streaming ingestion into BigQuery with partition & clustering cost controls.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Partitioned & Clustered BigQuery Target Table',
        explanation:
          'Partition by `DATE(event_ts)` and cluster by `country` so analytical queries scan only the exact day and region needed.',
        language: 'sql',
        code: `CREATE SCHEMA IF NOT EXISTS analytics;

CREATE TABLE IF NOT EXISTS analytics.clickstream_events (
  event_id STRING,
  user_id STRING,
  country STRING,
  event_ts TIMESTAMP
)
PARTITION BY DATE(event_ts)
CLUSTER BY country;`,
      },
      {
        stepNumber: 2,
        title: 'Create Pub/Sub Topic & Direct BigQuery Subscription',
        explanation: 'Pub/Sub BigQuery Subscriptions write messages directly to BigQuery without managing workers.',
        language: 'bash',
        code: `gcloud pubsub topics create clickstream-topic

gcloud pubsub subscriptions create clickstream-bq-sub \\
  --topic=clickstream-topic \\
  --bigquery-table=my-gcp-project:analytics.clickstream_events \\
  --use-table-schema`,
      },
      {
        stepNumber: 3,
        title: 'Publish a Test Event & Verify in BigQuery',
        explanation: 'Send a JSON payload and query the partitioned table immediately.',
        language: 'bash',
        code: `gcloud pubsub topics publish clickstream-topic \\
  --message='{"event_id":"e-901","user_id":"u-42","country":"US","event_ts":"2026-12-06T10:15:00Z"}'`,
        tip: 'Always include a DATE(event_ts) filter in BigQuery queries to minimize bytes billed!',
      },
    ],
  },
  {
    id: 'databricks-delta-medallion',
    platform: 'Databricks',
    category: 'Lakehouse',
    difficulty: 'Intermediate',
    durationMinutes: 30,
    title: 'Databricks Medallion Lakehouse With Auto Loader & Delta MERGE',
    summary:
      'Ingest files incrementally with Databricks Auto Loader (`cloudFiles`), enforce ACID upserts with Delta `MERGE INTO`, and query Time Travel history.',
    prerequisites: ['Databricks Workspace (Community Edition or Cloud)'],
    outcome: 'Incremental, ACID-compliant Bronze -> Silver -> Gold Delta Lake pipeline.',
    steps: [
      {
        stepNumber: 1,
        title: 'Ingest Incrementally With Auto Loader (Bronze)',
        explanation:
          'Auto Loader tracks already-processed files in a checkpoint folder so only brand-new files are read each run.',
        language: 'python',
        code: `(spark.readStream
  .format("cloudFiles")
  .option("cloudFiles.format", "json")
  .option("cloudFiles.schemaLocation", "/mnt/lake/checkpoints/orders_schema")
  .load("/mnt/lake/landing/orders/")
  .writeStream
  .option("checkpointLocation", "/mnt/lake/checkpoints/orders_bronze")
  .trigger(availableNow=True)
  .toTable("retail.bronze_orders"))`,
      },
      {
        stepNumber: 2,
        title: 'Upsert Deduplicated Records Into Silver With Delta MERGE',
        explanation: 'Prevent duplicate order IDs by merging updates in-place using ACID transactions.',
        language: 'sql',
        code: `MERGE INTO retail.silver_orders AS target
USING (
  SELECT order_id, customer_id, CAST(amount AS DOUBLE) AS amount, updated_at
  FROM retail.bronze_orders
  QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1
) AS src
ON target.order_id = src.order_id
WHEN MATCHED THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *;`,
      },
      {
        stepNumber: 3,
        title: 'Inspect Delta History & Time Travel',
        explanation: 'Audit every commit and roll back or compare against an earlier version in seconds.',
        language: 'sql',
        code: `DESCRIBE HISTORY retail.silver_orders;

SELECT COUNT(*) FROM retail.silver_orders VERSION AS OF 0;`,
      },
    ],
  },
  {
    id: 'dbt-incremental-testing-project',
    platform: 'dbt',
    category: 'Analytics Engineering',
    difficulty: 'Beginner',
    durationMinutes: 25,
    title: 'Build & Test an Incremental dbt Fact Model From Scratch',
    summary:
      'Set up a clean dbt project with `sources.yml`, a staging view, an incremental `fct_orders` model, automated `schema.yml` tests, and lineage docs.',
    prerequisites: ['dbt-core or dbt Cloud connected to Snowflake, BigQuery, Postgres, or DuckDB'],
    outcome: 'Version-controlled, tested, self-documenting SQL transformations.',
    steps: [
      {
        stepNumber: 1,
        title: 'Initialize dbt Project & Declare Raw Source',
        explanation: 'Register your raw Bronze table in `models/staging/sources.yml` so dbt tracks freshness and lineage.',
        language: 'bash',
        code: `dbt init retail_analytics
cd retail_analytics
dbt debug`,
      },
      {
        stepNumber: 2,
        title: 'Create Staging Model (`models/staging/stg_orders.sql`)',
        explanation: 'Rename columns, cast types, and filter invalid rows in a lightweight staging view.',
        language: 'sql',
        code: `{{ config(materialized='view') }}

SELECT
  id AS order_id,
  customer_id,
  CAST(amount_cents / 100.0 AS NUMERIC(10, 2)) AS amount_usd,
  updated_at
FROM {{ source('raw_retail', 'orders') }}
WHERE id IS NOT NULL`,
      },
      {
        stepNumber: 3,
        title: 'Create Incremental Mart (`models/marts/fct_orders.sql`) & Run Tests',
        explanation: 'Process only new/updated rows during incremental runs instead of rebuilding billions of rows every night.',
        language: 'sql',
        code: `{{ config(
    materialized='incremental',
    unique_key='order_id'
) }}

SELECT order_id, customer_id, amount_usd, updated_at
FROM {{ ref('stg_orders') }}
{% if is_incremental() %}
  WHERE updated_at > (SELECT MAX(updated_at) FROM {{ this }})
{% endif %}`,
        tip: 'Run `dbt build` to execute models + tests together in dependency order!',
      },
      {
        stepNumber: 4,
        title: 'Run Build, Tests & Generate Interactive Lineage Docs',
        explanation: 'Verify data quality (`unique`, `not_null`) and launch the lineage graph.',
        language: 'bash',
        code: `dbt build
dbt docs generate && dbt docs serve`,
      },
    ],
  },
];
