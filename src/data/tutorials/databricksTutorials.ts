import type { PlatformTutorial } from '../platformTutorials';

export const DATABRICKS_TUTORIALS: PlatformTutorial[] = [
  {
    id: 'databricks-delta-medallion',
    platform: 'Databricks',
    category: 'Lakehouse',
    difficulty: 'Intermediate',
    durationMinutes: 30,
    title: 'Databricks Medallion Lakehouse With Auto Loader & Delta MERGE',
    summary: 'Ingest files incrementally with Auto Loader (`cloudFiles`), enforce ACID upserts with Delta `MERGE INTO`, and query Time Travel.',
    prerequisites: ['Databricks Workspace'],
    outcome: 'Incremental, ACID-compliant Bronze -> Silver -> Gold Delta Lake pipeline.',
    steps: [
      {
        stepNumber: 1,
        title: 'Ingest Incrementally With Auto Loader (Bronze)',
        explanation: 'Auto Loader tracks processed files in a checkpoint folder automatically.',
        language: 'python',
        code: `(spark.readStream.format("cloudFiles").option("cloudFiles.format", "json")
  .option("cloudFiles.schemaLocation", "/mnt/lake/checkpoints/orders_schema")
  .load("/mnt/lake/landing/orders/")
  .writeStream.option("checkpointLocation", "/mnt/lake/checkpoints/orders_bronze")
  .trigger(availableNow=True).toTable("retail.bronze_orders"))`,
      },
      {
        stepNumber: 2,
        title: 'Upsert Deduplicated Records Into Silver With Delta MERGE',
        explanation: 'Prevent duplicate order IDs using ACID upserts.',
        language: 'sql',
        code: `MERGE INTO retail.silver_orders AS target
USING (SELECT order_id, customer_id, CAST(amount AS DOUBLE) AS amount, updated_at FROM retail.bronze_orders
       QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1) AS src
ON target.order_id = src.order_id
WHEN MATCHED THEN UPDATE SET * WHEN NOT MATCHED THEN INSERT *;`,
      },
      {
        stepNumber: 3,
        title: 'Inspect Delta History & Time Travel',
        explanation: 'Audit commits and query earlier snapshots.',
        language: 'sql',
        code: `DESCRIBE HISTORY retail.silver_orders;
SELECT COUNT(*) FROM retail.silver_orders VERSION AS OF 0;`,
      },
    ],
  },
  {
    id: 'databricks-dlt-expectations',
    platform: 'Databricks',
    category: 'Data Quality',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Declarative ETL & Data Quality With Delta Live Tables (DLT)',
    summary: 'Build self-healing pipelines with `@dlt.expect_or_drop` quality constraints and automatic lineage.',
    prerequisites: ['Databricks DLT enabled'],
    outcome: 'Automated quality-enforced Bronze/Silver/Gold DLT pipeline.',
    steps: [
      {
        stepNumber: 1,
        title: 'Define Streaming Bronze Table in Python DLT',
        explanation: 'Ingest raw JSON via Auto Loader.',
        language: 'python',
        code: `import dlt
@dlt.table(comment="Raw orders JSON")
def bronze_orders():
    return spark.readStream.format("cloudFiles").option("cloudFiles.format", "json").load("/mnt/lake/landing/orders/")`,
      },
      {
        stepNumber: 2,
        title: 'Enforce Quality Expectations in Silver Table',
        explanation: 'Drop or quarantine rows with null IDs or negative amounts.',
        language: 'python',
        code: `@dlt.table(comment="Clean Silver orders")
@dlt.expect_or_drop("valid_order_id", "order_id IS NOT NULL")
@dlt.expect_or_drop("positive_amount", "amount > 0")
def silver_orders():
    return dlt.read_stream("bronze_orders")`,
      },
      {
        stepNumber: 3,
        title: 'Build Gold Aggregated View',
        explanation: 'Read cleanly from `dlt.read("silver_orders")`.',
        language: 'python',
        code: `from pyspark.sql import functions as F
@dlt.table
def gold_daily_sales():
    return dlt.read("silver_orders").groupBy("order_dt").agg(F.sum("amount").alias("revenue"))`,
      },
    ],
  },
  {
    id: 'databricks-liquid-clustering-optimize',
    platform: 'Databricks',
    category: 'Performance & FinOps',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Delta Lake Optimization: Liquid Clustering, `OPTIMIZE` & `VACUUM`',
    summary: 'Compact thousands of tiny files into optimal 1GB Parquet files and enable Liquid Clustering for fast lookups.',
    prerequisites: ['Managed Delta Table'],
    outcome: '10x faster scans and lower cloud storage bills.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Liquid Clustering (`CLUSTER BY`)',
        explanation: 'Replaces rigid Hive `PARTITIONED BY` + `ZORDER` with adaptive clustering.',
        language: 'sql',
        code: `ALTER TABLE retail.silver_orders CLUSTER BY (order_dt, customer_id);`,
      },
      {
        stepNumber: 2,
        title: 'Run `OPTIMIZE` to Compact Small Files',
        explanation: 'Merge small streaming files into fast, right-sized Parquet files.',
        language: 'sql',
        code: `OPTIMIZE retail.silver_orders;`,
      },
      {
        stepNumber: 3,
        title: 'Clean Up Old Snapshots With `VACUUM`',
        explanation: 'Remove unreferenced Parquet files older than 7 days (168 hours).',
        language: 'sql',
        code: `VACUUM retail.silver_orders RETAIN 168 HOURS;`,
      },
    ],
  },
  {
    id: 'databricks-unity-catalog-governance',
    platform: 'Databricks',
    category: 'Security & Governance',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: '3-Level Namespace, Lineage & RBAC in Unity Catalog',
    summary: 'Organize tables cleanly as `catalog.schema.table` and apply SQL GRANTs and column masking in Unity Catalog.',
    prerequisites: ['Unity Catalog enabled workspace'],
    outcome: 'Centralized governance across all Databricks workspaces.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Catalog & Medallion Schemas',
        explanation: 'Use 3-level namespace isolation (`prod.silver`, `prod.gold`).',
        language: 'sql',
        code: `CREATE CATALOG IF NOT EXISTS prod;
CREATE SCHEMA IF NOT EXISTS prod.silver;
CREATE SCHEMA IF NOT EXISTS prod.gold;`,
      },
      {
        stepNumber: 2,
        title: 'Grant Least-Privilege Access to Analysts',
        explanation: 'Analysts can read Gold but cannot touch raw Bronze PII.',
        language: 'sql',
        code: `GRANT USE CATALOG ON CATALOG prod TO \`analysts\`;
GRANT USE SCHEMA ON SCHEMA prod.gold TO \`analysts\`;
GRANT SELECT ON SCHEMA prod.gold TO \`analysts\`;`,
      },
      {
        stepNumber: 3,
        title: 'Query Table Lineage System Table',
        explanation: 'Audit upstream/downstream dependencies in SQL.',
        language: 'sql',
        code: `SELECT source_table_full_name, target_table_full_name FROM system.access.table_lineage LIMIT 20;`,
      },
    ],
  },
  {
    id: 'databricks-workflows-jobs',
    platform: 'Databricks',
    category: 'Orchestration',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Orchestrate Multi-Task Pipelines With Databricks Workflows',
    summary: 'Chain Bronze -> Silver -> Gold notebooks with job clusters (50% cheaper than all-purpose clusters) and retries.',
    prerequisites: ['Databricks Notebooks'],
    outcome: 'Production scheduled multi-task Databricks job.',
    steps: [
      {
        stepNumber: 1,
        title: 'Parameterize Notebook With `dbutils.widgets`',
        explanation: 'Pass `env` and `run_date` cleanly from Workflow parameters.',
        language: 'python',
        code: `dbutils.widgets.text("run_date", "2026-12-06")
run_date = dbutils.widgets.get("run_date")
print("Running ETL for:", run_date)`,
      },
      {
        stepNumber: 2,
        title: 'Trigger Job via Databricks CLI',
        explanation: 'Run and monitor jobs from CI/CD.',
        language: 'bash',
        code: `databricks jobs run-now --job-id 1042`,
      },
      {
        stepNumber: 3,
        title: 'Inspect Run State',
        explanation: 'Verify job completion.',
        language: 'bash',
        code: `databricks jobs list-runs --job-id 1042 --limit 5`,
      },
    ],
  },
  {
    id: 'databricks-asset-bundles-cicd',
    platform: 'Databricks',
    category: 'DevOps & CI/CD',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Deploy Notebooks & Jobs as Code With Databricks Asset Bundles (DABs)',
    summary: 'Manage Databricks jobs, DLT pipelines, and cluster configs in Git using `databricks.yml`.',
    prerequisites: ['Databricks CLI v0.200+'],
    outcome: 'Repeatable Dev -> Staging -> Prod Databricks deployments.',
    steps: [
      {
        stepNumber: 1,
        title: 'Initialize Asset Bundle Project',
        explanation: 'Scaffold `databricks.yml` and starter notebooks.',
        language: 'bash',
        code: `databricks bundle init default-python`,
      },
      {
        stepNumber: 2,
        title: 'Validate & Deploy to Dev Target',
        explanation: 'Check YAML syntax and deploy.',
        language: 'bash',
        code: `databricks bundle validate
databricks bundle deploy -t dev`,
      },
      {
        stepNumber: 3,
        title: 'Run Deployed Job in Prod Target',
        explanation: 'Execute production workflow cleanly.',
        language: 'bash',
        code: `databricks bundle run orders_etl_job -t prod`,
      },
    ],
  },
  {
    id: 'databricks-cdf-change-data-feed',
    platform: 'Databricks',
    category: 'CDC & Streaming',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Propagate Row-Level Changes With Delta Change Data Feed (CDF)',
    summary: 'Read only inserted/updated/deleted rows between Delta table versions instead of rescanning terabytes.',
    prerequisites: ['Delta Lake table'],
    outcome: 'Fast incremental Silver -> Gold propagation.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Change Data Feed on Table',
        explanation: 'Turn on `delta.enableChangeDataFeed = true`.',
        language: 'sql',
        code: `ALTER TABLE retail.silver_orders SET TBLPROPERTIES (delta.enableChangeDataFeed = true);`,
      },
      {
        stepNumber: 2,
        title: 'Query Incremental Changes Between Versions',
        explanation: 'Use `table_changes()` to inspect `_change_type`.',
        language: 'sql',
        code: `SELECT order_id, amount, _change_type, _commit_version
FROM table_changes('retail.silver_orders', 1, 5);`,
      },
      {
        stepNumber: 3,
        title: 'Stream CDF in PySpark',
        explanation: 'Consume incremental changes continuously.',
        language: 'python',
        code: `cdf_df = spark.readStream.option("readChangeFeed", "true").option("startingVersion", 1).table("retail.silver_orders")`,
      },
    ],
  },
  {
    id: 'databricks-photon-aqe-tuning',
    platform: 'Databricks',
    category: 'Performance & FinOps',
    difficulty: 'Intermediate',
    durationMinutes: 15,
    title: 'Speed Up Joins & Aggregations With Photon & Adaptive Query Execution',
    summary: 'Use Databricks Photon vectorized C++ engine and Spark AQE skew-join handling for 3–5x faster SQL/Spark.',
    prerequisites: ['Databricks Runtime 14+'],
    outcome: 'Eliminate Spark shuffle bottlenecks and data skew.',
    steps: [
      {
        stepNumber: 1,
        title: 'Verify Adaptive Query Execution (AQE) Settings',
        explanation: 'Ensure skew join and dynamic partition coalescing are active.',
        language: 'python',
        code: `spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")`,
      },
      {
        stepNumber: 2,
        title: 'Broadcast Small Dimension Tables Explicitly',
        explanation: 'Avoid shuffling large fact tables.',
        language: 'python',
        code: `from pyspark.sql import functions as F
joined = orders_df.join(F.broadcast(stores_df), "store_id", "left")`,
      },
      {
        stepNumber: 3,
        title: 'Inspect Physical Plan',
        explanation: 'Confirm `BroadcastHashJoin` instead of `SortMergeJoin`.',
        language: 'python',
        code: `joined.explain()`,
      },
    ],
  },
  {
    id: 'databricks-sql-warehouse-bi',
    platform: 'Databricks',
    category: 'BI & Serving',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Serverless Databricks SQL Warehouses & Query Alerts',
    summary: 'Run BI dashboards on Serverless SQL Warehouses with 2-second cold starts and automated Slack threshold alerts.',
    prerequisites: ['Databricks SQL access'],
    outcome: 'Sub-second BI analytics directly on Delta Lake.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Gold BI View With Row-Level Metrics',
        explanation: 'Keep BI queries fast and clean.',
        language: 'sql',
        code: `CREATE OR REPLACE VIEW retail.v_daily_kpis AS
SELECT order_dt, COUNT(*) AS orders, ROUND(SUM(amount), 2) AS revenue
FROM retail.silver_orders GROUP BY order_dt;`,
      },
      {
        stepNumber: 2,
        title: 'Create Anomaly Check Query for Alerts',
        explanation: 'Alert if today’s orders drop below 100.',
        language: 'sql',
        code: `SELECT COUNT(*) AS today_orders FROM retail.silver_orders WHERE order_dt = CURRENT_DATE();`,
      },
      {
        stepNumber: 3,
        title: 'Review Query History & Cache Hit Rate',
        explanation: 'Monitor warehouse utilization.',
        language: 'sql',
        code: `SELECT query_text, total_duration_ms FROM system.query.history ORDER BY start_time DESC LIMIT 10;`,
      },
    ],
  },
  {
    id: 'databricks-secrets-dbutils',
    platform: 'Databricks',
    category: 'Security & Governance',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Manage API Keys Safely With Databricks Secret Scopes',
    summary: 'Store tokens in Secret Scopes (or Azure Key Vault) so notebooks automatically redact `[REDACTED]` in logs.',
    prerequisites: ['Databricks CLI'],
    outcome: 'Zero leaked API keys in notebook outputs.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Secret Scope & Add Key via CLI',
        explanation: 'Create a scope named `prod-etl`.',
        language: 'bash',
        code: `databricks secrets create-scope prod-etl
databricks secrets put-secret prod-etl api_token --string-value "secret_123"`,
      },
      {
        stepNumber: 2,
        title: 'Read Secret Inside Notebook via `dbutils.secrets`',
        explanation: 'Databricks automatically redacts the value if printed.',
        language: 'python',
        code: `token = dbutils.secrets.get(scope="prod-etl", key="api_token")
print(token) # Prints [REDACTED] safely!`,
      },
      {
        stepNumber: 3,
        title: 'Verify Scope ACLs',
        explanation: 'Restrict read access to ETL engineers only.',
        language: 'bash',
        code: `databricks secrets list-acls prod-etl`,
      },
    ],
  },
  {
    id: 'databricks-kafka-structured-streaming',
    platform: 'Databricks',
    category: 'Streaming & Ingestion',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Kafka -> Delta Lake With Spark Structured Streaming',
    summary: 'Consume JSON events from Apache Kafka / Event Hubs, parse schemas with `from_json`, and write to Delta.',
    prerequisites: ['Kafka broker + schema'],
    outcome: 'Fault-tolerant exactly-once streaming into Delta.',
    steps: [
      {
        stepNumber: 1,
        title: 'Read From Kafka Stream',
        explanation: 'Subscribe to topic `orders-events`.',
        language: 'python',
        code: `raw = spark.readStream.format("kafka").option("kafka.bootstrap.servers", "b-1:9092").option("subscribe", "orders-events").load()`,
      },
      {
        stepNumber: 2,
        title: 'Parse JSON Payload & Write to Delta',
        explanation: 'Cast binary value to string and parse struct.',
        language: 'python',
        code: `from pyspark.sql import functions as F
parsed = raw.selectExpr("CAST(value AS STRING) AS json_str", "timestamp")
parsed.writeStream.format("delta").option("checkpointLocation", "/mnt/lake/chk/kafka_orders").toTable("retail.kafka_orders_raw")`,
      },
      {
        stepNumber: 3,
        title: 'Verify Streaming Progress',
        explanation: 'Inspect active stream batches.',
        language: 'sql',
        code: `SELECT COUNT(*) FROM retail.kafka_orders_raw;`,
      },
    ],
  },
  {
    id: 'databricks-pandas-api-on-spark',
    platform: 'Databricks',
    category: 'Python & Spark',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Scale pandas Code to 100 Nodes With `pyspark.pandas`',
    summary: 'Run familiar pandas syntax distributed across a Spark cluster without rewriting everything.',
    prerequisites: ['Databricks Runtime 10+'],
    outcome: 'Distributed pandas transformations at terabyte scale.',
    steps: [
      {
        stepNumber: 1,
        title: 'Import `pyspark.pandas` as `ps`',
        explanation: 'Drop-in distributed DataFrame API.',
        language: 'python',
        code: `import pyspark.pandas as ps
psdf = ps.read_table("retail.silver_orders")`,
      },
      {
        stepNumber: 2,
        title: 'GroupBy & Aggregate Using pandas Syntax',
        explanation: 'Executes lazily on Spark executors.',
        language: 'python',
        code: `summary = psdf.groupby("customer_id")["amount"].sum().sort_values(ascending=False)
print(summary.head(5))`,
      },
      {
        stepNumber: 3,
        title: 'Save Back to Delta Lake',
        explanation: 'Convert back to Spark DataFrame or write directly.',
        language: 'python',
        code: `summary.to_spark().write.mode("overwrite").saveAsTable("retail.customer_ltv")`,
      },
    ],
  },
  {
    id: 'databricks-mlflow-experiment-tracking',
    platform: 'Databricks',
    category: 'ML & AI',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Track Models, Metrics & Registry With Managed MLflow',
    summary: 'Log scikit-learn / XGBoost parameters and register production models in Unity Catalog.',
    prerequisites: ['Databricks ML Runtime'],
    outcome: 'Reproducible ML experiments and model governance.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable MLflow Autologging & Train Model',
        explanation: 'Automatically capture hyperparameters and metrics.',
        language: 'python',
        code: `import mlflow
from sklearn.ensemble import RandomForestClassifier
mlflow.sklearn.autolog()
with mlflow.start_run(run_name="churn_rf_v1"):
    clf = RandomForestClassifier(n_estimators=50).fit(X_train, y_train)`,
      },
      {
        stepNumber: 2,
        title: 'Register Model in Unity Catalog',
        explanation: 'Promote best model version to `@Champion` alias.',
        language: 'python',
        code: `mlflow.set_registry_uri("databricks-uc")
mlflow.register_model("runs:/<run_id>/model", "prod.ml.churn_classifier")`,
      },
      {
        stepNumber: 3,
        title: 'Score Batch Predictions With `spark_udf`',
        explanation: 'Run distributed inference over millions of rows.',
        language: 'python',
        code: `predict_udf = mlflow.pyfunc.spark_udf(spark, "models:/prod.ml.churn_classifier@Champion")
scored = spark.table("prod.silver.customers").withColumn("pred", predict_udf())`,
      },
    ],
  },
  {
    id: 'databricks-vector-search-rag',
    platform: 'Databricks',
    category: 'ML & AI',
    difficulty: 'Advanced',
    durationMinutes: 25,
    title: 'Build Enterprise RAG With Databricks Mosaic AI Vector Search',
    summary: 'Automatically sync a Delta table of docs into a Vector Search index for LLM retrieval.',
    prerequisites: ['Unity Catalog + Vector Search Endpoint'],
    outcome: 'Auto-updating RAG vector index synced with Delta Lake.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Change Data Feed on Docs Delta Table',
        explanation: 'Vector Search uses CDF to sync new/edited documents incrementally.',
        language: 'sql',
        code: `ALTER TABLE prod.ai.kb_chunks SET TBLPROPERTIES (delta.enableChangeDataFeed = true);`,
      },
      {
        stepNumber: 2,
        title: 'Create Delta Sync Vector Index in Python',
        explanation: 'Let Databricks auto-compute embeddings on sync.',
        language: 'python',
        code: `from databricks.vector_search.client import VectorSearchClient
vsc = VectorSearchClient()
vsc.create_delta_sync_index(
    endpoint_name="vs_endpoint", index_name="prod.ai.kb_index",
    source_table_name="prod.ai.kb_chunks", pipeline_type="TRIGGERED",
    primary_key="chunk_id", embedding_source_column="text", embedding_model_endpoint_name="databricks-bge-large-en"
)`,
      },
      {
        stepNumber: 3,
        title: 'Query Similar Chunks',
        explanation: 'Retrieve top-3 context passages.',
        language: 'python',
        code: `results = vsc.get_index("vs_endpoint", "prod.ai.kb_index").similarity_search(query_text="How do I fix OOMKilled?", columns=["chunk_id", "text"], num_results=3)`,
      },
    ],
  },
  {
    id: 'databricks-finops-system-tables',
    platform: 'Databricks',
    category: 'Performance & FinOps',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Monitor DBU Spend & Spot Cluster Savings via System Tables',
    summary: 'Query `system.billing.usage` in SQL to track exact DBU costs per job, user, and team.',
    prerequisites: ['Unity Catalog System Tables enabled'],
    outcome: 'Full FinOps visibility across Databricks workloads.',
    steps: [
      {
        stepNumber: 1,
        title: 'Query Top 10 Costliest Databricks Jobs (Last 7 Days)',
        explanation: 'Identify expensive all-purpose clusters that should be switched to Job Compute.',
        language: 'sql',
        code: `SELECT usage_metadata.job_id, sku_name, ROUND(SUM(usage_quantity), 2) AS dbus
FROM system.billing.usage
WHERE usage_date >= DATE_SUB(CURRENT_DATE(), 7)
GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 10;`,
      },
      {
        stepNumber: 2,
        title: 'Switch Interactive Clusters Auto-Termination to 15 Mins',
        explanation: 'Prevent idle clusters from burning DBUs overnight.',
        language: 'bash',
        code: `databricks clusters edit --json '{"cluster_id":"0123-abc","autotermination_minutes":15}'`,
      },
      {
        stepNumber: 3,
        title: 'Use Photon + Spot Instances for Worker Nodes',
        explanation: 'Keep Driver on On-Demand and Workers on Spot for 60% savings.',
        language: 'bash',
        code: `# In cluster JSON: "aws_attributes": { "availability": "SPOT_WITH_FALLBACK", "first_on_demand": 1 }`,
      },
    ],
  },
  {
    id: 'databricks-deletion-vectors-merge',
    platform: 'Databricks',
    category: 'Performance & FinOps',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: '10x Faster Delta MERGE & Deletes With Deletion Vectors',
    summary: 'Enable Delta Deletion Vectors to mark modified rows in lightweight bitmaps instead of rewriting entire Parquet files.',
    prerequisites: ['Databricks Runtime 14.1+ or Databricks SQL Warehouse'],
    outcome: 'Dramatically faster MERGE, UPDATE, and DELETE operations with lower write amplification.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Deletion Vectors on a Delta Table',
        explanation: 'Turn on Deletion Vectors via table properties (enabled by default on new Unity Catalog managed tables).',
        language: 'sql',
        code: `ALTER TABLE retail.silver_orders
SET TBLPROPERTIES ('delta.enableDeletionVectors' = true);`,
      },
      {
        stepNumber: 2,
        title: 'Run Incremental `MERGE INTO` With Row-Level Deletes',
        explanation: 'Updated and deleted rows are recorded in compact deletion vector files without rewriting untouched rows.',
        language: 'sql',
        code: `MERGE INTO retail.silver_orders AS target
USING retail.orders_cdc AS src
ON target.order_id = src.order_id
WHEN MATCHED AND src.op = 'DELETE' THEN DELETE
WHEN MATCHED THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *;`,
      },
      {
        stepNumber: 3,
        title: 'Materialize Soft Deletes Periodically With `OPTIMIZE`',
        explanation: 'Rewrite files with heavy deletion ratios during off-peak maintenance.',
        language: 'sql',
        code: `OPTIMIZE retail.silver_orders;`,
        tip: 'Check DESCRIBE DETAIL retail.silver_orders to inspect table properties and file counts.',
      },
    ],
  },
  {
    id: 'databricks-lakehouse-monitoring',
    platform: 'Databricks',
    category: 'Data Quality',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Detect Data Drift & Quality Regressions With Lakehouse Monitoring',
    summary: 'Attach a Unity Catalog monitor to any Delta table to automatically track null rates, schema drift, and distribution shifts.',
    prerequisites: ['Unity Catalog enabled', 'Databricks SDK (`pip install databricks-sdk`)'],
    outcome: 'Automated profile metrics, drift tables, and SQL dashboards for production tables.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Time-Series Quality Monitor via Databricks SDK',
        explanation: 'Attach a monitor to `prod.silver.orders` using `order_ts` as the window timestamp.',
        language: 'python',
        code: `from databricks.sdk import WorkspaceClient
from databricks.sdk.service.catalog import MonitorTimeSeries

w = WorkspaceClient()
w.quality_monitors.create(
    table_name="prod.silver.orders",
    assets_dir="/Workspace/Shared/monitors/orders",
    output_schema_name="prod.monitoring",
    time_series=MonitorTimeSeries(timestamp_col="order_ts", granularities=["1 day"]),
)`,
      },
      {
        stepNumber: 2,
        title: 'Trigger a Monitor Refresh',
        explanation: 'Compute profile and drift metrics on demand or on a schedule.',
        language: 'python',
        code: `w.quality_monitors.run_refresh(table_name="prod.silver.orders")`,
      },
      {
        stepNumber: 3,
        title: 'Query Null-Rate & Drift Metrics in SQL',
        explanation: 'Alert when null percentages spike or Kolmogorov-Smirnov p-values drop below 0.05.',
        language: 'sql',
        code: `SELECT window.start, column_name, percent_null, ks_test.pvalue
FROM prod.monitoring.orders_drift_metrics
WHERE column_name = 'amount_usd'
ORDER BY window.start DESC
LIMIT 10;`,
      },
    ],
  },
  {
    id: 'databricks-autoloader-schema-evolution',
    platform: 'Databricks',
    category: 'Lakehouse',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Handle Evolving Upstream JSON Schemas Safely With Auto Loader',
    summary: 'Configure `addNewColumns` and `_rescued_data` in Auto Loader so new or mismatched JSON fields never break your pipeline.',
    prerequisites: ['Databricks Workspace + cloud object storage landing path'],
    outcome: 'Resilient streaming ingestion that adapts to new columns and quarantines malformed values.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable `addNewColumns` & `_rescued_data` in Auto Loader',
        explanation: 'Automatically add new JSON keys to the Bronze table while capturing type mismatches.',
        language: 'python',
        code: `(spark.readStream.format("cloudFiles")
  .option("cloudFiles.format", "json")
  .option("cloudFiles.schemaLocation", "/Volumes/retail/bronze/checkpoints/events_schema")
  .option("cloudFiles.schemaEvolutionMode", "addNewColumns")
  .option("rescuedDataColumn", "_rescued_data")
  .load("/Volumes/retail/landing/events/")
  .writeStream
  .option("checkpointLocation", "/Volumes/retail/bronze/checkpoints/events")
  .option("mergeSchema", "true")
  .trigger(availableNow=True)
  .toTable("retail.bronze_events"))`,
      },
      {
        stepNumber: 2,
        title: 'Audit Rescued Records in SQL',
        explanation: 'Inspect rows where upstream producers sent unexpected types (e.g., string in a numeric field).',
        language: 'sql',
        code: `SELECT event_id, _rescued_data
FROM retail.bronze_events
WHERE _rescued_data IS NOT NULL
LIMIT 20;`,
      },
      {
        stepNumber: 3,
        title: 'Pin Critical Column Types With `schemaHints`',
        explanation: 'Prevent schema inference mistakes on timestamps and decimals.',
        language: 'python',
        code: `# Add to readStream options:
# .option("cloudFiles.schemaHints", "event_ts TIMESTAMP, amount_usd DECIMAL(10,2)")`,
      },
    ],
  },
  {
    id: 'databricks-lakehouse-federation',
    platform: 'Databricks',
    category: 'Data Integration',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Query Snowflake, Postgres & MySQL Live via Lakehouse Federation',
    summary: 'Connect external operational databases to Unity Catalog and query them in-place with Spark SQL without building ETL pipelines first.',
    prerequisites: ['Unity Catalog enabled', 'Network connectivity to target database'],
    outcome: 'Zero-ETL federated SQL queries across PostgreSQL, MySQL, or Snowflake with Unity Catalog governance.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Unity Catalog Foreign Connection',
        explanation: 'Store connection details and credentials securely inside Unity Catalog.',
        language: 'sql',
        code: `CREATE CONNECTION prod_postgres_conn
TYPE POSTGRESQL
OPTIONS (
  host 'pg-prod.internal.acme.com',
  port '5432',
  user secret('db_secrets', 'pg_user'),
  password secret('db_secrets', 'pg_password')
);`,
      },
      {
        stepNumber: 2,
        title: 'Register a Foreign Catalog',
        explanation: 'Mirror the remote database schemas and tables into Unity Catalog metadata automatically.',
        language: 'sql',
        code: `CREATE FOREIGN CATALOG IF NOT EXISTS pg_orders_catalog
USING CONNECTION prod_postgres_conn
OPTIONS (database 'orders_db');`,
      },
      {
        stepNumber: 3,
        title: 'Join Live Postgres Tables With Delta Lake Tables',
        explanation: 'Query remote operational data alongside Lakehouse tables in a single SQL statement.',
        language: 'sql',
        code: `SELECT p.order_id, p.status, c.customer_segment
FROM pg_orders_catalog.public.orders AS p
JOIN retail.gold_customers AS c
  ON p.customer_id = c.customer_id
WHERE p.updated_at >= CURRENT_DATE() - INTERVAL 1 DAY;`,
      },
    ],
  },
  {
    id: 'databricks-serverless-jobs-compute',
    platform: 'Databricks',
    category: 'Performance & FinOps',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Zero-Wait ETL Execution With Databricks Serverless Compute',
    summary: 'Eliminate 4-minute cluster startup delays by running Databricks Workflows notebooks and Python tasks on Serverless Compute.',
    prerequisites: ['Unity Catalog-enabled Databricks Workspace with Serverless Compute enabled'],
    outcome: 'Sub-second compute startup and automatic vertical/horizontal scaling for ETL jobs.',
    steps: [
      {
        stepNumber: 1,
        title: 'Define a Serverless Job via Databricks CLI JSON',
        explanation: 'Omit `new_cluster` and specify `environments` to run tasks on managed Serverless Compute.',
        language: 'bash',
        code: `databricks jobs create --json '{
  "name": "serverless_daily_orders",
  "tasks": [{
    "task_key": "transform_orders",
    "notebook_task": { "notebook_path": "/Repos/prod/etl/orders_silver" },
    "environment_key": "default_env"
  }],
  "environments": [{
    "environment_key": "default_env",
    "spec": { "client": "1", "dependencies": ["pydantic==2.9.2"] }
  }]
}'`,
      },
      {
        stepNumber: 2,
        title: 'Trigger the Serverless Job Immediately',
        explanation: 'Observe instant task execution without waiting for cloud VM provisioning.',
        language: 'bash',
        code: `databricks jobs run-now --job-id 1042`,
      },
      {
        stepNumber: 3,
        title: 'Track Serverless DBU Spend in System Tables',
        explanation: 'Audit serverless job costs per `job_id` using `system.billing.usage`.',
        language: 'sql',
        code: `SELECT usage_metadata.job_id, SUM(usage_quantity) AS total_dbus
FROM system.billing.usage
WHERE sku_name LIKE '%SERVERLESS%'
  AND usage_date >= CURRENT_DATE() - INTERVAL 7 DAYS
GROUP BY usage_metadata.job_id
ORDER BY total_dbus DESC;`,
      },
    ],
  },
  {
    id: 'databricks-delta-sharing-open',
    platform: 'Databricks',
    category: 'Data Sharing',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Share Live Delta Tables Without Copying via Open Delta Sharing',
    summary: 'Publish live Unity Catalog Delta tables to external partners or Python/Pandas clients using open-protocol Delta Sharing.',
    prerequisites: ['Unity Catalog metastore admin or `CREATE SHARE` privilege'],
    outcome: 'Secure, zero-copy cross-organization data sharing readable by Spark, Pandas, Power BI, and Snowflake.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Share & Add a Delta Table',
        explanation: 'Package specific tables or partitions into a Unity Catalog Share.',
        language: 'sql',
        code: `CREATE SHARE IF NOT EXISTS partner_analytics_share
COMMENT 'Curated retail KPIs for external partner';

ALTER SHARE partner_analytics_share
ADD TABLE retail.gold_daily_sales
WITH HISTORY;`,
      },
      {
        stepNumber: 2,
        title: 'Create a Recipient & Grant Access',
        explanation: 'Generate an activation link for a non-Databricks open-sharing recipient.',
        language: 'sql',
        code: `CREATE RECIPIENT IF NOT EXISTS acme_partner;
GRANT SELECT ON SHARE partner_analytics_share TO RECIPIENT acme_partner;
DESCRIBE RECIPIENT acme_partner;`,
      },
      {
        stepNumber: 3,
        title: 'Consume the Shared Table in Python With `delta-sharing`',
        explanation: 'Recipients read live Parquet/Delta snapshots directly using the downloaded credential profile.',
        language: 'python',
        code: `import delta_sharing

profile_file = "config.share"
table_url = f"{profile_file}#partner_analytics_share.retail.gold_daily_sales"
df = delta_sharing.load_as_pandas(table_url, limit=1000)
print(df.head())`,
      },
    ],
  },
  {
    id: 'databricks-sql-alerts-webhooks',
    platform: 'Databricks',
    category: 'Observability',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Automated Anomaly & SLA Alerts via Databricks SQL & Slack Webhooks',
    summary: 'Monitor pipeline row counts, freshness lag, and revenue anomalies with scheduled Databricks SQL Alerts routed to Slack.',
    prerequisites: ['Databricks SQL Warehouse', 'Slack Incoming Webhook URL'],
    outcome: 'Real-time Slack notifications whenever SQL SLA thresholds are breached.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write a Guardrail SQL Query for Freshness & Null Spikes',
        explanation: 'Return a single numeric metric (`hours_since_last_load`) that triggers when it exceeds your SLA.',
        language: 'sql',
        code: `SELECT
  ROUND((UNIX_TIMESTAMP(CURRENT_TIMESTAMP()) - UNIX_TIMESTAMP(MAX(ingested_at))) / 3600.0, 2) AS hours_since_last_load,
  COUNT(*) AS recent_row_count
FROM retail.silver_orders
WHERE ingested_at >= CURRENT_TIMESTAMP() - INTERVAL 24 HOURS;`,
      },
      {
        stepNumber: 2,
        title: 'Create a Slack Notification Destination via CLI',
        explanation: 'Register your Slack webhook once so any SQL Alert can reuse it.',
        language: 'bash',
        code: `databricks notification-destinations create --json '{
  "display_name": "Data Eng Alerts Slack",
  "config": {
    "slack": {
      "url": "https://hooks.slack.com/services/T000/B000/XXXX"
    }
  }
}'`,
      },
      {
        stepNumber: 3,
        title: 'Configure the Alert Threshold & Schedule',
        explanation: 'Trigger when `hours_since_last_load > 2` on an hourly schedule and attach the Slack destination.',
        language: 'bash',
        code: `# In Databricks SQL -> Alerts -> Create Alert:
# Query: Freshness SLA Check
# Trigger when: hours_since_last_load > 2
# Refresh: Every 1 hour
# Notify: Data Eng Alerts Slack`,
        tip: 'Include `{{QUERY_RESULT_VALUE}}` in a custom alert template so on-call engineers see the exact lag hours in Slack.',
      },
    ],
  },
  {
    id: 'databricks-workflows-repair-run',
    platform: 'Databricks',
    category: 'Orchestration & FinOps',
    difficulty: 'Intermediate',
    durationMinutes: 15,
    title: 'Save Compute by Repairing Failed Tasks Only in Databricks Workflows',
    summary: 'Resume multi-task Databricks Workflow runs from the exact failed tasks and their downstream dependents without re-running succeeded upstream stages.',
    prerequisites: ['Databricks Workspace with an existing multi-task Job', 'Databricks CLI v0.200+'],
    outcome: 'Faster incident recovery and lower DBU spend by skipping already-succeeded upstream tasks.',
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect a Failed Job Run to Identify Failed Tasks',
        explanation: 'List recent runs and pull the exact `run_id` and failed `task_key` values.',
        language: 'bash',
        code: `databricks jobs list-runs --job-id 482910 --limit 5 --output json
databricks jobs get-run 9012345 --output json`,
      },
      {
        stepNumber: 2,
        title: 'Repair Only the Failed Task & Downstream Dependents',
        explanation: 'Pass `--rerun-tasks` (or `--rerun-all-failed-tasks`) to `databricks jobs repair-run` with `latest_repair_id` if repairing again.',
        language: 'bash',
        code: `databricks jobs repair-run --json '{
  "run_id": 9012345,
  "rerun_all_failed_tasks": true,
  "rerun_dependent_tasks": true
}'`,
      },
      {
        stepNumber: 3,
        title: 'Override Parameters During a Repair Run',
        explanation: 'Pass updated `job_parameters` when the failure was caused by a bad date window or batch size.',
        language: 'bash',
        code: `databricks jobs repair-run --json '{
  "run_id": 9012345,
  "rerun_tasks": ["silver_orders_transform"],
  "rerun_dependent_tasks": true,
  "job_parameters": {
    "batch_date": "2026-12-06",
    "max_shuffle_partitions": "200"
  }
}'`,
        tip: 'Design each Databricks Workflow task to be idempotent (e.g., `MERGE INTO` or `replaceWhere`) so repair runs never create duplicate rows.',
      },
    ],
  },
  {
    id: 'databricks-unity-row-column-masks',
    platform: 'Databricks',
    category: 'Governance',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Row Filters & Column Masking Functions in Databricks Unity Catalog',
    summary: 'Enforce fine-grained row-level security and dynamic PII column masking directly on Unity Catalog Delta tables using SQL UDFs.',
    prerequisites: ['Unity Catalog enabled workspace', 'Databricks Runtime 12.2 LTS+ or SQL Warehouse'],
    outcome: 'Centralized row and column access controls that apply automatically across notebooks, SQL Warehouses, and BI tools.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Row Filter SQL Function',
        explanation: 'Restrict non-admin users to rows matching their assigned `region` group.',
        language: 'sql',
        code: `CREATE OR REPLACE FUNCTION retail.security.filter_by_region(region_col STRING)
RETURNS BOOLEAN
RETURN IF(IS_ACCOUNT_GROUP_MEMBER('global_admins'), TRUE,
  (region_col = 'US' AND IS_ACCOUNT_GROUP_MEMBER('analysts_us')) OR
  (region_col = 'EU' AND IS_ACCOUNT_GROUP_MEMBER('analysts_eu'))
);`,
      },
      {
        stepNumber: 2,
        title: 'Create a Dynamic Column Masking Function for Email PII',
        explanation: 'Return the raw email only to `pii_authorized` members and redact it for everyone else.',
        language: 'sql',
        code: `CREATE OR REPLACE FUNCTION retail.security.mask_email(email STRING)
RETURNS STRING
RETURN CASE
  WHEN IS_ACCOUNT_GROUP_MEMBER('pii_authorized') THEN email
  ELSE CONCAT('***@', SPLIT_PART(email, '@', 2))
END;`,
      },
      {
        stepNumber: 3,
        title: 'Attach Both Policies to the Unity Catalog Table',
        explanation: 'Bind the row filter and column mask directly to `retail.gold.customers`.',
        language: 'sql',
        code: `ALTER TABLE retail.gold.customers
SET ROW FILTER retail.security.filter_by_region ON (region);

ALTER TABLE retail.gold.customers
ALTER COLUMN email SET MASK retail.security.mask_email;`,
        tip: 'Test both functions with `SELECT * FROM retail.gold.customers LIMIT 10` using a non-privileged test group before rolling out.',
      },
    ],
  },
  {
    id: 'databricks-cluster-policies-finops',
    platform: 'Databricks',
    category: 'FinOps',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Enforce Cluster Size, Spot & Auto-Termination via Cluster Policies',
    summary: 'Prevent runaway DBU costs by locking down node types, max worker counts, spot instances, and idle auto-termination with Unity/Workspace Cluster Policies.',
    prerequisites: ['Databricks Workspace Admin permissions', 'Databricks CLI configured'],
    outcome: 'Guardrailed self-service compute that blocks oversized clusters and idle VMs automatically.',
    steps: [
      {
        stepNumber: 1,
        title: 'Define a FinOps Cluster Policy JSON Specification',
        explanation: 'Restrict workers to 2-8 nodes, enforce 30-minute auto-termination, and require Photon-compatible instance families.',
        language: 'bash',
        code: `cat <<'EOF' > finops-policy.json
{
  "name": "Analytics Engineering Guardrail",
  "definition": "{\\"autotermination_minutes\\":{\\"type\\":\\"range\\",\\"minValue\\":10,\\"maxValue\\":45,\\"defaultValue\\":30},\\"autoscale.min_workers\\":{\\"type\\":\\"fixed\\",\\"value\\":1},\\"autoscale.max_workers\\":{\\"type\\":\\"range\\",\\"minValue\\":1,\\"maxValue\\":8,\\"defaultValue\\":4},\\"node_type_id\\":{\\"type\\":\\"allowlist\\",\\"values\\":[\\"i3.xlarge\\",\\"i3.2xlarge\\"],\\"defaultValue\\":\\"i3.xlarge\\"},\\"aws_attributes.availability\\":{\\"type\\":\\"fixed\\",\\"value\\":\\"SPOT_WITH_FALLBACK\\"}}"
}
EOF`,
      },
      {
        stepNumber: 2,
        title: 'Create the Cluster Policy via Databricks CLI',
        explanation: 'Deploy the policy and capture the returned `policy_id` for team permissions.',
        language: 'bash',
        code: `databricks cluster-policies create --json @finops-policy.json`,
      },
      {
        stepNumber: 3,
        title: 'Grant `CAN_USE` Permission to the Data Engineering Group',
        explanation: 'Assign the policy to your engineering group and revoke unrestricted cluster creation.',
        language: 'bash',
        code: `databricks permissions update cluster-policies 001A2B3C4D5E6F70 --json '{
  "access_control_list": [
    {
      "group_name": "data-engineers",
      "permission_level": "CAN_USE"
    }
  ]
}'`,
        tip: 'Pair Cluster Policies with `custom_tags` (`cost_center`, `team`) so every DBU flows cleanly into `system.billing.usage` chargeback reports.',
      },
    ],
  },
];
