import type { PlatformTutorial } from '../platformTutorials';

export const SNOWFLAKE_TUTORIALS: PlatformTutorial[] = [
  {
    id: 'snowflake-s3-json-pipeline',
    platform: 'Snowflake',
    category: 'Data Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Load & Flatten S3 Parquet/JSON Data in Snowflake',
    summary:
      'Create a Warehouse, External S3 Stage, bulk load with COPY INTO, flatten nested JSON with LATERAL FLATTEN, and automate refreshes with Dynamic Tables.',
    prerequisites: ['Snowflake trial or Snowsight account', 'AWS S3 bucket with sample JSON/Parquet files'],
    outcome: 'A production-ready Bronze -> Silver Snowflake pipeline with zero manual CSV imports.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Database, Schema & Virtual Warehouse',
        explanation: 'Separate compute from storage and enable auto-suspend after 60 seconds.',
        language: 'sql',
        code: `CREATE OR REPLACE WAREHOUSE de_wh
  WAREHOUSE_SIZE = 'XSMALL' AUTO_SUSPEND = 60 AUTO_RESUME = TRUE;
CREATE OR REPLACE DATABASE retail_db;
CREATE OR REPLACE SCHEMA retail_db.bronze;
CREATE OR REPLACE SCHEMA retail_db.silver;`,
        tip: 'AUTO_SUSPEND = 60 pauses billing when no queries run.',
      },
      {
        stepNumber: 2,
        title: 'Create File Format & External S3 Stage',
        explanation: 'Point an External Stage at your S3 prefix using a Storage Integration.',
        language: 'sql',
        code: `CREATE OR REPLACE FILE FORMAT retail_db.bronze.json_fmt TYPE = 'JSON' STRIP_OUTER_ARRAY = TRUE;
CREATE OR REPLACE STAGE retail_db.bronze.s3_orders_stage
  URL = 's3://acme-data-lake/bronze/orders/'
  STORAGE_INTEGRATION = aws_s3_int
  FILE_FORMAT = retail_db.bronze.json_fmt;`,
      },
      {
        stepNumber: 3,
        title: 'Bulk Load & Flatten Into a Dynamic Table',
        explanation: 'Load raw JSON into VARIANT and flatten arrays declaratively.',
        language: 'sql',
        code: `COPY INTO retail_db.bronze.raw_orders (payload) FROM @retail_db.bronze.s3_orders_stage;

CREATE OR REPLACE DYNAMIC TABLE retail_db.silver.order_items
  TARGET_LAG = '5 minutes' WAREHOUSE = de_wh AS
SELECT payload:order_id::STRING AS order_id, item.value:sku::STRING AS sku, item.value:qty::INT AS qty
FROM retail_db.bronze.raw_orders, LATERAL FLATTEN(input => payload:items) item;`,
      },
    ],
  },
  {
    id: 'snowflake-snowpipe-auto-ingest',
    platform: 'Snowflake',
    category: 'Streaming & Ingestion',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Continuous Ingestion With Snowpipe & S3 Event Notifications',
    summary: 'Automatically load new S3 files within seconds of landing using Snowpipe AUTO_INGEST = TRUE.',
    prerequisites: ['Snowflake Storage Integration', 'S3 bucket SQS notification permission'],
    outcome: 'Serverless micro-batch ingestion without cron jobs or Airflow polling.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Target Bronze Table & Stage',
        explanation: 'Define the raw table and point a stage at the landing S3 folder.',
        language: 'sql',
        code: `CREATE OR REPLACE TABLE retail_db.bronze.click_events (raw VARIANT);
CREATE OR REPLACE STAGE retail_db.bronze.clicks_stage
  URL = 's3://acme-lake/clicks/' STORAGE_INTEGRATION = aws_s3_int FILE_FORMAT = (TYPE = JSON);`,
      },
      {
        stepNumber: 2,
        title: 'Create Snowpipe With AUTO_INGEST',
        explanation: 'Create the pipe and retrieve the notification SQS ARN via SHOW PIPES.',
        language: 'sql',
        code: `CREATE OR REPLACE PIPE retail_db.bronze.clicks_pipe AUTO_INGEST = TRUE AS
COPY INTO retail_db.bronze.click_events FROM @retail_db.bronze.clicks_stage;

SHOW PIPES LIKE 'clicks_pipe'; -- Copy notification_channel SQS ARN to S3 Events`,
      },
      {
        stepNumber: 3,
        title: 'Verify Pipe Status & Load History',
        explanation: 'Monitor pipe health and check loaded file counts.',
        language: 'sql',
        code: `SELECT SYSTEM$PIPE_STATUS('retail_db.bronze.clicks_pipe');
SELECT * FROM TABLE(INFORMATION_SCHEMA.COPY_HISTORY(TABLE_NAME=>'CLICK_EVENTS', START_TIME=>DATEADD('hour',-24,CURRENT_TIMESTAMP())));`,
      },
    ],
  },
  {
    id: 'snowflake-streams-tasks-cdc',
    platform: 'Snowflake',
    category: 'CDC & Orchestration',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Incremental CDC Pipeline With Snowflake Streams & Tasks',
    summary: 'Track row-level inserts/updates/deletes with Streams and schedule MERGE Tasks only when new data arrives.',
    prerequisites: ['Source staging table in Snowflake'],
    outcome: 'Zero-waste incremental MERGE pipeline triggered only when Stream has data.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Stream on the Staging Table',
        explanation: 'Streams record CDC offsets without copying table data.',
        language: 'sql',
        code: `CREATE OR REPLACE STREAM retail_db.bronze.orders_stream
  ON TABLE retail_db.bronze.orders_stg;`,
      },
      {
        stepNumber: 2,
        title: 'Create a Task Using SYSTEM$STREAM_HAS_DATA',
        explanation: 'Skip warehouse wake-up unless the stream actually has new rows.',
        language: 'sql',
        code: `CREATE OR REPLACE TASK retail_db.silver.merge_orders_task
  WAREHOUSE = de_wh
  SCHEDULE = '5 MINUTE'
  WHEN SYSTEM$STREAM_HAS_DATA('retail_db.bronze.orders_stream')
AS
MERGE INTO retail_db.silver.orders t
USING retail_db.bronze.orders_stream s ON t.order_id = s.order_id
WHEN MATCHED AND s.METADATA$ACTION = 'DELETE' THEN DELETE
WHEN MATCHED THEN UPDATE SET t.amount = s.amount
WHEN NOT MATCHED THEN INSERT (order_id, amount) VALUES (s.order_id, s.amount);`,
      },
      {
        stepNumber: 3,
        title: 'Resume Task & Verify Execution History',
        explanation: 'Tasks are created suspended by default—resume and monitor.',
        language: 'sql',
        code: `ALTER TASK retail_db.silver.merge_orders_task RESUME;
SELECT * FROM TABLE(INFORMATION_SCHEMA.TASK_HISTORY()) ORDER BY SCHEDULED_TIME DESC LIMIT 10;`,
      },
    ],
  },
  {
    id: 'snowflake-time-travel-cloning',
    platform: 'Snowflake',
    category: 'Governance & Recovery',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Time Travel Recovery & Zero-Copy Cloning for Dev/Test',
    summary: 'Recover accidentally dropped tables in seconds and clone terabyte prod databases for zero extra storage cost.',
    prerequisites: ['Existing Snowflake database/table'],
    outcome: 'Instant disaster recovery and isolated Dev/QA environments.',
    steps: [
      {
        stepNumber: 1,
        title: 'Query Historical Table State Before a Bad Update',
        explanation: 'Use AT(OFFSET => -300) to inspect rows 5 minutes ago.',
        language: 'sql',
        code: `SELECT COUNT(*) FROM retail_db.silver.orders AT(OFFSET => -300);`,
      },
      {
        stepNumber: 2,
        title: 'Restore Dropped Table With UNDROP',
        explanation: 'Undo accidental DROP TABLE or CREATE OR REPLACE mistakes.',
        language: 'sql',
        code: `DROP TABLE retail_db.silver.orders;
UNDROP TABLE retail_db.silver.orders;`,
      },
      {
        stepNumber: 3,
        title: 'Create a Zero-Copy Clone for QA Testing',
        explanation: 'Clones share underlying micro-partitions until modified.',
        language: 'sql',
        code: `CREATE OR REPLACE DATABASE retail_db_qa CLONE retail_db;`,
      },
    ],
  },
  {
    id: 'snowflake-snowpark-python-etl',
    platform: 'Snowflake',
    category: 'Python & Snowpark',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Snowpark Python DataFrames: Pushdown ETL Inside Snowflake',
    summary: 'Write Python transformations that compile to optimized SQL and run directly inside Snowflake warehouses without moving data.',
    prerequisites: ['snowflake-snowpark-python package or Snowflake Notebooks'],
    outcome: 'Scalable Python ETL with zero egress fees.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Snowpark Session',
        explanation: 'Connect to Snowflake using environment credentials.',
        language: 'python',
        code: `from snowflake.snowpark import Session
from snowflake.snowpark import functions as F

session = Session.builder.configs({
    "account": "xy12345.us-east-1", "user": "de_user", "password": "***",
    "warehouse": "de_wh", "database": "retail_db", "schema": "silver"
}).create()`,
      },
      {
        stepNumber: 2,
        title: 'Filter, Aggregate & Write Back Lazily',
        explanation: 'Snowpark builds a SQL query plan and executes only on `.save_as_table()`.',
        language: 'python',
        code: `df = session.table("retail_db.silver.order_items")
summary = (
    df.filter(F.col("qty") > 0)
      .group_by("sku")
      .agg(F.sum("qty").alias("total_units"))
)
summary.write.mode("overwrite").save_as_table("retail_db.silver.sku_totals")`,
      },
      {
        stepNumber: 3,
        title: 'Verify Output From Python',
        explanation: 'Preview the top 5 rows directly.',
        language: 'python',
        code: `session.table("retail_db.silver.sku_totals").sort(F.col("total_units").desc()).show(5)`,
      },
    ],
  },
  {
    id: 'snowflake-iceberg-tables',
    platform: 'Snowflake',
    category: 'Lakehouse',
    difficulty: 'Advanced',
    durationMinutes: 25,
    title: 'Apache Iceberg Tables on S3 Managed by Snowflake',
    summary: 'Store open-format Parquet + Iceberg metadata in your own S3 bucket while querying with Snowflake speed.',
    prerequisites: ['External Volume configured for S3'],
    outcome: 'Open Lakehouse interoperability with Spark, Trino, and Snowflake.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create External Volume Pointing to S3',
        explanation: 'Grant Snowflake read/write access to your Iceberg S3 bucket.',
        language: 'sql',
        code: `CREATE OR REPLACE EXTERNAL VOLUME iceberg_s3_vol
  STORAGE_LOCATIONS = ((
    NAME = 's3-iceberg'
    STORAGE_PROVIDER = 'S3'
    STORAGE_BASE_URL = 's3://acme-iceberg-lake/tables/'
    STORAGE_AWS_ROLE_ARN = 'arn:aws:iam::123456789012:role/snowflake-iceberg'
  ));`,
      },
      {
        stepNumber: 2,
        title: 'Create Snowflake-Managed Iceberg Table',
        explanation: 'Create an open Apache Iceberg table backed by your External Volume.',
        language: 'sql',
        code: `CREATE OR REPLACE ICEBERG TABLE retail_db.silver.iceberg_orders (
  order_id STRING, customer_id STRING, amount DOUBLE, order_dt DATE
)
CATALOG = 'SNOWFLAKE'
EXTERNAL_VOLUME = 'iceberg_s3_vol'
BASE_LOCATION = 'orders/';`,
      },
      {
        stepNumber: 3,
        title: 'Insert & Query Open Iceberg Table',
        explanation: 'Write records as standard Parquet + Iceberg snapshots in S3.',
        language: 'sql',
        code: `INSERT INTO retail_db.silver.iceberg_orders VALUES ('o-101', 'c-9', 149.50, '2026-12-06');
SELECT * FROM retail_db.silver.iceberg_orders;`,
      },
    ],
  },
  {
    id: 'snowflake-rbac-least-privilege',
    platform: 'Snowflake',
    category: 'Security & Governance',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Role-Based Access Control (RBAC) Hierarchy Best Practices',
    summary: 'Design functional and access roles (SYSADMIN, DE_ADMIN, ANALYST_READ) instead of granting privileges to users directly.',
    prerequisites: ['SECURITYADMIN or ACCOUNTADMIN role'],
    outcome: 'Clean, auditable least-privilege access across Data Engineers and Analysts.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Access & Functional Roles',
        explanation: 'Separate read/write access roles from job-title functional roles.',
        language: 'sql',
        code: `USE ROLE SECURITYADMIN;
CREATE ROLE IF NOT EXISTS retail_ro;
CREATE ROLE IF NOT EXISTS analyst_role;
GRANT ROLE retail_ro TO ROLE analyst_role;
GRANT ROLE analyst_role TO ROLE SYSADMIN;`,
      },
      {
        stepNumber: 2,
        title: 'Grant Database, Schema & Future Table Privileges',
        explanation: 'Use ON FUTURE TABLES so newly created tables inherit read access automatically.',
        language: 'sql',
        code: `GRANT USAGE ON WAREHOUSE de_wh TO ROLE retail_ro;
GRANT USAGE ON DATABASE retail_db TO ROLE retail_ro;
GRANT USAGE ON SCHEMA retail_db.silver TO ROLE retail_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA retail_db.silver TO ROLE retail_ro;
GRANT SELECT ON FUTURE TABLES IN SCHEMA retail_db.silver TO ROLE retail_ro;`,
      },
      {
        stepNumber: 3,
        title: 'Assign Functional Role to a User',
        explanation: 'Grant the functional role and verify privileges.',
        language: 'sql',
        code: `GRANT ROLE analyst_role TO USER jane_analyst;
SHOW GRANTS TO ROLE analyst_role;`,
      },
    ],
  },
  {
    id: 'snowflake-dynamic-data-masking',
    platform: 'Snowflake',
    category: 'Security & Governance',
    difficulty: 'Intermediate',
    durationMinutes: 15,
    title: 'Protect PII With Dynamic Data Masking & Row Access Policies',
    summary: 'Mask customer emails for analysts while letting compliance roles view unmasked values.',
    prerequisites: ['Enterprise Edition or Trial account'],
    outcome: 'Zero duplicate PII tables—one table serves masked and unmasked roles dynamically.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Masking Policy',
        explanation: 'Return clear text for COMPLIANCE_ROLE and masked strings for everyone else.',
        language: 'sql',
        code: `CREATE OR REPLACE MASKING POLICY retail_db.silver.email_mask AS (val STRING) RETURNS STRING ->
  CASE WHEN CURRENT_ROLE() IN ('COMPLIANCE_ROLE', 'ACCOUNTADMIN') THEN val
       ELSE REGEXP_REPLACE(val, '.+@', '***@')
  END;`,
      },
      {
        stepNumber: 2,
        title: 'Attach Policy to Table Column',
        explanation: 'Apply the masking policy directly on the `email` column.',
        language: 'sql',
        code: `ALTER TABLE retail_db.silver.customers MODIFY COLUMN email
  SET MASKING POLICY retail_db.silver.email_mask;`,
      },
      {
        stepNumber: 3,
        title: 'Test Masked vs. Unmasked Query Output',
        explanation: 'Switch roles to verify dynamic masking in real time.',
        language: 'sql',
        code: `USE ROLE analyst_role;
SELECT email FROM retail_db.silver.customers LIMIT 5;`,
      },
    ],
  },
  {
    id: 'snowflake-clustering-micro-partitions',
    platform: 'Snowflake',
    category: 'Performance & FinOps',
    difficulty: 'Advanced',
    durationMinutes: 20,
    title: 'Micro-Partition Pruning & Clustering Keys for 10x Faster Queries',
    summary: 'Inspect Query Profile pruning stats and add Clustering Keys on multi-terabyte tables.',
    prerequisites: ['Large fact table (100M+ rows)'],
    outcome: 'Sub-second selective queries by pruning 99% of micro-partitions.',
    steps: [
      {
        stepNumber: 1,
        title: 'Check Current Clustering Depth',
        explanation: 'Measure how well micro-partitions align with your filter columns.',
        language: 'sql',
        code: `SELECT SYSTEM$CLUSTERING_INFORMATION('retail_db.silver.orders', '(order_date, region)');`,
      },
      {
        stepNumber: 2,
        title: 'Define a Clustering Key',
        explanation: 'Cluster by low-cardinality date first, then high-filter dimension.',
        language: 'sql',
        code: `ALTER TABLE retail_db.silver.orders CLUSTER BY (order_date, region);`,
      },
      {
        stepNumber: 3,
        title: 'Monitor Automatic Reclustering Credit Usage',
        explanation: 'Verify clustering cost stays within budget.',
        language: 'sql',
        code: `SELECT * FROM TABLE(INFORMATION_SCHEMA.AUTOMATIC_CLUSTERING_HISTORY(DATE_RANGE_START=>DATEADD('day',-7,CURRENT_DATE())));`,
      },
    ],
  },
  {
    id: 'snowflake-resource-monitors-finops',
    platform: 'Snowflake',
    category: 'Performance & FinOps',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Control Snowflake Costs With Resource Monitors & Credit Alerts',
    summary: 'Prevent runaway warehouse bills by setting monthly credit quotas and auto-suspend thresholds.',
    prerequisites: ['ACCOUNTADMIN role'],
    outcome: 'Hard guardrails protecting your monthly Snowflake budget.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Resource Monitor',
        explanation: 'Notify at 75% and suspend warehouses at 100% of monthly credits.',
        language: 'sql',
        code: `USE ROLE ACCOUNTADMIN;
CREATE OR REPLACE RESOURCE MONITOR monthly_de_cap WITH CREDIT_QUOTA = 100
  FREQUENCY = MONTHLY START_TIMESTAMP = IMMEDIATELY
  TRIGGERS ON 75 PERCENT DO NOTIFY
           ON 100 PERCENT DO SUSPEND;`,
      },
      {
        stepNumber: 2,
        title: 'Attach Monitor to Virtual Warehouses',
        explanation: 'Link the monitor to your ETL/analytics warehouse.',
        language: 'sql',
        code: `ALTER WAREHOUSE de_wh SET RESOURCE_MONITOR = monthly_de_cap;`,
      },
      {
        stepNumber: 3,
        title: 'Query Warehouse Credit Consumption',
        explanation: 'Track daily credits spent per warehouse.',
        language: 'sql',
        code: `SELECT WAREHOUSE_NAME, SUM(CREDITS_USED) AS credits
FROM SNOWFLAKE.ACCOUNT_USAGE.WAREHOUSE_METERING_HISTORY
WHERE START_TIME >= DATEADD('day', -7, CURRENT_TIMESTAMP())
GROUP BY 1 ORDER BY 2 DESC;`,
      },
    ],
  },
  {
    id: 'snowflake-internal-stage-put-copy',
    platform: 'Snowflake',
    category: 'Data Engineering',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Bulk Load Local CSV Files via Internal Stages (`PUT` & `COPY INTO`)',
    summary: 'Upload compressed local CSV files to a Snowflake internal stage with SnowSQL/CLI and load them cleanly.',
    prerequisites: ['SnowSQL or Snowflake CLI (`snow`) installed locally'],
    outcome: 'Fast compressed local-to-Snowflake bulk ingestion.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Target Table & Named Internal Stage',
        explanation: 'Create a reusable CSV file format and internal stage.',
        language: 'sql',
        code: `CREATE OR REPLACE FILE FORMAT csv_fmt TYPE = 'CSV' FIELD_OPTIONALLY_ENCLOSED_BY = '"' SKIP_HEADER = 1;
CREATE OR REPLACE STAGE retail_db.bronze.local_csv_stage FILE_FORMAT = csv_fmt;
CREATE OR REPLACE TABLE retail_db.bronze.products (sku STRING, name STRING, price NUMBER(10,2));`,
      },
      {
        stepNumber: 2,
        title: 'Upload Local File With PUT (Gzip-Compressed Automatically)',
        explanation: 'Run PUT from SnowSQL or Snowflake CLI.',
        language: 'bash',
        code: `snowsql -q "PUT file://./products.csv @retail_db.bronze.local_csv_stage AUTO_COMPRESS=TRUE;"`,
      },
      {
        stepNumber: 3,
        title: 'Load & Clean Up Staged Files',
        explanation: 'COPY INTO table and purge staged files after load.',
        language: 'sql',
        code: `COPY INTO retail_db.bronze.products FROM @retail_db.bronze.local_csv_stage PURGE = TRUE;
SELECT * FROM retail_db.bronze.products LIMIT 10;`,
      },
    ],
  },
  {
    id: 'snowflake-udfs-and-stored-procs',
    platform: 'Snowflake',
    category: 'Python & Snowpark',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Python User-Defined Functions (UDFs) & Stored Procedures',
    summary: 'Run custom Python business logic (regex parsing, risk scoring) inside SQL queries via Python UDFs.',
    prerequisites: ['Snowflake Warehouse'],
    outcome: 'Reusable Python functions callable directly inside any SQL SELECT.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Python Scalar UDF',
        explanation: 'Define a clean email-domain extractor in Python.',
        language: 'sql',
        code: `CREATE OR REPLACE FUNCTION retail_db.silver.extract_domain(email STRING)
RETURNS STRING LANGUAGE PYTHON RUNTIME_VERSION = '3.11' HANDLER = 'get_domain' AS $$
def get_domain(email):
    if not email or "@" not in email:
        return "unknown"
    return email.split("@")[-1].lower()
$$;`,
      },
      {
        stepNumber: 2,
        title: 'Call the Python UDF in SQL',
        explanation: 'Use it just like a built-in SQL function.',
        language: 'sql',
        code: `SELECT retail_db.silver.extract_domain('Alice@Example.COM') AS domain;`,
      },
      {
        stepNumber: 3,
        title: 'Create a Stored Procedure for Pipeline Cleanup',
        explanation: 'Automate multi-step SQL administration.',
        language: 'sql',
        code: `CREATE OR REPLACE PROCEDURE retail_db.silver.archive_old_staging()
RETURNS STRING LANGUAGE SQL AS $$
BEGIN
  DELETE FROM retail_db.bronze.raw_orders WHERE ingested_at < DATEADD('day', -30, CURRENT_TIMESTAMP());
  RETURN 'Archived staging rows older than 30 days';
END;
$$;
CALL retail_db.silver.archive_old_staging();`,
      },
    ],
  },
  {
    id: 'snowflake-materialized-views-search',
    platform: 'Snowflake',
    category: 'Performance & FinOps',
    difficulty: 'Intermediate',
    durationMinutes: 15,
    title: 'Accelerate BI Dashboards With Materialized Views & Query Result Cache',
    summary: 'Pre-compute expensive daily aggregations and leverage Snowflake’s 24-hour Result Cache for 0-credit repeat queries.',
    prerequisites: ['Enterprise Edition for Materialized Views'],
    outcome: 'Instant sub-second BI dashboard refreshes.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Materialized View',
        explanation: 'Pre-aggregate daily revenue by region.',
        language: 'sql',
        code: `CREATE OR REPLACE MATERIALIZED VIEW retail_db.silver.mv_daily_region_sales AS
SELECT order_date, region, SUM(amount) AS revenue, COUNT(*) AS order_cnt
FROM retail_db.silver.orders GROUP BY 1, 2;`,
      },
      {
        stepNumber: 2,
        title: 'Query With Automatic Result Cache Reuse',
        explanation: 'Identical queries within 24 hours hit the Result Cache with zero compute.',
        language: 'sql',
        code: `SELECT * FROM retail_db.silver.mv_daily_region_sales WHERE order_date >= DATEADD('day', -7, CURRENT_DATE());`,
      },
      {
        stepNumber: 3,
        title: 'Verify Cache Hit in Query History',
        explanation: 'Confirm PERCENTAGE_SCANNED_FROM_CACHE = 1.0.',
        language: 'sql',
        code: `SELECT QUERY_TEXT, EXECUTION_TIME, PERCENTAGE_SCANNED_FROM_CACHE
FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY()) ORDER BY START_TIME DESC LIMIT 5;`,
      },
    ],
  },
  {
    id: 'snowflake-data-sharing-marketplace',
    platform: 'Snowflake',
    category: 'Governance & Sharing',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Zero-Copy Secure Data Sharing Across Snowflake Accounts',
    summary: 'Share live Gold tables with partners or clients without exporting CSVs or running SFTP servers.',
    prerequisites: ['ACCOUNTADMIN or CREATE SHARE privilege'],
    outcome: 'Live, governed, zero-ETL data sharing.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Share & Grant Database/Table Access',
        explanation: 'Add objects to a Secure Share.',
        language: 'sql',
        code: `CREATE OR REPLACE SHARE partner_sales_share;
GRANT USAGE ON DATABASE retail_db TO SHARE partner_sales_share;
GRANT USAGE ON SCHEMA retail_db.silver TO SHARE partner_sales_share;
GRANT SELECT ON TABLE retail_db.silver.mv_daily_region_sales TO SHARE partner_sales_share;`,
      },
      {
        stepNumber: 2,
        title: 'Add Consumer Account to the Share',
        explanation: 'Authorize the partner organization/account.',
        language: 'sql',
        code: `ALTER SHARE partner_sales_share ADD ACCOUNTS = partner_org.acct2;`,
      },
      {
        stepNumber: 3,
        title: 'Consumer Side: Mount Shared Database',
        explanation: 'Consumer queries the shared data live with their own warehouse.',
        language: 'sql',
        code: `CREATE DATABASE partner_shared_sales FROM SHARE my_org.my_acct.partner_sales_share;
SELECT * FROM partner_shared_sales.silver.mv_daily_region_sales LIMIT 10;`,
      },
    ],
  },
  {
    id: 'snowflake-git-cicd-schemachange',
    platform: 'Snowflake',
    category: 'DevOps & CI/CD',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Automate Snowflake Schema Migrations in GitHub Actions',
    summary: 'Manage Snowflake DDLs in Git using versioned SQL migration scripts (`V1.0.0__init.sql`).',
    prerequisites: ['GitHub repository + Snowflake CLI / schemachange'],
    outcome: 'Repeatable, peer-reviewed Snowflake deployments.',
    steps: [
      {
        stepNumber: 1,
        title: 'Organize Versioned SQL Scripts',
        explanation: 'Use Flyway-style `V<version>__<desc>.sql` naming.',
        language: 'sql',
        code: `-- migrations/V1.0.1__add_loyalty_tier.sql
ALTER TABLE retail_db.silver.customers ADD COLUMN IF NOT EXISTS loyalty_tier STRING DEFAULT 'BRONZE';`,
      },
      {
        stepNumber: 2,
        title: 'Run Dry-Run & Deploy via CLI',
        explanation: 'Execute migrations idempotently in CI.',
        language: 'bash',
        code: `schemachange -f ./migrations -a $SNOWFLAKE_ACCOUNT -u $SNOWFLAKE_USER -r SYSADMIN -w de_wh -d retail_db --create-change-history-table`,
      },
      {
        stepNumber: 3,
        title: 'Verify Applied Migration History',
        explanation: 'Check the `CHANGE_HISTORY` table inside Snowflake.',
        language: 'sql',
        code: `SELECT VERSION, DESCRIPTION, STATUS, INSTALLED_ON FROM retail_db.METADATA.CHANGE_HISTORY ORDER BY INSTALLED_ON DESC;`,
      },
    ],
  },
  {
    id: 'snowflake-query-profile-spilling',
    platform: 'Snowflake',
    category: 'Performance & Tuning',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Diagnose & Fix Warehouse Memory Spilling in Query Profile',
    summary:
      'Identify queries spilling to local SSD or remote object storage via ACCOUNT_USAGE.QUERY_HISTORY and eliminate bottlenecks by pruning, rewriting joins, or scaling warehouse size.',
    prerequisites: ['Snowsight access', 'ACCOUNTADMIN or MONITOR USAGE privileges on SNOWFLAKE.ACCOUNT_USAGE'],
    outcome: 'Faster BI/ETL queries and lower credit waste from disk-bound warehouse operations.',
    steps: [
      {
        stepNumber: 1,
        title: 'Find Queries Spilling to Local & Remote Storage',
        explanation: 'Query SNOWFLAKE.ACCOUNT_USAGE.QUERY_HISTORY for high BYTES_SPILLED_TO_REMOTE_STORAGE.',
        language: 'sql',
        code: `SELECT
  QUERY_ID,
  WAREHOUSE_NAME,
  WAREHOUSE_SIZE,
  ROUND(BYTES_SPILLED_TO_LOCAL_STORAGE / 1e9, 2) AS local_spill_gb,
  ROUND(BYTES_SPILLED_TO_REMOTE_STORAGE / 1e9, 2) AS remote_spill_gb,
  EXECUTION_TIME / 1000 AS exec_seconds
FROM SNOWFLAKE.ACCOUNT_USAGE.QUERY_HISTORY
WHERE START_TIME >= DATEADD('day', -7, CURRENT_TIMESTAMP())
  AND (BYTES_SPILLED_TO_LOCAL_STORAGE > 0 OR BYTES_SPILLED_TO_REMOTE_STORAGE > 0)
ORDER BY BYTES_SPILLED_TO_REMOTE_STORAGE DESC
LIMIT 20;`,
        tip: 'Remote spilling (to S3/Blob/GCS) is orders of magnitude slower than local SSD spilling.',
      },
      {
        stepNumber: 2,
        title: 'Inspect Operators & Rewrite Exploding Joins',
        explanation: 'Filter early before joins and replace SELECT * with explicit columns to shrink in-memory hash tables.',
        language: 'sql',
        code: `-- Before: joins full history before filtering
-- After: push date predicate into CTEs and project only needed columns
WITH recent_orders AS (
  SELECT order_id, customer_id, order_total
  FROM retail_db.silver.orders
  WHERE order_date >= DATEADD('day', -30, CURRENT_DATE())
)
SELECT o.customer_id, SUM(o.order_total) AS total_30d
FROM recent_orders o
JOIN retail_db.silver.customers c ON o.customer_id = c.customer_id
GROUP BY o.customer_id;`,
      },
      {
        stepNumber: 3,
        title: 'Scale Up Warehouse Temporarily for Memory-Bound Jobs',
        explanation: 'Each warehouse size step doubles available RAM; scale up for heavy batch transforms, then scale back down.',
        language: 'sql',
        code: `ALTER WAREHOUSE etl_wh SET WAREHOUSE_SIZE = 'LARGE';
-- Run memory-intensive MERGE or windowing job here
ALTER WAREHOUSE etl_wh SET WAREHOUSE_SIZE = 'SMALL';`,
      },
    ],
  },
  {
    id: 'snowflake-cortex-ai-sql',
    platform: 'Snowflake',
    category: 'AI & ML',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Run LLM Sentiment & Summarization in SQL With Snowflake Cortex',
    summary:
      'Analyze customer support tickets and product reviews directly inside Snowflake SQL using built-in Cortex AI functions without moving data to external APIs.',
    prerequisites: ['Snowflake account in a Cortex-supported region', 'SNOWFLAKE.CORTEX_USER database role'],
    outcome: 'Serverless LLM enrichment pipelines running inside your Snowflake security boundary.',
    steps: [
      {
        stepNumber: 1,
        title: 'Grant Cortex Access & Create Sample Reviews Table',
        explanation: 'Ensure your role has CORTEX_USER and stage sample unstructured text.',
        language: 'sql',
        code: `USE ROLE ACCOUNTADMIN;
GRANT DATABASE ROLE SNOWFLAKE.CORTEX_USER TO ROLE ANALYST_ROLE;

CREATE OR REPLACE TABLE retail_db.silver.support_tickets (
  ticket_id STRING,
  body STRING
);
INSERT INTO retail_db.silver.support_tickets VALUES
  ('T-101', 'Delivery arrived two days late and the outer box was crushed, but support refunded me quickly.'),
  ('T-102', 'Checkout page froze twice on mobile Safari before my card finally went through.');`,
      },
      {
        stepNumber: 2,
        title: 'Score Sentiment & Summarize Tickets in SQL',
        explanation: 'Call SNOWFLAKE.CORTEX.SENTIMENT and SUMMARIZE inline across rows.',
        language: 'sql',
        code: `SELECT
  ticket_id,
  ROUND(SNOWFLAKE.CORTEX.SENTIMENT(body), 3) AS sentiment_score,
  SNOWFLAKE.CORTEX.SUMMARIZE(body) AS short_summary
FROM retail_db.silver.support_tickets;`,
        tip: 'SENTIMENT returns a float from -1.0 (negative) to +1.0 (positive).',
      },
      {
        stepNumber: 3,
        title: 'Classify & Extract JSON With COMPLETE',
        explanation: 'Use SNOWFLAKE.CORTEX.COMPLETE with a hosted model to tag category and urgency.',
        language: 'sql',
        code: `SELECT
  ticket_id,
  SNOWFLAKE.CORTEX.COMPLETE(
    'llama3.1-8b',
    CONCAT(
      'Classify this ticket into one category (Shipping, Billing, Bug) and urgency (Low, High). Return JSON only: ',
      body
    )
  ) AS llm_classification
FROM retail_db.silver.support_tickets;`,
      },
    ],
  },
  {
    id: 'snowflake-row-access-policies',
    platform: 'Snowflake',
    category: 'Security & Governance',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Multi-Tenant Row-Level Security With Row Access Policies',
    summary:
      'Enforce strict tenant and regional data isolation on shared Snowflake tables using Row Access Policies and mapping tables.',
    prerequisites: ['SECURITYADMIN or GOVERNANCE_ADMIN role', 'Shared fact table with a tenant_id or region column'],
    outcome: 'One governed table serving multiple teams or customers with zero view-sprawl.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Role-to-Tenant Entitlement Mapping Table',
        explanation: 'Decouple access rules from policy DDL by storing allowed roles and tenants in a lookup table.',
        language: 'sql',
        code: `CREATE OR REPLACE TABLE retail_db.security.tenant_entitlements (
  role_name STRING,
  tenant_id STRING
);
INSERT INTO retail_db.security.tenant_entitlements VALUES
  ('TENANT_US_ROLE', 'US_EAST'),
  ('TENANT_EU_ROLE', 'EU_WEST');`,
      },
      {
        stepNumber: 2,
        title: 'Create the Row Access Policy',
        explanation: 'Allow ADMIN roles full visibility while filtering all other roles via the mapping table.',
        language: 'sql',
        code: `CREATE OR REPLACE ROW ACCESS POLICY retail_db.security.tenant_isolation_policy
AS (row_tenant_id STRING) RETURNS BOOLEAN ->
  CURRENT_ROLE() IN ('ACCOUNTADMIN', 'SYSADMIN')
  OR EXISTS (
    SELECT 1
    FROM retail_db.security.tenant_entitlements e
    WHERE e.role_name = CURRENT_ROLE()
      AND e.tenant_id = row_tenant_id
  );`,
        tip: 'Use IS_ROLE_IN_SESSION() instead of CURRENT_ROLE() if users inherit entitlements from secondary or nested roles.',
      },
      {
        stepNumber: 3,
        title: 'Attach Policy to Fact Table & Test Isolation',
        explanation: 'Bind the policy to the tenant_id column and verify filtered results per role.',
        language: 'sql',
        code: `ALTER TABLE retail_db.silver.orders
  ADD ROW ACCESS POLICY retail_db.security.tenant_isolation_policy ON (tenant_id);

USE ROLE TENANT_EU_ROLE;
SELECT tenant_id, COUNT(*) FROM retail_db.silver.orders GROUP BY tenant_id;`,
      },
    ],
  },
  {
    id: 'snowflake-hybrid-tables-unistore',
    platform: 'Snowflake',
    category: 'Data Architecture',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Unistore Hybrid Tables: Combining OLTP & OLAP in Snowflake',
    summary:
      'Create Unistore Hybrid Tables with enforced primary/foreign keys and secondary indexes for low-latency transactional writes alongside analytical joins.',
    prerequisites: ['Snowflake Enterprise account in a Unistore-enabled region', 'SYSADMIN or CREATE HYBRID TABLE privilege'],
    outcome: 'A unified transactional + analytical schema without syncing a separate Postgres/MySQL database.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Hybrid Tables With Enforced Constraints & Indexes',
        explanation: 'Define primary keys, foreign keys, and secondary indexes directly on Hybrid Tables.',
        language: 'sql',
        code: `CREATE OR REPLACE HYBRID TABLE retail_db.oltp.customers (
  customer_id STRING PRIMARY KEY,
  email STRING NOT NULL,
  tier STRING DEFAULT 'STANDARD',
  created_at TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP(),
  INDEX idx_customers_email (email)
);

CREATE OR REPLACE HYBRID TABLE retail_db.oltp.order_state (
  order_id STRING PRIMARY KEY,
  customer_id STRING NOT NULL REFERENCES retail_db.oltp.customers(customer_id),
  status STRING NOT NULL,
  updated_at TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP(),
  INDEX idx_order_status (status)
);`,
        tip: 'Hybrid Tables enforce PRIMARY KEY, UNIQUE, and FOREIGN KEY constraints at write time, unlike standard Snowflake tables.',
      },
      {
        stepNumber: 2,
        title: 'Execute Low-Latency OLTP Upserts & Point Lookups',
        explanation: 'Perform row-level transactional writes and indexed single-row reads.',
        language: 'sql',
        code: `INSERT INTO retail_db.oltp.customers (customer_id, email, tier)
VALUES ('c-101', 'alex@acme.io', 'VIP');

INSERT INTO retail_db.oltp.order_state (order_id, customer_id, status)
VALUES ('ord-9001', 'c-101', 'PAID');

UPDATE retail_db.oltp.order_state
SET status = 'SHIPPED', updated_at = CURRENT_TIMESTAMP()
WHERE order_id = 'ord-9001';`,
      },
      {
        stepNumber: 3,
        title: 'Join Hybrid Tables With Analytical Fact Tables',
        explanation: 'Combine live operational state with historical analytical data in a single SQL query.',
        language: 'sql',
        code: `SELECT
  c.tier,
  s.status,
  COUNT(*) AS order_count,
  SUM(o.total_usd) AS total_revenue
FROM retail_db.oltp.order_state s
JOIN retail_db.oltp.customers c ON s.customer_id = c.customer_id
JOIN retail_db.silver.orders o ON s.order_id = o.order_id
GROUP BY c.tier, s.status
ORDER BY total_revenue DESC;`,
      },
    ],
  },
  {
    id: 'snowflake-git-integration-notebooks',
    platform: 'Snowflake',
    category: 'AI & ML',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Git-Connected Snowflake Notebooks & Snowpark ML',
    summary:
      'Connect a GitHub repository to Snowflake, sync notebook code via Git stages, train a Snowpark ML classifier, and register the model in Snowflake Model Registry.',
    prerequisites: ['GitHub repository and Personal Access Token', 'ACCOUNTADMIN or CREATE INTEGRATION privilege'],
    outcome: 'Version-controlled Snowflake Notebooks with reproducible ML training and model registration inside Snowflake.',
    steps: [
      {
        stepNumber: 1,
        title: 'Configure Secret, API Integration & Git Repository',
        explanation: 'Store your Git token in a Snowflake Secret and bind it to an API Integration and Git Repository object.',
        language: 'sql',
        code: `CREATE OR REPLACE SECRET ml_db.git.github_pat
  TYPE = PASSWORD
  USERNAME = 'ci-bot'
  PASSWORD = '<YOUR_GITHUB_PAT>';

CREATE OR REPLACE API INTEGRATION github_api_int
  API_PROVIDER = git_https_api
  API_ALLOWED_PREFIXES = ('https://github.com/acme-data/')
  ALLOWED_AUTHENTICATION_SECRETS = (ml_db.git.github_pat)
  ENABLED = TRUE;

CREATE OR REPLACE GIT REPOSITORY ml_db.git.churn_repo
  API_INTEGRATION = github_api_int
  GIT_CREDENTIALS = ml_db.git.github_pat
  ORIGIN = 'https://github.com/acme-data/snowpark-churn-ml.git';`,
      },
      {
        stepNumber: 2,
        title: 'Fetch Latest Commits & Create a Git-Backed Notebook',
        explanation: 'Sync the remote repository and mount the .ipynb file as a Snowflake Notebook.',
        language: 'sql',
        code: `ALTER GIT REPOSITORY ml_db.git.churn_repo FETCH;

LS @ml_db.git.churn_repo/branches/main/notebooks/;

CREATE OR REPLACE NOTEBOOK ml_db.notebooks.churn_training_nb
  FROM '@ml_db.git.churn_repo/branches/main/notebooks'
  MAIN_FILE = 'train_churn_model.ipynb'
  QUERY_WAREHOUSE = ml_wh;`,
        tip: 'Use ALTER GIT REPOSITORY ... FETCH in CI/CD to pull the latest notebook version automatically.',
      },
      {
        stepNumber: 3,
        title: 'Train & Register a Snowpark ML Model in the Notebook',
        explanation: 'Fit a Snowpark ML XGBClassifier on Snowflake tables and log it to the Model Registry.',
        language: 'python',
        code: `from snowflake.snowpark.context import get_active_session
from snowflake.ml.modeling.xgboost import XGBClassifier
from snowflake.ml.registry import Registry

session = get_active_session()
df = session.table("ML_DB.FEATURES.CUSTOMER_CHURN")
train_df, test_df = df.random_split([0.8, 0.2], seed=42)

model = XGBClassifier(
    input_cols=["TENURE_MONTHS", "MONTHLY_SPEND", "SUPPORT_TICKETS"],
    label_cols=["CHURNED"],
    output_cols=["PREDICTED_CHURN"],
)
model.fit(train_df)

reg = Registry(session=session, database_name="ML_DB", schema_name="MODELS")
reg.log_model(model=model, model_name="customer_churn_xgb", version_name="v1")`,
      },
    ],
  },
  {
    id: 'snowflake-search-optimization-service',
    platform: 'Snowflake',
    category: 'Performance Tuning',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Sub-Second Point Lookups With Search Optimization Service',
    summary:
      'Accelerate selective point lookups, substring searches, and VARIANT path filters on multi-terabyte tables using Snowflake Search Optimization.',
    prerequisites: ['Snowflake Enterprise Edition or higher', 'Table with >100M rows and selective lookup queries'],
    outcome: 'Sub-second needle-in-a-haystack queries without maintaining separate secondary databases.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Targeted Search Optimization on Columns',
        explanation: 'Add EQUALITY and SUBSTRING search access paths only on the columns your queries filter on.',
        language: 'sql',
        code: `ALTER TABLE retail_db.silver.events
  ADD SEARCH OPTIMIZATION ON EQUALITY(user_id, session_id);

ALTER TABLE retail_db.silver.events
  ADD SEARCH OPTIMIZATION ON SUBSTRING(request_path);

ALTER TABLE retail_db.silver.events
  ADD SEARCH OPTIMIZATION ON EQUALITY(payload:device.os);`,
        tip: 'Scoping Search Optimization to specific columns instead of the whole table significantly reduces build and storage credits.',
      },
      {
        stepNumber: 2,
        title: 'Monitor Index Build Progress & Credit Usage',
        explanation: 'Confirm search access paths are 100% built and inspect serverless maintenance cost.',
        language: 'sql',
        code: `DESCRIBE SEARCH OPTIMIZATION ON retail_db.silver.events;

SELECT
  DATE_TRUNC('day', start_time) AS day,
  SUM(credits_used) AS sos_credits
FROM SNOWFLAKE.ACCOUNT_USAGE.SEARCH_OPTIMIZATION_HISTORY
WHERE table_name = 'EVENTS'
GROUP BY 1
ORDER BY 1 DESC;`,
      },
      {
        stepNumber: 3,
        title: 'Run Selective Queries & Verify Partition Pruning',
        explanation: 'Execute point lookups and inspect operator stats to verify micro-partitions were pruned.',
        language: 'sql',
        code: `SELECT event_id, event_ts, request_path
FROM retail_db.silver.events
WHERE user_id = 'usr_984210'
  AND payload:device.os::STRING = 'iOS';

SELECT operator_type, operator_statistics
FROM TABLE(GET_QUERY_OPERATOR_STATS(LAST_QUERY_ID()))
WHERE operator_type = 'TableScan';`,
      },
    ],
  },
  {
    id: 'snowflake-alerts-serverless-tasks',
    platform: 'Snowflake',
    category: 'CDC & Orchestration',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Serverless Tasks & Native Snowflake Email/Webhook Alerts',
    summary:
      'Automate lightweight pipelines with Serverless Tasks and trigger real-time email or Slack/PagerDuty webhook notifications using native Snowflake Alerts.',
    prerequisites: ['ACCOUNTADMIN to create Notification Integrations', 'Verified email address or webhook endpoint'],
    outcome: 'Zero-infrastructure pipeline scheduling and automated data-quality alerting inside Snowflake.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create an Email Notification Integration',
        explanation: 'Configure a Snowflake Notification Integration restricted to approved recipient addresses.',
        language: 'sql',
        code: `CREATE OR REPLACE NOTIFICATION INTEGRATION data_ops_email_int
  TYPE = EMAIL
  ENABLED = TRUE
  ALLOWED_RECIPIENTS = ('data-oncall@acme.io', 'analytics-leads@acme.io');

GRANT USAGE ON INTEGRATION data_ops_email_int TO ROLE DATA_ENG_ROLE;`,
      },
      {
        stepNumber: 2,
        title: 'Schedule a Serverless Task Without a Virtual Warehouse',
        explanation: 'Omit WAREHOUSE and let Snowflake auto-size serverless compute for periodic transformations.',
        language: 'sql',
        code: `CREATE OR REPLACE TASK retail_db.silver.refresh_daily_kpis
  SCHEDULE = 'USING CRON 0 * * * * UTC'
  USER_TASK_MANAGED_INITIAL_WAREHOUSE_SIZE = 'XSMALL'
  SUSPEND_TASK_AFTER_NUM_FAILURES = 3
AS
  MERGE INTO retail_db.gold.daily_kpis t
  USING retail_db.silver.v_hourly_kpi_rollup s
  ON t.kpi_date = s.kpi_date
  WHEN MATCHED THEN UPDATE SET t.revenue = s.revenue
  WHEN NOT MATCHED THEN INSERT (kpi_date, revenue) VALUES (s.kpi_date, s.revenue);

ALTER TASK retail_db.silver.refresh_daily_kpis RESUME;`,
        tip: 'Serverless Tasks bill per-second based on actual compute used, avoiding idle warehouse minimum-charge overhead.',
      },
      {
        stepNumber: 3,
        title: 'Create & Resume a Native Data Freshness Alert',
        explanation: 'Check table freshness every 15 minutes and send an email if ingestion stalls.',
        language: 'sql',
        code: `CREATE OR REPLACE ALERT retail_db.monitoring.stale_orders_alert
  WAREHOUSE = monitor_wh
  SCHEDULE = '15 MINUTE'
  IF (EXISTS (
    SELECT 1
    FROM retail_db.silver.orders
    HAVING MAX(updated_at) < DATEADD('minute', -30, CURRENT_TIMESTAMP())
  ))
  THEN
    CALL SYSTEM$SEND_EMAIL(
      'data_ops_email_int',
      'data-oncall@acme.io',
      '[ALERT] Orders pipeline stale > 30 minutes',
      'No new rows landed in retail_db.silver.orders in the last 30 minutes.'
    );

ALTER ALERT retail_db.monitoring.stale_orders_alert RESUME;`,
      },
    ],
  },
  {
    id: 'snowflake-snowpark-container-services',
    platform: 'Snowflake',
    category: 'Containers & Compute',
    difficulty: 'Advanced',
    durationMinutes: 30,
    title: 'Run Custom Docker & GPU Workloads Inside Snowflake (SPCS)',
    summary:
      'Create an Image Repository, push a custom Docker container, provision a GPU or CPU Compute Pool, and expose a long-running service or SQL function inside Snowflake.',
    prerequisites: ['Snowflake Enterprise account in a SPCS-supported region', 'Docker CLI and SnowSQL or Snowflake CLI (snow)'],
    outcome: 'Custom Python/ML microservices running securely inside Snowflake governance boundaries without moving data out.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Image Repository & Compute Pool',
        explanation: 'Provision an internal OCI image registry and a dedicated compute pool for container workloads.',
        language: 'sql',
        code: `CREATE DATABASE IF NOT EXISTS spcs_db;
CREATE SCHEMA IF NOT EXISTS spcs_db.apps;

CREATE IMAGE REPOSITORY IF NOT EXISTS spcs_db.apps.model_repo;
SHOW IMAGE REPOSITORIES IN SCHEMA spcs_db.apps;

CREATE COMPUTE POOL IF NOT EXISTS ml_gpu_pool
  MIN_NODES = 1
  MAX_NODES = 2
  INSTANCE_FAMILY = GPU_NV_S
  AUTO_SUSPEND_SECS = 300;`,
        tip: 'Use CPU_X64_XS for lightweight APIs and GPU_NV_S for PyTorch/LLM inference.',
      },
      {
        stepNumber: 2,
        title: 'Build & Push Docker Image to Snowflake Registry',
        explanation: 'Authenticate Docker with Snowflake CLI and push your container image to the repository URL.',
        language: 'bash',
        code: `snow spcs image-registry login
docker build --platform linux/amd64 -t my-org-acct.registry.snowflakecomputing.com/spcs_db/apps/model_repo/scorer:v1 .
docker push my-org-acct.registry.snowflakecomputing.com/spcs_db/apps/model_repo/scorer:v1`,
      },
      {
        stepNumber: 3,
        title: 'Deploy Service & Call via SQL Service Function',
        explanation: 'Launch the container service on the compute pool and bind a SQL function to its HTTP endpoint.',
        language: 'sql',
        code: `CREATE SERVICE spcs_db.apps.fraud_scorer_svc
  IN COMPUTE POOL ml_gpu_pool
  FROM SPECIFICATION $$
    spec:
      containers:
        - name: scorer
          image: /spcs_db/apps/model_repo/scorer:v1
          resources:
            requests:
              nvidia.com/gpu: 1
      endpoints:
        - name: predict
          port: 8000
          public: false
  $$;

CREATE OR REPLACE FUNCTION spcs_db.apps.score_txn(amount FLOAT, country STRING)
  RETURNS FLOAT
  SERVICE = spcs_db.apps.fraud_scorer_svc
  ENDPOINT = predict
  AS '/score';`,
      },
    ],
  },
  {
    id: 'snowflake-budget-cost-attribution',
    platform: 'Snowflake',
    category: 'FinOps & Cost',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Track Per-Team & Per-Query Spend With Snowflake Budgets & Tags',
    summary:
      'Combine Object Tagging, Snowflake Budgets, and ACCOUNT_USAGE views to attribute credit consumption to business units and alert before monthly spend overruns.',
    prerequisites: ['ACCOUNTADMIN or BUDGET_ADMIN privileges', 'Active warehouses and databases to tag'],
    outcome: 'Automated monthly credit budgets and granular chargeback queries by team and cost center.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Cost-Center Tags & Apply to Warehouses',
        explanation: 'Define governance tags for team and environment, then attach them to compute warehouses.',
        language: 'sql',
        code: `CREATE DATABASE IF NOT EXISTS finops_db;
CREATE SCHEMA IF NOT EXISTS finops_db.governance;

CREATE TAG IF NOT EXISTS finops_db.governance.cost_center
  ALLOWED_VALUES 'data-eng', 'ml-platform', 'bi-analytics';

ALTER WAREHOUSE de_wh SET TAG finops_db.governance.cost_center = 'data-eng';
ALTER WAREHOUSE bi_wh SET TAG finops_db.governance.cost_center = 'bi-analytics';`,
      },
      {
        stepNumber: 2,
        title: 'Create a Custom Snowflake Budget With Email Alerts',
        explanation: 'Activate a monthly credit spending limit for a team and attach a Notification Integration.',
        language: 'sql',
        code: `CREATE SNOWFLAKE.CORE.BUDGET finops_db.governance.data_eng_budget();

CALL finops_db.governance.data_eng_budget!SET_SPENDING_LIMIT(500);
CALL finops_db.governance.data_eng_budget!SET_EMAIL_NOTIFICATIONS(
  'data_ops_email_int',
  'finops-alerts@acme.io'
);
CALL finops_db.governance.data_eng_budget!ADD_RESOURCE(
  SYSTEM$REFERENCE('WAREHOUSE', 'DE_WH')
);`,
        tip: 'Snowflake Budgets evaluate projected spend and notify you before the monthly limit is breached.',
      },
      {
        stepNumber: 3,
        title: 'Query Monthly Credit Attribution by Tag',
        explanation: 'Join WAREHOUSE_METERING_HISTORY with TAG_REFERENCES to generate team chargeback reports.',
        language: 'sql',
        code: `SELECT
  tr.tag_value AS cost_center,
  wm.warehouse_name,
  ROUND(SUM(wm.credits_used), 2) AS total_credits,
  ROUND(SUM(wm.credits_used) * 3.00, 2) AS estimated_usd
FROM SNOWFLAKE.ACCOUNT_USAGE.WAREHOUSE_METERING_HISTORY wm
JOIN SNOWFLAKE.ACCOUNT_USAGE.TAG_REFERENCES tr
  ON tr.object_name = wm.warehouse_name
  AND tr.domain = 'WAREHOUSE'
  AND tr.tag_name = 'COST_CENTER'
WHERE wm.start_time >= DATE_TRUNC('month', CURRENT_DATE())
GROUP BY 1, 2
ORDER BY total_credits DESC;`,
      },
    ],
  },
  {
    id: 'snowflake-external-network-access',
    platform: 'Snowflake',
    category: 'Security & Governance',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Call External REST APIs Safely From Snowflake Python UDFs',
    summary:
      'Use Network Rules, Secrets, and External Access Integrations to allow Snowflake Python UDFs to call approved external HTTPS endpoints without exposing API keys.',
    prerequisites: ['ACCOUNTADMIN or CREATE INTEGRATION privilege', 'External REST API endpoint and API key'],
    outcome: 'Controlled, auditable outbound API calls from SQL queries with credentials stored in Snowflake Secrets.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Network Rule & Secret for the API Endpoint',
        explanation: 'Whitelist only the exact external hostname and store the API bearer token as a Snowflake Secret.',
        language: 'sql',
        code: `CREATE OR REPLACE NETWORK RULE retail_db.silver.fx_api_rule
  MODE = EGRESS
  TYPE = HOST_PORT
  VALUE_LIST = ('api.exchangerate.host:443');

CREATE OR REPLACE SECRET retail_db.silver.fx_api_key
  TYPE = GENERIC_STRING
  SECRET_STRING = 'replace-with-real-api-key';`,
      },
      {
        stepNumber: 2,
        title: 'Create an External Access Integration',
        explanation: 'Bind the Network Rule and Secret into an External Access Integration for UDF execution.',
        language: 'sql',
        code: `CREATE OR REPLACE EXTERNAL ACCESS INTEGRATION fx_api_access_int
  ALLOWED_NETWORK_RULES = (retail_db.silver.fx_api_rule)
  ALLOWED_AUTHENTICATION_SECRETS = (retail_db.silver.fx_api_key)
  ENABLED = TRUE;

GRANT USAGE ON INTEGRATION fx_api_access_int TO ROLE DATA_ENG_ROLE;`,
        tip: 'Snowflake blocks all outbound traffic by default; only domains listed in ALLOWED_NETWORK_RULES are reachable.',
      },
      {
        stepNumber: 3,
        title: 'Build & Invoke the Python UDF Using _snowflake Secrets',
        explanation: 'Read the secret securely at runtime inside a Python UDF and call the external REST API.',
        language: 'sql',
        code: `CREATE OR REPLACE FUNCTION retail_db.silver.get_usd_rate(currency STRING)
  RETURNS FLOAT
  LANGUAGE PYTHON
  RUNTIME_VERSION = '3.11'
  PACKAGES = ('requests')
  HANDLER = 'fetch_rate'
  EXTERNAL_ACCESS_INTEGRATIONS = (fx_api_access_int)
  SECRETS = ('api_key' = retail_db.silver.fx_api_key)
AS $$
import _snowflake
import requests

def fetch_rate(currency: str) -> float:
    token = _snowflake.get_generic_secret_string('api_key')
    resp = requests.get(
        f"https://api.exchangerate.host/latest?base={currency}&symbols=USD",
        headers={"Authorization": f"Bearer {token}"},
        timeout=5,
    )
    resp.raise_for_status()
    return float(resp.json()["rates"]["USD"])
$$;

SELECT retail_db.silver.get_usd_rate('EUR') AS eur_to_usd;`,
      },
    ],
  },
];
