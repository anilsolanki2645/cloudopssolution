import type { PlatformTutorial } from '../platformTutorials';

export const GCP_TUTORIALS: PlatformTutorial[] = [
  {
    id: 'gcp-pubsub-bigquery-streaming',
    platform: 'GCP',
    category: 'Streaming & Analytics',
    difficulty: 'Beginner',
    durationMinutes: 20,
    title: 'GCP Pub/Sub -> BigQuery Partitioned & Clustered Streaming Pipeline',
    summary: 'Stream real-time JSON events from Google Cloud Pub/Sub directly into a partitioned BigQuery table.',
    prerequisites: ['Google Cloud Project with Pub/Sub & BigQuery APIs enabled'],
    outcome: 'Sub-second streaming ingestion into BigQuery with partition & clustering cost controls.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Partitioned & Clustered BigQuery Target Table',
        explanation: 'Partition by `DATE(event_ts)` and cluster by `country`.',
        language: 'sql',
        code: `CREATE SCHEMA IF NOT EXISTS analytics;
CREATE TABLE IF NOT EXISTS analytics.clickstream_events (
  event_id STRING, user_id STRING, country STRING, event_ts TIMESTAMP
) PARTITION BY DATE(event_ts) CLUSTER BY country;`,
      },
      {
        stepNumber: 2,
        title: 'Create Pub/Sub Topic & Direct BigQuery Subscription',
        explanation: 'Write Pub/Sub messages directly to BigQuery without managing Dataflow workers.',
        language: 'bash',
        code: `gcloud pubsub topics create clickstream-topic
gcloud pubsub subscriptions create clickstream-bq-sub --topic=clickstream-topic --bigquery-table=my-gcp-project:analytics.clickstream_events --use-table-schema`,
      },
      {
        stepNumber: 3,
        title: 'Publish a Test Event & Verify',
        explanation: 'Send a JSON event and query BigQuery.',
        language: 'bash',
        code: `gcloud pubsub topics publish clickstream-topic --message='{"event_id":"e-901","user_id":"u-42","country":"US","event_ts":"2026-12-06T10:15:00Z"}'`,
      },
    ],
  },
  {
    id: 'gcp-gcs-bigquery-load-parquet',
    platform: 'GCP',
    category: 'Data Engineering',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Bulk Load Parquet From Cloud Storage (GCS) Into BigQuery',
    summary: 'Upload Parquet files to GCS and load them into BigQuery with schema auto-detection via `bq load`.',
    prerequisites: ['GCS bucket + `bq` CLI'],
    outcome: 'Fast, free batch loading from GCS into BigQuery.',
    steps: [
      {
        stepNumber: 1,
        title: 'Upload Parquet Files to Cloud Storage',
        explanation: 'Use `gcloud storage cp` (faster replacement for `gsutil`).',
        language: 'bash',
        code: `gcloud storage cp ./orders.parquet gs://acme-gcp-lake/bronze/orders/2026-12-06/orders.parquet`,
      },
      {
        stepNumber: 2,
        title: 'Load Parquet Into BigQuery',
        explanation: 'Batch loads from GCS into BigQuery are $0!',
        language: 'bash',
        code: `bq load --source_format=PARQUET --replace analytics.raw_orders gs://acme-gcp-lake/bronze/orders/2026-12-06/*.parquet`,
      },
      {
        stepNumber: 3,
        title: 'Query & Verify Row Count',
        explanation: 'Check loaded rows with `bq query`.',
        language: 'bash',
        code: `bq query --use_legacy_sql=false 'SELECT COUNT(*) AS total_rows FROM analytics.raw_orders'`,
      },
    ],
  },
  {
    id: 'gcp-bigquery-external-biglake',
    platform: 'GCP',
    category: 'Lakehouse',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Query GCS Parquet Directly Without Loading Using BigLake Tables',
    summary: 'Create a BigLake External Table on GCS with fine-grained IAM governance and metadata caching.',
    prerequisites: ['Cloud Resource Connection in BigQuery'],
    outcome: 'Lakehouse queries directly over GCS Parquet.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create External Connection to GCS',
        explanation: 'Provision a BigLake connection service account.',
        language: 'bash',
        code: `bq mk --connection --location=US --project_id=my-gcp-project --connection_type=CLOUD_RESOURCE gcs_lake_conn`,
      },
      {
        stepNumber: 2,
        title: 'Create BigLake External Table',
        explanation: 'Point directly to your GCS Parquet prefix.',
        language: 'sql',
        code: `CREATE OR REPLACE EXTERNAL TABLE analytics.biglake_orders
WITH CONNECTION \`my-gcp-project.US.gcs_lake_conn\`
OPTIONS (
  format = 'PARQUET',
  uris = ['gs://acme-gcp-lake/silver/orders/*.parquet'],
  metadata_cache_mode = 'AUTOMATIC'
);`,
      },
      {
        stepNumber: 3,
        title: 'Query BigLake Table',
        explanation: 'Run standard BigQuery SQL over GCS.',
        language: 'sql',
        code: `SELECT COUNT(*), SUM(amount) FROM analytics.biglake_orders;`,
      },
    ],
  },
  {
    id: 'gcp-dataform-sql-transformations',
    platform: 'GCP',
    category: 'Analytics Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Build & Test SQLX Pipelines Inside BigQuery With Dataform',
    summary: 'Author Git-backed, dbt-style SQLX models, assertions, and dependencies natively in BigQuery Dataform.',
    prerequisites: ['Dataform API enabled in GCP'],
    outcome: 'Version-controlled BigQuery ELT pipelines.',
    steps: [
      {
        stepNumber: 1,
        title: 'Declare Raw Source (`definitions/sources/orders.sqlx`)',
        explanation: 'Register your Bronze BigQuery table.',
        language: 'sql',
        code: `config { type: "declaration", schema: "analytics", name: "raw_orders" }`,
      },
      {
        stepNumber: 2,
        title: 'Create Incremental Silver Table With Assertions',
        explanation: 'Add `uniqueKey` and `nonNull` data quality checks inline.',
        language: 'sql',
        code: `config {
  type: "incremental",
  uniqueKey: ["order_id"],
  assertions: { nonNull: ["order_id", "amount"], uniqueKey: ["order_id"] }
}
SELECT order_id, customer_id, amount, updated_at
FROM \${ref("raw_orders")}
\${when(incremental(), \`WHERE updated_at > (SELECT MAX(updated_at) FROM \${self()})\`)}`,
      },
      {
        stepNumber: 3,
        title: 'Compile & Run Workflow',
        explanation: 'Trigger Dataform execution in GCP Console or Cloud Scheduler.',
        language: 'bash',
        code: `dataform compile && dataform run`,
      },
    ],
  },
  {
    id: 'gcp-dataproc-serverless-spark',
    platform: 'GCP',
    category: 'Big Data Processing',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Run Autoscaling PySpark Batches on Dataproc Serverless',
    summary: 'Submit PySpark jobs to Google Dataproc Serverless without creating or managing Hadoop clusters.',
    prerequisites: ['GCS staging bucket + Dataproc API'],
    outcome: 'Zero-cluster Spark ETL on GCP.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write PySpark Job Using BigQuery Connector',
        explanation: 'Read GCS Parquet and write directly to BigQuery.',
        language: 'python',
        code: `from pyspark.sql import SparkSession
spark = SparkSession.builder.appName("gcs-to-bq").getOrCreate()
df = spark.read.parquet("gs://acme-gcp-lake/silver/orders/")
df.write.format("bigquery").option("table", "analytics.fct_orders").option("temporaryGcsBucket", "acme-gcp-temp").mode("overwrite").save()`,
      },
      {
        stepNumber: 2,
        title: 'Submit Batch to Dataproc Serverless',
        explanation: 'Run with automatic scaling.',
        language: 'bash',
        code: `gcloud dataproc batches submit pyspark etl_bq.py --region=us-central1 --deps-bucket=gs://acme-gcp-temp`,
      },
      {
        stepNumber: 3,
        title: 'Inspect Batch Job Status',
        explanation: 'Verify SUCCEEDED state.',
        language: 'bash',
        code: `gcloud dataproc batches list --region=us-central1`,
      },
    ],
  },
  {
    id: 'gcp-dataflow-beam-streaming',
    platform: 'GCP',
    category: 'Streaming & Analytics',
    difficulty: 'Advanced',
    durationMinutes: 25,
    title: 'Serverless Apache Beam Streaming Pipeline on Google Cloud Dataflow',
    summary: 'Transform Pub/Sub JSON streams with Apache Beam in Python and write clean rows + dead-letter errors to BigQuery.',
    prerequisites: ['Dataflow API + Apache Beam Python SDK'],
    outcome: 'Auto-scaling streaming ETL with dead-letter error handling.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write Apache Beam Pipeline (`beam_stream.py`)',
        explanation: 'Parse JSON safely and route malformed messages.',
        language: 'python',
        code: `import apache_beam as beam, json
from apache_beam.options.pipeline_options import PipelineOptions

with beam.Pipeline(options=PipelineOptions(streaming=True)) as p:
    (p
     | "ReadPubSub" >> beam.io.ReadFromPubSub(subscription="projects/my-gcp-project/subscriptions/clickstream-sub")
     | "ParseJSON" >> beam.Map(lambda m: json.loads(m.decode("utf-8")))
     | "WriteBQ" >> beam.io.WriteToBigQuery("my-gcp-project:analytics.clickstream_events"))`,
      },
      {
        stepNumber: 2,
        title: 'Launch on Dataflow Runner',
        explanation: 'Deploy with Streaming Engine enabled.',
        language: 'bash',
        code: `python beam_stream.py --runner=DataflowRunner --project=my-gcp-project --region=us-central1 --temp_location=gs://acme-gcp-temp/df`,
      },
      {
        stepNumber: 3,
        title: 'Verify Active Dataflow Job',
        explanation: 'Check worker scaling and throughput.',
        language: 'bash',
        code: `gcloud dataflow jobs list --region=us-central1 --status=active`,
      },
    ],
  },
  {
    id: 'gcp-cloud-composer-airflow',
    platform: 'GCP',
    category: 'Orchestration',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Orchestrate BigQuery & Dataproc With Cloud Composer (Airflow)',
    summary: 'Deploy Python DAGs to Google Cloud Composer to run BigQuery SQL and Dataproc jobs on schedule.',
    prerequisites: ['Cloud Composer 2 environment'],
    outcome: 'Managed Airflow orchestration on GCP.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write BigQueryInsertJobOperator DAG',
        explanation: 'Run parameterized BigQuery MERGE queries in Airflow.',
        language: 'python',
        code: `from airflow import DAG
from airflow.providers.google.cloud.operators.bigquery import BigQueryInsertJobOperator
from datetime import datetime

with DAG("bq_daily_mart", start_date=datetime(2026, 1, 1), schedule="@daily", catchup=False) as dag:
    build_mart = BigQueryInsertJobOperator(
        task_id="build_mart",
        configuration={"query": {"query": "CREATE OR REPLACE TABLE analytics.daily_rev AS SELECT DATE(event_ts) dt, COUNT(*) cnt FROM analytics.clickstream_events GROUP BY 1", "useLegacySql": False}},
    )`,
      },
      {
        stepNumber: 2,
        title: 'Upload DAG to Composer GCS Bucket',
        explanation: 'Sync DAGs cleanly via CLI.',
        language: 'bash',
        code: `gcloud composer environments storage dags import --environment=acme-composer --location=us-central1 --source=bq_daily_mart.py`,
      },
      {
        stepNumber: 3,
        title: 'Trigger DAG Run via CLI',
        explanation: 'Test immediately without waiting for midnight.',
        language: 'bash',
        code: `gcloud composer environments run acme-composer --location=us-central1 dags trigger -- bq_daily_mart`,
      },
    ],
  },
  {
    id: 'gcp-cloud-run-fastapi-etl',
    platform: 'GCP',
    category: 'CloudOps & Containers',
    difficulty: 'Beginner',
    durationMinutes: 20,
    title: 'Deploy Serverless FastAPI Data APIs on Google Cloud Run',
    summary: 'Ship containerized Python FastAPI services that scale to zero when idle and auto-scale to 1,000 requests/sec.',
    prerequisites: ['gcloud CLI + Dockerfile'],
    outcome: 'HTTPS microservice on Cloud Run in one command.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write FastAPI Endpoint Querying BigQuery',
        explanation: 'Serve aggregated metrics cleanly via REST.',
        language: 'python',
        code: `from fastapi import FastAPI
from google.cloud import bigquery
app = FastAPI()
bq = bigquery.Client()

@app.get("/health")
def health():
    return {"status": "ok"}`,
      },
      {
        stepNumber: 2,
        title: 'Deploy Directly From Source to Cloud Run',
        explanation: 'Cloud Build packages the container and deploys HTTPS automatically.',
        language: 'bash',
        code: `gcloud run deploy orders-api --source . --region=us-central1 --allow-unauthenticated`,
      },
      {
        stepNumber: 3,
        title: 'Verify Service URL & Revisions',
        explanation: 'Check live HTTPS URL.',
        language: 'bash',
        code: `gcloud run services describe orders-api --region=us-central1 --format='value(status.url)'`,
      },
    ],
  },
  {
    id: 'gcp-bigquery-scheduled-queries-finops',
    platform: 'GCP',
    category: 'Performance & FinOps',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'BigQuery FinOps: Dry-Run Cost Estimation, Partition Filters & Custom Quotas',
    summary: 'Stop $500 accidental `SELECT *` queries by enforcing `require_partition_filter` and per-user TB quotas.',
    prerequisites: ['BigQuery Admin role'],
    outcome: 'Predictable BigQuery monthly spend.',
    steps: [
      {
        stepNumber: 1,
        title: 'Require Partition Filter on Large Tables',
        explanation: 'Block full-table scans unless a `WHERE` date filter is present.',
        language: 'sql',
        code: `ALTER TABLE analytics.clickstream_events SET OPTIONS (require_partition_filter = TRUE);`,
      },
      {
        stepNumber: 2,
        title: 'Dry-Run Any Query Before Paying',
        explanation: 'Check exact bytes to be scanned before running.',
        language: 'bash',
        code: `bq query --use_legacy_sql=false --dry_run 'SELECT * FROM analytics.clickstream_events WHERE DATE(event_ts) = "2026-12-06"'`,
      },
      {
        stepNumber: 3,
        title: 'Inspect Top Costly Queries in `INFORMATION_SCHEMA`',
        explanation: 'Find who scanned the most TB this week.',
        language: 'sql',
        code: `SELECT user_email, ROUND(SUM(total_bytes_billed)/1e12, 3) AS tb_billed
FROM \`region-us\`.INFORMATION_SCHEMA.JOBS_BY_PROJECT
WHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
GROUP BY 1 ORDER BY 2 DESC LIMIT 10;`,
      },
    ],
  },
  {
    id: 'gcp-bigquery-row-column-security',
    platform: 'GCP',
    category: 'Security & Governance',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Row-Level Access Policies & Dynamic Masking in BigQuery',
    summary: 'Restrict analysts to their country rows and mask sensitive email/salary columns with Policy Tags.',
    prerequisites: ['BigQuery Data Owner'],
    outcome: 'Zero-duplication multi-tenant table security.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Row-Level Access Policy',
        explanation: 'Allow the US analytics group to see only `country = "US"`.',
        language: 'sql',
        code: `CREATE OR REPLACE ROW ACCESS POLICY us_only_filter
ON analytics.clickstream_events
GRANT TO ("group:us-analysts@acme.com")
FILTER USING (country = "US");`,
      },
      {
        stepNumber: 2,
        title: 'List Active Row Access Policies',
        explanation: 'Audit policies on the table.',
        language: 'sql',
        code: `SELECT * FROM analytics.INFORMATION_SCHEMA.ROW_ACCESS_POLICIES;`,
      },
      {
        stepNumber: 3,
        title: 'Grant Admin Full Access Policy',
        explanation: 'Ensure ETL service accounts can still read all rows.',
        language: 'sql',
        code: `CREATE OR REPLACE ROW ACCESS POLICY admin_all ON analytics.clickstream_events GRANT TO ("serviceAccount:etl@my-gcp-project.iam.gserviceaccount.com") FILTER USING (TRUE);`,
      },
    ],
  },
  {
    id: 'gcp-secret-manager-python',
    platform: 'GCP',
    category: 'Security & Governance',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Access Credentials Safely With Google Cloud Secret Manager',
    summary: 'Store API tokens in Secret Manager and read them via IAM Workload Identity in Cloud Run / GKE.',
    prerequisites: ['Secret Manager API enabled'],
    outcome: 'No `.env` secrets committed or copied to containers.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Secret & Add Version',
        explanation: 'Store your secret safely via `gcloud`.',
        language: 'bash',
        code: `echo -n "my-api-token" | gcloud secrets create stripe-api-key --data-file=-`,
      },
      {
        stepNumber: 2,
        title: 'Read Latest Version in Python',
        explanation: 'Fetch secret dynamically at runtime.',
        language: 'python',
        code: `from google.cloud import secretmanager
client = secretmanager.SecretManagerServiceClient()
resp = client.access_secret_version(name="projects/my-gcp-project/secrets/stripe-api-key/versions/latest")
token = resp.payload.data.decode("UTF-8")`,
      },
      {
        stepNumber: 3,
        title: 'Verify IAM Accessor Binding',
        explanation: 'Confirm least-privilege access.',
        language: 'bash',
        code: `gcloud secrets get-iam-policy stripe-api-key`,
      },
    ],
  },
  {
    id: 'gcp-datastream-postgres-bigquery-cdc',
    platform: 'GCP',
    category: 'CDC & Migration',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Zero-Code PostgreSQL to BigQuery CDC With Google Datastream',
    summary: 'Replicate Cloud SQL / PostgreSQL changes into BigQuery in near real time using serverless Datastream.',
    prerequisites: ['PostgreSQL with logical replication + Datastream API'],
    outcome: 'Managed serverless CDC into BigQuery.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Replication Slot in PostgreSQL',
        explanation: 'Prepare Postgres publication and slot for Datastream.',
        language: 'sql',
        code: `CREATE PUBLICATION datastream_pub FOR ALL TABLES;
SELECT PG_CREATE_LOGICAL_REPLICATION_SLOT('datastream_slot', 'pgoutput');`,
      },
      {
        stepNumber: 2,
        title: 'Verify Datastream Stream Status via CLI',
        explanation: 'Monitor backfill and live CDC lag.',
        language: 'bash',
        code: `gcloud datastream streams list --location=us-central1`,
      },
      {
        stepNumber: 3,
        title: 'Query Replicated Table With BigQuery Time Travel',
        explanation: 'Inspect live updates arriving in BigQuery.',
        language: 'sql',
        code: `SELECT COUNT(*) FROM cdc_postgres.orders FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 5 MINUTE);`,
      },
    ],
  },
  {
    id: 'gcp-gke-autopilot-artifact-registry',
    platform: 'GCP',
    category: 'CloudOps & Containers',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Push to Artifact Registry & Deploy on GKE Autopilot',
    summary: 'Deploy containerized apps on serverless GKE Autopilot where Google manages nodes, scaling, and security.',
    prerequisites: ['Artifact Registry repo + GKE Autopilot cluster'],
    outcome: 'Zero-node-management Kubernetes on GCP.',
    steps: [
      {
        stepNumber: 1,
        title: 'Configure Docker Auth & Push to Artifact Registry',
        explanation: 'Push image to regional Artifact Registry.',
        language: 'bash',
        code: `gcloud auth configure-docker us-central1-docker.pkg.dev
docker push us-central1-docker.pkg.dev/my-gcp-project/apps/orders-api:v1`,
      },
      {
        stepNumber: 2,
        title: 'Fetch GKE Credentials & Apply Deployment',
        explanation: 'Connect `kubectl` to GKE Autopilot.',
        language: 'bash',
        code: `gcloud container clusters get-credentials acme-gke --region=us-central1
kubectl apply -f k8s/deployment.yaml`,
      },
      {
        stepNumber: 3,
        title: 'Verify Pods & Horizontal Autoscaler',
        explanation: 'Confirm healthy rollout.',
        language: 'bash',
        code: `kubectl get pods,hpa`,
      },
    ],
  },
  {
    id: 'gcp-bigquery-ml-churn-sql',
    platform: 'GCP',
    category: 'ML & AI',
    difficulty: 'Beginner',
    durationMinutes: 20,
    title: 'Train & Predict Customer Churn Using Pure SQL in BigQuery ML',
    summary: 'Build a Logistic Regression ML model directly inside BigQuery using SQL—no Python or cluster export needed.',
    prerequisites: ['BigQuery dataset with user behavior features'],
    outcome: 'Production ML predictions callable in SQL.',
    steps: [
      {
        stepNumber: 1,
        title: 'Train Model With `CREATE MODEL`',
        explanation: 'Train logistic regression on historical churn labels.',
        language: 'sql',
        code: `CREATE OR REPLACE MODEL analytics.churn_model
OPTIONS(model_type='LOGISTIC_REG', input_label_cols=['churned']) AS
SELECT days_since_last_order, total_orders, support_tickets, churned
FROM analytics.user_features;`,
      },
      {
        stepNumber: 2,
        title: 'Evaluate Model Accuracy & ROC AUC',
        explanation: 'Check model quality metrics in SQL.',
        language: 'sql',
        code: `SELECT * FROM ML.EVALUATE(MODEL analytics.churn_model);`,
      },
      {
        stepNumber: 3,
        title: 'Score New Users With `ML.PREDICT`',
        explanation: 'Flag high-risk customers for retention.',
        language: 'sql',
        code: `SELECT user_id, predicted_churned_probs
FROM ML.PREDICT(MODEL analytics.churn_model, (SELECT * FROM analytics.active_users_features));`,
      },
    ],
  },
  {
    id: 'gcp-looker-studio-bi-views',
    platform: 'GCP',
    category: 'BI & Serving',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Prepare Fast BI-Ready Views & Authorized Views for Looker Studio',
    summary: 'Expose clean Gold metrics to Looker Studio without giving dashboard viewers access to raw Silver tables.',
    prerequisites: ['BigQuery Gold dataset'],
    outcome: 'Secure, fast BI serving layer on BigQuery.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Aggregated Gold Summary Table',
        explanation: 'Pre-aggregate daily metrics so Looker dashboards load in <1s.',
        language: 'sql',
        code: `CREATE OR REPLACE TABLE analytics_gold.daily_kpis
PARTITION BY dt AS
SELECT DATE(event_ts) AS dt, country, COUNT(DISTINCT user_id) AS dau, COUNT(*) AS events
FROM analytics.clickstream_events GROUP BY 1, 2;`,
      },
      {
        stepNumber: 2,
        title: 'Create an Authorized View in `analytics_bi`',
        explanation: 'Separate BI-facing schemas from internal staging datasets.',
        language: 'sql',
        code: `CREATE OR REPLACE VIEW analytics_bi.v_daily_kpis AS
SELECT dt, country, dau, events FROM analytics_gold.daily_kpis WHERE dt >= DATE_SUB(CURRENT_DATE(), INTERVAL 90 DAY);`,
      },
      {
        stepNumber: 3,
        title: 'Grant Viewer Role on `analytics_bi` Dataset',
        explanation: 'Share only the curated BI view.',
        language: 'bash',
        code: `bq show --format=prettyjson my-gcp-project:analytics_bi`,
      },
    ],
  },
  {
    id: 'gcp-bigquery-materialized-views',
    platform: 'GCP',
    category: 'Performance & FinOps',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Speed Up BI Queries & Cut Costs With BigQuery Materialized Views',
    summary: 'Pre-compute aggregations that BigQuery auto-refreshes incrementally and uses via smart query tuning.',
    prerequisites: ['BigQuery base table with a partitioned timestamp or date column'],
    outcome: 'Sub-second BI dashboard queries with automatic incremental refresh and smart query rewrite.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Partitioned Materialized View',
        explanation: 'Enable automatic background refresh every 30 minutes.',
        language: 'sql',
        code: `CREATE MATERIALIZED VIEW IF NOT EXISTS analytics_gold.mv_daily_revenue
PARTITION BY dt
OPTIONS (
  enable_refresh = true,
  refresh_interval_minutes = 30
) AS
SELECT
  DATE(event_ts) AS dt,
  country,
  SUM(amount_usd) AS total_revenue,
  COUNT(*) AS order_count
FROM analytics.orders
GROUP BY 1, 2;`,
      },
      {
        stepNumber: 2,
        title: 'Query the Base Table & Benefit From Smart Tuning',
        explanation: 'BigQuery automatically rewrites compatible queries on the base table to read from the materialized view.',
        language: 'sql',
        code: `SELECT DATE(event_ts) AS dt, SUM(amount_usd) AS revenue
FROM analytics.orders
WHERE DATE(event_ts) >= DATE_SUB(CURRENT_DATE(), INTERVAL 30 DAY)
GROUP BY 1
ORDER BY 1 DESC;`,
        tip: 'Check the Execution Details tab in BigQuery Console to confirm smart tuning used mv_daily_revenue.',
      },
      {
        stepNumber: 3,
        title: 'Monitor Refresh Status & Watermark',
        explanation: 'Verify when the materialized view was last refreshed via INFORMATION_SCHEMA.',
        language: 'sql',
        code: `SELECT table_name, last_refresh_time, refresh_watermark
FROM analytics_gold.INFORMATION_SCHEMA.MATERIALIZED_VIEWS;`,
      },
    ],
  },
  {
    id: 'gcp-cloud-workflows-etl',
    platform: 'GCP',
    category: 'Orchestration',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Orchestrate Cloud Run + BigQuery Jobs With Google Cloud Workflows',
    summary: 'Chain serverless Cloud Run extractors and BigQuery SQL transformations in YAML with built-in retries.',
    prerequisites: ['Cloud Workflows API enabled', 'Cloud Run service + BigQuery dataset'],
    outcome: 'Serverless, pay-per-step ETL orchestration without managing Airflow clusters.',
    steps: [
      {
        stepNumber: 1,
        title: 'Define `workflow.yaml` With Cloud Run + BigQuery Steps',
        explanation: 'Call an ingestion endpoint on Cloud Run, then run a BigQuery merge job.',
        language: 'bash',
        code: `main:
  params: [args]
  steps:
    - extract_to_gcs:
        call: http.post
        args:
          url: https://ingest-service-xyz.a.run.app/run
          auth:
            type: OIDC
          body:
            run_date: \${args.run_date}
        result: extract_res
    - run_bq_transform:
        call: googleapis.bigquery.v2.jobs.insert
        args:
          projectId: \${sys.get_env("GOOGLE_CLOUD_PROJECT_ID")}
          body:
            configuration:
              query:
                query: "CALL analytics.sp_merge_daily_orders();"
                useLegacySql: false
        result: bq_res
    - return_status:
        return:
          extracted: \${extract_res.body}
          bq_job: \${bq_res.jobReference.jobId}`,
      },
      {
        stepNumber: 2,
        title: 'Deploy the Workflow With `gcloud`',
        explanation: 'Attach a least-privilege service account with Cloud Run Invoker and BigQuery Job User roles.',
        language: 'bash',
        code: `gcloud workflows deploy daily-etl-workflow \\
  --source=workflow.yaml \\
  --location=us-central1 \\
  --service-account=etl-runner@my-gcp-project.iam.gserviceaccount.com`,
      },
      {
        stepNumber: 3,
        title: 'Trigger & Inspect a Workflow Execution',
        explanation: 'Pass runtime JSON arguments and verify step outputs.',
        language: 'bash',
        code: `gcloud workflows run daily-etl-workflow --location=us-central1 --data='{"run_date":"2026-12-06"}'`,
      },
    ],
  },
  {
    id: 'gcp-vertex-ai-vector-search',
    platform: 'GCP',
    category: 'AI & RAG',
    difficulty: 'Advanced',
    durationMinutes: 30,
    title: 'Build Scalable Vector Embeddings & RAG With Vertex AI Vector Search',
    summary: 'Generate text embeddings with Vertex AI, index them in Vector Search, and run low-latency similarity queries.',
    prerequisites: ['Vertex AI API enabled', 'GCS bucket for initial embeddings JSONL'],
    outcome: 'Production-grade ANN vector index for enterprise RAG applications on GCP.',
    steps: [
      {
        stepNumber: 1,
        title: 'Generate Text Embeddings With `text-embedding-004`',
        explanation: 'Encode knowledge-base chunks into 768-dimensional vectors and export JSONL to GCS.',
        language: 'python',
        code: `import json
import vertexai
from vertexai.language_models import TextEmbeddingModel

vertexai.init(project="my-gcp-project", location="us-central1")
model = TextEmbeddingModel.from_pretrained("text-embedding-004")
docs = [{"id": "doc-1", "text": "BigQuery partitions reduce bytes scanned."}]
embeddings = model.get_embeddings([d["text"] for d in docs])

with open("embeddings.json", "w") as f:
    for doc, emb in zip(docs, embeddings):
        f.write(json.dumps({"id": doc["id"], "embedding": emb.values}) + "\\n")`,
      },
      {
        stepNumber: 2,
        title: 'Create & Deploy a Tree-AH Vector Search Index',
        explanation: 'Upload `embeddings.json` to GCS, then build and deploy the index to an endpoint.',
        language: 'python',
        code: `from google.cloud import aiplatform

aiplatform.init(project="my-gcp-project", location="us-central1")
index = aiplatform.MatchingEngineIndex.create_tree_ah_index(
    display_name="kb_rag_index",
    contents_delta_uri="gs://my-gcp-rag-bucket/embeddings/",
    dimensions=768,
    approximate_neighbors_count=10,
)
endpoint = aiplatform.MatchingEngineIndexEndpoint.create(display_name="kb_rag_endpoint", public_endpoint_enabled=True)
endpoint.deploy_index(index=index, deployed_index_id="kb_deployed_v1")`,
      },
      {
        stepNumber: 3,
        title: 'Query Nearest Neighbors for RAG Context',
        explanation: 'Embed the user question and retrieve the top-3 matching document IDs.',
        language: 'python',
        code: `query_vec = model.get_embeddings(["How do I cut BigQuery scan costs?"])[0].values
matches = endpoint.find_neighbors(deployed_index_id="kb_deployed_v1", queries=[query_vec], num_neighbors=3)
print([(m.id, round(m.distance, 4)) for m in matches[0]])`,
      },
    ],
  },
  {
    id: 'gcp-bigquery-omni-s3-azure',
    platform: 'GCP',
    category: 'Multi-Cloud Analytics',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Query AWS S3 & Azure Blob Directly From BigQuery Omni',
    summary: 'Analyze Parquet and Iceberg data stored in AWS S3 or Azure Blob Storage in-place using BigQuery Omni connections without cross-cloud egress.',
    prerequisites: ['BigQuery Connection API enabled', 'AWS IAM role or Azure AD app configured for BigQuery Omni'],
    outcome: 'Federated SQL analytics across AWS S3 and Azure Blob from a single BigQuery interface.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a BigQuery Omni AWS Connection',
        explanation: 'Provision an external connection in the `aws-us-east-1` BigQuery Omni region.',
        language: 'bash',
        code: `bq mk --connection --connection_type=AWS \\
  --iam_role_id="arn:aws:iam::123456789012:role/bq-omni-s3-reader" \\
  --location=aws-us-east-1 \\
  aws_s3_conn`,
      },
      {
        stepNumber: 2,
        title: 'Create an External BigLake Table Over S3 Parquet',
        explanation: 'Register the S3 prefix as a BigLake table so BigQuery queries it in-place on AWS.',
        language: 'sql',
        code: `CREATE OR REPLACE EXTERNAL TABLE omni_aws.s3_orders
WITH CONNECTION \`aws-us-east-1.aws_s3_conn\`
OPTIONS (
  format = 'PARQUET',
  uris = ['s3://acme-prod-lake/orders/*.parquet']
);`,
      },
      {
        stepNumber: 3,
        title: 'Aggregate S3 Data & Export Results to BigQuery US',
        explanation: 'Run compute where the data lives and materialize only small aggregated summaries into GCP.',
        language: 'sql',
        code: `LOAD DATA INTO analytics.daily_s3_revenue
FROM FILES (
  format = 'PARQUET',
  uris = ['s3://acme-prod-lake/orders/*.parquet']
);

SELECT DATE(order_ts) AS order_date, SUM(amount_usd) AS total_usd
FROM omni_aws.s3_orders
GROUP BY order_date
ORDER BY order_date DESC;`,
        tip: 'Keep raw scans in the `aws-*` or `azure-*` Omni region and only transfer aggregated tables to avoid cloud egress fees.',
      },
    ],
  },
  {
    id: 'gcp-bigquery-change-history',
    platform: 'GCP',
    category: 'CDC & Auditing',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Audit & Replicate Row Changes With BigQuery `APPENDS` & `CHANGES`',
    summary: 'Track inserted, updated, and deleted rows natively in BigQuery using the `APPENDS` and `CHANGES` table-valued functions.',
    prerequisites: ['BigQuery table with `enable_change_history = TRUE`'],
    outcome: 'Incremental downstream CDC replication and row-level audit trails without external triggers.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Change History on a BigQuery Table',
        explanation: 'Turn on `enable_change_history` so BigQuery retains row-level mutation metadata within the time travel window.',
        language: 'sql',
        code: `ALTER TABLE retail.customers
SET OPTIONS (enable_change_history = TRUE);`,
      },
      {
        stepNumber: 2,
        title: 'Read Newly Appended Rows With `APPENDS`',
        explanation: 'Fetch only rows inserted between two timestamps for lightweight incremental pipelines.',
        language: 'sql',
        code: `SELECT customer_id, email, _CHANGE_TYPE, _CHANGE_TIMESTAMP
FROM APPENDS(
  TABLE retail.customers,
  TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR),
  CURRENT_TIMESTAMP()
);`,
      },
      {
        stepNumber: 3,
        title: 'Capture Inserts, Updates & Deletes With `CHANGES`',
        explanation: 'Inspect `INSERT`, `UPDATE_BEFORE`, `UPDATE_AFTER`, and `DELETE` records for full CDC sync.',
        language: 'sql',
        code: `SELECT customer_id, tier, _CHANGE_TYPE, _CHANGE_TIMESTAMP
FROM CHANGES(
  TABLE retail.customers,
  TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR),
  CURRENT_TIMESTAMP()
)
ORDER BY _CHANGE_TIMESTAMP ASC;`,
      },
    ],
  },
  {
    id: 'gcp-cloud-scheduler-pubsub-cron',
    platform: 'GCP',
    category: 'Orchestration',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Trigger Serverless Data Pipelines on Cron With Cloud Scheduler',
    summary: 'Schedule recurring data ingestion jobs by publishing cron-triggered JSON payloads from Cloud Scheduler to Pub/Sub or Cloud Run.',
    prerequisites: ['Cloud Scheduler & Pub/Sub APIs enabled'],
    outcome: 'Reliable, zero-infrastructure cron orchestration for serverless GCP data jobs.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Target Pub/Sub Topic for Pipeline Triggers',
        explanation: 'Cloud Run, Cloud Functions, or Dataflow subscribers listen to this topic.',
        language: 'bash',
        code: `gcloud pubsub topics create daily-etl-triggers`,
      },
      {
        stepNumber: 2,
        title: 'Create a Cron Job in Cloud Scheduler',
        explanation: 'Run every day at 02:00 UTC with a JSON payload specifying the pipeline mode.',
        language: 'bash',
        code: `gcloud scheduler jobs create pubsub nightly-warehouse-sync \\
  --location=us-central1 \\
  --schedule="0 2 * * *" \\
  --time-zone="UTC" \\
  --topic=daily-etl-triggers \\
  --message-body='{"pipeline":"orders_sync","mode":"incremental"}'`,
      },
      {
        stepNumber: 3,
        title: 'Force-Run & Verify the Job Status',
        explanation: 'Trigger the schedule immediately to confirm the message is delivered.',
        language: 'bash',
        code: `gcloud scheduler jobs run nightly-warehouse-sync --location=us-central1
gcloud scheduler jobs describe nightly-warehouse-sync --location=us-central1`,
      },
    ],
  },
  {
    id: 'gcp-dataplex-data-governance',
    platform: 'GCP',
    category: 'Governance',
    difficulty: 'Advanced',
    durationMinutes: 30,
    title: 'Centralized Data Mesh & Quality Scans With Google Dataplex',
    summary: 'Organize GCS and BigQuery assets into a Dataplex Lake, auto-discover metadata, and run automated Data Quality scans.',
    prerequisites: ['Dataplex API enabled', 'BigQuery dataset or GCS bucket'],
    outcome: 'Unified data mesh discovery, profiling, and scheduled SQL quality assertions across GCP.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Dataplex Lake & Curated Zone',
        explanation: 'Group domain-specific BigQuery datasets and GCS buckets under a single logical lake.',
        language: 'bash',
        code: `gcloud dataplex lakes create retail-data-mesh --location=us-central1 --display-name="Retail Data Mesh"
gcloud dataplex zones create curated-orders \\
  --location=us-central1 \\
  --lake=retail-data-mesh \\
  --type=CURATED \\
  --resource-location-type=SINGLE_REGION`,
      },
      {
        stepNumber: 2,
        title: 'Attach a BigQuery Dataset Asset to the Zone',
        explanation: 'Register the BigQuery dataset so Dataplex catalogs tables and tracks lineage.',
        language: 'bash',
        code: `gcloud dataplex assets create orders-bq-asset \\
  --location=us-central1 \\
  --lake=retail-data-mesh \\
  --zone=curated-orders \\
  --resource-type=BIGQUERY_DATASET \\
  --resource-name="projects/my-gcp-project/datasets/analytics" \\
  --discovery-enabled`,
      },
      {
        stepNumber: 3,
        title: 'Create & Run an Automated Data Quality Scan',
        explanation: 'Enforce non-null and positive-amount rules on `analytics.orders` via `dq-rules.yaml`.',
        language: 'bash',
        code: `gcloud dataplex datascans create data-quality orders-dq-scan \\
  --location=us-central1 \\
  --data-source-resource="//bigquery.googleapis.com/projects/my-gcp-project/datasets/analytics/tables/orders" \\
  --data-quality-spec-file=dq-rules.yaml
gcloud dataplex datascans run orders-dq-scan --location=us-central1`,
      },
    ],
  },
  {
    id: 'gcp-bigquery-bi-engine',
    platform: 'GCP',
    category: 'Performance & FinOps',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Sub-Second BI Acceleration With BigQuery BI Engine Reservations',
    summary: 'Create a BigQuery BI Engine in-memory reservation, attach preferred tables, and verify accelerated query execution in `INFORMATION_SCHEMA`.',
    prerequisites: ['BigQuery API enabled', 'BigQuery Admin or Reservation Editor IAM role'],
    outcome: 'Sub-second dashboard response times for Looker Studio, Tableau, and Power BI without maintaining separate OLAP cubes.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Regional BI Engine Capacity Reservation',
        explanation: 'Allocate in-memory BI Engine capacity in the same region as your BigQuery datasets (`US`).',
        language: 'bash',
        code: `bq mk --reservation --location=US --bi_reservation_size=10G`,
      },
      {
        stepNumber: 2,
        title: 'Pin High-Traffic Fact Tables as Preferred Tables',
        explanation: 'Restrict BI Engine memory to your most-queried BI tables so ad-hoc scans do not evict dashboard data.',
        language: 'sql',
        code: `ALTER BI_CAPACITY \`my-gcp-project.region-us.default\`
SET OPTIONS (
  size_gb = 10,
  preferred_tables = [
    'my-gcp-project.analytics.fct_orders',
    'my-gcp-project.analytics.dim_customers'
  ]
);`,
      },
      {
        stepNumber: 3,
        title: 'Verify BI Engine Acceleration & Fallback Reasons',
        explanation: 'Inspect `INFORMATION_SCHEMA.JOBS` to confirm `bi_engine_statistics.bi_engine_mode` is `FULL` or `PARTIAL`.',
        language: 'sql',
        code: `SELECT
  job_id,
  bi_engine_statistics.bi_engine_mode,
  bi_engine_statistics.bi_engine_reasons,
  total_slot_ms
FROM \`region-us\`.INFORMATION_SCHEMA.JOBS_BY_PROJECT
WHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR)
  AND bi_engine_statistics IS NOT NULL
ORDER BY creation_time DESC
LIMIT 20;`,
        tip: 'Keep BI Engine preferred tables partitioned and under your reserved GB size to maximize `FULL` acceleration hits.',
      },
    ],
  },
  {
    id: 'gcp-vpc-service-controls-perimeter',
    platform: 'GCP',
    category: 'Security & Governance',
    difficulty: 'Advanced',
    durationMinutes: 30,
    title: 'Prevent Data Exfiltration With GCP VPC Service Controls',
    summary: 'Isolate BigQuery and Cloud Storage inside a VPC Service Controls perimeter using dry-run mode before enforcing strict boundaries.',
    prerequisites: ['Organization-level Access Context Manager Admin role', 'Access Policy ID'],
    outcome: 'Zero unauthorized data copies or exports outside approved projects and VPC networks.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create an Access Level for Trusted Corporate IPs',
        explanation: 'Define `trusted-ips.yaml` so analysts on your corporate VPN can still reach protected datasets.',
        language: 'bash',
        code: `cat <<'EOF' > trusted-ips.yaml
- ipSubnetworks:
  - 203.0.113.0/24
EOF

gcloud access-context-manager levels create corp_vpn_access \\
  --policy=123456789012 \\
  --title="Corporate VPN Access" \\
  --basic-level-spec=trusted-ips.yaml`,
      },
      {
        stepNumber: 2,
        title: 'Create a Dry-Run Service Perimeter Around BigQuery & GCS',
        explanation: 'Test perimeter rules in dry-run mode first so existing pipelines are logged rather than broken.',
        language: 'bash',
        code: `gcloud access-context-manager perimeters dry-run create analytics_perimeter \\
  --policy=123456789012 \\
  --title="Analytics Data Perimeter" \\
  --perimeter-resources="projects/987654321000" \\
  --perimeter-restricted-services="bigquery.googleapis.com,storage.googleapis.com" \\
  --perimeter-access-levels="accessPolicies/123456789012/accessLevels/corp_vpn_access"`,
      },
      {
        stepNumber: 3,
        title: 'Audit Dry-Run Violations & Enforce the Perimeter',
        explanation: 'Review Cloud Audit Logs for `vpcServiceControlsUniqueIdentifier` violations, then promote dry-run to enforced.',
        language: 'bash',
        code: `gcloud logging read 'protoPayload.metadata.@type="type.googleapis.com/google.cloud.audit.VpcServiceControlAuditMetadata" AND protoPayload.metadata.dryRun=true' --limit=20

gcloud access-context-manager perimeters dry-run enforce analytics_perimeter --policy=123456789012`,
        tip: 'Always run VPC Service Controls in dry-run mode for at least 7 days in production before enforcing.',
      },
    ],
  },
  {
    id: 'gcp-pubsub-dead-letter-topics',
    platform: 'GCP',
    category: 'Streaming & Analytics',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Handle Poison Messages Safely With Pub/Sub Dead-Letter Topics',
    summary: 'Configure a Pub/Sub subscription with max delivery attempts and a dead-letter topic so malformed events never block your streaming pipeline.',
    prerequisites: ['Google Cloud Project with Pub/Sub API enabled', 'Project number for IAM bindings'],
    outcome: 'Resilient Pub/Sub consumption that isolates poison messages for replay and alerting.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Main & Dead-Letter Topics With Inspection Subscription',
        explanation: 'Create the primary topic, a dedicated dead-letter topic (DLT), and a pull subscription on the DLT.',
        language: 'bash',
        code: `gcloud pubsub topics create orders-events
gcloud pubsub topics create orders-events-dlq
gcloud pubsub subscriptions create orders-events-dlq-sub --topic=orders-events-dlq`,
      },
      {
        stepNumber: 2,
        title: 'Grant Pub/Sub Service Agent Required DLT Permissions',
        explanation: 'Allow the Pub/Sub service agent to publish to the DLT and acknowledge failed messages on the main subscription.',
        language: 'bash',
        code: `PROJECT_NUMBER=$(gcloud projects describe my-gcp-project --format="value(projectNumber)")
PUBSUB_SA="service-\${PROJECT_NUMBER}@gcp-sa-pubsub.iam.gserviceaccount.com"

gcloud pubsub topics add-iam-policy-binding orders-events-dlq \\
  --member="serviceAccount:\${PUBSUB_SA}" \\
  --role="roles/pubsub.publisher"`,
      },
      {
        stepNumber: 3,
        title: 'Attach the Dead-Letter Policy to the Main Subscription',
        explanation: 'Forward messages to `orders-events-dlq` after 5 failed delivery attempts and inspect any trapped events.',
        language: 'bash',
        code: `gcloud pubsub subscriptions create orders-worker-sub \\
  --topic=orders-events \\
  --dead-letter-topic=orders-events-dlq \\
  --max-delivery-attempts=5

gcloud pubsub subscriptions pull orders-events-dlq-sub --limit=10 --auto-ack`,
        tip: 'Set up a Cloud Monitoring alert on `pubsub.googleapis.com/topic/send_message_operation_count` for `orders-events-dlq` so poison pills page on-call immediately.',
      },
    ],
  },
];
