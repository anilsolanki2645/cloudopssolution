import type { Chapter } from '../../types/curriculum';

export const awsPart2Chapters: Chapter[] = [
  {
    id: 'aws-ch7-analytics-bi',
    track: 'aws',
    numberLabel: 'Lesson 7',
    title: 'Warehousing, Querying & BI',
    tagline: 'Query S3 directly, model a cloud warehouse, and ship executive dashboards.',
    summary:
      'Turn curated ByteBite Parquet tables into answers using Amazon Athena, Amazon Redshift with Spectrum, and Amazon QuickSight with SPICE and Row-Level Security.',
    topics: [
      {
        id: 'aws-athena-serverless',
        title: 'Amazon Athena: Serverless SQL on S3',
        subtitle: 'Partitioning, Partition Projection, and Cutting TB-Scanned Costs',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite finance asks for last night’s net delivery revenue by city, spinning up a cluster just to scan 40 GB of Parquet wastes both time and money. Amazon Athena runs standard Trino/Presto SQL directly against S3 with zero servers to manage.',
        sections: [
          {
            heading: 'Columnar Storage and Pay-Per-Byte Pricing',
            body: [
              'Athena charges per terabyte scanned from S3 (typically $5 per TB), rounding each query up to a 10 MB minimum. Because CSV and JSON are row-oriented and uncompressed, a simple `SELECT SUM(total_amount)` forces Athena to read every single column of every file in `s3://bytebite-raw-data/orders/`.',
              'Converting those logs into Snappy-compressed Parquet or ORC in `s3://bytebite-curated-data/orders/` shrinks storage by 70–90% and lets Athena read only the columns listed in your query. Combining columnar formats with partition pruning is the single highest-leverage optimization in serverless analytics.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of S3 Like a Library Without an Index',
              text: 'Parquet tells Athena which columns to open; partitioning tells Athena which folders to skip. Always put your partition keys (`dt`, `region`) in the `WHERE` clause so the engine ignores unrelated S3 prefixes.',
            },
            tablePreview: {
              title: 'ByteBite 1-Year Orders Query Cost (Same SQL)',
              columns: ['Storage Layout', 'Data Scanned', 'Approx. Cost / Query', 'Runtime'],
              rows: [
                ['Raw CSV (unpartitioned)', '1,200 GB', '$6.00', '48 s'],
                ['Gzip JSON (unpartitioned)', '410 GB', '$2.05', '29 s'],
                ['Parquet Snappy (unpartitioned)', '85 GB', '$0.43', '7 s'],
                ['Parquet + date partition filter', '0.4 GB', '$0.002', '1.4 s'],
              ],
              caption: 'Filtering on `dt` and selecting only needed columns cuts query cost by over 99%.',
            },
          },
          {
            heading: 'Registering Partitions: MSCK REPAIR vs Partition Projection',
            body: [
              'When a Glue job writes Hive-style folders like `s3://bytebite-curated-data/orders/dt=2026-12-01/`, Athena will not see new dates until the AWS Glue Data Catalog knows those partitions exist. For small tables, running `MSCK REPAIR TABLE bytebite_curated.orders;` scans S3 and registers missing folders—but on tables with tens of thousands of hourly partitions, `MSCK REPAIR` slows down or times out.',
              'Partition Projection solves this completely by describing your partition pattern inside table properties. Instead of querying the Glue Catalog API for every partition, Athena computes the exact S3 paths mathematically in memory, eliminating metadata bottlenecks for high-velocity ByteBite pipelines.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Small Files Kill Athena Performance',
              text: 'Streaming writes that drop thousands of 2 KB Parquet files per hour force Athena to spend most of its time listing and opening S3 objects. Compact small files to 128 MB–512 MB chunks during your curated ETL step.',
            },
            codeBlocks: [
              {
                title: 'Athena External Table with Partition Projection',
                language: 'sql',
                code: `CREATE EXTERNAL TABLE bytebite_curated.orders (
  order_id      string,
  customer_id   string,
  restaurant_id string,
  status        string,
  total_amount  decimal(10, 2)
)
PARTITIONED BY (dt string)
STORED AS PARQUET
LOCATION 's3://bytebite-curated-data/orders/'
TBLPROPERTIES (
  'projection.enabled' = 'true',
  'projection.dt.type' = 'date',
  'projection.dt.range' = '2025-01-01,NOW',
  'projection.dt.format' = 'yyyy-MM-dd',
  'projection.dt.interval' = '1',
  'projection.dt.interval.unit' = 'DAYS',
  'storage.location.template' = 's3://bytebite-curated-data/orders/dt=\${dt}/'
);

SELECT dt, COUNT(*) AS orders, SUM(total_amount) AS gmv
FROM bytebite_curated.orders
WHERE dt BETWEEN '2026-12-01' AND '2026-12-07'
  AND status = 'DELIVERED'
GROUP BY dt
ORDER BY dt;`,
                expectedOutput: `dt         | orders | gmv
2026-12-01 | 48210  | 1142980.40
2026-12-02 | 49105  | 1168412.15
...
(Data scanned: 184.2 MB | Run time: 1.62 sec)`,
              },
            ],
          },
          {
            heading: 'Workgroups, Data Limits, and CTAS',
            body: [
              'In production, assign analysts and BI tools to separate Athena Workgroups. Workgroups isolate query result S3 buckets, publish per-team metrics to CloudWatch, and enforce hard per-query scan limits (for example, abort any accidental full-table scan above 50 GB).',
              'Use `CREATE TABLE AS SELECT (CTAS)` when you need to materialize a joined summary or convert raw ByteBite JSON into partitioned Parquet without writing Spark code. For ongoing updates and deletes, create Apache Iceberg tables in Athena so ACID merges work natively on S3.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Quick Hygiene Check',
              text: 'Always use `LIMIT` only for display—it does not reduce bytes scanned unless combined with partition pruning or columnar projection. Pair Workgroup scan limits with AWS Cost Explorer alerts.',
            },
            codeBlocks: [
              {
                title: 'Convert Raw JSON into Partitioned Parquet with CTAS',
                language: 'sql',
                code: `CREATE TABLE bytebite_curated.daily_menu_sales
WITH (
  format = 'PARQUET',
  parquet_compression = 'SNAPPY',
  partitioned_by = ARRAY['dt'],
  external_location = 's3://bytebite-curated-data/daily_menu_sales/'
) AS
SELECT restaurant_id, item_id, SUM(qty) AS units_sold, dt
FROM bytebite_raw.order_items
GROUP BY restaurant_id, item_id, dt;`,
                expectedOutput: `Query successful. 1,420,884 rows written to s3://bytebite-curated-data/daily_menu_sales/ (Snappy Parquet).`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'A ByteBite analyst runs a query on an unpartitioned 2 TB Parquet table, adding `LIMIT 10`. Why did the Athena bill jump unexpectedly?',
          options: [
            'Athena ignores LIMIT for billing and must scan columns in all files when no partition filter exists.',
            'LIMIT 10 triggers an automatic MSCK REPAIR TABLE command.',
            'Parquet files cannot be queried with LIMIT clauses.',
            'Athena charges per row returned instead of per byte scanned.',
          ],
          answer: 'Athena ignores LIMIT for billing and must scan columns in all files when no partition filter exists.',
          explanation:
            'Athena bills based on compressed bytes read from S3. Without partition pruning, `LIMIT` still reads file footers and potentially large portions of the dataset, whereas Workgroup scan caps prevent runaway queries.',
        },
        toolbox: ['Amazon Athena', 'Parquet / Snappy', 'Partition Projection', 'MSCK REPAIR TABLE', 'Workgroups', 'CTAS'],
      },
      {
        id: 'aws-redshift-spectrum',
        title: 'Amazon Redshift & Redshift Spectrum',
        subtitle: 'Provisioned vs Serverless, DISTKEY/SORTKEY, COPY, and S3 Federation',
        readTimeMinutes: 8,
        storyHook:
          'When ByteBite’s executive dashboards need sub-second joins across orders, customers, and menu catalogs for hundreds of concurrent stakeholders, Athena’s cold scan latency starts to show. Amazon Redshift brings massively parallel processing (MPP) warehousing while keeping cold history in S3 via Redshift Spectrum.',
        sections: [
          {
            heading: 'Provisioned Clusters vs Redshift Serverless',
            body: [
              'Redshift stores data across compute nodes sliced into parallel storage units. With **Provisioned** clusters (RA3 nodes with Managed Storage), you pick exact node counts and types, benefit from Reserved Instance discounts, and tune predictable 24/7 workloads. Storage scales independently in S3 behind the RA3 cache.',
              '**Redshift Serverless** removes cluster sizing entirely: you configure a namespace (storage/schemas) and a workgroup with base Redshift Processing Units (RPUs). Compute scales up automatically during ByteBite’s Friday dinner analytics surge and pauses to zero cost when idle—ideal for spiky, ad-hoc, or dev/test environments.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'RA3 + Serverless Both Separate Compute and Storage',
              text: 'You no longer have to buy extra CPU just to hold more historical ByteBite orders. Keep hot 12–24 months in Redshift managed storage and federate older archives in S3 with Spectrum.',
            },
            tablePreview: {
              title: 'Choosing Between Redshift Provisioned and Serverless',
              columns: ['Dimension', 'Provisioned (RA3)', 'Redshift Serverless'],
              rows: [
                ['Scaling model', 'Manual / elastic resize', 'Automatic RPU scaling + auto-pause'],
                ['Cost model', 'Per node-hour (+ Managed Storage)', 'Per RPU-second (60s min) + storage'],
                ['Best fit', 'Steady 24/7 BI & strict SLAs', 'Variable, spiky, dev/test, new teams'],
                ['Admin effort', 'Choose node type & maintenance window', 'Set base/max RPUs and budget limits'],
              ],
            },
          },
          {
            heading: 'Physical Design: DISTKEY, SORTKEY, and Bulk COPY',
            body: [
              'In an MPP warehouse, shuffling millions of rows over the network during a join is the enemy of speed. Setting `DISTKEY(customer_id)` on both `orders` and `customers` co-locates matching rows on the exact same slice so joins happen locally. Use `DISTSTYLE ALL` for small dimension tables like `menu_categories` or `cities` so every node keeps a full copy.',
              'A `COMPOUND SORTKEY(order_date, region)` orders rows physically on disk and builds zone maps (min/max metadata per 1 MB block). Redshift skips blocks outside your `WHERE` range automatically. To ingest data from S3, always use the parallel `COPY` command instead of row-by-row `INSERT` statements.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for Data Skew',
              text: 'Never choose a low-cardinality column (like `order_status` or `is_active`) or a column with heavy nulls as a `DISTKEY`. One slice will hold 80% of the data and bottleneck every query.',
            },
            codeBlocks: [
              {
                title: 'Create Optimized Orders Table and Parallel COPY from S3',
                language: 'sql',
                code: `CREATE TABLE dw.orders (
  order_id     VARCHAR(36)    NOT NULL,
  customer_id  VARCHAR(36)    NOT NULL,
  order_date   DATE           NOT NULL,
  region       VARCHAR(16)    NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL
)
DISTSTYLE KEY
DISTKEY (customer_id)
COMPOUND SORTKEY (order_date, region);

COPY dw.orders
FROM 's3://bytebite-curated-data/orders/dt=2026-12-07/'
IAM_ROLE 'arn:aws:iam::123456789012:role/ByteBiteRedshiftCopyRole'
FORMAT AS PARQUET;`,
                expectedOutput: `INFO: Load into table 'orders' completed, 51,420 record(s) loaded successfully.`,
              },
            ],
          },
          {
            heading: 'Querying Cold Data Lakes with Redshift Spectrum',
            body: [
              'Redshift Spectrum lets your warehouse query external Parquet/ORC/CSV files directly in `s3://bytebite-curated-data/` without loading them into internal tables. You simply register the AWS Glue Data Catalog database as an external schema, and join hot `dw.orders` with multi-year cold `lake.orders_archive` in a single SQL statement.',
              'Under the hood, AWS spins up a shared pool of Spectrum worker nodes to scan, filter, and aggregate S3 files before returning only the compact result set to your Redshift cluster. Like Athena, Spectrum charges per terabyte scanned from S3, so keeping data partitioned and columnar applies equally here.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'One Query Engine Over Hot + Cold Data',
              text: 'Use Redshift internal tables for the 12 months your executives slice every morning, and Spectrum for 5-year regulatory or seasonal comparisons without doubling storage costs.',
            },
            codeBlocks: [
              {
                title: 'Register Glue Catalog and Join Hot DW with S3 Archive',
                language: 'sql',
                code: `CREATE EXTERNAL SCHEMA lake
FROM DATA CATALOG
DATABASE 'bytebite_curated'
IAM_ROLE 'arn:aws:iam::123456789012:role/ByteBiteSpectrumRole'
CREATE EXTERNAL DATABASE IF NOT EXISTS;

SELECT d.region, COUNT(*) AS total_orders
FROM (
  SELECT order_id, region FROM dw.orders
  UNION ALL
  SELECT order_id, region FROM lake.orders_archive WHERE dt < '2025-01-01'
) d
GROUP BY d.region;`,
                expectedOutput: `region | total_orders
us-east| 14820112
us-west| 9412880`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite’s `orders` table (2 billion rows) is joined frequently with `customers` (10 million rows) on `customer_id`, and filtered by `order_date`. What is the best distribution and sort key strategy?',
          options: [
            'DISTKEY(customer_id) on both tables and SORTKEY(order_date) on orders',
            'DISTSTYLE ALL on orders and DISTKEY(order_date) on customers',
            'DISTKEY(order_status) on both tables and no sort key',
            'Row-by-row INSERT into orders with default distribution',
          ],
          answer: 'DISTKEY(customer_id) on both tables and SORTKEY(order_date) on orders',
          explanation:
            'Co-locating `orders` and `customers` on `customer_id` eliminates network shuffles during joins, and sorting `orders` by `order_date` allows zone maps to skip irrelevant 1 MB blocks.',
        },
        toolbox: ['Redshift Provisioned', 'Redshift Serverless', 'DISTKEY / SORTKEY', 'COPY Command', 'Redshift Spectrum', 'Zone Maps'],
      },
      {
        id: 'aws-quicksight-bi',
        title: 'Amazon QuickSight: Serverless BI & SPICE',
        subtitle: 'In-Memory Dashboards, Row-Level Security, and QuickSight Q',
        readTimeMinutes: 6,
        storyHook:
          'Regional managers at ByteBite want live order heatmaps on their laptops—and each manager should only see their own city’s restaurants. Amazon QuickSight connects directly to Athena and Redshift, serves thousands of concurrent viewers without per-server costs, and answers plain-English questions via Q.',
        sections: [
          {
            heading: 'SPICE In-Memory Engine vs Direct Query',
            body: [
              'QuickSight supports two data modes: **Direct Query**, which sends live SQL to Athena or Redshift every time a user opens a dashboard, and **SPICE** (Super-fast, Parallel, In-memory Calculation Engine), which imports datasets into columnar RAM snapshots.',
              'SPICE shields your warehouse from dashboard refresh storms and keeps filter clicks under one second even for hundreds of viewers. Schedule incremental SPICE refreshes every 15 minutes or hourly for ByteBite’s daily ops dashboard, and reserve Direct Query for truly real-time operational views.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of SPICE as a High-Speed BI Cache',
              text: 'If 200 store managers open the same dashboard at 9:00 AM, Direct Query runs 200 SQL queries on Redshift or Athena. SPICE absorbs all 200 views with zero extra warehouse load.',
            },
            tablePreview: {
              title: 'QuickSight Data Modes Compared',
              columns: ['Feature', 'SPICE (In-Memory)', 'Direct Query'],
              rows: [
                ['Dashboard speed', 'Sub-second (cached columnar)', 'Depends on Athena/Redshift latency'],
                ['Warehouse load', 'Only during scheduled refresh', 'Every user interaction runs SQL'],
                ['Freshness', 'Scheduled (e.g., 15 min / daily)', 'Real-time / up to the second'],
                ['Best for', 'Executive & regional BI at scale', 'Live monitoring & huge detail tables'],
              ],
            },
          },
          {
            heading: 'Row-Level Security (RLS) for Multi-Tenant Dashboards',
            body: [
              'Instead of building 25 separate dashboards for 25 ByteBite city managers, build one master dashboard and attach a **Row-Level Security (RLS)** rules dataset. The rules table maps each QuickSight `UserName` or `GroupName` to the allowed `region` or `restaurant_id` values.',
              'When a manager logs in, QuickSight injects the RLS filter automatically before rendering any chart, KPI, or CSV export. Even if a user shares a link or embeds the visual in ByteBite’s partner portal, they can never view another region’s orders.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Missing Users See Zero Rows by Default',
              text: 'Once an RLS dataset is attached, any user or group not listed in the rules table is blocked from seeing data (unless explicitly granted wildcard access). Always test with a non-admin Reader account.',
            },
            codeBlocks: [
              {
                title: 'Sample RLS Rules CSV Stored in S3 for QuickSight',
                language: 'text',
                code: `UserName,GroupName,region
maya.patel,EastManagers,us-east
liam.chen,WestManagers,us-west
ops.exec,,us-east
ops.exec,,us-west`,
                expectedOutput: `RLS applied: maya.patel sees only us-east; ops.exec sees both us-east and us-west.`,
              },
            ],
          },
          {
            heading: 'Natural-Language BI with Amazon Q in QuickSight',
            body: [
              'Executive stakeholders constantly ask follow-up questions that aren’t on the dashboard: “What were top 5 late-night menu items in Austin last weekend?” Amazon Q in QuickSight lets you expose curated **Topics** (friendly synonyms, calculated fields, and date defaults) over your SPICE dataset.',
              'Users type questions in plain English and immediately receive verified charts, executive summaries, and multi-visual data stories—turning ad-hoc Slack requests to the data team into self-service insights.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Curate Business Synonyms First',
              text: 'Map technical columns like `gmv_net_amt` to friendly terms such as “net revenue”, “sales”, and “bookings” inside your QuickSight Q Topic so non-technical leaders get accurate answers on the first try.',
            },
            codeBlocks: [
              {
                title: 'Trigger a SPICE Dataset Refresh via AWS CLI',
                language: 'bash',
                code: `aws quicksight create-ingestion \\
  --aws-account-id 123456789012 \\
  --data-set-id bytebite-orders-curated \\
  --ingestion-id refresh-2026-12-07-0600`,
                expectedOutput: `{
  "Status": 201,
  "IngestionStatus": "INITIALIZED",
  "IngestionId": "refresh-2026-12-07-0600"
}`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite has 400 restaurant franchise owners who all view the same QuickSight dashboard every morning, and each owner must only see their own `restaurant_id`. Which combination solves performance and security best?',
          options: [
            'SPICE dataset with scheduled refresh + Row-Level Security (RLS) rules dataset',
            'Direct Query to unpartitioned S3 CSV files + 400 cloned dashboards',
            'Athena full table scans per click + IAM admin access',
            'Public anonymous link with manual filter dropdowns',
          ],
          answer: 'SPICE dataset with scheduled refresh + Row-Level Security (RLS) rules dataset',
          explanation:
            'SPICE absorbs concurrent viewer traffic without overloading the warehouse, and RLS enforces strict per-owner data isolation on a single shared dashboard.',
        },
        toolbox: ['Amazon QuickSight', 'SPICE', 'Row-Level Security (RLS)', 'Direct Query', 'QuickSight Q', 'Dashboards'],
      },
    ],
  },
  {
    id: 'aws-ch8-orchestration',
    track: 'aws',
    numberLabel: 'Lesson 8',
    title: 'Orchestration & Messaging',
    tagline: 'Coordinate reliable ETL workflows and decouple event-driven pipelines.',
    summary:
      'Orchestrate ByteBite pipelines with AWS Step Functions and Amazon MWAA (Airflow), and decouple producers from consumers using EventBridge, SQS, and SNS.',
    topics: [
      {
        id: 'aws-step-functions',
        title: 'AWS Step Functions: Serverless State Machines',
        subtitle: 'Standard vs Express Workflows, Retry/Catch, and Map State',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite’s nightly pipeline runs—validate raw S3 drops, trigger Glue ETL, refresh Redshift, update QuickSight, and alert Slack on failure—gluing it together with fragile cron scripts guarantees silent failures. AWS Step Functions models the entire workflow as a visual state machine.',
        sections: [
          {
            heading: 'Standard vs Express Workflows',
            body: [
              'Step Functions offers two workflow types. **Standard** workflows run up to one year, guarantee **exactly-once** execution, and maintain full visual execution history in the console—ideal for ByteBite’s daily ETL, ML training, and billing reconciliation jobs.',
              '**Express** workflows run up to five minutes, support over 100,000 events per second, guarantee **at-least-once** (synchronous or asynchronous) execution, and cost far less at massive volume—perfect for real-time order enrichment or streaming micro-batches.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use Direct AWS SDK Integrations',
              text: 'Step Functions can start Glue jobs, run Athena queries, send SNS messages, and write DynamoDB items natively—no wrapper Lambda function required just to call an AWS API.',
            },
            tablePreview: {
              title: 'Step Functions Standard vs Express',
              columns: ['Feature', 'Standard Workflow', 'Express Workflow'],
              rows: [
                ['Max duration', '1 year', '5 minutes'],
                ['Execution semantics', 'Exactly-once', 'At-least-once (async) / at-most-once (sync)'],
                ['Pricing', 'Per state transition', 'Per execution count & duration'],
                ['Best ByteBite use case', 'Nightly Glue → Athena → QuickSight ETL', 'High-volume order validation events'],
              ],
            },
          },
          {
            heading: 'Resilience with Retry, Catch, and Wait',
            body: [
              'Network blips and temporary API throttling happen in every cloud pipeline. Instead of crashing immediately, every Task state in Amazon States Language (ASL) accepts a `Retry` block with exponential backoff (`BackoffRate`, `MaxAttempts`) for transient errors like `States.Timeout` or `Glue.ConcurrentRunsExceededException`.',
              'Pair `Retry` with a `Catch` block to route unrecoverable errors cleanly to a `FailureNotifier` state (sending an SNS alert or writing to a DynamoDB audit log) so on-call engineers know the exact failed step and input payload immediately.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Retry Non-Idempotent Writes Blindly',
              text: 'If a task appends rows directly to a database without a deduplication key, retrying after a timeout can double-count orders. Make downstream tasks idempotent first.',
            },
            codeBlocks: [
              {
                title: 'ASL Snippet: Glue ETL Task with Retry & Catch',
                language: 'text',
                code: `{
  "StartAt": "RunOrdersGlueJob",
  "States": {
    "RunOrdersGlueJob": {
      "Type": "Task",
      "Resource": "arn:aws:states:::glue:startJobRun.sync",
      "Parameters": {
        "JobName": "bytebite-orders-curated-etl"
      },
      "Retry": [
        {
          "ErrorEquals": ["Glue.ConcurrentRunsExceededException", "States.Timeout"],
          "IntervalSeconds": 30,
          "MaxAttempts": 3,
          "BackoffRate": 2.0
        }
      ],
      "Catch": [
        {
          "ErrorEquals": ["States.ALL"],
          "Next": "AlertDataOps"
        }
      ],
      "End": true
    },
    "AlertDataOps": {
      "Type": "Task",
      "Resource": "arn:aws:states:::sns:publish",
      "Parameters": {
        "TopicArn": "arn:aws:sns:us-east-1:123456789012:bytebite-etl-alerts",
        "Message.$": "States.Format('Glue ETL failed: {}', $.Error)"
      },
      "End": true
    }
  }
}`,
                expectedOutput: `Execution SUCCEEDED: RunOrdersGlueJob completed in 4m 18s (retry count: 1).`,
              },
            ],
          },
          {
            heading: 'Parallelism at Scale with Map State',
            body: [
              'When ByteBite needs to backfill 90 days of regional Parquet files simultaneously, a **Map state** iterates over an array of inputs (`dates` or S3 CSV rows in **Distributed Map** mode) and launches thousands of concurrent child executions.',
              'Set `MaxConcurrency` to protect downstream databases or stay within Glue DPU quotas. Distributed Map can even read an S3 inventory manifest containing millions of objects and fan out processing automatically without hitting payload size limits.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use MaxConcurrency as a Safety Brake',
              text: 'If your Redshift cluster has 15 concurrent query slots, setting `MaxConcurrency: 10` inside a Map state prevents your backfill from starving executive dashboards.',
            },
            codeBlocks: [
              {
                title: 'Start a State Machine Execution via CLI',
                language: 'bash',
                code: `aws stepfunctions start-execution \\
  --state-machine-arn arn:aws:states:us-east-1:123456789012:stateMachine:ByteBiteNightlyETL \\
  --input '{"dt": "2026-12-07", "region": "us-east"}'`,
                expectedOutput: `{
  "executionArn": "arn:aws:states:us-east-1:123456789012:execution:ByteBiteNightlyETL:a1b2c3",
  "startDate": "2026-12-07T02:00:00.000Z"
}`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite runs an 18-hour ML model training and data warehouse rebuild pipeline that must execute exactly once and keep a full audit trail of every state transition. Which Step Functions type fits?',
          options: [
            'Standard Workflow',
            'Express Synchronous Workflow',
            'Express Asynchronous Workflow',
            'EventBridge Scheduler alone without a workflow',
          ],
          answer: 'Standard Workflow',
          explanation:
            'Only Standard workflows run longer than 5 minutes (up to 1 year), provide exactly-once execution semantics, and retain visual step-by-step history.',
        },
        toolbox: ['Step Functions', 'Standard vs Express', 'ASL', 'Retry / Catch', 'Map State', 'SDK Integrations'],
      },
      {
        id: 'aws-mwaa-airflow',
        title: 'Amazon MWAA: Managed Apache Airflow',
        subtitle: 'Python DAGs, Worker Autoscaling, and MWAA vs Step Functions',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s data engineers already love writing Apache Airflow DAGs in Python—with custom sensors, dynamic task mapping, and rich operators for Spark, Snowflake, and dbt. Amazon Managed Workflows for Apache Airflow (MWAA) runs Airflow without you patching EC2 schedulers or Redis queues.',
        sections: [
          {
            heading: 'How MWAA Runs Your DAGs Safely',
            body: [
              'You upload `dags/`, `plugins.zip`, and `requirements.txt` to a versioned S3 bucket. MWAA runs the Airflow Scheduler, Web Server, and Celery Workers inside AWS-managed containers connected to your VPC subnets, while storing metadata in an encrypted managed PostgreSQL database.',
              'IAM execution roles replace hardcoded AWS access keys inside Airflow connections. Every task—whether running `GlueJobOperator`, `AthenaOperator`, or `RedshiftDataOperator`—inherits temporary least-privilege credentials automatically.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Pin Every Package Version in requirements.txt',
              text: 'Unpinned Python dependencies can silently break your entire Airflow environment during an update. Test `requirements.txt` locally with MWAA’s official `aws-mwaa-local-runner` Docker image before pushing to S3.',
            },
            codeBlocks: [
              {
                title: 'ByteBite Airflow DAG: S3 Sensor → Glue → Athena',
                language: 'python',
                code: `from datetime import datetime
from airflow import DAG
from airflow.providers.amazon.aws.sensors.s3 import S3KeySensor
from airflow.providers.amazon.aws.operators.glue import GlueJobOperator
from airflow.providers.amazon.aws.operators.athena import AthenaOperator

with DAG(
    dag_id="bytebite_orders_pipeline",
    start_date=datetime(2026, 1, 1),
    schedule="0 2 * * *",
    catchup=False,
) as dag:
    wait_raw = S3KeySensor(
        task_id="wait_for_raw_orders",
        bucket_name="bytebite-raw-data",
        bucket_key="orders/dt={{ ds }}/_SUCCESS",
        poke_interval=60,
    )
    run_glue = GlueJobOperator(
        task_id="transform_orders_parquet",
        job_name="bytebite-orders-curated-etl",
        script_args={"--dt": "{{ ds }}"},
    )
    refresh_agg = AthenaOperator(
        task_id="refresh_daily_kpis",
        query="INSERT INTO bytebite_curated.kpis SELECT dt, COUNT(*) FROM bytebite_curated.orders WHERE dt='{{ ds }}' GROUP BY dt;",
        database="bytebite_curated",
        output_location="s3://bytebite-curated-data/athena-results/",
    )
    wait_raw >> run_glue >> refresh_agg`,
                expectedOutput: `DAG 'bytebite_orders_pipeline' parsed successfully (3 tasks, linear dependency chain).`,
              },
            ],
          },
          {
            heading: 'Worker Autoscaling and Cost Management',
            body: [
              'MWAA runs inside an always-on environment class (such as `mw1.small`, `mw1.medium`, or `mw1.large`), billed hourly even when no DAGs are executing. You configure `min_workers` and `max_workers` so MWAA spins up extra Celery worker containers during ByteBite’s 2:00 AM batch peak and scales back down when tasks finish.',
              'Watch out for `S3KeySensor` in default `poke` mode: it holds a worker slot idle while waiting for a file to arrive. Switch to `mode="reschedule"` or deferrable operators so waiting sensors free up worker slots for real compute tasks.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always-On Base Cost',
              text: 'Unlike serverless Step Functions (pay $0 when idle), MWAA charges 24/7 for its scheduler, web server, and minimum worker. Use small shared environments for teams rather than one MWAA environment per DAG.',
            },
            tablePreview: {
              title: 'Amazon MWAA vs AWS Step Functions',
              columns: ['Criteria', 'Amazon MWAA (Airflow)', 'AWS Step Functions'],
              rows: [
                ['Authoring language', 'Python DAGs & operators', 'JSON/YAML (ASL) + Visual Studio'],
                ['Pricing model', 'Hourly always-on + autoscaled workers', 'Pay-per-transition (zero when idle)'],
                ['Portability', 'Open-source Airflow (multi-cloud)', 'AWS-native serverless'],
                ['Best fit', 'Complex batch DAGs, dbt/Spark ecosystems', 'Event-driven AWS workflows & microservices'],
              ],
            },
          },
          {
            heading: 'Choosing the Right Orchestrator at ByteBite',
            body: [
              'Many mature AWS data platforms run **both**. Use **Step Functions** for reactive, event-driven flows—such as “when a restaurant uploads a menu CSV to S3, validate it with Lambda and trigger a catalog sync immediately.”',
              'Use **MWAA** for scheduled analytical batch dependencies where teams already write Python DAGs, need backfills across hundreds of historical dates (`catchup=True`), and orchestrate heterogeneous tools across AWS, dbt, and external SaaS APIs.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Rule of Thumb',
              text: 'If the workflow starts from an S3/API event and lasts seconds to minutes, pick Step Functions. If it is a daily Python data pipeline with complex cross-table dependencies and backfills, pick MWAA.',
            },
            codeBlocks: [
              {
                title: 'Upload Updated DAG to MWAA S3 Bucket',
                language: 'bash',
                code: `aws s3 cp bytebite_orders_pipeline.py \\
  s3://bytebite-mwaa-env/dags/bytebite_orders_pipeline.py`,
                expectedOutput: `upload: ./bytebite_orders_pipeline.py to s3://bytebite-mwaa-env/dags/bytebite_orders_pipeline.py`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'Your ByteBite Airflow DAG has 10 `S3KeySensor` tasks waiting up to 2 hours for partner CSV uploads, starving all other ETL tasks on a `mw1.small` MWAA environment. What is the quickest fix?',
          options: [
            'Change sensors to `mode="reschedule"` or use deferrable async sensors',
            'Disable IAM execution roles on the DAG',
            'Switch MWAA from S3 buckets to local EC2 hard drives',
            'Increase poke frequency to every 1 second',
          ],
          answer: 'Change sensors to `mode="reschedule"` or use deferrable async sensors',
          explanation:
            'Reschedule mode (and deferrable triggers) release the Celery worker slot between checks instead of blocking compute while waiting for S3 files.',
        },
        toolbox: ['Amazon MWAA', 'Apache Airflow DAGs', 'S3KeySensor', 'Deferrable Operators', 'Worker Autoscaling', 'MWAA vs Step Functions'],
      },
      {
        id: 'aws-eventbridge-sqs-sns',
        title: 'EventBridge, SQS & SNS Messaging',
        subtitle: 'Event Routing, Reliable Queues with DLQs, and Pub/Sub Fan-Out',
        readTimeMinutes: 7,
        storyHook:
          'When a ByteBite customer clicks “Place Order”, five separate systems care: Kitchen Display, Driver Dispatch, Loyalty Points, Receipt Email, and the Data Lake. Calling all five synchronously means one slow service ruins checkout. Messaging decouples producers from consumers cleanly.',
        sections: [
          {
            heading: 'Amazon EventBridge: The Smart Event Router',
            body: [
              'EventBridge acts as a serverless event bus. Applications and AWS services (like S3 object-created events or Glue job state changes) emit JSON events. You write declarative **event rules** that match fields inside the JSON payload and route events to targets like Step Functions, Lambda, SQS, or Kinesis.',
              'With **EventBridge Pipes**, you can connect a source (like SQS or DynamoDB Streams) to a target with optional filtering and enrichment before delivery. **EventBridge Scheduler** replaces legacy CloudWatch cron rules with time-zone-aware schedules supporting millions of jobs.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Content-Based Filtering Saves Compute',
              text: 'Filter for `{"detail": {"status": ["DELIVERED"]}}` directly in EventBridge so downstream Lambda functions never even wake up or bill you for cancelled or pending events.',
            },
            codeBlocks: [
              {
                title: 'EventBridge Rule Pattern for ByteBite S3 Order Drops',
                language: 'text',
                code: `{
  "source": ["aws.s3"],
  "detail-type": ["Object Created"],
  "detail": {
    "bucket": { "name": ["bytebite-raw-data"] },
    "object": { "key": [{ "prefix": "orders/" }] }
  }
}`,
                expectedOutput: `Matched event routes to Target: arn:aws:states:us-east-1:123456789012:stateMachine:ByteBiteNightlyETL`,
              },
            ],
          },
          {
            heading: 'Amazon SQS: Durable Point-to-Point Queues & DLQs',
            body: [
              'SQS buffers work asynchronously so consumers pull messages at their own safe pace. **Standard queues** deliver massive throughput with at-least-once ordering (best effort), while **FIFO queues** guarantee strictly ordered, exactly-once processing using `MessageGroupId` and deduplication IDs—ideal for sequential payment state updates.',
              'Every production queue needs a **Dead-Letter Queue (DLQ)**. If a poisoned order message fails processing `maxReceiveCount` times (say, 3 retries), SQS automatically moves it to the DLQ so healthy messages keep flowing while engineers inspect the bad payload without data loss.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Match Visibility Timeout to Processing Time',
              text: 'If a worker takes 4 minutes to process an order batch while SQS visibility timeout is 30 seconds, SQS assumes the worker crashed and hands the same message to a second worker—causing duplicate work.',
            },
            tablePreview: {
              title: 'EventBridge vs SNS vs SQS at a Glance',
              columns: ['Service', 'Pattern', 'Key Strength', 'Typical ByteBite Role'],
              rows: [
                ['EventBridge', 'Event bus / routing', 'JSON content filtering & schema registry', 'Route S3/Glue/order events to workflows'],
                ['SNS', 'Pub/Sub fan-out', 'Push one message to many subscribers', 'Broadcast OrderPlaced to 5 teams'],
                ['SQS', 'Pull queue + DLQ', 'Backpressure buffering & retries', 'Buffer bursts before Lambda/ECS workers'],
              ],
            },
          },
          {
            heading: 'Amazon SNS: Pub/Sub Fan-Out Architecture',
            body: [
              'SNS pushes one published message simultaneously to dozens of subscribers—SQS queues, Lambda functions, email alerts, or HTTP endpoints. The classic AWS **Fan-Out Pattern** publishes `OrderPlaced` to an SNS topic, which fans copies out to separate SQS queues for Analytics, Dispatch, and Billing.',
              'Because each team owns its own SQS queue behind the SNS topic, a 30-minute outage in the Loyalty service simply buffers messages in the Loyalty queue without slowing down Dispatch or losing data for the ByteBite data lake.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'SNS + SQS = Zero Lost Events',
              text: 'SNS alone drops messages if an endpoint is unreachable past retry limits. Putting an SQS queue between SNS and each consumer gives every service independent buffering and a dedicated DLQ.',
            },
            codeBlocks: [
              {
                title: 'Send Test Order Event to SQS via AWS CLI',
                language: 'bash',
                code: `aws sqs send-message \\
  --queue-url https://sqs.us-east-1.amazonaws.com/123456789012/bytebite-orders-queue \\
  --message-body '{"order_id":"ord-9041","status":"PLACED","total":34.50}'`,
                expectedOutput: `{
  "MessageId": "8f2c1b0a-7c91-4f88-90d2-33f21c8e7a11"
}`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite wants one `OrderPlaced` event to reliably feed three independent downstream services (Billing, Analytics, Dispatch), ensuring that if Analytics goes offline for 2 hours, no events are lost and Billing is unaffected. Which pattern is best?',
          options: [
            'SNS Fan-Out publishing to three separate SQS queues (each with its own DLQ)',
            'A single synchronous REST API call chaining Billing → Analytics → Dispatch',
            'One shared SQS queue polled by all three services competing for messages',
            'Direct S3 polling every 5 minutes without a queue',
          ],
          answer: 'SNS Fan-Out publishing to three separate SQS queues (each with its own DLQ)',
          explanation:
            'SNS broadcasts a copy to each independent SQS queue. Each consumer processes at its own pace and retains messages durably during outages.',
        },
        toolbox: ['EventBridge Rules', 'EventBridge Pipes', 'SQS Standard / FIFO', 'Dead-Letter Queue (DLQ)', 'SNS Fan-Out', 'Visibility Timeout'],
      },
    ],
  },
  {
    id: 'aws-ch9-governance',
    track: 'aws',
    numberLabel: 'Lesson 9',
    title: 'Catalog, Governance & Encryption',
    tagline: 'Enforce fine-grained data access, encrypt everything with KMS, and discover PII.',
    summary:
      'Replace sprawling IAM bucket policies with AWS Lake Formation, protect secrets via KMS Envelope Encryption, and govern business metadata and PII with DataZone and Macie.',
    topics: [
      {
        id: 'aws-lake-formation',
        title: 'AWS Lake Formation: Centralized Data Governance',
        subtitle: 'Row/Column Security, LF-Tags, and Escaping IAM Policy Sprawl',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite only had one analyst team, raw S3 bucket policies and IAM policies worked fine. Now Finance, Marketing, Risk, and 25 city managers all query Athena and Redshift Spectrum—and raw IAM cannot hide the `email` column or filter `region = us-east` automatically.',
        sections: [
          {
            heading: 'Why Raw IAM Fails at Data Lake Scale',
            body: [
              'IAM policies work at the **S3 prefix and object level** (`s3://bytebite-curated-data/orders/*`). They have no concept of SQL tables, columns, or rows. As teams grow, engineers end up duplicating entire S3 datasets just to redact PII columns or hitting IAM policy character limits.',
              '**AWS Lake Formation** sits as a centralized authorization layer above the Glue Data Catalog and S3. Instead of granting broad S3 IAM access to analysts, Lake Formation vends short-lived, scoped credentials directly to Athena, Glue, EMR, and Redshift Spectrum after checking fine-grained table, column, row, and cell permissions.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of Lake Formation as SQL GRANT for S3',
              text: 'You manage S3 data lake access the same way you manage PostgreSQL or Redshift permissions: `GRANT SELECT (order_id, total_amount) ON orders TO analyst_role;`—without duplicating Parquet files.',
            },
            tablePreview: {
              title: 'Raw IAM vs AWS Lake Formation',
              columns: ['Capability', 'Raw IAM + S3 Policy', 'AWS Lake Formation'],
              rows: [
                ['Column-level security', 'Not supported', 'Native include/exclude column lists'],
                ['Row-level filtering', 'Not supported', 'Native SQL filter expressions'],
                ['Tag-based scaling', 'Complex bucket policy conditions', 'LF-Tags inherited by databases & tables'],
                ['Audit & sharing', 'Per-bucket policy sprawl', 'Centralized cross-account grants'],
              ],
            },
          },
          {
            heading: 'Row-Level and Column-Level Data Filters',
            body: [
              'A **Data Cell Filter** combines row predicates (like `region = \'us-east\'`) and column lists (excluding `customer_email` and `delivery_address`) into a reusable security rule. You attach that filter to an IAM role or SSO group once.',
              'When an East Coast analyst runs `SELECT * FROM bytebite_curated.customers` in Athena, Lake Formation transparently enforces the filter inside the query engine—returning only `us-east` rows and omitting PII columns without errors.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Disable Default IAMAllowedPrincipals',
              text: 'By default on legacy accounts, the Glue Catalog grants `Super` permission to `IAMAllowedPrincipals`, which bypasses Lake Formation checks. Switch your database defaults to Lake Formation-only permissions before enforcing row/column filters.',
            },
            codeBlocks: [
              {
                title: 'Create a Row + Column Filter via AWS CLI',
                language: 'bash',
                code: `aws lakeformation create-data-cells-filter \\
  --table-data '{
    "TableCatalogId": "123456789012",
    "DatabaseName": "bytebite_curated",
    "TableName": "customers",
    "Name": "east_no_pii",
    "RowFilter": { "FilterExpression": "region = '\''us-east'\''" },
    "ColumnNames": ["customer_id", "region", "loyalty_tier", "signup_date"]
  }'`,
                expectedOutput: `DataCellsFilter 'east_no_pii' created on bytebite_curated.customers.`,
              },
            ],
          },
          {
            heading: 'Scaling Access with LF-Tags (TBAC)',
            body: [
              'Granting table permissions one by one breaks down at 500+ tables. **LF-Tags** implement tag-based access control: define key-value tags like `Classification=PII`, `Classification=Public`, or `Domain=Orders` and attach them to databases, tables, or individual columns.',
              'Then grant policies against tag expressions—for example, “`DataAnalyst` can `SELECT` any table where `Domain=Orders` AND `Classification != PII`.” When a new orders table lands tomorrow with the same tags, permissions apply automatically.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Column Tags Beat Table Duplication',
              text: 'Tag `email`, `phone`, and `home_address` columns with `Classification=PII`. One single LF-Tag grant protects sensitive fields across every future ByteBite table automatically.',
            },
            codeBlocks: [
              {
                title: 'Grant SELECT Using an LF-Tag Expression',
                language: 'bash',
                code: `aws lakeformation grant-permissions \\
  --principal DataLakePrincipalIdentifier=arn:aws:iam::123456789012:role/ByteBiteAnalyst \\
  --permissions SELECT DESCRIBE \\
  --resource '{
    "LFTagPolicy": {
      "ResourceType": "TABLE",
      "Expression": [
        { "TagKey": "Domain", "TagValues": ["Orders"] },
        { "TagKey": "Classification", "TagValues": ["Internal", "Public"] }
      ]
    }
  }'`,
                expectedOutput: `Granted SELECT, DESCRIBE on tables matching Domain=Orders AND Classification IN (Internal, Public).`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite’s compliance team requires that marketing analysts can query `orders` in Athena but must NEVER see the `customer_email` column or rows outside `us-west`. Which service enforces this natively without duplicating S3 files?',
          options: [
            'AWS Lake Formation Data Cell Filters',
            'S3 Intelligent-Tiering lifecycle rule',
            'Athena Workgroup query timeout',
            'CloudWatch metric filter',
          ],
          answer: 'AWS Lake Formation Data Cell Filters',
          explanation:
            'Lake Formation enforces fine-grained row filters and column-level restrictions centrally across Athena, Glue, EMR, and Redshift Spectrum without copying data.',
        },
        toolbox: ['AWS Lake Formation', 'Data Cell Filters', 'Row/Column Security', 'LF-Tags', 'TBAC', 'Glue Data Catalog'],
      },
      {
        id: 'aws-kms-encryption',
        title: 'AWS KMS: Encryption & Key Management',
        subtitle: 'Envelope Encryption, AWS vs Customer-Managed Keys, and Rotation',
        readTimeMinutes: 7,
        storyHook:
          'Every ByteBite customer trusts you with payment tokens, delivery addresses, and order history. Storing those files unencrypted on S3 is a compliance violation waiting to happen—yet hardcoding decryption keys in Python scripts is just as dangerous. AWS KMS solves encryption cleanly at cloud scale.',
        sections: [
          {
            heading: 'How Envelope Encryption Works',
            body: [
              'KMS keys never leave AWS Hardware Security Modules (HSMs), and KMS APIs directly accept only payloads up to **4 KB**. So how do you encrypt a 500 MB Parquet file in S3? Through **Envelope Encryption**.',
              'S3 asks KMS to generate a unique **Data Encryption Key (DEK)** in two forms: plaintext (used in memory to encrypt the Parquet file fast) and encrypted (wrapped by your KMS master key). S3 stores the encrypted DEK right alongside the object metadata and wipes the plaintext DEK from memory immediately.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Locked Box Inside a Locked Safe',
              text: 'The Parquet file is locked with a fast local key (DEK). That local key is locked inside a tiny envelope using the KMS key (KEK). To read the file later, S3 asks KMS to unlock the envelope—only if the caller has `kms:Decrypt` permission.',
            },
            tablePreview: {
              title: 'Choosing a KMS Key Type',
              columns: ['Key Type', 'Cost / Month', 'Rotation', 'Cross-Account & Policy Control'],
              rows: [
                ['AWS Owned Key', '$0', 'AWS-managed', 'None (invisible in KMS console)'],
                ['AWS Managed Key (`aws/s3`)', '$0', 'Automatic (1 yr)', 'Fixed policy, no cross-account sharing'],
                ['Customer Managed Key (CMK)', '$1/key + API calls', 'Auto (90–2560d) or manual', 'Full Key Policy control & cross-account sharing'],
              ],
            },
          },
          {
            heading: 'Key Policies, IAM, and Encryption Context',
            body: [
              'Unlike most AWS services, a **Customer Managed Key (CMK)** requires a **Key Policy** to delegate access to your account’s IAM policies. Even an IAM Administrator cannot use a KMS key if the key policy explicitly denies them or omits the account root statement.',
              'For defense-in-depth, pass an **Encryption Context** (key-value pairs such as `bucket=bytebite-curated-data`) when encrypting. The exact same context must be provided to decrypt, and every `kms:Decrypt` call is logged in AWS CloudTrail so auditors see who unlocked sensitive datasets and when.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Scheduling Deletion Is Irreversible',
              text: 'Deleting a KMS key (7–30 day waiting window) permanently destroys the ability to decrypt every S3 object, RDS snapshot, and Glue catalog encrypted under it. Disable keys temporarily before ever scheduling deletion.',
            },
            codeBlocks: [
              {
                title: 'Encrypt an S3 Bucket Default with SSE-KMS & Bucket Keys',
                language: 'bash',
                code: `aws s3api put-bucket-encryption \\
  --bucket bytebite-curated-data \\
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "aws:kms",
        "KMSMasterKeyID": "alias/bytebite-data-lake-cmk"
      },
      "BucketKeyEnabled": true
    }]
  }'`,
                expectedOutput: `Default SSE-KMS encryption enabled with S3 Bucket Keys (reduces KMS API costs up to 99%).`,
              },
            ],
          },
          {
            heading: 'Automatic Key Rotation and S3 Bucket Keys',
            body: [
              'Enabling **automatic key rotation** on a Customer Managed Key rotates its underlying cryptographic backing material seamlessly (for example, once a year) without changing the key ARN or forcing you to re-encrypt petabytes of S3 history. KMS keeps older backing material strictly to decrypt existing objects while encrypting new writes with the newest material.',
              'Always turn on **S3 Bucket Keys** (`BucketKeyEnabled: true`) for high-throughput data lakes. Without it, a Glue job reading 100,000 Parquet files triggers 100,000 paid KMS API calls; S3 Bucket Keys mint a short-lived bucket-level key that cuts KMS call volume and cost by up to 99%.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Default Checklist for Data Lakes',
              text: 'Use Customer Managed Keys (CMK) when you need cross-account data sharing or strict separation of duties between data admins and security admins. Always enable automatic rotation + S3 Bucket Keys.',
            },
            codeBlocks: [
              {
                title: 'Enable Annual Rotation on a ByteBite CMK',
                language: 'bash',
                code: `aws kms enable-key-rotation \\
  --key-id alias/bytebite-data-lake-cmk \\
  --rotation-period-in-days 365`,
                expectedOutput: `Key rotation enabled for alias/bytebite-data-lake-cmk (365 days).`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite’s S3 bucket `bytebite-curated-data` stores millions of Parquet files encrypted with SSE-KMS, and the monthly KMS API request bill suddenly spiked during a Spark backfill. What configuration slashes KMS request costs up to 99% without weakening encryption?',
          options: [
            'Enable S3 Bucket Keys (`BucketKeyEnabled: true`)',
            'Switch all files to plaintext unencrypted CSV',
            'Disable CloudTrail logging for KMS',
            'Create a separate CMK for every single Parquet file',
          ],
          answer: 'Enable S3 Bucket Keys (`BucketKeyEnabled: true`)',
          explanation:
            'S3 Bucket Keys derive a short-lived bucket-level key from KMS so S3 handles per-object encryption locally, dramatically cutting paid KMS API calls.',
        },
        toolbox: ['AWS KMS', 'Envelope Encryption', 'DEK vs KEK', 'Customer Managed Keys (CMK)', 'S3 Bucket Keys', 'Key Rotation'],
      },
      {
        id: 'aws-datazone-macie',
        title: 'Amazon DataZone & Amazon Macie',
        subtitle: 'Business Data Catalog, Data Sharing Projects, and Automated PII Discovery',
        readTimeMinutes: 6,
        storyHook:
          'A new ByteBite product analyst asks two questions on day one: “Where is the official trusted table for monthly active diners?” and “Wait—did someone accidentally dump raw phone numbers into our public analytics bucket?” Amazon DataZone answers the first; Amazon Macie catches the second.',
        sections: [
          {
            heading: 'Amazon DataZone: Business Data Portal & Projects',
            body: [
              'Technical catalogs like AWS Glue store schemas and S3 paths, which rarely tell a business user *what* a metric means or *who* owns it. **Amazon DataZone** builds a self-service web portal on top of Glue and Redshift where producers publish curated **data assets** enriched with business glossaries, owners, and documentation.',
              'Teams collaborate inside **Projects** and follow a **publish → discover → request → approve** subscription workflow. When Marketing requests access to ByteBite’s `monthly_active_diners` table and Finance approves it, DataZone automatically grants the underlying Lake Formation or Redshift permissions.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Glue Catalog = Technical, DataZone = Business',
              text: 'Engines (Athena, Spark, Redshift) query the Glue Data Catalog. Humans discover trusted datasets, read business definitions, and request governed access through Amazon DataZone.',
            },
            tablePreview: {
              title: 'DataZone vs Macie: Complementary Governance',
              columns: ['Dimension', 'Amazon DataZone', 'Amazon Macie'],
              rows: [
                ['Core problem', 'Finding, understanding & sharing datasets', 'Detecting exposed PII / sensitive data'],
                ['Target users', 'Analysts, stewards, domain owners', 'Security & compliance engineers'],
                ['Automation', 'AI-assisted descriptions & access grants', 'ML & regex scanning of S3 objects'],
                ['Action on issue', 'Approval workflow for subscriptions', 'Security Hub / EventBridge alert + remediation'],
              ],
            },
          },
          {
            heading: 'Amazon Macie: Automated PII Discovery on S3',
            body: [
              'Even with strict engineering reviews, upstream mobile app bugs can occasionally drop unmasked emails, credit card numbers, or SSNs into `s3://bytebite-raw-data/`. **Amazon Macie** continuously inventories S3 buckets—highlighting public access or unencrypted buckets—and runs managed **sensitive data discovery jobs** using machine learning and pattern matching.',
              'When Macie detects sensitive records inside a Parquet or JSON file, it generates a severity-ranked **Finding** with exact S3 key locations and sends it to **AWS Security Hub** and **Amazon EventBridge**, letting you trigger automated quarantine or masking workflows instantly.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Sample Smartly to Control Macie Costs',
              text: 'Scanning every gigabyte of a 100 TB raw bucket every night can get expensive. Schedule full scans on new high-risk prefixes (`uploads/`, `raw/`) and use **sampling depth** (e.g., 10–25%) on massive stable historical archives.',
            },
            codeBlocks: [
              {
                title: 'Create a Scheduled Macie PII Scan Job via CLI',
                language: 'bash',
                code: `aws macie2 create-classification-job \\
  --name bytebite-raw-pii-scan \\
  --job-type SCHEDULED \\
  --schedule-frequency '{ "dailySchedule": {} }' \\
  --s3-job-definition '{
    "bucketDefinitions": [{
      "accountId": "123456789012",
      "buckets": ["bytebite-raw-data"]
    }]
  }' \\
  --sampling-percentage 25`,
                expectedOutput: `{
  "jobId": "c82b1e9f0a4d22e1",
  "jobArn": "arn:aws:macie2:us-east-1:123456789012:classification-job/c82b1e9f0a4d22e1"
}`,
              },
            ],
          },
          {
            heading: 'Combining Discovery, Classification & Access Control',
            body: [
              'Together, these services form a closed governance loop for ByteBite: **Macie** scans raw S3 landing zones and flags columns containing PII; engineers mask those fields or tag them `Classification=PII` in **Lake Formation**; and business stewards publish the safe curated tables into **Amazon DataZone** so analysts can self-serve with confidence.',
              'This separation prevents shadow copies of spreadsheets floating around Slack and gives auditors a clear chain of custody from raw ingestion to executive dashboard.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Automate Quarantine on Critical Macie Findings',
              text: 'Wire an EventBridge rule on Macie `HIGH` severity findings to trigger a Lambda function that moves unexpected files containing credit card numbers out of public analytics prefixes immediately.',
            },
            codeBlocks: [
              {
                title: 'EventBridge Filter for High-Severity Macie PII Findings',
                language: 'text',
                code: `{
  "source": ["aws.macie"],
  "detail-type": ["Macie Finding"],
  "detail": {
    "severity": { "description": ["High"] }
  }
}`,
                expectedOutput: `Rule active: High-severity PII findings trigger SNS alert + quarantine Lambda.`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite suspects an upstream microservice accidentally wrote raw customer phone numbers and credit card numbers into `s3://bytebite-raw-data/feedback/`. Which AWS service automatically scans those S3 objects and alerts Security Hub?',
          options: [
            'Amazon Macie',
            'Amazon QuickSight Q',
            'Amazon Redshift Spectrum',
            'AWS Step Functions Express',
          ],
          answer: 'Amazon Macie',
          explanation:
            'Amazon Macie uses ML and managed pattern identifiers to inspect S3 objects for PII and sensitive financial data, publishing findings directly to Security Hub and EventBridge.',
        },
        toolbox: ['Amazon DataZone', 'Business Glossary', 'Publish/Subscribe Projects', 'Amazon Macie', 'PII Discovery', 'Sampling Depth'],
      },
    ],
  },
  {
    id: 'aws-ch10-monitoring',
    track: 'aws',
    numberLabel: 'Lesson 10',
    title: 'Monitoring, Logging & Auditing',
    tagline: 'Spot failing pipelines fast, trace slow requests, and audit every API call.',
    summary:
      'Build observability across ByteBite using CloudWatch Logs Insights and Composite Alarms, AWS CloudTrail security auditing in Athena, X-Ray tracing, and AWS Budgets.',
    topics: [
      {
        id: 'aws-cloudwatch-logs-alarms',
        title: 'Amazon CloudWatch: Metrics, Logs & Alarms',
        subtitle: 'Logs Insights Queries, Dashboards, and Composite Alarms',
        readTimeMinutes: 7,
        storyHook:
          'At 7:15 PM Friday dinner rush, ByteBite’s order-enrichment Lambda slows down and Glue jobs back up. Without centralized metrics, structured logs, and smart alerts, engineers only find out when angry diners tweet about delayed orders.',
        sections: [
          {
            heading: 'Metrics, Retention Policies, and Dashboards',
            body: [
              'CloudWatch collects numeric time-series **Metrics** automatically from S3, Glue, Lambda, Redshift, SQS, and ECS—plus custom business metrics like `OrdersProcessedPerMin`. Group key operational KPIs onto a shared **CloudWatch Dashboard** so on-call engineers see queue depth, API latency, and ETL success rates on one screen.',
              'Centralize JSON application logs in **CloudWatch Log Groups**, and *always* set a retention policy (for example, 30 or 90 days) instead of `Never expire`. Export long-term archive logs to S3 Glacier for pennies per gigabyte.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Log Retention Defaults to Never Expire',
              text: 'Forgetting to set retention on chatty Lambda and Glue log groups is one of the most common silent AWS bill leaks. Apply 14–30 day retention for dev/staging and archive prod logs to S3.',
            },
            tablePreview: {
              title: 'Core CloudWatch Building Blocks for ByteBite',
              columns: ['Feature', 'What It Stores / Does', 'Example Alert / Metric'],
              rows: [
                ['Metrics', 'Numeric time-series (1s–5m resolution)', 'SQS ApproximateAgeOfOldestMessage > 300s'],
                ['Logs Insights', 'Interactive SQL-like log search', 'Count ERROR / Timeout lines in last 1h'],
                ['Standard Alarm', 'Evaluates a single metric threshold', 'Glue DPU failure or Redshift CPU > 85%'],
                ['Composite Alarm', 'Combines multiple alarms with AND/OR', 'Page on-call only if ErrorRate HIGH AND Latency HIGH'],
              ],
            },
          },
          {
            heading: 'Fast Debugging with CloudWatch Logs Insights',
            body: [
              'Scrolling manually through thousands of log streams during an incident wastes precious minutes. **CloudWatch Logs Insights** runs parallel SQL-style queries over structured JSON logs, automatically discovering nested fields like `order_id`, `restaurant_id`, and `error_code`.',
              'You can aggregate errors by service, compute p95/p99 latencies, or trace a single failing `order_id` across Lambda and Glue job logs in seconds—and save frequent diagnostic queries straight onto your ops dashboard.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Log Structured JSON, Not Plain Text',
              text: 'Emitting `{"level":"ERROR","order_id":"ord-9041","stage":"parquet_write"}` lets Logs Insights index fields instantly so you avoid brittle regex parsing at 3:00 AM.',
            },
            codeBlocks: [
              {
                title: 'Logs Insights Query: Top Failing Restaurants & Errors',
                language: 'text',
                code: `fields @timestamp, restaurant_id, order_id, error_code
| filter level = "ERROR"
| stats count(*) as error_count by restaurant_id, error_code
| sort error_count desc
| limit 10`,
                expectedOutput: `restaurant_id | error_code       | error_count
rest-104      | S3_THROTTLE      | 42
rest-289      | SCHEMA_MISMATCH  | 19`,
              },
            ],
          },
          {
            heading: 'Reducing Alert Fatigue with Composite Alarms',
            body: [
              'Paging engineers every time a single metric blips causes **alert fatigue**. A **Composite Alarm** combines multiple child alarms using boolean expressions (`AND`, `OR`, `NOT`). For example, page PagerDuty only when `bytebite-dlq-not-empty` **AND** `bytebite-etl-error-rate-high` are both in `ALARM`.',
              'You can also attach **anomaly detection** bands to seasonal metrics (like Friday night order surges vs Tuesday mornings) so CloudWatch learns ByteBite’s normal weekly traffic wave automatically.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use Composite Alarms for True Actionable Pages',
              text: 'Route warning-level child alarms to a Slack channel, and route only high-confidence Composite Alarms to SMS or PagerDuty so responders trust every wake-up call.',
            },
            codeBlocks: [
              {
                title: 'Create a Composite Alarm via AWS CLI',
                language: 'bash',
                code: `aws cloudwatch put-composite-alarm \\
  --alarm-name bytebite-checkout-critical \\
  --alarm-rule "ALARM('bytebite-api-5xx-high') AND ALARM('bytebite-sqs-oldest-msg-high')" \\
  --alarm-actions arn:aws:sns:us-east-1:123456789012:bytebite-pagerduty`,
                expectedOutput: `Composite alarm 'bytebite-checkout-critical' created and armed.`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite’s on-call team receives too many false-positive night pages from brief single-metric spikes, even when customers are unaffected. What CloudWatch feature combines multiple conditions before paging?',
          options: [
            'Composite Alarm using boolean AND/OR rules',
            'Setting Log Group retention to Never Expire',
            'Disabling all CloudWatch Metrics on Lambda',
            'Running Logs Insights manually every 5 minutes',
          ],
          answer: 'Composite Alarm using boolean AND/OR rules',
          explanation:
            'Composite Alarms evaluate combinations of child alarms (e.g., high errors AND queue backlog), suppressing noisy isolated spikes and cutting alert fatigue.',
        },
        toolbox: ['CloudWatch Metrics', 'Logs Insights', 'Log Retention', 'Standard Alarms', 'Composite Alarms', 'Dashboards'],
      },
      {
        id: 'aws-cloudtrail-audit',
        title: 'AWS CloudTrail: Security & API Auditing',
        subtitle: 'Management vs Data Events, Trails, and Athena Security Queries',
        readTimeMinutes: 6,
        storyHook:
          'When someone accidentally deletes the `bytebite-curated-data` Glue database or changes an S3 bucket policy to public, CloudWatch logs won’t tell you who pressed the button. AWS CloudTrail records every API call across your AWS account—the permanent black-box flight recorder.',
        sections: [
          {
            heading: 'Management Events vs Data Events',
            body: [
              '**Management events** (control plane) record infrastructure and security changes: `CreateBucket`, `DeleteTable`, `AttachRolePolicy`, and console logins. They are low-volume and enabled by default in Event History (90 days).',
              '**Data events** (data plane) record high-volume object and item operations such as `s3:GetObject`, `s3:PutObject`, and `lambda:InvokeFunction`. Because data events can generate millions of records per hour on a busy data lake, they are disabled by default—enable them selectively on sensitive buckets like `bytebite-curated-data/pii/`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Control Plane vs Data Plane',
              text: 'Management events answer “Who deleted or altered the bucket?”. Data events answer “Who read or downloaded customer Parquet files inside the bucket?”.',
            },
            tablePreview: {
              title: 'CloudTrail Event Categories',
              columns: ['Event Type', 'Examples', 'Volume / Cost', 'Retention Best Practice'],
              rows: [
                ['Management', 'CreateRole, PutBucketPolicy, DeleteTable', 'Low (free 1st copy in Trail)', 'Multi-region Trail → locked S3'],
                ['Data', 's3:GetObject, lambda:InvokeFunction', 'Very high (billed per 100k)', 'Enable selectively on PII prefixes'],
                ['Insights', 'Unusual API call or error spikes', 'Auto-analyzed', 'Turn on for prod security accounts'],
              ],
            },
          },
          {
            heading: 'Multi-Region Trails & Log File Integrity',
            body: [
              'Console Event History only holds 90 days. Always configure a **Multi-Region Organization Trail** delivering gzip JSON logs into a dedicated, versioned, KMS-encrypted S3 security bucket with **Object Lock** so even compromised admins cannot erase their own tracks.',
              'Turn on **Log File Validation** (SHA-256 digest files). CloudTrail periodically signs digest hashes so auditors can mathematically verify that zero log files were tampered with or deleted after delivery.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Store CloudTrail Logs in the Same Account Without Protection',
              text: 'Best practice streams CloudTrail from every workload account into a separate centralized Security/Log Archive account with restricted IAM delete permissions.',
            },
            codeBlocks: [
              {
                title: 'Check Who Deleted a Table or Changed a Bucket Policy in Athena',
                language: 'sql',
                code: `SELECT eventtime, useridentity.arn AS actor, eventname, sourceipaddress,
       requestparameters
FROM bytebite_audit.cloudtrail_logs
WHERE eventname IN ('DeleteTable', 'PutBucketPolicy', 'DeleteBucket')
  AND eventtime >= '2026-12-01T00:00:00Z'
ORDER BY eventtime DESC
LIMIT 20;`,
                expectedOutput: `eventtime            | actor                                     | eventname       | sourceipaddress
2026-12-06T19:14:22Z | arn:aws:iam::123456789012:role/AdminDev   | PutBucketPolicy | 203.0.113.45`,
              },
            ],
          },
          {
            heading: 'Fast Forensics with CloudTrail Lake or Athena',
            body: [
              'You can query raw CloudTrail S3 archives with **Amazon Athena** using Partition Projection (by `account`, `region`, `year/month/day`) for ad-hoc security investigations at pennies per query. For teams wanting zero S3 table setup, **CloudTrail Lake** provides a managed immutable SQL store directly inside the CloudTrail console.',
              'Combine CloudTrail with **EventBridge** to react immediately—for instance, firing an SNS security alert within seconds whenever root user sign-in occurs or someone runs `StopLogging`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Alert on Root User Usage',
              text: 'Everyday engineering should run on IAM Identity Center (SSO) roles. Any `ConsoleLogin` where `userIdentity.type = "Root"` should trigger an immediate high-priority security alert.',
            },
            codeBlocks: [
              {
                title: 'Validate CloudTrail Log Integrity via AWS CLI',
                language: 'bash',
                code: `aws cloudtrail validate-logs \\
  --trail-arn arn:aws:cloudtrail:us-east-1:123456789012:trail/bytebite-org-trail \\
  --start-time 2026-12-01T00:00:00Z`,
                expectedOutput: `Results requested for 2026-12-01T00:00:00Z
Digest files valid: 168 | Log files valid: 1420 | Invalid: 0`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite’s security team wants to know *which IAM role downloaded* a sensitive Parquet file `s3://bytebite-curated-data/pii/customers.parquet` yesterday. Which CloudTrail setting must have been enabled beforehand?',
          options: [
            'S3 Data Events on the `bytebite-curated-data` bucket',
            'Management Events only (default Event History)',
            'CloudWatch Dashboard widget retention',
            'Athena Workgroup scan limit',
          ],
          answer: 'S3 Data Events on the `bytebite-curated-data` bucket',
          explanation:
            'Object-level operations like `s3:GetObject` and `s3:PutObject` are Data Events and are not recorded unless explicitly enabled in a CloudTrail trail or CloudTrail Lake.',
        },
        toolbox: ['AWS CloudTrail', 'Management Events', 'Data Events', 'Log File Validation', 'Athena Audit Queries', 'CloudTrail Lake'],
      },
      {
        id: 'aws-xray-budgets',
        title: 'AWS X-Ray, Budgets & Anomaly Detection',
        subtitle: 'Distributed Request Tracing and Proactive Spend Guardrails',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite’s checkout API suddenly takes 4.8 seconds instead of 400 ms, CloudWatch only shows one slow number. AWS X-Ray reveals *which* downstream microservice caused the stall—while AWS Budgets and Cost Anomaly Detection catch runaway cloud bills before the end of the month.',
        sections: [
          {
            heading: 'Distributed Tracing with AWS X-Ray',
            body: [
              'Modern cloud apps hop across API Gateway → Lambda → SQS → DynamoDB → RDS. **AWS X-Ray** attaches a unique trace ID header to each request and collects timing **segments and subsegments** from every hop.',
              'From those traces, X-Ray draws a live **Service Map** highlighting latency bottlenecks, throttling, and HTTP 5xx errors in red. Developers drill into a single slow trace to discover that a cold database connection—not Lambda CPU—ate 4.1 seconds of ByteBite’s checkout time.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Sample Traces in High-Traffic Production',
              text: 'Tracing 100% of 10,000 requests/sec wastes money. Use X-Ray **sampling rules** (e.g., 5% of normal requests, plus 100% of errors or slow requests) to keep visibility high and cost tiny.',
            },
            codeBlocks: [
              {
                title: 'Instrument a Python Lambda Handler with AWS X-Ray SDK',
                language: 'python',
                code: `from aws_xray_sdk.core import xray_recorder, patch_all
import boto3

patch_all()  # Auto-trace boto3 calls (S3, DynamoDB, SQS)
s3 = boto3.client("s3")

def handler(event, context):
    with xray_recorder.in_subsegment("write_order_raw"):
        s3.put_object(
            Bucket="bytebite-raw-data",
            Key=f"orders/{event['order_id']}.json",
            Body=event["payload"],
        )
    return {"status": "ok", "order_id": event["order_id"]}`,
                expectedOutput: `Trace emitted: Lambda (42ms) -> subsegment write_order_raw -> S3.PutObject (38ms, 200 OK).`,
              },
            ],
          },
          {
            heading: 'AWS Budgets: Hard Thresholds & Forecast Alerts',
            body: [
              'Never wait for the PDF invoice on the 2nd of the next month to learn that a dev Glue job ran in an infinite loop. **AWS Budgets** tracks actual and **forecasted** spend, usage, and Savings Plan coverage against thresholds you define.',
              'Create tiered alerts—for example, notify Slack at 50% actual, email Engineering Directors at 80% forecasted, and trigger an IAM/SNS budget action if a sandbox account crosses 100% of its monthly cap.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Budget Alerts Are Advisory Unless Paired with Budget Actions',
              text: 'An email alert warns you—it does not stop spend automatically. For student or sandbox accounts, attach an AWS Budget Action or SCP that restricts launching large GPU/EC2 instances when over cap.',
            },
            tablePreview: {
              title: 'Proactive Cost Alerting Layers',
              columns: ['Tool', 'Signal Type', 'Catches Best'],
              rows: [
                ['AWS Budgets (Actual)', 'Fixed dollar threshold', 'Crossing $5,000 monthly ceiling'],
                ['AWS Budgets (Forecasted)', 'Linear projection', 'Heading toward overspend by day 10'],
                ['Cost Anomaly Detection', 'ML baseline deviation', 'Sudden unexpected Athena or NAT Gateway spike'],
              ],
            },
          },
          {
            heading: 'AWS Cost Anomaly Detection',
            body: [
              'Static monthly budgets miss sudden one-day spikes—like a developer accidentally running an unpartitioned Athena query that burns $400 overnight on a $10,000 budget. **Cost Anomaly Detection** applies machine learning to your historical spend patterns per service, linked account, or cost allocation tag.',
              'When spend deviates sharply from baseline, it sends an alert pinpointing the exact **root cause** (service, region, usage type, and account) so your team fixes the misconfigured pipeline within hours instead of weeks.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Tag Everything by Team & Pipeline',
              text: 'Apply consistent tags (`Team=DataEng`, `Env=Prod`, `Pipeline=Orders`) and activate Cost Allocation Tags in Billing. Both Budgets and Anomaly Detection become dramatically more actionable when broken down by team.',
            },
            codeBlocks: [
              {
                title: 'Inspect Current Month Budget Status via AWS CLI',
                language: 'bash',
                code: `aws budgets describe-budgets \\
  --account-id 123456789012 \\
  --query 'Budgets[*].[BudgetName,BudgetLimit.Amount,CalculatedSpend.ActualSpend.Amount]' \\
  --output table`,
                expectedOutput: `------------------------------------------------
|                DescribeBudgets               |
+------------------------+---------+-----------+
| bytebite-prod-data     | 12000.0 | 8421.35   |
| bytebite-dev-sandbox   | 1500.0  | 612.80    |
+------------------------+---------+-----------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite’s monthly budget is $20,000, so a $600 overnight spike from a runaway Athena query will not hit the monthly budget threshold. Which AWS tool detects that unexpected single-day deviation automatically?',
          options: [
            'AWS Cost Anomaly Detection',
            'AWS X-Ray Service Map',
            'CloudTrail Log File Validation',
            'S3 Object Lock',
          ],
          answer: 'AWS Cost Anomaly Detection',
          explanation:
            'Cost Anomaly Detection learns historical daily spend patterns per service and account using ML, flagging unusual sudden spikes with root-cause details even well below a monthly budget cap.',
        },
        toolbox: ['AWS X-Ray', 'Service Map', 'Sampling Rules', 'AWS Budgets', 'Forecast Alerts', 'Cost Anomaly Detection'],
      },
    ],
  },
  {
    id: 'aws-ch11-containers-iac',
    track: 'aws',
    numberLabel: 'Lesson 11',
    title: 'Containers & Infrastructure as Code',
    tagline: 'Package Python jobs cleanly, scale with Fargate or EKS, and codify every resource.',
    summary:
      'Run containerized ByteBite services on ECR, ECS Fargate, and Amazon EKS, then automate repeatable environments using CloudFormation YAML and AWS CDK.',
    topics: [
      {
        id: 'aws-ecr-ecs-fargate',
        title: 'Amazon ECR, ECS & Fargate Serverless',
        subtitle: 'Container Registry, Task Definitions, Services, and Zero-Server Scaling',
        readTimeMinutes: 7,
        storyHook:
          'When a ByteBite data ingestion job needs custom C libraries, heavy Python wheels, or runs longer than Lambda’s 15-minute limit, containers shine. Pairing Amazon ECR with ECS on AWS Fargate lets you ship Docker images to production without patching a single EC2 host.',
        sections: [
          {
            heading: 'Amazon ECR: Private Docker Image Registry',
            body: [
              '**Amazon Elastic Container Registry (ECR)** stores, versions, and encrypts your Docker/OCI container images right next to your AWS compute—eliminating slow external pulls and Docker Hub rate limits.',
              'Enable **Scan on Push** (powered by Amazon Inspector) to catch CVEs in Python or OS packages before deployment, and attach **ECR Lifecycle Policies** to expire untagged old build images automatically so registry storage stays lean.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use Immutable Image Tags in Prod',
              text: 'Tag images with the Git commit SHA (`bytebite-etl:a7f3c91`) instead of overwriting `:latest`. Immutable tags make rollbacks instant and guarantee every ECS task runs the exact image tested in staging.',
            },
            codeBlocks: [
              {
                title: 'Authenticate, Build & Push ByteBite Worker Image to ECR',
                language: 'bash',
                code: `aws ecr get-login-password --region us-east-1 \\
  | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com

docker build -t bytebite-orders-worker:a7f3c91 .
docker tag bytebite-orders-worker:a7f3c91 \\
  123456789012.dkr.ecr.us-east-1.amazonaws.com/bytebite-orders-worker:a7f3c91
docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/bytebite-orders-worker:a7f3c91`,
                expectedOutput: `Login Succeeded
a7f3c91: digest: sha256:9d4a2e... size: 1942`,
              },
            ],
          },
          {
            heading: 'ECS Task Definitions, Services, and Fargate',
            body: [
              'An **ECS Task Definition** is the JSON blueprint for your container: ECR image URI, CPU/memory size, environment variables, Secrets Manager references, CloudWatch log driver, and **two critical IAM roles** (`executionRole` to pull images/write logs; `taskRole` for your Python code to access S3 or SQS).',
              'An **ECS Service** ensures the desired number of healthy tasks keep running behind an Application Load Balancer (auto-replacing crashed containers and autoscaling on CPU or SQS queue depth). Choosing **AWS Fargate** launch type runs each task in an isolated serverless micro-VM—zero EC2 AMIs, patching, or cluster capacity math.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Confuse Task Execution Role vs Task Role',
              text: 'If your app gets `AccessDenied` calling `s3.put_object`, check the **Task Role**. If the container fails to start because it cannot pull from ECR or read Secrets Manager, check the **Task Execution Role**.',
            },
            tablePreview: {
              title: 'ECS Launch Types: EC2 vs Fargate',
              columns: ['Dimension', 'ECS on Fargate', 'ECS on EC2'],
              rows: [
                ['Server management', 'None (serverless compute)', 'Manage AMIs, patching & ASGs'],
                ['Pricing', 'Per vCPU & GB-memory per second', 'EC2 instance-hour (Spot/RI savings)'],
                ['Isolation', 'Dedicated micro-VM per task', 'Shared EC2 host by default'],
                ['Best fit', 'Most microservices & batch workers', 'GPU workloads or ultra-steady huge fleets'],
              ],
            },
          },
          {
            heading: 'ECS Scheduled Tasks & Spot Savings',
            body: [
              'Not every container is a 24/7 web API. Use **Fargate Spot** for fault-tolerant ByteBite batch ETL workers or backfill tasks to save up to **70%** compared to on-demand Fargate pricing.',
              'Trigger one-off ECS `RunTask` jobs straight from **EventBridge Scheduler** or **Step Functions**—replacing fragile always-on cron servers with containers that boot, process data, write to `s3://bytebite-curated-data/`, and vanish.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'ECS First Before Kubernetes',
              text: 'If your team deploys standard AWS-native services without needing custom Kubernetes operators or multi-cloud portability, ECS on Fargate delivers 90% of the benefit with 10% of the operational complexity.',
            },
            codeBlocks: [
              {
                title: 'Run a One-Off Batch ETL Task on Fargate',
                language: 'bash',
                code: `aws ecs run-task \\
  --cluster bytebite-prod-cluster \\
  --launch-type FARGATE \\
  --task-definition bytebite-orders-worker:12 \\
  --network-configuration "awsvpcConfiguration={subnets=[subnet-0a1b2c],securityGroups=[sg-09876],assignPublicIp=DISABLED}"`,
                expectedOutput: `Task arn:aws:ecs:us-east-1:123456789012:task/bytebite-prod-cluster/88f1c2 transitioned to PROVISIONING.`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'A ByteBite container running on ECS Fargate starts up successfully, pulls its ECR image, and writes CloudWatch startup logs—but throws `AccessDenied` when reading from `s3://bytebite-raw-data/`. Which IAM role is missing `s3:GetObject`?',
          options: [
            'The ECS Task Role',
            'The ECS Task Execution Role',
            'The ECR Repository Policy',
            'The VPC Flow Logs Role',
          ],
          answer: 'The ECS Task Role',
          explanation:
            'The Task Execution Role is used by the ECS agent to pull images and fetch startup logs/secrets. The Task Role provides credentials to the application code running inside the container.',
        },
        toolbox: ['Amazon ECR', 'Scan on Push', 'ECS Task Definition', 'Task Role vs Execution Role', 'AWS Fargate', 'Fargate Spot'],
      },
      {
        id: 'aws-eks-overview',
        title: 'Amazon EKS: Managed Kubernetes on AWS',
        subtitle: 'Control Plane, Managed Node Groups, Fargate Profiles, and IRSA',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite grows to dozens of engineering teams running open-source tools like Airflow, Spark-on-Kubernetes, Trino, and custom microservices across AWS and other clouds, standardizing on Kubernetes via Amazon EKS keeps workloads portable and extensible.',
        sections: [
          {
            heading: 'What AWS Manages vs What You Manage',
            body: [
              'Running raw Kubernetes yourself means babysitting `etcd` clusters, API server upgrades, and control-plane backups. **Amazon EKS** manages the highly available, multi-AZ Kubernetes **Control Plane** (API server + `etcd`) for you automatically.',
              'You choose where your **Pods (data plane)** run: **EKS Managed Node Groups** (EC2 instances with automated AMI updates and autoscaling), **Karpenter** (fast just-in-time node provisioning across Spot/On-Demand), or **EKS Fargate Profiles** (serverless per-pod compute).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of EKS Like Managed Control Plane + Flexible Workers',
              text: 'AWS keeps the Kubernetes brain alive across 3 AZs. You pick the muscle—Managed Node Groups, Karpenter-scaled EC2, or serverless Fargate—based on workload needs.',
            },
            tablePreview: {
              title: 'EKS Compute Options Compared',
              columns: ['Option', 'Control Over Nodes', 'Scaling Speed', 'Best Use Case'],
              rows: [
                ['Managed Node Groups', 'High (EC2 types, GPUs, Spot)', 'Moderate (ASG)', 'Predictable general workloads'],
                ['Karpenter', 'High (bin-packing, Spot diversity)', 'Fast (sub-minute)', 'Dynamic Spark/ML & bursty clusters'],
                ['EKS on Fargate', 'None (serverless)', 'Per-pod', 'Strict isolation, small stateless services'],
              ],
            },
          },
          {
            heading: 'Securing Pod Access to AWS with IRSA',
            body: [
              'A dangerous anti-pattern in Kubernetes is giving the underlying EC2 worker node broad S3 admin rights—meaning *every* pod on that node inherits full bucket access. **IRSA (IAM Roles for Service Accounts)** fixes this using OpenID Connect (OIDC) federation.',
              'You link a Kubernetes `ServiceAccount` annotation to a specific least-privilege IAM role. When ByteBite’s `orders-etl` pod starts, EKS injects short-lived rotated STS tokens exclusively for that pod, leaving unrelated pods completely blocked from `bytebite-curated-data`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Plan Kubernetes Version Upgrades Early',
              text: 'EKS releases new minor versions regularly and charges extended support fees for outdated versions. Test add-ons (VPC CNI, CoreDNS, EBS CSI driver) in staging before upgrading production.',
            },
            codeBlocks: [
              {
                title: 'Annotate a Kubernetes ServiceAccount for IRSA',
                language: 'text',
                code: `apiVersion: v1
kind: ServiceAccount
metadata:
  name: orders-etl-sa
  namespace: data-platform
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789012:role/ByteBiteOrdersEtlPodRole`,
                expectedOutput: `serviceaccount/orders-etl-sa annotated. Pods using this SA receive temporary STS creds for ByteBiteOrdersEtlPodRole.`,
              },
            ],
          },
          {
            heading: 'Connecting EKS to AWS Services',
            body: [
              'Pair EKS with **AWS Load Balancer Controller** to expose Kubernetes Ingress objects via ALB/NLB automatically, and use the **Amazon EBS CSI Driver** or **EFS CSI Driver** for persistent storage. For log visibility, deploy **Fluent Bit** as a DaemonSet shipping pod logs straight to CloudWatch Logs.',
              'Use **kubectl** with AWS IAM authentication (`aws eks update-kubeconfig`) so cluster RBAC maps cleanly to your company’s IAM Identity Center groups—never static shared kubeconfig passwords.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'One Less Secret to Manage',
              text: 'EKS Pod Identity (the newer evolution of IRSA) simplifies cross-cluster role associations even further without managing per-cluster OIDC thumbprints.',
            },
            codeBlocks: [
              {
                title: 'Configure kubectl for ByteBite EKS Cluster',
                language: 'bash',
                code: `aws eks update-kubeconfig \\
  --region us-east-1 \\
  --name bytebite-prod-eks
kubectl get nodes -o wide`,
                expectedOutput: `Added new context arn:aws:eks:us-east-1:123456789012:cluster/bytebite-prod-eks
NAME                          STATUS   ROLES    VERSION
ip-10-0-11-42.ec2.internal    Ready    <none>   v1.31.2-eks`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'Two pods share the same EKS worker node: `menu-frontend` (public UI) and `orders-etl` (needs S3 read/write). How do you grant S3 access *only* to `orders-etl` without exposing credentials to `menu-frontend`?',
          options: [
            'Attach an IAM Role via IRSA (IAM Roles for Service Accounts) to `orders-etl` only',
            'Attach S3FullAccess directly to the EC2 worker node role',
            'Hardcode AWS access keys inside the shared Docker base image',
            'Disable VPC security groups on the cluster',
          ],
          answer: 'Attach an IAM Role via IRSA (IAM Roles for Service Accounts) to `orders-etl` only',
          explanation:
            'IRSA binds least-privilege IAM roles directly to individual Kubernetes ServiceAccounts, giving temporary STS credentials only to pods authorized to use that ServiceAccount.',
        },
        toolbox: ['Amazon EKS', 'Control Plane', 'Managed Node Groups', 'Karpenter', 'IRSA', 'EKS Pod Identity'],
      },
      {
        id: 'aws-cloudformation-cdk',
        title: 'CloudFormation vs AWS CDK (IaC)',
        subtitle: 'Declarative YAML Templates, TypeScript/Python Constructs, and Drift Detection',
        readTimeMinutes: 7,
        storyHook:
          'Clicking through the AWS Console to build ByteBite’s `dev` account works once—until you need an identical `staging` and `prod` account next week. Infrastructure as Code (IaC) turns S3 buckets, IAM roles, Glue jobs, and VPCs into version-controlled, peer-reviewed code.',
        sections: [
          {
            heading: 'AWS CloudFormation: Declarative YAML Stacks',
            body: [
              '**CloudFormation** is AWS’s foundational IaC engine. You describe desired resources in declarative YAML or JSON **templates**, and CloudFormation builds a dependency graph, creates resources in the right order, and rolls back automatically if any step fails.',
              'Organize related resources into **Stacks** (e.g., `bytebite-networking`, `bytebite-data-lake`). Use **Parameters** for environment differences (`dev`/`prod`), **Outputs** for cross-stack exports, and **Change Sets** to preview exact additions, modifications, or deletions before deploying to production.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Preview Change Sets on Prod',
              text: 'Some property changes (like renaming an RDS identifier or changing a bucket name) force **Replacement**, which deletes and recreates the resource. Reviewing a Change Set catches destructive replacements before they happen.',
            },
            codeBlocks: [
              {
                title: 'CloudFormation YAML: Encrypted ByteBite S3 Curated Bucket',
                language: 'text',
                code: `AWSTemplateFormatVersion: '2010-09-09'
Parameters:
  EnvName:
    Type: String
    AllowedValues: [dev, staging, prod]
Resources:
  CuratedDataBucket:
    Type: AWS::S3::Bucket
    Properties:
      BucketName: !Sub 'bytebite-curated-data-\${EnvName}'
      VersioningConfiguration:
        Status: Enabled
      PublicAccessBlockConfiguration:
        BlockPublicAcls: true
        BlockPublicPolicy: true
        IgnorePublicAcls: true
        RestrictPublicBuckets: true`,
                expectedOutput: `Change Set preview: +1 ADD (AWS::S3::Bucket: bytebite-curated-data-prod).`,
              },
            ],
          },
          {
            heading: 'AWS CDK: IaC in TypeScript or Python',
            body: [
              'Writing 1,500 lines of repetitive CloudFormation YAML for IAM roles and VPC route tables gets tedious fast. The **AWS Cloud Development Kit (CDK)** lets you define infrastructure in real programming languages (TypeScript, Python, Java, Go) using reusable **Constructs** with sane security defaults.',
              'When you run `cdk synth`, CDK compiles your code down into standard CloudFormation templates—so you still get CloudFormation’s rollback safety, stack state, and AWS-native execution with loops, conditionals, and unit tests.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'One Line in CDK Replaces 40 Lines of YAML',
              text: 'Calling `bucket.grantRead(lambdaFn)` in CDK automatically generates the exact least-privilege IAM policy scoped to that bucket ARN and KMS key—preventing hand-typed wildcard mistakes.',
            },
            codeBlocks: [
              {
                title: 'AWS CDK (Python): Same Bucket + Least-Privilege Grant',
                language: 'python',
                code: `from aws_cdk import Stack, aws_s3 as s3
from constructs import Construct

class ByteBiteLakeStack(Stack):
    def __init__(self, scope: Construct, id: str, env_name: str, **kwargs):
        super().__init__(scope, id, **kwargs)
        curated = s3.Bucket(
            self, "CuratedDataBucket",
            bucket_name=f"bytebite-curated-data-{env_name}",
            versioned=True,
            block_public_access=s3.BlockPublicAccess.BLOCK_ALL,
            encryption=s3.BucketEncryption.KMS_MANAGED,
        )
        # Example: curated.grant_read_write(glue_role)`,
                expectedOutput: `cdk synth -> Generated ByteBiteLakeStack.template.json (100% CloudFormation).`,
              },
            ],
          },
          {
            heading: 'Drift Detection & Team Guardrails',
            body: [
              '**Configuration drift** happens when someone tweaks a security group or disables S3 versioning manually in the AWS Console during a late-night incident. CloudFormation **Drift Detection** compares actual live AWS resource settings against the template and flags every `MODIFIED` or `DELETED` property.',
              'In mature teams, restrict human console writes in production to read-only roles and push all CloudFormation/CDK changes through Git pull requests and CI/CD pipelines so code always remains the single source of truth.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Avoid Manual Hotfixes Without Back-Porting',
              text: 'Emergency console edits save the day during an outage—just immediately update your CDK/CloudFormation repo afterward, or the next deploy will silently revert the fix.',
            },
            codeBlocks: [
              {
                title: 'Run CloudFormation Drift Detection via CLI',
                language: 'bash',
                code: `aws cloudformation detect-stack-drift \\
  --stack-name bytebite-data-lake-prod`,
                expectedOutput: `{
  "StackDriftDetectionId": "d4e8f1a0-2b3c-44d5-99e1-77a8b9c0d1e2"
}
# Result: IN_SYNC (0 drifted resources)`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'Your ByteBite team wants to define infrastructure in Python with reusable constructs, loops, and automated least-privilege `grantRead()` helpers—while still deploying via native CloudFormation stacks and rollbacks. Which tool should you adopt?',
          options: [
            'AWS CDK (Cloud Development Kit)',
            'Manual AWS Console screenshots',
            'Unversioned Bash scripts using curl',
            'Amazon QuickSight SPICE',
          ],
          answer: 'AWS CDK (Cloud Development Kit)',
          explanation:
            'AWS CDK lets you author infrastructure in Python/TypeScript with high-level constructs and synthesizes straight into CloudFormation templates for safe deployment.',
        },
        toolbox: ['CloudFormation YAML', 'Change Sets', 'AWS CDK', 'Constructs', 'Drift Detection', 'IaC CI/CD'],
      },
    ],
  },
  {
    id: 'aws-ch12-architecture-finops',
    track: 'aws',
    numberLabel: 'Lesson 12',
    title: 'Architecture, Well-Architected & FinOps',
    tagline: 'Tie every AWS service together into a resilient, cost-smart production lakehouse.',
    summary:
      'Review the complete ByteBite Serverless Data Lakehouse blueprint, apply the Well-Architected 6 Pillars & DR strategies, and eliminate common AWS FinOps cost traps.',
    topics: [
      {
        id: 'aws-serverless-lakehouse',
        title: 'Blueprint: ByteBite Serverless Data Lakehouse',
        subtitle: 'End-to-End Ingestion, Medallion S3, Governance, Orchestration & BI',
        readTimeMinutes: 8,
        visualId: 'aws-lakehouse',
        storyHook:
          'You have learned two dozen AWS services individually—now it is time to connect them into one cohesive production platform. This blueprint shows how every ByteBite order flows from mobile app checkout to executive QuickSight dashboard in minutes with minimal ops overhead.',
        sections: [
          {
            heading: 'End-to-End Medallion Flow on S3',
            body: [
              '**Bronze (Raw Zone — `s3://bytebite-raw-data/`):** Kinesis Data Firehose lands streaming order events and DMS captures CDC updates from PostgreSQL in immutable raw JSON/CSV with S3 Lifecycle rules moving old files to Glacier after 90 days.',
              '**Silver (Curated Zone — `s3://bytebite-curated-data/`):** EventBridge and Step Functions (or MWAA) trigger AWS Glue Spark jobs that deduplicate records, validate schemas, mask PII, and write Snappy-compressed partitioned Parquet/Iceberg tables. **Gold (Serving Zone):** Aggregated business KPIs power Athena, Redshift Serverless + Spectrum, and QuickSight SPICE.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why Lakehouse Beats Separate Silos',
              text: 'A single governed S3 copy feeds ad-hoc SQL (Athena), high-concurrency BI (Redshift + QuickSight), and ML feature pipelines (SageMaker)—eliminating fragile duplicate ETL hops.',
            },
            tablePreview: {
              title: 'ByteBite Lakehouse Layer Mapping',
              columns: ['Layer', 'AWS Services', 'Format / Guarantee'],
              rows: [
                ['Ingest', 'API GW, Kinesis Firehose, DMS, S3', 'Immutable raw JSON / CDC logs'],
                ['Transform', 'Step Functions / MWAA + AWS Glue', 'Deduplicated Parquet / Iceberg'],
                ['Govern & Secure', 'Glue Catalog, Lake Formation, KMS, Macie', 'LF-Tags, row/column ACL, SSE-KMS'],
                ['Serve & BI', 'Athena, Redshift Spectrum, QuickSight', 'Sub-second SPICE + SQL federation'],
                ['Observe', 'CloudWatch, CloudTrail, X-Ray, Budgets', 'Composite alarms + audit trail'],
              ],
            },
          },
          {
            heading: 'Security, Metadata & Orchestration Backbone',
            body: [
              'Every bucket uses SSE-KMS Customer Managed Keys with **S3 Bucket Keys** enabled, VPC **Gateway Endpoints** keep Glue/Athena traffic off the public internet (saving NAT Gateway charges), and **Lake Formation** enforces LF-Tag row/column rules uniformly across engines.',
              'Meanwhile, **CloudWatch Composite Alarms** alert Slack/PagerDuty if a Glue job fails or an SQS DLQ grows, **CloudTrail** audits every API call, and **DataZone** lets analysts self-serve trusted tables without asking engineers for raw bucket access.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Don’t Over-Engineer Day One',
              text: 'Start with Athena + Glue + QuickSight SPICE before adding a provisioned Redshift cluster or EKS. Introduce Redshift Serverless or EKS only when concurrency SLAs or custom workloads justify the baseline cost.',
            },
            codeBlocks: [
              {
                title: 'Verify Medallion S3 Prefixes Exist via CLI',
                language: 'bash',
                code: `aws s3 ls s3://bytebite-raw-data/
aws s3 ls s3://bytebite-curated-data/`,
                expectedOutput: `PRE orders/
PRE customers/
PRE menu_events/
---
PRE orders/
PRE daily_menu_sales/
PRE kpis/`,
              },
            ],
          },
          {
            heading: 'Evolution Path: Iceberg ACID & Real-Time Streaming',
            body: [
              'As ByteBite matures to handle GDPR deletion requests (“forget customer `cust-8841`”) and late-arriving delivery adjustments, upgrade Silver/Gold tables from plain Parquet to **Apache Iceberg** in AWS Glue Data Catalog.',
              'Iceberg adds row-level `MERGE`, `UPDATE`, `DELETE`, schema evolution, and time-travel queries right on top of S3—making incremental upserts clean and auditable without rewriting entire date partitions.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Interview Gold: Trace One Event End-to-End',
              text: 'Practice drawing ByteBite’s lakehouse from left to right on a whiteboard: Source → Ingest → Raw S3 → Orchestrated Glue ETL → Curated Parquet/Iceberg → Lake Formation + KMS → Athena/Redshift → QuickSight + Monitoring.',
            },
            codeBlocks: [
              {
                title: 'Athena Iceberg Merge for Late-Arriving Order Updates',
                language: 'sql',
                code: `MERGE INTO bytebite_curated.orders_iceberg t
USING bytebite_raw.order_updates_staging s
ON t.order_id = s.order_id
WHEN MATCHED THEN
  UPDATE SET status = s.status, total_amount = s.total_amount
WHEN NOT MATCHED THEN
  INSERT (order_id, customer_id, status, total_amount, dt)
  VALUES (s.order_id, s.customer_id, s.status, s.total_amount, s.dt);`,
                expectedOutput: `MERGE completed: 1,284 rows updated, 49,810 rows inserted into bytebite_curated.orders_iceberg.`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'In the ByteBite Serverless Data Lakehouse, which combination eliminates NAT Gateway fees when Glue/EC2 reads from S3 and enforces column-level PII protection for Athena analysts?',
          options: [
            'S3 VPC Gateway Endpoint + AWS Lake Formation LF-Tags/Data Filters',
            'Public Internet Gateway + shared IAM root key',
            'Unencrypted CSV files + manual spreadsheet filtering',
            'Separate Redshift cluster per analyst team',
          ],
          answer: 'S3 VPC Gateway Endpoint + AWS Lake Formation LF-Tags/Data Filters',
          explanation:
            'S3 VPC Gateway Endpoints are free and keep traffic on AWS’s private backbone, while Lake Formation enforces fine-grained column/row security centrally.',
        },
        toolbox: ['Serverless Lakehouse', 'Medallion S3', 'Apache Iceberg', 'VPC Gateway Endpoint', 'Lake Formation', 'QuickSight SPICE'],
      },
      {
        id: 'aws-well-architected-dr',
        title: 'Well-Architected 6 Pillars & DR Strategies',
        subtitle: 'Multi-AZ HA vs Multi-Region Disaster Recovery, RTO vs RPO',
        readTimeMinutes: 7,
        storyHook:
          'When an entire AWS region experiences an outage, will ByteBite lose 5 minutes of orders or 5 hours? Will checkout recover in 2 minutes or 2 days? Designing against the AWS Well-Architected Framework forces you to answer those tradeoffs deliberately *before* disaster strikes.',
        sections: [
          {
            heading: 'The 6 Pillars of AWS Well-Architected',
            body: [
              'Every production review evaluates six pillars: **1. Operational Excellence** (IaC, runbooks, automated alerts), **2. Security** (least-privilege IAM, KMS, CloudTrail), **3. Reliability** (Multi-AZ HA, retries, DR testing), **4. Performance Efficiency** (Parquet, caching, right-sizing), **5. Cost Optimization** (FinOps, Spot, lifecycle rules), and **6. Sustainability** (serverless, Graviton ARM chips, shutting down idle dev environments).',
              'Use the free **AWS Well-Architected Tool** in the console before major launches to log high-risk items (HRIs) and build a prioritized remediation roadmap.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'RTO vs RPO — Never Mix Them Up',
              text: '**RPO (Recovery Point Objective)** = maximum *data loss* tolerated (measured in time back, e.g., 15 min). **RTO (Recovery Time Objective)** = maximum *downtime* tolerated before the system is back online.',
            },
            tablePreview: {
              title: 'Multi-Region Disaster Recovery Spectrum (Cost ↑, RTO/RPO ↓)',
              columns: ['DR Strategy', 'RTO / RPO', 'Idle Standby Cost', 'How It Works'],
              rows: [
                ['Backup & Restore', 'Hours', 'Lowest ($)', 'Replicate S3/snapshots; build infra only on failure'],
                ['Pilot Light', '10s of mins', 'Low ($$)', 'Data live/replicated; core compute stopped until failover'],
                ['Warm Standby', 'Minutes', 'Medium ($$$)', 'Scaled-down full copy always running; scale up on failover'],
                ['Multi-Site Active-Active', 'Near-zero', 'Highest ($$$$)', 'Full traffic served simultaneously in 2+ regions'],
              ],
            },
          },
          {
            heading: 'Multi-AZ (HA) vs Multi-Region (DR)',
            body: [
              '**High Availability (Multi-AZ)** protects against single data-center failures (power, cooling, fiber cut) inside one region—using Multi-AZ RDS, ECS tasks spread across 3 AZs, and S3’s built-in 11 nines of durability across multiple facilities.',
              '**Disaster Recovery (Multi-Region)** protects against rare regional outages or large-scale misconfigurations using **S3 Cross-Region Replication (CRR)**, DynamoDB Global Tables, RDS cross-region read replicas, and **Route 53 health-checked DNS failover**.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Untested Backups Are Not Backups',
              text: 'Teams routinely discover during a real outage that their KMS key wasn’t shared to the DR region or an IAM policy blocked snapshot restores. Run scheduled **Game Days** twice a year to verify actual RTO/RPO.',
            },
            codeBlocks: [
              {
                title: 'Inspect S3 Cross-Region Replication Status via CLI',
                language: 'bash',
                code: `aws s3api get-bucket-replication \\
  --bucket bytebite-curated-data`,
                expectedOutput: `{
  "ReplicationConfiguration": {
    "Rules": [{
      "ID": "replicate-to-us-west-2",
      "Status": "Enabled",
      "Destination": { "Bucket": "arn:aws:s3:::bytebite-curated-data-dr" }
    }]
  }
}`,
              },
            ],
          },
          {
            heading: 'Matching DR Tier to Business Impact',
            body: [
              'Not every ByteBite workload deserves Active-Active pricing. Use **Multi-Site Active-Active** or **Warm Standby** for revenue-critical Checkout and Driver Dispatch APIs where every minute offline costs thousands of dollars.',
              'For internal historical analytics dashboards and nightly BI reports, **Backup & Restore** or **Pilot Light** using S3 CRR + CDK templates delivers strong resilience at a fraction of the monthly bill.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Match Strategy to SLA, Not Ego',
              text: 'Cutting RTO from 1 hour to 10 seconds often triples cloud cost. Always validate RTO/RPO requirements with business stakeholders in writing before architecting Active-Active.',
            },
            codeBlocks: [
              {
                title: 'List High-Risk Issues from Well-Architected Tool',
                language: 'bash',
                code: `aws wellarchitected list-workloads \\
  --workload-name-prefix ByteBite`,
                expectedOutput: `Workload: ByteBite-Data-Platform | RiskCounts: HIGH=1, MEDIUM=3, LOW=12`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite’s checkout service requires near-zero downtime and zero data loss even if an entire AWS region fails, and budget is approved for high reliability. Which DR strategy meets that target?',
          options: [
            'Multi-Site Active-Active across two AWS regions',
            'Backup and Restore with weekly tape exports',
            'Single-AZ EC2 instance with local disk storage',
            'Pilot Light with un-replicated database',
          ],
          answer: 'Multi-Site Active-Active across two AWS regions',
          explanation:
            'Active-Active serves live traffic from multiple regions simultaneously with synchronized data, achieving near-zero RTO and RPO at the highest standby cost.',
        },
        toolbox: ['Well-Architected 6 Pillars', 'RTO vs RPO', 'Multi-AZ HA', 'Backup & Restore', 'Pilot Light / Warm Standby', 'Active-Active DR'],
      },
      {
        id: 'aws-finops-cost',
        title: 'AWS FinOps & Cost Optimization Traps',
        subtitle: 'Cost Explorer, Savings Plans, Reserved vs Spot, and Data Lake Cost Leaks',
        readTimeMinutes: 7,
        storyHook:
          'Cloud makes it effortless to launch a 32-node cluster in 10 seconds—and just as effortless to double your AWS bill without noticing. FinOps blends engineering discipline with financial visibility so every dollar spent on ByteBite directly powers diner growth.',
        sections: [
          {
            heading: 'Compute Purchasing Options: On-Demand, Savings Plans & Spot',
            body: [
              '**On-Demand** is the flexible list price—great for short experiments or unpredictable spikes. For steady 24/7 baseline workloads (like EKS nodes, Fargate, Lambda, or EC2), **Compute Savings Plans** commit to a consistent $/hour spend for 1 or 3 years and slash bills up to **66%** across instance families and regions automatically.',
              '**Reserved Instances (RIs)** offer deep discounts for fixed engines like RDS, Redshift, or ElastiCache. For fault-tolerant batch ETL, Spark executors, and Fargate batch jobs, **Spot Instances** use spare AWS capacity at up to **90% off**—just handle the 2-minute interruption warning gracefully.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use a Blended Compute Portfolio',
              text: 'Cover steady baseline compute with Savings Plans/RIs, scale unpredictable web spikes with On-Demand, and offload resumable batch ETL workers onto **Spot** + **Graviton (ARM)** processors.',
            },
            tablePreview: {
              title: 'AWS Compute Pricing Models',
              columns: ['Option', 'Typical Discount', 'Commitment', 'Best ByteBite Fit'],
              rows: [
                ['On-Demand', '0% (baseline)', 'None', 'New launches & spiky peaks'],
                ['Savings Plans', 'Up to 66%', '1 or 3 yr $/hr', 'Steady ECS Fargate, Lambda, EC2'],
                ['Reserved Instances', 'Up to 72%', '1 or 3 yr specific', 'Production RDS / Redshift / ElastiCache'],
                ['Spot Instances', 'Up to 90%', 'Interruptible (2-min notice)', 'Glue Flex, EMR/EKS batch, Fargate Spot'],
              ],
            },
          },
          {
            heading: 'Top 5 S3, Athena & Glue Cost Traps',
            body: [
              'Most runaway data engineering bills come from a handful of predictable traps: **1.** Querying unpartitioned CSV/JSON in Athena instead of Snappy Parquet + partition filters. **2.** Leaving **S3 noncurrent versions** or incomplete multipart uploads piling up forever without Lifecycle rules.',
              '**3.** Routing S3/DynamoDB traffic from private VPC subnets through paid **NAT Gateways** ($0.045/GB) instead of free **VPC Gateway Endpoints**. **4.** Over-provisioning Glue DPUs or leaving interactive dev notebooks running all weekend. **5.** Forgetting CloudWatch log retention and KMS **S3 Bucket Keys**.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Incomplete Multipart Uploads Are Invisible in Console',
              text: 'A failed large Spark/CLI upload leaves hidden billable byte fragments in S3. Add a single bucket lifecycle rule to abort incomplete multipart uploads after 7 days—instant free savings.',
            },
            codeBlocks: [
              {
                title: 'Inspect Top Cost Drivers by Service in Cost Explorer',
                language: 'bash',
                code: `aws ce get-cost-and-usage \\
  --time-period Start=2026-11-01,End=2026-12-01 \\
  --granularity MONTHLY \\
  --metrics UnblendedCost \\
  --group-by Type=DIMENSION,Key=SERVICE`,
                expectedOutput: `Amazon S3:       $2,140.20
AWS Glue:        $1,890.55
Amazon Redshift: $3,420.00
EC2 - Other(NAT):  $685.10  <-- Add S3 Gateway Endpoint!`,
              },
            ],
          },
          {
            heading: 'Continuous FinOps Culture with Cost Explorer & Tags',
            body: [
              'Use **AWS Cost Explorer** to compare unit economics—not just raw bills. If ByteBite’s order volume grew 40% while total AWS cost grew 15%, your **cost per 1,000 orders** actually *dropped*. Pair Cost Explorer recommendations with **AWS Compute Optimizer** to right-size over-provisioned EC2, EBS (`gp2` → `gp3`), and Lambda memory.',
              'Tag every resource with `Owner`, `Env`, and `Pipeline`, automate nightly shutdown of dev Redshift/EC2 clusters, and review top-10 cost deltas for 15 minutes in your team’s monthly sprint retro.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Track Unit Cost, Not Just Total Bill',
              text: 'Executives celebrate growth when you report “Data platform cost dropped from $0.42 to $0.28 per 1,000 delivered orders” instead of just showing a rising monthly invoice.',
            },
            codeBlocks: [
              {
                title: 'Add S3 Lifecycle Rule to Abort Stale Multipart Uploads',
                language: 'bash',
                code: `aws s3api put-bucket-lifecycle-configuration \\
  --bucket bytebite-raw-data \\
  --lifecycle-configuration '{
    "Rules": [{
      "ID": "cleanup-incomplete-uploads",
      "Status": "Enabled",
      "Filter": { "Prefix": "" },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
    }]
  }'`,
                expectedOutput: `Lifecycle rule 'cleanup-incomplete-uploads' applied to bytebite-raw-data.`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'Cost Explorer shows `EC2 - Other` (NAT Gateway data processing) jumped to $900/month because Glue ETL jobs in private subnets move terabytes to and from `bytebite-curated-data`. What zero-cost networking fix eliminates that charge?',
          options: [
            'Create an S3 VPC Gateway Endpoint and route private subnets through it',
            'Convert all Parquet files back to uncompressed CSV',
            'Move the S3 bucket to a different AWS region',
            'Increase the number of NAT Gateways in the VPC',
          ],
          answer: 'Create an S3 VPC Gateway Endpoint and route private subnets through it',
          explanation:
            'An S3 VPC Gateway Endpoint has no hourly or per-GB processing fee and keeps S3 traffic off paid NAT Gateways inside AWS’s private network.',
        },
        toolbox: ['AWS FinOps', 'Cost Explorer', 'Savings Plans', 'Spot Instances', 'NAT Gateway Trap', 'gp2 to gp3'],
      },
    ],
  },
];
