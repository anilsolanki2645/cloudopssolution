import type { Chapter } from '../../types/curriculum';

export const snowflakePart1Chapters: Chapter[] = [
  {
    id: 'sf-ch1-arch',
    track: 'snowflake',
    numberLabel: 'Lesson 1',
    title: 'Architecture & Virtual Warehouses',
    tagline: 'Master Snowflake’s decoupled 3-layer cloud architecture, elastic virtual warehouses, and Snowsight/SnowSQL workflows.',
    summary:
      'Compare Snowflake’s hybrid shared-disk/shared-nothing design against legacy databases, size and scale virtual warehouses (XS–6XL) with auto-suspend and multi-cluster policies, and navigate Snowsight and SnowSQL context switching.',
    topics: [
      {
        id: 'sf-3layer-architecture',
        title: 'The 3-Layer Cloud Architecture',
        subtitle: 'Decoupled Storage, Compute, and Cloud Services vs. legacy shared-nothing/shared-disk',
        readTimeMinutes: 7,
        visualId: 'sf-arch',
        storyHook:
          'Every Friday at 7 PM, ByteBite’s order volume triples while the finance team runs month-end margin reconciliations. On a legacy shared-nothing warehouse, ETL loads, dashboards, and ad-hoc analysts fought over the same CPU and disk. Moving ByteBite to Snowflake separated storage, compute, and coordination so every team gets its own lane.',
        sections: [
          {
            heading: 'Why Legacy Architectures Hit a Scaling Wall',
            body: [
              'Traditional shared-disk databases attach multiple compute nodes to one central SAN, causing lock contention and I/O bottlenecks under heavy concurrency. Shared-nothing MPP clusters (like on-prem Teradata or early Redshift) split storage and compute tightly across nodes, so adding CPU for Friday dinner peaks forces you to also buy storage—and trigger expensive data rebalancing.',
              'Snowflake uses a multi-cluster shared-data architecture built natively on AWS S3, Azure Blob Storage, or Google Cloud Storage. It separates the platform into three independently scalable layers: Database Storage, Query Processing (Virtual Warehouses), and Cloud Services.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of a Modern Restaurant Kitchen',
              text: 'Storage is the shared walk-in freezer (infinite capacity, pay only for food stored). Virtual Warehouses are independent pop-up cooking stations (spin up five stations for Friday rush, turn them off at midnight). Cloud Services is the head expeditor coordinating recipes, security, and tickets.',
            },
            tablePreview: {
              title: 'Architecture Comparison: Shared-Disk vs. Shared-Nothing vs. Snowflake',
              columns: ['Dimension', 'Shared-Disk', 'Shared-Nothing MPP', 'Snowflake 3-Layer'],
              rows: [
                ['Storage / Compute Coupling', 'Decoupled disk, shared I/O', 'Tightly coupled per node', 'Fully decoupled in cloud'],
                ['Scaling Compute Alone', 'Limited by SAN bus', 'Requires resizing/rebalancing', 'Instant (seconds, zero copy)'],
                ['Workload Isolation', 'Poor (shared buffer pool)', 'Poor (shared CPU/disk)', 'Complete (separate warehouses)'],
                ['Billing Model', 'Hardware capacity', 'Always-on cluster nodes', 'Per-second compute + TB storage'],
              ],
              caption: 'Why ByteBite’s finance, marketing, and ETL teams never block each other on Snowflake.',
            },
          },
          {
            heading: 'Inside Each of the Three Layers',
            body: [
              '1. Database Storage: When ByteBite loads customers, restaurants, and orders into Snowflake, the data is automatically reorganized into optimized, compressed, columnar micro-partitions (50–500 MB uncompressed) encrypted with AES-256 and saved in cloud object storage. You never manage files, indexes, or distribution keys manually.',
              '2. Query Processing: Independent MPP compute clusters called Virtual Warehouses execute queries against the shared storage layer. Because compute holds no permanent state, tearing down or resizing a warehouse never moves or risks your data. 3. Cloud Services: The stateless "brain" runs authentication, RBAC, SQL parsing, query optimization, transaction management (ACID), metadata tracking, and result caching.',
            ],
            codeBlocks: [
              {
                title: 'Inspect your current Snowflake account region and edition',
                language: 'sql',
                code: `SELECT
    CURRENT_ACCOUNT()   AS account_locator,
    CURRENT_REGION()    AS cloud_region,
    CURRENT_VERSION()   AS snowflake_release,
    CURRENT_ROLE()      AS active_role;`,
                explanation: 'Cloud Services metadata functions return instantly—often without waking a virtual warehouse.',
                runnable: true,
                expectedOutput: `ACCOUNT_LOCATOR | CLOUD_REGION  | SNOWFLAKE_RELEASE | ACTIVE_ROLE
----------------+---------------+-------------------+------------
BB84210         | AWS_US_EAST_1 | 8.42.1            | ANALYST_ROLE`,
              },
            ],
          },
          {
            heading: 'The 10% Cloud Services Billing Rule',
            body: [
              'Most Snowflake customers think they only pay for Virtual Warehouses and storage. In practice, the Cloud Services layer is free up to 10% of your daily Virtual Warehouse compute credits. If your workload runs thousands of tiny metadata-only queries, SHOW commands, or excessive Snowpipe checks, Cloud Services usage above 10% appears as a separate line item on your bill.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch the 10% Cloud Services Adjustment',
              text: 'Check SNOWFLAKE.ACCOUNT_USAGE.METERING_DAILY_HISTORY weekly. High-frequency polling loops (e.g., BI tools firing SELECT 1 every 10 seconds or over-aggressive metadata queries) can push Cloud Services over 10% of daily warehouse credits.',
            },
            codeBlocks: [
              {
                title: 'Check daily compute vs. Cloud Services credits',
                language: 'sql',
                code: `SELECT
    USAGE_DATE,
    ROUND(CREDITS_USED_COMPUTE, 2)        AS wh_credits,
    ROUND(CREDITS_USED_CLOUD_SERVICES, 2) AS cs_credits,
    ROUND(CREDITS_ADJUSTMENT_CLOUD_SERVICES, 2) AS cs_adjustment
FROM SNOWFLAKE.ACCOUNT_USAGE.METERING_DAILY_HISTORY
WHERE USAGE_DATE >= DATEADD(day, -7, CURRENT_DATE())
ORDER BY USAGE_DATE DESC;`,
                expectedOutput: `USAGE_DATE | WH_CREDITS | CS_CREDITS | CS_ADJUSTMENT
-----------+------------+------------+--------------
2025-05-14 |      42.50 |       3.10 |         -3.10
2025-05-13 |      38.00 |       4.80 |         -3.80`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Snowflake layer is responsible for SQL query optimization, RBAC enforcement, ACID transaction management, and storing metadata about micro-partitions?',
          options: [
            'Database Storage Layer',
            'Query Processing (Virtual Warehouse) Layer',
            'Cloud Services Layer',
            'Local SSD Warehouse Cache',
          ],
          answer: 'Cloud Services Layer',
          explanation:
            'The Cloud Services layer acts as the brain of Snowflake: it handles authentication, access control, query parsing/optimization, metadata management, and transaction coordination across the shared storage and compute layers.',
        },
        toolbox: [
          'Shared-data architecture',
          'Decoupled storage & compute',
          'Cloud Services 10% rule',
          'METERING_DAILY_HISTORY',
        ],
      },
      {
        id: 'sf-virtual-warehouses',
        title: 'Virtual Warehouses, Sizing & Multi-Cluster Scaling',
        subtitle: 'T-shirt sizing (XS–6XL), credit doubling, auto-suspend, and scaling policies',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite’s data intern left an XL warehouse running with AUTO_SUSPEND = NULL over a long weekend to finish one backfill. Monday morning’s Slack alert showed $1,400 burned for zero queries. Understanding warehouse sizing, suspension, and multi-cluster scaling is the fastest way to control Snowflake spend.',
        sections: [
          {
            heading: 'T-Shirt Sizing & The Credit-Doubling Rule',
            body: [
              'Snowflake sizes Virtual Warehouses like T-shirts: X-Small (1 credit/hour) doubles with each step up—Small (2), Medium (4), Large (8), X-Large (16), 2XL (32), 3XL (64), 4XL (128), 5XL (256), and 6XL (512 credits/hour). Billing is per second with a 60-second minimum each time a warehouse resumes from suspension.',
              'Because each step doubles both compute nodes and cost per hour, running a 20-minute query on Medium (4 credits/hr) often costs the exact same as running it in 10 minutes on Large (8 credits/hr)—if the query scales linearly! Scale UP (larger T-shirt) for complex, heavy queries with large joins or aggregations; scale OUT (more clusters) for high concurrency.',
            ],
            tablePreview: {
              title: 'Snowflake Virtual Warehouse Credit Tiers (Standard Compute)',
              columns: ['Size', 'Credits / Hour', 'Nodes (Typical)', 'ByteBite Recommended Use'],
              rows: [
                ['X-Small (XS)', '1', '1', 'Dev/QA, lightweight lookups, metadata jobs'],
                ['Small (S)', '2', '2', 'Small BI dashboards, incremental dbt models'],
                ['Medium (M)', '4', '4', 'Hourly order aggregations, ad-hoc analytics'],
                ['Large (L)', '8', '8', 'Heavy historical joins on orders + order_items'],
                ['X-Large (XL)', '16', '16', 'Initial bulk backfill (then auto-suspend!)'],
              ],
              caption: 'Each size bump doubles both parallel compute capacity and credit burn rate.',
            },
          },
          {
            heading: 'Auto-Suspend, Auto-Resume & Right-Sizing',
            body: [
              'Always configure AUTO_SUSPEND and AUTO_RESUME = TRUE. Setting AUTO_SUSPEND = 60 (1 minute) prevents paying for idle minutes on ETL warehouses, though BI warehouses sometimes benefit from 300 seconds (5 minutes) so the local SSD cache stays warm between dashboard clicks.',
              'Note that suspending a warehouse wipes its local SSD cache. If your analysts query the exact same recent orders dashboard every 3 minutes, setting AUTO_SUSPEND = 60 seconds can actually increase query latency and cost because the cache constantly rebuilds.',
            ],
            codeBlocks: [
              {
                title: 'Create dedicated ETL and BI warehouses for ByteBite',
                language: 'sql',
                code: `-- ETL Warehouse: fast suspend (60s) to stop paying immediately after loads
CREATE OR REPLACE WAREHOUSE BB_ETL_WH
  WAREHOUSE_SIZE = 'MEDIUM'
  WAREHOUSE_TYPE = 'STANDARD'
  AUTO_SUSPEND   = 60
  AUTO_RESUME    = TRUE
  INITIALLY_SUSPENDED = TRUE
  COMMENT = 'ByteBite batch ingestion and dbt transformations';

-- BI Warehouse: multi-cluster for concurrent Friday-night dashboards
CREATE OR REPLACE WAREHOUSE BB_BI_WH
  WAREHOUSE_SIZE = 'SMALL'
  MIN_CLUSTER_COUNT = 1
  MAX_CLUSTER_COUNT = 4
  SCALING_POLICY = 'ECONOMY'
  AUTO_SUSPEND   = 300
  AUTO_RESUME    = TRUE;`,
                expectedOutput: `status
-----------------------------------------
Warehouse BB_BI_WH successfully created.`,
              },
            ],
          },
          {
            heading: 'Multi-Cluster Warehouses: Standard vs. Economy',
            body: [
              'Multi-cluster warehouses (Enterprise Edition and above) automatically scale OUT between MIN_CLUSTER_COUNT and MAX_CLUSTER_COUNT when queries queue up. With SCALING_POLICY = STANDARD (default), Snowflake spins up an additional cluster immediately when queries queue or the system detects load, favoring zero queue wait time.',
              'With SCALING_POLICY = ECONOMY, Snowflake waits until queued queries would keep the new cluster busy for at least 6 minutes before starting it. Economy saves credits on spiky workloads where brief 10-second queues are acceptable.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Scale Up vs. Scale Out — Classic Interview Question',
              text: 'If one single massive query runs slowly or spills to remote storage, adding more clusters (scale out) does NOTHING to help it—it only runs on one cluster. Scale UP to a larger T-shirt size for query speed; scale OUT for concurrency and queuing.',
            },
            codeBlocks: [
              {
                title: 'Resize an active warehouse and inspect queue load',
                language: 'sql',
                code: `-- Immediately bump size for a heavy backfill (applies to next queries)
ALTER WAREHOUSE BB_ETL_WH SET WAREHOUSE_SIZE = 'LARGE';

-- Monitor warehouse load over the last 24 hours
SELECT *
FROM TABLE(INFORMATION_SCHEMA.WAREHOUSE_LOAD_HISTORY(
    DATE_RANGE_START => DATEADD(hour, -24, CURRENT_TIMESTAMP()),
    WAREHOUSE_NAME   => 'BB_BI_WH'
))
ORDER BY START_TIME DESC
LIMIT 5;`,
                expectedOutput: `START_TIME          | END_TIME            | AVG_RUNNING | AVG_QUEUED_LOAD
--------------------+---------------------+-------------+----------------
2025-05-14 19:00:00 | 2025-05-14 19:05:00 |       12.40 |            2.15`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'ByteBite has a single monthly reconciliation query over 4 billion order_items rows that takes 45 minutes and spills to remote storage. What is the best warehouse change?',
          options: [
            'Increase MAX_CLUSTER_COUNT from 1 to 4',
            'Change SCALING_POLICY from ECONOMY to STANDARD',
            'Scale UP WAREHOUSE_SIZE (e.g., from Medium to Large or XL)',
            'Lower AUTO_SUSPEND from 300 to 60 seconds',
          ],
          answer: 'Scale UP WAREHOUSE_SIZE (e.g., from Medium to Large or XL)',
          explanation:
            'Each single SQL query executes on exactly one cluster. Scaling out (multi-cluster) only helps concurrent queries queuing up. Scaling UP gives the query more CPU cores and memory per node to eliminate remote spilling.',
        },
        toolbox: [
          'WAREHOUSE_SIZE (XS–6XL)',
          'AUTO_SUSPEND / AUTO_RESUME',
          'Multi-cluster scaling',
          'STANDARD vs ECONOMY policy',
        ],
      },
      {
        id: 'sf-snowsight-snowsql',
        title: 'Snowsight UI, SnowSQL CLI & Session Context',
        subtitle: 'Switching role, warehouse, database, and schema safely across environments',
        readTimeMinutes: 6,
        storyHook:
          'ByteBite runs three environments inside Snowflake: DEV, STAGING, and PROD. On day two, an analyst ran DROP TABLE orders without checking their active context—and accidentally wiped the staging table. Mastering session context and CLI tooling prevents costly mistakes.',
        sections: [
          {
            heading: 'Snowsight Web UI vs. SnowSQL CLI',
            body: [
              'Snowsight is Snowflake’s browser-based SQL workspace with built-in query history, visual query profiles, interactive dashboards, and schema browsing. It is ideal for exploration, cost dashboards, and debugging query plans. When you select a role, warehouse, database, and schema in the top-right dropdown of a Snowsight worksheet, Snowflake sets the session context for that tab.',
              'SnowSQL is the official command-line client for automation, CI/CD pipelines, and uploading local files via PUT/GET commands (which Snowsight cannot execute directly). Many teams are also adopting the newer Snowflake CLI (`snow`), which unifies SQL, Snowpark, Streamlit, and Native Apps.',
            ],
            codeBlocks: [
              {
                title: 'Connect to ByteBite via SnowSQL and run a script',
                language: 'bash',
                code: `# Connect using a named profile configured in ~/.snowsql/config
snowsql -c bytebite_dev -w BB_ETL_WH -d BYTEBITE_DB -s RAW

# Execute a migration script non-interactively in CI/CD
snowsql -c bytebite_prod \
  -f ./migrations/001_create_orders.sql \
  -o exit_on_error=true \
  -o output_format=tsv`,
                expectedOutput: `* SnowSQL * v1.3.2
+----------------------------------------+
| status                                 |
|----------------------------------------|
| Table ORDERS successfully created.     |
+----------------------------------------+`,
              },
            ],
          },
          {
            heading: 'Explicit Context Switching with USE Statements',
            body: [
              'Every Snowflake session tracks four context attributes: ROLE (what permissions you hold), WAREHOUSE (which compute cluster bills your query), DATABASE, and SCHEMA. In automated scripts, always declare all four at the top instead of relying on user defaults.',
              'You can also reference objects without switching context using fully qualified three-part names: DATABASE.SCHEMA.OBJECT (for example, BYTEBITE_DB.ANALYTICS.ORDERS). This pattern makes SQL scripts unambiguous and safe during cross-environment promotions.',
            ],
            codeBlocks: [
              {
                title: 'Set and verify session context explicitly',
                language: 'sql',
                code: `USE ROLE DATA_ENGINEER_ROLE;
USE WAREHOUSE BB_ETL_WH;
USE DATABASE BYTEBITE_DB;
USE SCHEMA ANALYTICS;

-- Verify all four active context pointers in one shot
SELECT
    CURRENT_ROLE()      AS role_name,
    CURRENT_WAREHOUSE() AS warehouse_name,
    CURRENT_DATABASE()  AS db_name,
    CURRENT_SCHEMA()    AS schema_name;`,
                expectedOutput: `ROLE_NAME          | WAREHOUSE_NAME | DB_NAME     | SCHEMA_NAME
-------------------+----------------+-------------+------------
DATA_ENGINEER_ROLE | BB_ETL_WH      | BYTEBITE_DB | ANALYTICS`,
              },
            ],
          },
          {
            heading: 'Snowsight Variables & Safe Defaults',
            body: [
              'In Snowsight worksheets, you can use SQL scripting session variables (SET start_date = \'2025-05-01\') and Snowsight filter tokens (:daterange) to share parameterized dashboards with product managers without duplicating SQL.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Check Your Role Before Running DDL',
              text: 'Avoid working as ACCOUNTADMIN day to day. Reserve it strictly for account-level billing and security tasks, and use least-privilege roles like DATA_ENGINEER_ROLE or ANALYST_ROLE in both Snowsight and SnowSQL.',
            },
            codeBlocks: [
              {
                title: 'Use a session variable in a parameterized query',
                language: 'sql',
                code: `SET target_city = 'Austin';

SELECT COUNT(*) AS order_count, SUM(total_amount) AS revenue
FROM BYTEBITE_DB.ANALYTICS.ORDERS
WHERE delivery_city = $target_city;`,
                expectedOutput: `ORDER_COUNT | REVENUE
------------+----------
      18420 | 512490.50`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which tool is required if you need to run a PUT command to upload local CSV files directly from your laptop into a Snowflake internal stage?',
          options: [
            'Snowsight SQL Worksheet',
            'SnowSQL CLI (or Snowflake CLI)',
            'INFORMATION_SCHEMA web view',
            'Cloud Services REST metadata endpoint',
          ],
          answer: 'SnowSQL CLI (or Snowflake CLI)',
          explanation:
            'Browser-based Snowsight worksheets cannot access your local filesystem to run PUT/GET commands. Use SnowSQL CLI (or the newer Snowflake CLI) for local file transfers to internal stages.',
        },
        toolbox: [
          'Snowsight worksheets',
          'SnowSQL CLI (-f, exit_on_error)',
          'USE ROLE / WAREHOUSE / DB / SCHEMA',
          '3-part naming (DB.SCHEMA.TABLE)',
        ],
      },
    ],
  },
  {
    id: 'sf-ch2-tables',
    track: 'snowflake',
    numberLabel: 'Lesson 2',
    title: 'Databases, Schemas & Table Types',
    tagline: 'Choose the right table durability, integrate open lakehouse formats, and avoid constraint gotchas.',
    summary:
      'Compare Permanent, Transient, and Temporary tables on Time Travel and Fail-Safe storage costs, query S3 Parquet and Apache Iceberg tables, and learn why Snowflake constraints are mostly informational.',
    topics: [
      {
        id: 'sf-perm-transient-temp',
        title: 'Permanent, Transient & Temporary Tables',
        subtitle: 'Time Travel retention, Fail-Safe overhead, and storage cost optimization',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s dbt project rebuilt 200 staging tables every hour using default CREATE TABLE statements. After six months, the CFO asked why Snowflake storage bills tripled even though the raw order data was only 4 TB. The culprit? Seven days of Fail-Safe on throwaway staging tables.',
        sections: [
          {
            heading: 'How Time Travel and Fail-Safe Multiply Storage Cost',
            body: [
              'Every Snowflake table belongs to one of three native types: Permanent (default), Transient, or Temporary. They look identical in SQL queries, but they differ sharply in Time Travel retention (undoing accidental drops or inspecting past data) and Fail-Safe (a 7-day disaster-recovery buffer managed solely by Snowflake Support).',
              'If you truncate and reload a 1 TB Permanent staging table every day, Snowflake retains old micro-partitions for the Time Travel window (1–90 days on Enterprise Edition) PLUS 7 mandatory days of Fail-Safe. Switching staging and intermediate ETL tables to TRANSIENT eliminates Fail-Safe storage charges completely.',
            ],
            tablePreview: {
              title: 'Snowflake Native Table Types Compared',
              columns: ['Feature', 'Permanent (Default)', 'Transient', 'Temporary'],
              rows: [
                ['Time Travel (Std / Ent)', '0–1 day / 0–90 days', '0–1 day', '0–1 day'],
                ['Fail-Safe (7 days)', 'Yes (billable)', 'No (0 days)', 'No (0 days)'],
                ['Visible Across Sessions', 'Yes', 'Yes', 'No (current session only)'],
                ['Survives Session Close', 'Yes', 'Yes', 'No (dropped automatically)'],
                ['ByteBite Best Fit', 'Gold orders, customers, billing', 'Bronze/Silver staging, dbt STG', 'Session scratchpads, temp joins'],
              ],
              caption: 'Always use TRANSIENT tables for ETL staging layers that can be re-created from S3.',
            },
          },
          {
            heading: 'Creating Each Table Type in Practice',
            body: [
              'You can declare a database or schema as TRANSIENT too—every table created inside it automatically inherits the transient property with zero Fail-Safe overhead. Temporary tables exist only for the duration of the session that created them and can even share the same name as a Permanent table (the Temporary table shadows it within that session!).',
            ],
            codeBlocks: [
              {
                title: 'Create Permanent, Transient, and Temporary ByteBite tables',
                language: 'sql',
                code: `-- Gold layer: Permanent with 30-day Time Travel (Enterprise Ed.)
CREATE OR REPLACE TABLE ANALYTICS.ORDERS (
    order_id      NUMBER(38,0) NOT NULL,
    customer_id   NUMBER(38,0) NOT NULL,
    total_amount  NUMBER(10,2),
    ordered_at    TIMESTAMP_NTZ
) DATA_RETENTION_TIME_IN_DAYS = 30;

-- Staging layer: Transient (no 7-day Fail-Safe cost!)
CREATE OR REPLACE TRANSIENT TABLE STAGING.STG_ORDERS_RAW (
    payload       VARIANT,
    ingested_at   TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP()
);

-- Session-only scratch table (auto-dropped when session ends)
CREATE TEMPORARY TABLE TMP_TOP_RESTAURANTS AS
SELECT restaurant_id, SUM(total_amount) AS rev
FROM ANALYTICS.ORDERS
GROUP BY restaurant_id;`,
                expectedOutput: `status
------------------------------------------------
Table TMP_TOP_RESTAURANTS successfully created.`,
              },
            ],
          },
          {
            heading: 'Converting Table Types & Shadowing Gotcha',
            body: [
              'You cannot directly ALTER a Permanent table into a Transient table in place. Instead, create a new Transient table using CREATE TRANSIENT TABLE ... CLONE or CTAS, then swap names with ALTER TABLE ... SWAP WITH.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Temporary Table Name Shadowing',
              text: 'If you create a TEMPORARY TABLE named ORDERS in a session where Permanent ORDERS already exists, all queries to ORDERS hit the temporary table until you drop it or close the session. Always prefix temp tables with TMP_ to prevent confusion.',
            },
            codeBlocks: [
              {
                title: 'Safely inspect active table types and retention days',
                language: 'sql',
                code: `SHOW TABLES IN SCHEMA BYTEBITE_DB.STAGING;

SELECT
    "name"                  AS table_name,
    "kind"                  AS table_type,
    "retention_time"        AS time_travel_days,
    ROUND("bytes"/1e9, 2)   AS size_gb
FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()))
ORDER BY size_gb DESC;`,
                expectedOutput: `TABLE_NAME     | TABLE_TYPE | TIME_TRAVEL_DAYS | SIZE_GB
---------------+------------+------------------+--------
STG_ORDERS_RAW | TRANSIENT  | 1                |   14.20`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'ByteBite has a 2 TB staging table truncated and reloaded hourly from S3. Which table type minimizes unnecessary storage cost while still letting multiple dbt jobs read it?',
          options: [
            'Permanent table with DATA_RETENTION_TIME_IN_DAYS = 90',
            'Permanent table with default settings',
            'Transient table with DATA_RETENTION_TIME_IN_DAYS = 0',
            'Temporary table inside the dbt session',
          ],
          answer: 'Transient table with DATA_RETENTION_TIME_IN_DAYS = 0',
          explanation:
            'Transient tables have zero Fail-Safe overhead (saving 7 days of billable churned micro-partitions) and remain visible across sessions so multiple jobs can read them.',
        },
        toolbox: [
          'Permanent vs Transient vs Temporary',
          'Fail-Safe (7 days)',
          'DATA_RETENTION_TIME_IN_DAYS',
          'TRANSIENT SCHEMA',
        ],
      },
      {
        id: 'sf-external-iceberg',
        title: 'External Tables & Apache Iceberg Tables',
        subtitle: 'Querying S3 Parquet directly and building open lakehouses without vendor lock-in',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s ML team trains courier ETA models in Spark and Python using Parquet files stored in S3, while executives want those same predictions joined with Snowflake orders. Copying terabytes back and forth doubled storage and drifted out of sync. External Tables and Apache Iceberg solve this cleanly.',
        sections: [
          {
            heading: 'External Tables: Read-Only Federation Over Cloud Storage',
            body: [
              'An External Table lets Snowflake query files (Parquet, JSON, CSV, Avro, ORC) sitting directly inside your AWS S3, Azure ADLS, or GCS bucket without ingesting copies into Snowflake storage. Each row exposes a VALUE variant column alongside virtual columns mapped to metadata paths.',
              'External Tables are read-only and typically slower than native micro-partitions because Snowflake reads files from your external bucket on demand. To speed up analytical scans on frequently queried External Tables, teams often pair them with a Materialized View.',
            ],
            codeBlocks: [
              {
                title: 'Create an External Table over partitioned S3 Parquet logs',
                language: 'sql',
                code: `CREATE OR REPLACE EXTERNAL TABLE RAW.EXT_COURIER_GPS (
    courier_id  NUMBER      AS (VALUE:courier_id::NUMBER),
    lat         FLOAT       AS (VALUE:lat::FLOAT),
    lon         FLOAT       AS (VALUE:lon::FLOAT),
    event_date  DATE        AS (TO_DATE(SPLIT_PART(METADATA$FILENAME, '=', 2), 'YYYY-MM-DD'))
)
PARTITION BY (event_date)
LOCATION = @RAW.BYTEBITE_S3_STAGE/courier_gps/
AUTO_REFRESH = FALSE
FILE_FORMAT = (TYPE = PARQUET);`,
                explanation: 'Partitioning by a path-derived column lets Snowflake prune entire S3 folders during queries.',
                expectedOutput: `status
----------------------------------------------
Table EXT_COURIER_GPS successfully created.`,
              },
            ],
          },
          {
            heading: 'Apache Iceberg Tables: Open Lakehouse With Native Performance',
            body: [
              'Apache Iceberg is an open table format that layers ACID transactions, schema evolution, and snapshot metadata directly on top of Parquet files in your own cloud bucket. Snowflake Iceberg Tables support full read/write DML, Time Travel, and near-native performance while keeping data in your own AWS S3 bucket in open Parquet format.',
              'Other engines like Apache Spark, Trino, Databricks, and Flink can read the exact same Iceberg table with zero duplication—giving ByteBite true interoperability without vendor lock-in.',
            ],
            tablePreview: {
              title: 'Native vs. External vs. Iceberg Tables',
              columns: ['Capability', 'Native Table', 'External Table', 'Apache Iceberg Table'],
              rows: [
                ['Storage Location', 'Snowflake-managed', 'Your S3/ADLS/GCS', 'Your S3/ADLS/GCS'],
                ['File Format', 'Proprietary micro-partitions', 'CSV / JSON / Parquet', 'Open Apache Parquet + metadata'],
                ['Supports DML (INSERT/MERGE)', 'Yes', 'No (read-only)', 'Yes (Snowflake-managed catalog)'],
                ['Readable by Spark / Trino', 'Only via unload/export', 'Yes', 'Yes (zero copy!)'],
                ['Query Performance', 'Fastest', 'Slower (remote scan)', 'Near-native'],
              ],
              caption: 'Use Iceberg Tables when multiple engines (Snowflake + Spark/Python) share the same core tables.',
            },
          },
          {
            heading: 'Creating a Snowflake-Managed Iceberg Table',
            body: [
              'To create an Iceberg Table, you configure an EXTERNAL VOLUME pointing to your S3/GCS/Azure bucket, then choose whether Snowflake manages the Iceberg catalog (full DML) or reads an external catalog like AWS Glue (read-only in Snowflake).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'External Table vs. Iceberg in Interviews',
              text: 'If asked when to pick Iceberg over External Tables: External Tables are great for quick, read-only exploration of raw lake files. Iceberg is the modern lakehouse standard when you need open Parquet storage PLUS ACID writes, schema evolution, and multi-engine sharing.',
            },
            codeBlocks: [
              {
                title: 'Create a Snowflake-managed Apache Iceberg table',
                language: 'sql',
                code: `CREATE OR REPLACE ICEBERG TABLE ANALYTICS.ORDER_EVENTS_ICEBERG (
    order_id      BIGINT,
    restaurant_id BIGINT,
    status        STRING,
    event_ts      TIMESTAMP_NTZ
)
CATALOG = 'SNOWFLAKE'
EXTERNAL_VOLUME = 'BYTEBITE_ICEBERG_VOL'
BASE_LOCATION = 'order_events/';`,
                expectedOutput: `status
--------------------------------------------------
Table ORDER_EVENTS_ICEBERG successfully created.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which table type stores open Apache Parquet files in ByteBite’s own S3 bucket while still supporting full INSERT, UPDATE, and MERGE DML from Snowflake AND zero-copy reads from Spark?',
          options: [
            'Standard External Table',
            'Transient Native Table',
            'Snowflake-managed Apache Iceberg Table',
            'Temporary Table',
          ],
          answer: 'Snowflake-managed Apache Iceberg Table',
          explanation:
            'Iceberg Tables store open Parquet + Iceberg metadata in your own cloud bucket via an External Volume, allowing full Snowflake DML and multi-engine zero-copy reads from Spark or Trino.',
        },
        toolbox: [
          'EXTERNAL TABLE',
          'METADATA$FILENAME',
          'APACHE ICEBERG TABLE',
          'EXTERNAL VOLUME',
        ],
      },
      {
        id: 'sf-sequences-constraints',
        title: 'Constraints, Sequences & Identity Columns',
        subtitle: 'Why PRIMARY KEY and UNIQUE are NOT enforced in Snowflake (classic interview gotcha!)',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite migrated its orders table from PostgreSQL to Snowflake, the team faithfully kept PRIMARY KEY (order_id) and FOREIGN KEY (customer_id). Two weeks later, a retry bug loaded duplicate order_id rows—and Snowflake accepted every single one without throwing an error!',
        sections: [
          {
            heading: 'Informational vs. Enforced Constraints',
            body: [
              'In OLTP databases like PostgreSQL and SQL Server, PRIMARY KEY, UNIQUE, and FOREIGN KEY constraints are strictly enforced on every write using B-Tree indexes. In a distributed cloud data warehouse, checking uniqueness across billions of immutable micro-partitions on every bulk COPY would destroy ingestion throughput.',
              'Therefore, in Snowflake, **only `NOT NULL` is enforced** (for standard tables). `PRIMARY KEY`, `UNIQUE`, and `FOREIGN KEY` constraints are **informational only**—they exist for documentation, BI modeling tools, and query optimizer metadata (such as join elimination when marked RELY).',
            ],
            tablePreview: {
              title: 'Constraint Enforcement in Snowflake',
              columns: ['Constraint', 'Enforced on Write?', 'Used by Optimizer?', 'How ByteBite Checks It'],
              rows: [
                ['NOT NULL', 'Yes (raises error)', 'Yes', 'Native engine check'],
                ['PRIMARY KEY', 'NO (informational)', 'Only if RELY set', 'dbt unique test / QUALIFY'],
                ['UNIQUE', 'NO (informational)', 'Only if RELY set', 'dbt unique test / MERGE'],
                ['FOREIGN KEY', 'NO (informational)', 'Only if RELY set', 'dbt relationships test'],
                ['DEFAULT', 'Applied on insert', 'N/A', 'Native engine default'],
              ],
              caption: 'Never assume Snowflake rejects duplicate primary keys automatically!',
            },
          },
          {
            heading: 'Sequences & IDENTITY / AUTOINCREMENT Columns',
            body: [
              'To generate surrogate keys for warehouse dimension tables (like dim_customers), Snowflake provides `IDENTITY` / `AUTOINCREMENT` columns and standalone `SEQUENCE` objects. Because Snowflake distributes inserts across multiple parallel compute nodes, generated numbers are guaranteed **unique**, NOT necessarily strictly gap-free or ordered.',
              'This distributed batch allocation is intentional: locking a single global counter across 16 compute nodes would bottleneck parallel loads. Use `ORDER` mode only when you strictly need monotonic ordering and accept lower insert throughput.',
            ],
            codeBlocks: [
              {
                title: 'Define constraints, IDENTITY, and a standalone SEQUENCE',
                language: 'sql',
                code: `-- Standalone sequence for custom surrogate keys
CREATE OR REPLACE SEQUENCE ANALYTICS.SEQ_RESTAURANT_SK
  START = 1000
  INCREMENT = 1
  NOORDER; -- Faster parallel key generation

CREATE OR REPLACE TABLE ANALYTICS.DIM_RESTAURANTS (
    restaurant_sk NUMBER(38,0) DEFAULT ANALYTICS.SEQ_RESTAURANT_SK.NEXTVAL,
    restaurant_id NUMBER(38,0) NOT NULL,  -- Enforced!
    name          STRING       NOT NULL,
    city          STRING,
    CONSTRAINT pk_dim_rest PRIMARY KEY (restaurant_sk) NOT ENFORCED RELY
);

-- Alternatively, use IDENTITY directly on a column
CREATE OR REPLACE TABLE ANALYTICS.DIM_CUSTOMERS (
    customer_sk   NUMBER(38,0) IDENTITY(1,1),
    customer_id   NUMBER(38,0) NOT NULL,
    email         STRING
);`,
                expectedOutput: `status
-------------------------------------------
Table DIM_CUSTOMERS successfully created.`,
              },
            ],
          },
          {
            heading: 'How to Guarantee Uniqueness in Production',
            body: [
              'Since Snowflake does not enforce PRIMARY KEY or UNIQUE constraints, enforce data integrity in your pipeline using idempotent MERGE INTO statements, deduplication via QUALIFY ROW_NUMBER() = 1, and automated post-load assertions (such as dbt generic tests or Snowflake Data Metric Functions).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Be Careful With the RELY Keyword',
              text: 'If you mark an unenforced PRIMARY KEY with RELY, the optimizer may eliminate joins assuming uniqueness holds. If duplicate rows sneak in, your SELECT results will silently return wrong counts or totals!',
            },
            codeBlocks: [
              {
                title: 'Detect duplicate order_id values manually',
                language: 'sql',
                code: `SELECT order_id, COUNT(*) AS dup_count
FROM ANALYTICS.ORDERS
GROUP BY order_id
HAVING COUNT(*) > 1;`,
                expectedOutput: `ORDER_ID | DUP_COUNT
---------+----------
(0 rows)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which constraint type is actually enforced during INSERT and COPY INTO operations on a standard Snowflake table?',
          options: [
            'PRIMARY KEY',
            'FOREIGN KEY',
            'UNIQUE',
            'NOT NULL',
          ],
          answer: 'NOT NULL',
          explanation:
            'In Snowflake, PRIMARY KEY, UNIQUE, and FOREIGN KEY are informational only and are NOT enforced on write. Only NOT NULL constraints are enforced automatically.',
        },
        toolbox: [
          'NOT NULL (enforced)',
          'PK/FK/UNIQUE (informational)',
          'IDENTITY / AUTOINCREMENT',
          'SEQUENCE (NOORDER vs ORDER)',
        ],
      },
    ],
  },
  {
    id: 'sf-ch3-loading',
    track: 'snowflake',
    numberLabel: 'Lesson 3',
    title: 'Stages, File Formats & Bulk Loading',
    tagline: 'Design secure cloud stages, optimize file sizing and compression, and master idempotent COPY INTO.',
    summary:
      'Compare User (@~), Table (@%), Named Internal, and External Stages with Storage Integrations, tune CSV/JSON/Parquet file formats (100–250 MB split sizing), and control COPY INTO error handling and 64-day load metadata.',
    topics: [
      {
        id: 'sf-stages-types',
        title: 'Internal & External Stages (+ Storage Integrations)',
        subtitle: 'User (@~), Table (@%), Named Internal, and IAM-backed External Stages',
        readTimeMinutes: 7,
        storyHook:
          'Before Snowflake can bulk-load ByteBite’s order CSVs, files need a landing zone called a Stage. At first, an engineer pasted long-lived AWS access keys directly into a CREATE STAGE statement—until security flagged it in code review. Storage Integrations solve that securely.',
        sections: [
          {
            heading: 'Four Types of Snowflake Stages',
            body: [
              'A Stage is simply a pointer to cloud storage where files wait to be loaded into (or unloaded from) Snowflake tables. Internal stages store files inside Snowflake-managed storage; External stages point to your own AWS S3, Azure Blob, or GCS bucket.',
              'Every user automatically gets a private User stage (`@~`), and every table gets a dedicated Table stage (`@%table_name`). Neither can be shared across roles flexibly or altered with complex properties, so production ByteBite pipelines always use **Named Internal Stages** or **Named External Stages**.',
            ],
            tablePreview: {
              title: 'Snowflake Stage Types at a Glance',
              columns: ['Stage Type', 'Syntax', 'Managed By', 'Shared Across Users?', 'Best For'],
              rows: [
                ['User Stage', '@~', 'Snowflake (internal)', 'No (personal only)', 'Ad-hoc one-off file uploads'],
                ['Table Stage', '@%orders', 'Snowflake (internal)', 'Single table only', 'Quick load into one table'],
                ['Named Internal', '@my_stage', 'Snowflake (internal)', 'Yes (via RBAC)', 'App uploads via PUT/GET'],
                ['Named External', '@s3_stage', 'Your S3/ADLS/GCS', 'Yes (via RBAC)', 'Production data lakes & Snowpipe'],
              ],
              caption: 'Use Named External Stages backed by Storage Integrations for enterprise security.',
            },
          },
          {
            heading: 'Securing External Stages With Storage Integrations',
            body: [
              'Never hardcode AWS access keys or secret keys inside stage DDL. Instead, create an account-level `STORAGE INTEGRATION` object that references an AWS IAM Role ARN (or Azure Service Principal / GCP Service Account). Snowflake assumes that role via short-lived STS tokens automatically.',
              'You can then restrict `STORAGE_ALLOWED_LOCATIONS` to exact bucket prefixes like `s3://bytebite-raw-prod/orders/`, ensuring even a compromised analyst role cannot list unrelated buckets.',
            ],
            codeBlocks: [
              {
                title: 'Create a Storage Integration and External Stage',
                language: 'sql',
                code: `-- 1. Account-level object (created once by ACCOUNTADMIN)
CREATE OR REPLACE STORAGE INTEGRATION S3_BYTEBITE_INT
  TYPE = EXTERNAL_STAGE
  STORAGE_PROVIDER = 'S3'
  ENABLED = TRUE
  STORAGE_AWS_ROLE_ARN = 'arn:aws:iam::123456789012:role/snowflake-bytebite-role'
  STORAGE_ALLOWED_LOCATIONS = ('s3://bytebite-raw-prod/orders/',
                               's3://bytebite-raw-prod/restaurants/');

-- 2. Named External Stage using the integration (zero secrets!)
CREATE OR REPLACE STAGE RAW.BB_ORDERS_STAGE
  STORAGE_INTEGRATION = S3_BYTEBITE_INT
  URL = 's3://bytebite-raw-prod/orders/'
  FILE_FORMAT = RAW.CSV_STD_FMT;

-- 3. List staged files
LIST @RAW.BB_ORDERS_STAGE;`,
                expectedOutput: `name                                             | size     | md5
-------------------------------------------------+----------+----------
s3://bytebite-raw-prod/orders/2025-05-14_01.csv.gz | 18422014 | 9a1f...`,
              },
            ],
          },
          {
            heading: 'Uploading Local Files With PUT',
            body: [
              'When using a Named Internal Stage, upload local CSV or Parquet files using the `PUT` command from SnowSQL CLI. By default, PUT automatically compresses files with gzip (`AUTO_COMPRESS = TRUE`) to cut network transfer time.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Remember the @ Prefix',
              text: 'In Snowflake SQL, @~ is your personal User stage, @%orders is the table stage for orders, and @RAW.BB_ORDERS_STAGE is a named stage. Always verify file existence with LIST @stage before running COPY INTO.',
            },
            codeBlocks: [
              {
                title: 'Upload a local CSV into a Named Internal Stage (SnowSQL)',
                language: 'sql',
                code: `-- Run inside SnowSQL CLI (not supported in Snowsight browser tab)
PUT file:///data/bytebite/menu_items.csv @RAW.INT_UPLOAD_STAGE
  AUTO_COMPRESS = TRUE
  OVERWRITE = FALSE;`,
                expectedOutput: `source         | target            | status
---------------+-------------------+---------
menu_items.csv | menu_items.csv.gz | UPLOADED`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What is the recommended Snowflake best practice for authenticating an External Stage to an AWS S3 bucket without storing static IAM access keys in SQL?',
          options: [
            'Use a User Stage (@~) instead',
            'Paste AWS_KEY_ID and AWS_SECRET_KEY in a comment',
            'Create a STORAGE INTEGRATION linked to an AWS IAM Role ARN',
            'Make the S3 bucket public read-only',
          ],
          answer: 'Create a STORAGE INTEGRATION linked to an AWS IAM Role ARN',
          explanation:
            'A Storage Integration lets Snowflake assume a scoped AWS IAM Role via temporary credentials, eliminating hardcoded static keys and enabling prefix-level access control via STORAGE_ALLOWED_LOCATIONS.',
        },
        toolbox: [
          'User (@~) & Table (@%) stages',
          'Named Internal & External stages',
          'STORAGE INTEGRATION',
          'PUT / LIST commands',
        ],
      },
      {
        id: 'sf-file-formats',
        title: 'File Formats, Compression & Optimal Split Sizing',
        subtitle: 'Reusable CSV/JSON/Parquet definitions and the 100–250 MB golden rule',
        readTimeMinutes: 6,
        storyHook:
          'ByteBite’s legacy exporter dumped 800,000 tiny 10 KB CSV files per day into S3. When COPY INTO ran on a Large warehouse, 95% of the time was wasted on S3 HTTP listing and file-open overhead instead of actually loading data!',
        sections: [
          {
            heading: 'The 100–250 MB Compressed File Golden Rule',
            body: [
              'Snowflake loads files in parallel across every node and core in your Virtual Warehouse. If you feed it one giant 50 GB uncompressed CSV, only a single thread processes it while the rest of the warehouse sits idle! Conversely, feeding it 500,000 tiny 10 KB files creates massive metadata and network overhead.',
              'For optimal throughput and cost efficiency, aim to split large extracts into **100–250 MB compressed files** (gzip for CSV/JSON, Snappy for Parquet). That gives every warehouse thread steady, balanced work while keeping file counts manageable.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why Gzip + Splitting Wins Twice',
              text: '100–250 MB compressed files minimize S3 egress wait time AND maximize parallel CPU utilization during COPY INTO. A Medium warehouse (32 parallel threads) loves 32+ files of ~150 MB each.',
            },
          },
          {
            heading: 'Creating Reusable FILE FORMAT Objects',
            body: [
              'Instead of repeating parsing options in every COPY INTO script, define reusable `FILE FORMAT` objects in your RAW schema. For CSV files containing restaurant names with commas or quoted descriptions, always set `FIELD_OPTIONALLY_ENCLOSED_BY = \'"\'` and explicit `NULL_IF` tokens.',
              'For semi-structured JSON, `STRIP_OUTER_ARRAY = TRUE` automatically breaks a giant top-level JSON array `[ {...}, {...} ]` into individual rows during load—one of the most useful flags in Snowflake.',
            ],
            codeBlocks: [
              {
                title: 'Define reusable CSV, JSON, and Parquet file formats',
                language: 'sql',
                code: `-- Standard ByteBite CSV format
CREATE OR REPLACE FILE FORMAT RAW.CSV_STD_FMT
  TYPE = 'CSV'
  FIELD_DELIMITER = ','
  SKIP_HEADER = 1
  FIELD_OPTIONALLY_ENCLOSED_BY = '"'
  NULL_IF = ('', 'NULL', 'null', 'N/A')
  TRIM_SPACE = TRUE
  ERROR_ON_COLUMN_COUNT_MISMATCH = FALSE
  COMPRESSION = 'AUTO';

-- JSON Lines / Array format for webhook payloads
CREATE OR REPLACE FILE FORMAT RAW.JSON_STD_FMT
  TYPE = 'JSON'
  STRIP_OUTER_ARRAY = TRUE
  COMPRESSION = 'AUTO';

-- Columnar Parquet format
CREATE OR REPLACE FILE FORMAT RAW.PARQUET_STD_FMT
  TYPE = 'PARQUET'
  COMPRESSION = 'SNAPPY';`,
                expectedOutput: `status
-----------------------------------------------
File format PARQUET_STD_FMT successfully created.`,
              },
            ],
          },
          {
            heading: 'CSV vs. JSON vs. Parquet Trade-Offs',
            body: [
              'CSV is human-readable and universal, but carries no embedded schema or column types. JSON handles nested order line items flexibly, but repeats key names on every row. Parquet is columnar, strongly typed, and compressed—making it the best choice for high-volume ByteBite event logs.',
            ],
            tablePreview: {
              title: 'Format Comparison for Bulk Ingestion',
              columns: ['Format', 'Schema Embedded?', 'Nested Support', 'Typical Compression', 'Best Use Case'],
              rows: [
                ['CSV', 'No', 'No (flat rows)', 'Gzip (~4x–6x)', 'Partner spreadsheets, legacy exports'],
                ['JSON', 'Self-describing keys', 'Yes (OBJECT/ARRAY)', 'Gzip (~5x–8x)', 'Delivery app webhooks, API logs'],
                ['Parquet', 'Yes (typed columnar)', 'Yes', 'Snappy/Zstd (~6x–10x)', 'Large analytics lakes & Spark output'],
              ],
              caption: 'Always compress files before staging—Snowflake auto-detects gzip/snappy/zstd with COMPRESSION = AUTO.',
            },
          },
        ],
        exercise: {
          prompt: 'Which compressed file size range does Snowflake recommend for maximizing parallel COPY INTO throughput without excessive listing overhead?',
          options: [
            '1–5 MB per file',
            '100–250 MB per file',
            '5–10 GB per file',
            'One single file regardless of total size',
          ],
          answer: '100–250 MB per file',
          explanation:
            'Files between 100 MB and 250 MB compressed give Snowflake’s parallel warehouse threads balanced workloads while avoiding the HTTP/metadata overhead of millions of tiny files.',
        },
        toolbox: [
          'CREATE FILE FORMAT',
          '100–250 MB compressed rule',
          'FIELD_OPTIONALLY_ENCLOSED_BY',
          'STRIP_OUTER_ARRAY = TRUE',
        ],
      },
      {
        id: 'sf-copy-into',
        title: 'Bulk Loading With COPY INTO & Load Metadata',
        subtitle: 'VALIDATION_MODE dry runs, ON_ERROR policies, FORCE, and 64-day deduplication',
        readTimeMinutes: 7,
        storyHook:
          'Halfway through loading 500 daily order files, file #312 had a malformed timestamp in row 4,002. By default, COPY INTO aborted the entire file. Knowing how to dry-run with VALIDATION_MODE and choose the right ON_ERROR strategy turns fragile scripts into resilient pipelines.',
        sections: [
          {
            heading: 'Idempotency: The 64-Day Load Metadata Memory',
            body: [
              'When you run `COPY INTO table FROM @stage`, Snowflake tracks the filename, ETag, and byte size of every loaded file inside internal table metadata for **64 days**. If you re-run the exact same `COPY INTO` tomorrow against the same S3 folder, Snowflake automatically skips files it already loaded!',
              'That makes batch pipelines naturally idempotent for two months. To intentionally re-ingest already loaded files (for example, after truncating a table or fixing a transformation), pass `FORCE = TRUE`—just remember that FORCE can duplicate rows if you did not truncate first.',
            ],
            codeBlocks: [
              {
                title: 'Dry-run validation followed by production COPY INTO',
                language: 'sql',
                code: `-- Step 1: Dry-run! Returns ALL parsing errors without loading a single row
COPY INTO RAW.ORDERS_RAW
FROM @RAW.BB_ORDERS_STAGE
FILE_FORMAT = (FORMAT_NAME = RAW.CSV_STD_FMT)
VALIDATION_MODE = 'RETURN_ERRORS';

-- Step 2: Load data, skipping bad files while logging partial progress
COPY INTO RAW.ORDERS_RAW
FROM @RAW.BB_ORDERS_STAGE
FILE_FORMAT = (FORMAT_NAME = RAW.CSV_STD_FMT)
PATTERN = '.*2025-05-14.*\\.csv\\.gz'
ON_ERROR = 'SKIP_FILE';`,
                expectedOutput: `file                                              | status | rows_parsed | rows_loaded | errors_seen
--------------------------------------------------+--------+-------------+-------------+------------
s3://bytebite-raw-prod/orders/2025-05-14_01.csv.gz | LOADED |      250000 |      250000 |           0
s3://bytebite-raw-prod/orders/2025-05-14_02.csv.gz | LOAD_FAILED |     100 |           0 |           1`,
              },
            ],
          },
          {
            heading: 'Choosing the Right ON_ERROR Policy',
            body: [
              'Snowflake gives you granular control over how `COPY INTO` reacts when bad rows appear. Use `ABORT_STATEMENT` for strict financial ledgers where partial loads are unacceptable. Use `SKIP_FILE` when one bad partner file should not block 99 healthy files. Use `CONTINUE` only for tolerant raw telemetry logs where losing a few malformed lines is fine.',
            ],
            tablePreview: {
              title: 'COPY INTO ON_ERROR Behavior',
              columns: ['ON_ERROR Option', 'Behavior on Bad Row', 'Typical ByteBite Table'],
              rows: [
                ['ABORT_STATEMENT', 'Stops entire command, loads nothing', 'Financial payouts, billing ledger'],
                ['SKIP_FILE', 'Skips only the failing file, loads others', 'Daily partner restaurant CSV drops'],
                ['SKIP_FILE_10', 'Skips file only if >10 errors hit', 'Semi-clean vendor exports'],
                ['CONTINUE', 'Skips bad rows, loads all good rows', 'Clickstream / courier ping logs'],
              ],
              caption: 'Always inspect rejected rows afterward using TABLE(VALIDATE(table, JOB_ID => \'_last\')).',
            },
          },
          {
            heading: 'Inspecting Load History & Rejecting Bad Rows',
            body: [
              'Every COPY INTO job records detailed metrics in `INFORMATION_SCHEMA.COPY_HISTORY` (last 14 days) and `SNOWFLAKE.ACCOUNT_USAGE.COPY_HISTORY` (last 365 days). You can even query the exact failing line numbers and raw text with `VALIDATE()`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'TRUNCATE Does NOT Always Guarantee Clean Reloads',
              text: 'If you run TRUNCATE TABLE, Snowflake clears load metadata for that table—so files CAN be reloaded cleanly. If you run DELETE FROM instead of TRUNCATE, load metadata remains intact for 64 days and COPY INTO will silently skip those files unless you pass FORCE = TRUE.',
            },
            codeBlocks: [
              {
                title: 'Inspect exact rejected rows from the previous COPY INTO',
                language: 'sql',
                code: `SELECT
    ERROR,
    FILE,
    LINE,
    REJECTED_RECORD
FROM TABLE(VALIDATE(RAW.ORDERS_RAW, JOB_ID => '_last'))
LIMIT 5;`,
                expectedOutput: `ERROR                        | FILE                  | LINE | REJECTED_RECORD
-----------------------------+-----------------------+------+-------------------------
Timestamp '99-99-2025' invalid | 2025-05-14_02.csv.gz | 4002 | 88412,99-99-2025,19.50`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'An engineer deleted all rows from RAW.ORDERS_RAW using DELETE FROM RAW.ORDERS_RAW and re-ran COPY INTO for the same S3 files from 3 days ago. Zero rows were loaded. Why?',
          options: [
            'S3 automatically deletes files after one read',
            'COPY INTO retains load metadata for 64 days and skips already-loaded files unless FORCE = TRUE or TRUNCATE is used',
            'ON_ERROR defaults to CONTINUE',
            'Snowflake prevents loading the same table twice in one week',
          ],
          answer: 'COPY INTO retains load metadata for 64 days and skips already-loaded files unless FORCE = TRUE or TRUNCATE is used',
          explanation:
            'DELETE leaves the 64-day file load history intact, so COPY INTO treats the files as already loaded. Use TRUNCATE TABLE to clear load metadata, or explicitly pass FORCE = TRUE.',
        },
        toolbox: [
          'COPY INTO <table>',
          'VALIDATION_MODE = RETURN_ERRORS',
          'ON_ERROR (ABORT / SKIP_FILE / CONTINUE)',
          '64-day metadata & FORCE = TRUE',
        ],
      },
    ],
  },
  {
    id: 'sf-ch4-streaming-json',
    track: 'snowflake',
    numberLabel: 'Lesson 4',
    title: 'Continuous Ingestion & Semi-Structured Data',
    tagline: 'Stream fresh order events automatically with Snowpipe and explode nested JSON with VARIANT and LATERAL FLATTEN.',
    summary:
      'Compare Snowpipe Auto-Ingest (SQS/Event Grid), Snowpipe Streaming, and batch COPY INTO on latency and serverless billing; navigate VARIANT, OBJECT, and ARRAY paths with safe casting; and flatten nested order line items into clean relational tables.',
    topics: [
      {
        id: 'sf-snowpipe',
        title: 'Snowpipe Auto-Ingest & Snowpipe Streaming',
        subtitle: 'Continuous serverless ingestion via SQS/Event Grid vs. batch COPY INTO',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s operations desk watches live late-delivery alerts every minute. Waiting for an hourly Airflow batch COPY INTO meant drivers were already late before dashboards updated. Switching to Snowpipe Auto-Ingest cut freshness down to under 60 seconds with zero idle warehouse cost.',
        sections: [
          {
            heading: 'How Snowpipe Differs From Batch COPY INTO',
            body: [
              'A Snowpipe is a named object wrapping a `COPY INTO` statement. Instead of keeping your own Virtual Warehouse awake to poll S3 every minute, Snowpipe uses **Snowflake-managed serverless compute** billed per second only when files actually arrive (plus a small per-file notification overhead).',
              'With `AUTO_INGEST = TRUE`, AWS S3 sends an event notification via SQS (or Azure Event Grid / GCP Pub/Sub) the moment a new file lands in the bucket. Snowpipe queues the file and loads it into your target table typically within 1 minute. Its load metadata retention is **14 days** (shorter than batch COPY INTO’s 64 days).',
            ],
            tablePreview: {
              title: 'Batch COPY INTO vs. Snowpipe vs. Snowpipe Streaming',
              columns: ['Dimension', 'Batch COPY INTO', 'Snowpipe (Auto-Ingest)', 'Snowpipe Streaming'],
              rows: [
                ['Typical Latency', 'Minutes to hours', '~1 minute (micro-batch)', 'Seconds (row-level API)'],
                ['Compute Model', 'Your Virtual Warehouse', 'Serverless compute', 'Serverless (SDK push)'],
                ['Requires Cloud Files?', 'Yes (staged files)', 'Yes (SQS/Event Grid)', 'No (writes rows directly)'],
                ['Load Metadata History', '64 days', '14 days', 'Channel offset token'],
                ['ByteBite Best Fit', 'Nightly backfills & dumps', 'Continuous S3 order JSON drops', 'Real-time courier GPS / Kafka'],
              ],
              caption: 'Pick Snowpipe for continuous cloud files and Snowpipe Streaming when events come straight from Kafka or apps.',
            },
          },
          {
            heading: 'Creating an Auto-Ingest Pipe',
            body: [
              'After creating the pipe with `AUTO_INGEST = TRUE`, run `SHOW PIPES` and copy the `notification_channel` ARN into your S3 bucket’s Event Notification configuration. Snowpipe automatically skips duplicates within its 14-day window.',
            ],
            codeBlocks: [
              {
                title: 'Create a Snowpipe for continuous ByteBite order events',
                language: 'sql',
                code: `CREATE OR REPLACE PIPE RAW.PIPE_ORDERS_INGEST
  AUTO_INGEST = TRUE
  COMMENT = 'Auto-ingest order JSON drops from S3 via SQS'
AS
COPY INTO RAW.ORDERS_JSON_RAW (payload, source_file, ingested_at)
FROM (
    SELECT
        $1,
        METADATA$FILENAME,
        CURRENT_TIMESTAMP()
    FROM @RAW.BB_ORDERS_STAGE/live/
)
FILE_FORMAT = (FORMAT_NAME = RAW.JSON_STD_FMT);

-- Retrieve the SQS queue ARN to wire up S3 bucket notifications
SHOW PIPES LIKE 'PIPE_ORDERS_INGEST';`,
                expectedOutput: `name               | notification_channel
-------------------+-------------------------------------------------------------------
PIPE_ORDERS_INGEST | arn:aws:sqs:us-east-1:987654321099:sf-snowpipe-AIDA...`,
              },
            ],
          },
          {
            heading: 'Monitoring Pipes & Snowpipe Streaming',
            body: [
              'When your files are tiny (for example, 10 KB webhook events every second), standard Snowpipe file-count overhead adds up quickly. **Snowpipe Streaming** bypasses staging files completely—clients (such as the Snowflake Kafka Connector) write rows directly into Snowflake tables over a low-latency channel API for lower cost and 1–5 second latency.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Check Pipe Status After Pausing or Schema Changes',
              text: 'If a pipe hits an unrecoverable error or you alter the target table schema, check SYSTEM$PIPE_STATUS(\'RAW.PIPE_ORDERS_INGEST\'). Use ALTER PIPE ... REFRESH to catch up on missed files—but remember REFRESH only sees files from the last 7 days.',
            },
            codeBlocks: [
              {
                title: 'Inspect live Snowpipe health and pending file count',
                language: 'sql',
                code: `SELECT SYSTEM$PIPE_STATUS('RAW.PIPE_ORDERS_INGEST');

-- Check serverless credits consumed by Snowpipe in the last 24h
SELECT *
FROM TABLE(INFORMATION_SCHEMA.PIPE_USAGE_HISTORY(
    DATE_RANGE_START => DATEADD(hour, -24, CURRENT_TIMESTAMP()),
    PIPE_NAME        => 'RAW.PIPE_ORDERS_INGEST'
));`,
                expectedOutput: `SYSTEM$PIPE_STATUS
---------------------------------------------------------------------
{"executionState":"RUNNING","pendingFileCount":0,"lastIngestedTimestamp":"2025-05-14T19:04:12Z"}`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'How is Snowpipe billed compared to a traditional batch COPY INTO statement?',
          options: [
            'It uses your largest active Virtual Warehouse and bills full hours',
            'It uses Snowflake-managed serverless compute billed per second plus a small per-file overhead',
            'It is completely free with unlimited throughput',
            'It charges only for Cloud Storage bytes written',
          ],
          answer: 'It uses Snowflake-managed serverless compute billed per second plus a small per-file overhead',
          explanation:
            'Snowpipe runs on Snowflake-managed serverless compute, charging only for actual processing seconds and per-file metadata overhead—eliminating the cost of keeping a user warehouse idling.',
        },
        toolbox: [
          'CREATE PIPE (AUTO_INGEST)',
          'notification_channel (SQS)',
          'SYSTEM$PIPE_STATUS()',
          'Snowpipe Streaming (Kafka)',
        ],
      },
      {
        id: 'sf-variant-paths',
        title: 'Semi-Structured Data: VARIANT, OBJECT & ARRAY',
        subtitle: 'Schema-on-read JSON querying with dot/bracket notation and :: type casting',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s mobile checkout API adds new fields like `promo_code`, `tip_split`, and `delivery_instructions` every sprint. Instead of breaking ETL pipelines with ALTER TABLE every Tuesday, ByteBite lands the raw JSON payload into a single VARIANT column and extracts typed fields on read.',
        sections: [
          {
            heading: 'VARIANT, OBJECT & ARRAY Data Types',
            body: [
              'Snowflake natively stores semi-structured formats (JSON, Avro, Parquet, XML, ORC) inside three data types: `VARIANT` (universal container up to 16 MB compressed per value—can hold any scalar, object, or array), `OBJECT` (key-value dictionary like a JSON object), and `ARRAY` (ordered list of values).',
              'Under the hood, Snowflake automatically extracts frequently occurring JSON keys into columnar sub-paths inside micro-partitions! That means querying `payload:customer.city::STRING` gets nearly the same columnar compression and pruning speed as a flat relational column.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Cast Extracted Paths With ::',
              text: 'Raw JSON path extraction (payload:city) returns a VARIANT wrapped in quotes like "Austin". Casting with ::STRING removes the quotes and returns a true VARCHAR. Use TRY_CAST or TRY_TO_NUMBER when incoming JSON types might be messy.',
            },
          },
          {
            heading: 'Navigating Paths With Dot & Bracket Notation',
            body: [
              'Use a colon `:` to step from the VARIANT root into the first key, then dots `.` for nested keys (or square brackets `[\'key\']` when keys contain spaces, hyphens, or dots). Array elements are zero-indexed (`payload:items[0].sku::STRING`). JSON key names in Snowflake are **case-sensitive**, unlike regular SQL column names!',
            ],
            codeBlocks: [
              {
                title: 'Extract typed fields from ByteBite raw JSON order payloads',
                language: 'sql',
                code: `SELECT
    payload:order_id::NUMBER            AS order_id,
    payload:customer.email::STRING      AS customer_email,
    payload:delivery['zip-code']::STRING AS zip_code,   -- Bracket for hyphenated key
    payload:pricing.total::NUMBER(10,2) AS total_amount,
    payload:items[0].name::STRING       AS first_item,
    ARRAY_SIZE(payload:items)           AS item_count,
    payload:promo_code::STRING          AS promo_code  -- Returns NULL if absent
FROM RAW.ORDERS_JSON_RAW
WHERE payload:status::STRING = 'DELIVERED'
LIMIT 3;`,
                expectedOutput: `ORDER_ID | CUSTOMER_EMAIL     | ZIP_CODE | TOTAL_AMOUNT | FIRST_ITEM     | ITEM_COUNT | PROMO_CODE
---------+--------------------+----------+--------------+----------------+------------+-----------
  904211 | maya@bytebite.test | 78701    |        34.50 | Spicy Ramen    |          2 | SAVE5
  904212 | dev@bytebite.test  | 78704    |        18.25 | Paneer Wrap    |          1 | NULL`,
              },
            ],
          },
          {
            heading: 'Constructing JSON & Checking Types Safely',
            body: [
              'You can also build JSON directly inside SQL using `OBJECT_CONSTRUCT()` and `ARRAY_AGG()`, or inspect unknown payload shapes with `TYPEOF()`. When nested schemas evolve unexpectedly, `TYPEOF()` helps confirm whether `payload:discount` arrived as a NUMBER, VARCHAR, or NULL_VALUE.',
            ],
            codeBlocks: [
              {
                title: 'Check JSON field types and build an OBJECT payload',
                language: 'sql',
                code: `SELECT
    TYPEOF(payload:pricing.total) AS total_type,
    OBJECT_CONSTRUCT(
        'order_id', payload:order_id,
        'city',     payload:delivery.city,
        'items',    ARRAY_SIZE(payload:items)
    ) AS summary_json
FROM RAW.ORDERS_JSON_RAW
LIMIT 2;`,
                expectedOutput: `TOTAL_TYPE | SUMMARY_JSON
-----------+---------------------------------------------------
DECIMAL    | {"city":"Austin","items":2,"order_id":904211}`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which expression cleanly extracts a nested, hyphenated JSON key `"delivery-fee"` as a numeric decimal from a VARIANT column named `payload`?',
          options: [
            'payload.delivery-fee::NUMBER(10,2)',
            'payload:delivery-fee::NUMBER(10,2)',
            'payload[\'delivery-fee\']::NUMBER(10,2)',
            'payload:[\'delivery-fee\']::NUMBER(10,2)',
          ],
          answer: 'payload:[\'delivery-fee\']::NUMBER(10,2)',
          explanation:
            'Always use a colon (:) after the VARIANT column name to enter JSON path mode, and wrap keys containing hyphens or spaces in brackets with single quotes: payload:[\'delivery-fee\']::NUMBER(10,2).',
        },
        toolbox: [
          'VARIANT (16 MB max)',
          'Dot & bracket notation',
          '::STRING / ::NUMBER casting',
          'OBJECT_CONSTRUCT / TYPEOF',
        ],
      },
      {
        id: 'sf-lateral-flatten',
        title: 'Exploding Nested Arrays With LATERAL FLATTEN',
        subtitle: 'Turn nested order JSON arrays into clean relational order_items rows',
        readTimeMinutes: 7,
        storyHook:
          'Every ByteBite order JSON document contains an `items` array with 1 to 12 menu items—each with `item_id`, `name`, `qty`, `unit_price`, and an inner `modifiers` array. Analysts cannot run `SUM(qty)` per dish until that array is exploded into relational rows using `LATERAL FLATTEN`.',
        sections: [
          {
            heading: 'What LATERAL FLATTEN Actually Does',
            body: [
              '`FLATTEN` is a table-valued function that takes an `ARRAY` or `OBJECT` and returns **one output row per element**. Combining it with a `LATERAL` join (often written simply as a comma `, LATERAL FLATTEN(...)`) correlates each output element back to its parent order row—preserving `order_id`, `customer_id`, and `ordered_at`.',
              'FLATTEN outputs six standard columns: `SEQ`, `KEY`, `PATH`, `INDEX` (0-based array position), `VALUE` (the element itself as a VARIANT), and `THIS` (the original input array). In day-to-day SQL, you will read `f.VALUE` and `f.INDEX` 95% of the time.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Empty Arrays Drop the Parent Row by Default!',
              text: 'If an order has an empty items array `[]` or NULL, standard LATERAL FLATTEN acts like an INNER JOIN and drops that order completely. Always pass `OUTER => TRUE` when you need to preserve parent rows even with zero array items.',
            },
          },
          {
            heading: 'Flattening order_items Into a Relational Table',
            body: [
              'You can chain multiple `LATERAL FLATTEN` calls in the same `FROM` clause to explode nested arrays inside arrays (for example, `items` and then each item’s `modifiers` list). Remember to cast every extracted field from `f.value` cleanly.',
            ],
            codeBlocks: [
              {
                title: 'Explode nested items JSON array into relational order_items rows',
                language: 'sql',
                code: `SELECT
    o.payload:order_id::NUMBER          AS order_id,
    o.payload:ordered_at::TIMESTAMP_NTZ AS ordered_at,
    item.INDEX + 1                      AS line_number,
    item.VALUE:menu_item_id::NUMBER     AS menu_item_id,
    item.VALUE:name::STRING             AS item_name,
    item.VALUE:qty::NUMBER              AS qty,
    item.VALUE:unit_price::NUMBER(10,2) AS unit_price,
    (item.VALUE:qty::NUMBER * item.VALUE:unit_price::NUMBER(10,2)) AS line_total
FROM RAW.ORDERS_JSON_RAW o,
     LATERAL FLATTEN(input => o.payload:items, OUTER => TRUE) item
ORDER BY order_id, line_number
LIMIT 5;`,
                expectedOutput: `ORDER_ID | ORDERED_AT          | LINE_NUMBER | MENU_ITEM_ID | ITEM_NAME   | QTY | UNIT_PRICE | LINE_TOTAL
---------+---------------------+-------------+--------------+-------------+-----+------------+-----------
  904211 | 2025-05-14 18:42:10 |           1 |          401 | Spicy Ramen |   2 |      14.50 |      29.00
  904211 | 2025-05-14 18:42:10 |           2 |          512 | Gyoza       |   1 |       5.50 |       5.50`,
              },
            ],
          },
          {
            heading: 'Chaining Two LATERAL FLATTENs for Nested Modifiers',
            body: [
              'For deeply nested order options (like "extra chili oil" or "no peanuts" inside `items[i].modifiers`), chain a second `LATERAL FLATTEN` referencing the first alias’s `value`. Using `OUTER => TRUE` on the second flatten guarantees items without modifiers still appear in your revenue query.',
            ],
            codeBlocks: [
              {
                title: 'Double-flatten items and optional modifiers safely',
                language: 'sql',
                code: `SELECT
    o.payload:order_id::NUMBER  AS order_id,
    item.VALUE:name::STRING     AS item_name,
    mod.VALUE:label::STRING     AS modifier_label,
    COALESCE(mod.VALUE:extra_cost::NUMBER(6,2), 0.00) AS modifier_cost
FROM RAW.ORDERS_JSON_RAW o,
     LATERAL FLATTEN(input => o.payload:items) item,
     LATERAL FLATTEN(input => item.VALUE:modifiers, OUTER => TRUE) mod
LIMIT 4;`,
                expectedOutput: `ORDER_ID | ITEM_NAME   | MODIFIER_LABEL  | MODIFIER_COST
---------+-------------+-----------------+--------------
  904211 | Spicy Ramen | Extra Chili Oil |          1.50
  904211 | Gyoza       | NULL            |          0.00`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which parameter should you add to `LATERAL FLATTEN` so that parent orders with an empty or NULL `items` array are still kept in the query output?',
          options: [
            'RECURSIVE => TRUE',
            'OUTER => TRUE',
            'MODE => \'OBJECT\'',
            'PRESERVE_NULL => TRUE',
          ],
          answer: 'OUTER => TRUE',
          explanation:
            'By default, FLATTEN drops parent rows whose input array is empty or NULL (inner-join behavior). Setting OUTER => TRUE behaves like a LEFT JOIN and preserves the parent row with NULL flatten columns.',
        },
        toolbox: [
          'LATERAL FLATTEN(input => ...)',
          'OUTER => TRUE',
          'item.INDEX & item.VALUE',
          'Chained multi-level flatten',
        ],
      },
    ],
  },
  {
    id: 'sf-ch5-sql',
    track: 'snowflake',
    numberLabel: 'Lesson 5',
    title: 'Core Snowflake SQL & Analytics Helpers',
    tagline: 'Write concise, expressive Snowflake SQL with QUALIFY, GROUP BY ALL, EXCLUDE/RENAME, and idempotent MERGE INTO.',
    summary:
      'Filter window functions cleanly with zero CTE boilerplate using QUALIFY, speed up daily analytics with ergonomic Snowflake SQL helpers (GROUP BY ALL, SELECT * EXCLUDE, ILIKE, IFF, DIV0), and build idempotent upserts and multi-table inserts.',
    topics: [
      {
        id: 'sf-qualify-window',
        title: 'Filtering Window Functions With QUALIFY',
        subtitle: 'Deduplicate and rank rows cleanly without nested CTE boilerplate',
        readTimeMinutes: 6,
        storyHook:
          'In PostgreSQL or SQL Server, finding each ByteBite customer’s single most recent order requires wrapping `ROW_NUMBER()` inside a CTE or subquery just so you can filter `WHERE rn = 1`. In Snowflake, one keyword—`QUALIFY`—cuts that query in half.',
        sections: [
          {
            heading: 'Where QUALIFY Fits in Logical SQL Order',
            body: [
              'Standard SQL forbids window functions inside `WHERE` (which runs before windowing) and `HAVING` (which filters aggregated groups). Snowflake’s `QUALIFY` clause executes **right after window functions are evaluated**, letting you filter on `ROW_NUMBER()`, `RANK()`, `DENSE_RANK()`, `LAG()`, or running totals directly in the same query block.',
              'Logical execution order becomes: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → **Window Functions** → **`QUALIFY`** → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'The #1 Snowflake Deduplication Idiom',
              text: 'Whenever you need to deduplicate CDC/webhook rows by primary key keeping the newest timestamp, reach straight for: QUALIFY ROW_NUMBER() OVER (PARTITION BY id ORDER BY updated_at DESC) = 1.',
            },
          },
          {
            heading: 'Top-N Per Group & Deduplication Examples',
            body: [
              'You do not even need to include the `ROW_NUMBER()` expression inside your `SELECT` list! Putting it solely inside `QUALIFY` keeps your output schema clean with zero helper columns to drop later.',
            ],
            codeBlocks: [
              {
                title: 'Deduplicate orders and find top 2 menu items per restaurant',
                language: 'sql',
                code: `-- 1. Deduplicate latest snapshot per order_id (zero CTE!)
SELECT order_id, customer_id, status, total_amount, updated_at
FROM RAW.ORDERS_CDC
QUALIFY ROW_NUMBER() OVER (
    PARTITION BY order_id
    ORDER BY updated_at DESC
) = 1;

-- 2. Top 2 best-selling dishes per restaurant
SELECT
    restaurant_id,
    item_name,
    SUM(qty) AS total_sold
FROM ANALYTICS.ORDER_ITEMS
GROUP BY ALL
QUALIFY DENSE_RANK() OVER (
    PARTITION BY restaurant_id
    ORDER BY SUM(qty) DESC
) <= 2
ORDER BY restaurant_id, total_sold DESC;`,
                expectedOutput: `RESTAURANT_ID | ITEM_NAME     | TOTAL_SOLD
--------------+---------------+-----------
           10 | Spicy Ramen   |       4820
           10 | Gyoza         |       3190
           22 | Paneer Tikka  |       5110`,
              },
            ],
          },
          {
            heading: 'Comparing Against Previous Orders With LAG + QUALIFY',
            body: [
              'Because `QUALIFY` supports any window function, you can spot ByteBite customers whose order value jumped by more than 2× compared to their previous order in a single readable SELECT statement.',
            ],
            codeBlocks: [
              {
                title: 'Flag orders that doubled a customer’s previous spend',
                language: 'sql',
                code: `SELECT
    order_id,
    customer_id,
    total_amount,
    LAG(total_amount) OVER (PARTITION BY customer_id ORDER BY ordered_at) AS prev_amount
FROM ANALYTICS.ORDERS
QUALIFY total_amount > 2 * prev_amount
LIMIT 3;`,
                expectedOutput: `ORDER_ID | CUSTOMER_ID | TOTAL_AMOUNT | PREV_AMOUNT
---------+-------------+--------------+------------
  904288 |        1142 |        92.40 |       31.00`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'In Snowflake’s logical query execution order, when does the `QUALIFY` clause execute?',
          options: [
            'Before WHERE filters rows',
            'Immediately after FROM joins',
            'After window functions are evaluated',
            'After LIMIT truncates the result set',
          ],
          answer: 'After window functions are evaluated',
          explanation:
            'QUALIFY filters the rows produced by window functions (like ROW_NUMBER, RANK, LAG), removing the need to wrap queries in an extra CTE or subquery.',
        },
        toolbox: [
          'QUALIFY clause',
          'ROW_NUMBER() dedup pattern',
          'DENSE_RANK() top-N per group',
          'LAG / LEAD inside QUALIFY',
        ],
      },
      {
        id: 'sf-ergonomic-sql',
        title: 'Ergonomic Snowflake SQL Helpers',
        subtitle: 'GROUP BY ALL, SELECT * EXCLUDE / RENAME, ILIKE, IFF, NVL, and DIV0',
        readTimeMinutes: 6,
        storyHook:
          'When an analyst writes a 25-column revenue summary, listing 23 non-aggregated columns in `GROUP BY` or manually typing every column just to hide `customer_ssn` wastes time and invites bugs. Snowflake includes built-in SQL shortcuts that make daily analytics effortless.',
        sections: [
          {
            heading: 'Cleaner SELECT and GROUP BY Statements',
            body: [
              '`SELECT * EXCLUDE (col1, col2)` drops sensitive or noisy metadata columns without listing all 40 remaining columns. `SELECT * RENAME (old_name AS new_name)` renames columns inline. And `GROUP BY ALL` automatically groups by every non-aggregated expression in your SELECT list!',
            ],
            codeBlocks: [
              {
                title: 'Use SELECT * EXCLUDE / RENAME and GROUP BY ALL',
                language: 'sql',
                code: `-- Drop raw PII columns while renaming id cleanly
SELECT * EXCLUDE (raw_phone, internal_notes)
         RENAME (customer_id AS buyer_id)
FROM ANALYTICS.CUSTOMERS
LIMIT 5;

-- No more repeating 4 grouping columns!
SELECT
    delivery_city,
    cuisine_type,
    DATE_TRUNC('month', ordered_at) AS order_month,
    COUNT(*)                        AS total_orders,
    SUM(total_amount)               AS gross_revenue
FROM ANALYTICS.ORDERS
GROUP BY ALL
ORDER BY order_month DESC, gross_revenue DESC;`,
                expectedOutput: `DELIVERY_CITY | CUISINE_TYPE | ORDER_MONTH | TOTAL_ORDERS | GROSS_REVENUE
--------------+--------------+-------------+--------------+--------------
Austin        | Ramen        | 2025-05-01  |         4210 |     148920.00`,
              },
            ],
          },
          {
            heading: 'Safe Expressions: ILIKE, IFF, COALESCE & DIV0',
            body: [
              'Case-insensitive matching uses `ILIKE` (and `ILIKE ANY (\'%pizza%\', \'%burger%\')` for lists!). `IFF(cond, a, b)` replaces tiny one-line `CASE` expressions. `NVL` / `COALESCE` substitute NULLs safely. And `DIV0(numerator, denominator)` returns `0` instead of crashing the whole dashboard with a divide-by-zero error!',
            ],
            tablePreview: {
              title: 'ByteBite Cheat Sheet: Snowflake SQL Ergonomics',
              columns: ['Helper', 'Replaces', 'Example Output / Behavior'],
              rows: [
                ['GROUP BY ALL', 'Repeating 1..N columns', 'Auto-groups all non-aggregate SELECT cols'],
                ['SELECT * EXCLUDE (c)', 'Typing 39 of 40 columns', 'Returns every column except c'],
                ['ILIKE / ILIKE ANY', 'LOWER(x) LIKE \'%...%\'', 'Case-insensitive pattern match'],
                ['IFF(cond, a, b)', 'CASE WHEN ... END', 'Concise ternary conditional'],
                ['DIV0(a, b)', 'CASE WHEN b=0 THEN 0...', 'Returns 0 instead of division error'],
                ['DIV0NULL(a, b)', 'NULLIF(b, 0) division', 'Returns NULL on division by zero'],
              ],
              caption: 'Adopt these helpers in dbt models and dashboards to make SQL shorter and safer.',
            },
          },
          {
            heading: 'Putting It All Together in a Margin Report',
            body: [
              'Combining `ILIKE ANY`, `IFF`, `COALESCE`, and `DIV0` produces a crisp, crash-proof restaurant KPI query ready for executive BI tools.',
            ],
            codeBlocks: [
              {
                title: 'Build a divide-by-zero-safe ByteBite restaurant KPI query',
                language: 'sql',
                code: `SELECT
    restaurant_name,
    IFF(discount_total > 0, 'Promo Active', 'Full Price') AS promo_flag,
    COALESCE(discount_total, 0)                           AS discount_amt,
    ROUND(DIV0(discount_total, gross_sales) * 100, 1)     AS discount_pct
FROM ANALYTICS.RESTAURANT_DAILY_SALES
WHERE restaurant_name ILIKE ANY ('%ramen%', '%taco%', '%pizza%')
LIMIT 3;`,
                expectedOutput: `RESTAURANT_NAME | PROMO_FLAG   | DISCOUNT_AMT | DISCOUNT_PCT
----------------+--------------+--------------+-------------
Austin Ramen Co | Promo Active |       120.00 |         10.0
Taco Libre      | Full Price   |         0.00 |          0.0`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What does Snowflake’s `DIV0(discount_amount, gross_sales)` return when `gross_sales` is `0`?',
          options: [
            'Throws a division-by-zero error',
            'Returns NULL',
            'Returns 0',
            'Returns Infinity',
          ],
          answer: 'Returns 0',
          explanation:
            'DIV0 returns 0 whenever the divisor is 0 (use DIV0NULL if you prefer NULL instead of 0).',
        },
        toolbox: [
          'GROUP BY ALL',
          'SELECT * EXCLUDE / RENAME',
          'ILIKE / ILIKE ANY',
          'IFF / COALESCE / DIV0',
        ],
      },
      {
        id: 'sf-merge-dml',
        title: 'MERGE INTO, INSERT OVERWRITE & Multi-Table Inserts',
        subtitle: 'Idempotent upserts, atomic swaps, and routing one stream into multiple tables',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite receives hourly order status updates (`PLACED` → `PREPARING` → `DELIVERED` → `REFUNDED`). Running naive `INSERT INTO` created duplicate rows for every order. Switching to `MERGE INTO` gave the team atomic, idempotent upserts that safely handle inserts, updates, and deletes in one pass.',
        sections: [
          {
            heading: 'Idempotent Upserts With MERGE INTO',
            body: [
              '`MERGE INTO` compares a target table against a source table or subquery using a join condition (`ON t.order_id = s.order_id`). For each row, you specify what to do `WHEN MATCHED` (UPDATE or DELETE) and `WHEN NOT MATCHED` (INSERT).',
              'The single most common production failure with `MERGE INTO` is **duplicate source keys**—if the source subquery matches the same target row twice with conflicting updates, Snowflake raises a nondeterministic merge error. Always deduplicate the source with `QUALIFY ROW_NUMBER() = 1` first!',
            ],
            codeBlocks: [
              {
                title: 'Idempotent MERGE INTO ByteBite orders table',
                language: 'sql',
                code: `MERGE INTO ANALYTICS.ORDERS AS tgt
USING (
    SELECT order_id, customer_id, status, total_amount, updated_at
    FROM STAGING.STG_ORDERS_CDC
    QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1
) AS src
ON tgt.order_id = src.order_id

WHEN MATCHED AND src.status = 'DELETED' THEN
    DELETE

WHEN MATCHED AND src.updated_at > tgt.updated_at THEN
    UPDATE SET
        tgt.status       = src.status,
        tgt.total_amount = src.total_amount,
        tgt.updated_at   = src.updated_at

WHEN NOT MATCHED THEN
    INSERT (order_id, customer_id, status, total_amount, updated_at)
    VALUES (src.order_id, src.customer_id, src.status, src.total_amount, src.updated_at);`,
                expectedOutput: `number of rows inserted | number of rows updated | number of rows deleted
------------------------+------------------------+-----------------------
                  14200 |                   8912 |                     18`,
              },
            ],
          },
          {
            heading: 'CREATE OR REPLACE vs. INSERT OVERWRITE',
            body: [
              '`CREATE OR REPLACE TABLE` rebuilds the table definition from scratch—which **wipes existing RBAC grants** unless you use `COPY GRANTS`. In contrast, `INSERT OVERWRITE INTO` atomically truncates and replaces all rows while preserving the table schema, constraints, Time Travel history, and security grants.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Preserve Grants With COPY GRANTS',
              text: 'If a pipeline runs CREATE OR REPLACE TABLE ANALYTICS.ORDERS without COPY GRANTS, BI dashboards immediately lose SELECT access and break! Prefer INSERT OVERWRITE or include COPY GRANTS.',
            },
          },
          {
            heading: 'Routing One Scan Into Multiple Tables: INSERT ALL / FIRST',
            body: [
              'When splitting a staging feed into multiple destination tables (e.g., valid orders vs. high-value orders vs. error quarantine), multi-table `INSERT ALL` (evaluates every `WHEN` branch) or `INSERT FIRST` (stops at the first matching branch) scans the source table **once** instead of three times.',
            ],
            codeBlocks: [
              {
                title: 'Split staged orders into three tables in a single scan',
                language: 'sql',
                code: `INSERT FIRST
    WHEN total_amount IS NULL OR total_amount < 0 THEN
        INTO STAGING.ORDERS_QUARANTINE VALUES (order_id, total_amount, status)
    WHEN total_amount >= 100 THEN
        INTO ANALYTICS.VIP_ORDERS VALUES (order_id, total_amount, status)
    ELSE
        INTO ANALYTICS.STANDARD_ORDERS VALUES (order_id, total_amount, status)
SELECT order_id, total_amount, status
FROM STAGING.STG_ORDERS_BATCH;`,
                expectedOutput: `number of rows inserted
-----------------------
                  25000`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which statement replaces all rows in `ANALYTICS.ORDERS` atomically while preserving existing role privileges (grants) and Time Travel history without needing `COPY GRANTS`?',
          options: [
            'CREATE OR REPLACE TABLE ANALYTICS.ORDERS AS SELECT ...',
            'DROP TABLE ANALYTICS.ORDERS; CREATE TABLE ...',
            'INSERT OVERWRITE INTO ANALYTICS.ORDERS SELECT ...',
            'DELETE FROM ANALYTICS.ORDERS;',
          ],
          answer: 'INSERT OVERWRITE INTO ANALYTICS.ORDERS SELECT ...',
          explanation:
            'INSERT OVERWRITE truncates and reloads the table atomically in place while preserving grants, constraints, and comments. CREATE OR REPLACE drops grants unless COPY GRANTS is explicitly added.',
        },
        toolbox: [
          'MERGE INTO (upsert)',
          'INSERT OVERWRITE',
          'COPY GRANTS',
          'INSERT ALL / INSERT FIRST',
        ],
      },
    ],
  },
  {
    id: 'sf-ch6-cache-storage',
    track: 'snowflake',
    numberLabel: 'Lesson 6',
    title: 'Caching, Micro-Partitions & Clustering',
    tagline: 'Unlock sub-second queries with Snowflake’s 3-layer cache, immutable micro-partitions, and smart clustering keys.',
    summary:
      'Trace how queries hit the 24-hour Result Cache, local SSD Warehouse Cache, or remote Cloud Storage; understand 50–500 MB columnar micro-partitions and min/max pruning; and know when to define—or avoid—clustering keys.',
    topics: [
      {
        id: 'sf-3layer-cache',
        title: 'The 3-Layer Caching Hierarchy',
        subtitle: '24-hour Result Cache vs. Local SSD Warehouse Cache vs. Remote Cloud Storage',
        readTimeMinutes: 7,
        visualId: 'sf-cache',
        storyHook:
          'Monday morning at 9 AM, 40 ByteBite managers opened the exact same Weekly Revenue dashboard. The first query took 6 seconds and burned compute credits. The other 39 loaded in 80 milliseconds—with **zero** warehouse compute billed! Snowflake’s 3-layer caching hierarchy did all the heavy lifting.',
        sections: [
          {
            heading: 'Layer 1: Query Result Cache (Cloud Services, 24 Hours)',
            body: [
              'Every time a query completes, Snowflake caches the exact final result set in the Cloud Services layer for **24 hours** (resetting up to 31 days max if reused). If another user—even on a different warehouse—runs the exact same SQL string AND the underlying table data hasn’t changed AND they have the required privileges, Snowflake serves the answer **instantly with zero warehouse compute**.',
              'The Result Cache is invalidated automatically whenever underlying rows change (INSERT/UPDATE/DELETE) or if the query uses non-deterministic functions like `CURRENT_TIMESTAMP()` or `RANDOM()`.',
            ],
            tablePreview: {
              title: 'Snowflake’s 3-Layer Cache Hierarchy',
              columns: ['Cache Layer', 'Where It Lives', 'Lifetime', 'Compute Credits?', 'Shared Across Warehouses?'],
              rows: [
                ['Result Cache', 'Cloud Services', '24 hours (max 31d)', 'No (FREE!)', 'Yes (account-wide)'],
                ['Warehouse (SSD) Cache', 'Local NVMe SSD', 'Until WH suspends', 'Yes (WH running)', 'No (per warehouse)'],
                ['Metadata Cache', 'Cloud Services', 'Continuous', 'No (usually free)', 'Yes (account-wide)'],
                ['Remote Storage', 'S3 / ADLS / GCS', 'Persistent', 'Yes (slowest scan)', 'Yes (shared data)'],
              ],
              caption: 'Hit Result Cache first, warm SSD Cache second, and prune remote micro-partitions third.',
            },
          },
          {
            heading: 'Layer 2: Local SSD Warehouse Cache (Data Cache)',
            body: [
              'When a Virtual Warehouse reads micro-partitions from remote S3/ADLS storage, it caches the raw decompressed columnar blocks on the warehouse nodes’ fast **local NVMe SSDs**. Subsequent queries against different columns or slightly different WHERE clauses reuse those warm SSD blocks instead of re-fetching from S3.',
              'Suspending the warehouse **wipes the local SSD cache completely**. That is why BI warehouses serving dashboards every 2–3 minutes often set `AUTO_SUSPEND = 300` (5 minutes) instead of 60 seconds.',
            ],
            codeBlocks: [
              {
                title: 'Disable Result Cache temporarily during performance benchmarks',
                language: 'sql',
                code: `-- Turn off Result Cache to test true Warehouse / SSD performance
ALTER SESSION SET USE_CACHED_RESULT = FALSE;

SELECT delivery_city, SUM(total_amount) AS rev
FROM ANALYTICS.ORDERS
WHERE ordered_at >= '2025-05-01'
GROUP BY delivery_city;

-- Re-enable after benchmarking!
ALTER SESSION SET USE_CACHED_RESULT = TRUE;`,
                expectedOutput: `status
----------------------------------
Statement executed successfully.`,
              },
            ],
          },
          {
            heading: 'Layer 3: Metadata Cache (Instant Zero-Compute Queries)',
            body: [
              'Snowflake’s Cloud Services layer tracks min/max values, row counts, and NULL counts for every micro-partition. That lets `SELECT COUNT(*)`, `MIN(ordered_at)`, and `MAX(ordered_at)` finish instantly straight from metadata—without even spinning up a suspended Virtual Warehouse!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Benchmark Both Cold and Warm Runs',
              text: 'When tuning a slow ByteBite query, run ALTER SESSION SET USE_CACHED_RESULT = FALSE first. Otherwise, your second test run will return in 0.1s from the Result Cache and trick you into thinking your optimization worked!',
            },
          },
        ],
        exercise: {
          prompt: 'Which Snowflake cache is cleared immediately whenever a Virtual Warehouse auto-suspends?',
          options: [
            'Query Result Cache (24h)',
            'Metadata Cache',
            'Local SSD Warehouse Cache',
            'Remote S3 Storage',
          ],
          answer: 'Local SSD Warehouse Cache',
          explanation:
            'When a Virtual Warehouse suspends, its compute nodes are released and the ephemeral local NVMe SSD cache is wiped. The 24-hour Result Cache and Metadata Cache live in Cloud Services and survive suspension.',
        },
        toolbox: [
          'Result Cache (24h, free)',
          'Local SSD Warehouse Cache',
          'Metadata Cache (COUNT/MIN/MAX)',
          'USE_CACHED_RESULT = FALSE',
        ],
      },
      {
        id: 'sf-micro-partitions',
        title: 'Micro-Partitions & Metadata Pruning',
        subtitle: '50–500 MB immutable compressed columnar storage and min/max pruning',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s `ORDERS` table has 6 billion rows (4 TB uncompressed), yet a query filtering for `ordered_at = \'2025-05-14\'` scans less than 0.2% of the table and finishes in under a second—without a single manually created index! The secret is automatic micro-partition pruning.',
        sections: [
          {
            heading: 'What Is a Micro-Partition?',
            body: [
              'Every Snowflake table is automatically divided into contiguous units of storage called **micro-partitions**, each holding **50 MB to 500 MB of uncompressed data** (much smaller once compressed and stored column-by-column in cloud storage). Micro-partitions are **immutable**—when you UPDATE a single row, Snowflake writes a brand-new micro-partition containing the updated data and flips metadata pointers to it.',
              'For every micro-partition, the Cloud Services layer stores rich metadata: the exact **min and max value** of every column, the count of distinct values, NULL counts, and byte sizes.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'No Traditional Indexes Needed',
              text: 'Snowflake doesn’t use B-Tree indexes on standard warehouse tables. Instead, the optimizer checks min/max metadata ranges for every micro-partition and completely skips (prunes) partitions whose range cannot possibly match your WHERE clause.',
            },
          },
          {
            heading: 'Writing Pruning-Friendly SQL Predicates',
            body: [
              'Pruning works best on clean, raw column comparisons (`WHERE ordered_at >= \'2025-05-01\'`). Wrapping the column inside a function (like `WHERE YEAR(ordered_at) = 2025` or `DATE_TRUNC(\'day\', ordered_at) = ...`) can prevent Snowflake from effectively pruning micro-partitions, forcing a much larger scan!',
            ],
            codeBlocks: [
              {
                title: 'Pruning-friendly range predicate vs. function-wrapped predicate',
                language: 'sql',
                code: `-- BAD: Wrapping column in function can defeat min/max pruning
SELECT COUNT(*) FROM ANALYTICS.ORDERS
WHERE TO_CHAR(ordered_at, 'YYYY-MM') = '2025-05';

-- GOOD: Direct range filter lets Snowflake prune 98%+ of micro-partitions
SELECT COUNT(*) FROM ANALYTICS.ORDERS
WHERE ordered_at >= '2025-05-01'
  AND ordered_at <  '2025-06-01';`,
                expectedOutput: `COUNT(*)
--------
 4812940`,
              },
            ],
          },
          {
            heading: 'Checking Pruning Efficiency in the Query Profile',
            body: [
              'Open any completed query in Snowsight’s **Query Profile** and inspect `Partitions scanned` vs. `Partitions total`. If your query filters for one single day of ByteBite orders but reads `950 / 1000` partitions, your table is poorly clustered on `ordered_at`—and that is your signal to investigate clustering keys.',
            ],
            codeBlocks: [
              {
                title: 'Inspect pruning stats from QUERY_HISTORY',
                language: 'sql',
                code: `SELECT
    QUERY_ID,
    PARTITIONS_SCANNED,
    PARTITIONS_TOTAL,
    ROUND(DIV0(PARTITIONS_SCANNED, PARTITIONS_TOTAL) * 100, 1) AS pct_scanned,
    TOTAL_ELAPSED_TIME / 1000 AS elapsed_sec
FROM SNOWFLAKE.ACCOUNT_USAGE.QUERY_HISTORY
WHERE QUERY_TEXT ILIKE '%ANALYTICS.ORDERS%'
  AND START_TIME >= DATEADD(hour, -4, CURRENT_TIMESTAMP())
ORDER BY START_TIME DESC
LIMIT 5;`,
                expectedOutput: `QUERY_ID | PARTITIONS_SCANNED | PARTITIONS_TOTAL | PCT_SCANNED | ELAPSED_SEC
---------+--------------------+------------------+-------------+------------
01b4e2.. |                 12 |             4820 |         0.2 |        0.84`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which metadata property does Snowflake use at query compile time to skip (prune) irrelevant micro-partitions without reading them from cloud storage?',
          options: [
            'B-Tree index pointers inside each warehouse node',
            'Per-micro-partition min/max column values stored in Cloud Services metadata',
            'Full row-level hashes stored in S3 object tags',
            'Primary key constraints',
          ],
          answer: 'Per-micro-partition min/max column values stored in Cloud Services metadata',
          explanation:
            'Cloud Services records min/max ranges (and distinct/NULL counts) for every column in every immutable 50–500 MB micro-partition, enabling instant pruning before scanning storage.',
        },
        toolbox: [
          '50–500 MB micro-partitions',
          'Immutable columnar storage',
          'Min/max metadata pruning',
          'Partitions scanned vs. total',
        ],
      },
      {
        id: 'sf-clustering-keys',
        title: 'Natural Clustering, Clustering Keys & Over-Clustering',
        subtitle: 'CLUSTER BY, SYSTEM$CLUSTERING_INFORMATION, and when NOT to cluster',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s `ORDERS` table naturally arrived sorted by `ordered_at`, so date filters were blazing fast. Then a backfill re-wrote two years of records out of order, and analysts started filtering by `restaurant_id` too. Now 1-day queries scan half the table—time to inspect clustering health.',
        sections: [
          {
            heading: 'Natural Clustering vs. Explicit Clustering Keys',
            body: [
              'Most append-only tables are **naturally clustered** by ingestion time: Monday’s rows sit in Monday’s micro-partitions, Tuesday’s in Tuesday’s. Over time, frequent updates, deletes, or out-of-order backfills overlap those ranges and degrade pruning.',
              'Defining an explicit **clustering key** (`CLUSTER BY (col1, col2)`) enables Snowflake’s background **Automatic Clustering** service (serverless compute!) to continuously sort and reorganize micro-partitions so rows with similar key values live together.',
            ],
            codeBlocks: [
              {
                title: 'Inspect clustering depth and add a smart clustering key',
                language: 'sql',
                code: `-- Check how well ORDERS is currently clustered on (ordered_date, restaurant_id)
SELECT SYSTEM$CLUSTERING_INFORMATION(
    'ANALYTICS.ORDERS',
    '(TO_DATE(ordered_at), restaurant_id)'
);

-- Add clustering key (put lower-cardinality column FIRST!)
ALTER TABLE ANALYTICS.ORDERS
CLUSTER BY (TO_DATE(ordered_at), restaurant_id);`,
                expectedOutput: `SYSTEM$CLUSTERING_INFORMATION
--------------------------------------------------------------------------
{"cluster_by_keys":"LINEAR(TO_DATE(ordered_at), restaurant_id)",
 "total_partition_count":4820,
 "average_overlaps":1.42,
 "average_depth":2.05}`,
              },
            ],
          },
          {
            heading: 'Reading SYSTEM$CLUSTERING_INFORMATION',
            body: [
              'Pay close attention to `average_depth` and `average_overlaps`. An `average_depth` of **1** means perfectly clustered with zero overlap between micro-partition ranges. A depth of **200+** means a single date value is smeared across hundreds of micro-partitions, hurting query pruning significantly.',
              'When using a multi-column clustering key, place the **lower-cardinality column first** (for example, `TO_DATE(ordered_at)` with ~1,000 values before `order_id` with billions). Never cluster directly on a high-cardinality timestamp down to the millisecond—truncate to `TO_DATE()` first!',
            ],
          },
          {
            heading: 'When NOT to Over-Cluster (Cost Trap!)',
            body: [
              'Automatic Clustering burns serverless credits every time data changes! Small tables (under **1 TB**) almost never need explicit clustering keys because Snowflake scans them in seconds anyway. Save clustering keys strictly for multi-terabyte tables that suffer poor pruning on critical, frequent query filters.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Avoid Clustering Small or High-Churn Tables',
              text: 'Adding a clustering key to a 50 GB table—or a table rewritten constantly every 5 minutes—can cost MORE in background Automatic Clustering credits than it ever saves on SELECT queries. Measure first with SYSTEM$CLUSTERING_INFORMATION!',
            },
            tablePreview: {
              title: 'Decision Guide: Should ByteBite Add a Clustering Key?',
              columns: ['Scenario', 'Recommended Action', 'Why'],
              rows: [
                ['Table < 1 TB, fast queries', 'Do NOT cluster', 'Full/partial scan is already cheap'],
                ['Multi-TB, append-only by date', 'Rely on natural clustering', 'Already sorted by ingestion time'],
                ['Multi-TB, heavy WHERE on city/tenant', 'CLUSTER BY (city)', 'Fixes poor pruning on frequent filter'],
                ['Column is millisecond TIMESTAMP', 'CLUSTER BY (TO_DATE(ts))', 'Prevents high-cardinality reclustering churn'],
              ],
              caption: 'Good clustering keys balance faster query pruning against background Automatic Clustering cost.',
            },
          },
        ],
        exercise: {
          prompt: 'Which column expression makes the best clustering key for a 5 TB `ORDERS` table queried frequently by calendar day and restaurant?',
          options: [
            'CLUSTER BY (order_id)',
            'CLUSTER BY (ordered_at_millisecond, order_id)',
            'CLUSTER BY (TO_DATE(ordered_at), restaurant_id)',
            'CLUSTER BY (customer_email, notes)',
          ],
          answer: 'CLUSTER BY (TO_DATE(ordered_at), restaurant_id)',
          explanation:
            'Cluster keys should be low-to-medium cardinality columns frequently used in WHERE filters, ordered from lower to higher cardinality. Truncating timestamps with TO_DATE() avoids expensive over-clustering.',
        },
        toolbox: [
          'CLUSTER BY (col1, col2)',
          'SYSTEM$CLUSTERING_INFORMATION',
          'average_depth & overlaps',
          'TO_DATE() vs raw timestamp',
        ],
      },
    ],
  },
];
