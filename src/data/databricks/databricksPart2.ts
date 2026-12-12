import type { Chapter } from '../../types/curriculum';

export const databricksPart2Chapters: Chapter[] = [
  {
    id: 'dbx-ch7-dlt-streaming',
    track: 'databricks',
    numberLabel: 'Lesson 7',
    title: 'Delta Live Tables (DLT) & Streaming',
    tagline: 'Ingest ByteBite orders continuously or incrementally with checkpoints, watermarks, and declarative quality rules.',
    summary:
      'Learn how Databricks unifies batch and streaming through Structured Streaming, Delta Live Tables (DLT), and declarative data quality expectations so broken restaurant payloads never corrupt Silver or Gold analytics.',
    topics: [
      {
        id: 'dbx-structured-streaming',
        title: 'Structured Streaming & Incremental Ingestion',
        subtitle: 'readStream, writeStream, trigger modes, checkpoints, and watermarks',
        readTimeMinutes: 10,
        storyHook:
          'Every Friday at 7:00 PM, ByteBite receives 40,000 order events per minute. Re-reading the entire orders folder every 5 minutes burns compute and misses SLA—Structured Streaming lets Spark process only the brand-new rows with exactly-once guarantees.',
        sections: [
          {
            heading: '1. Turning Batch Queries into Streams with readStream and writeStream',
            body: [
              'Spark Structured Streaming treats an incoming stream as an unbounded table where new rows are continuously appended. Instead of calling spark.read and df.write, you swap in spark.readStream and df.writeStream while keeping the exact same DataFrame transformations (filter, select, withColumn, join).',
              'In the ByteBite lakehouse, raw JSON order events land in cloud storage via Auto Loader (cloudFiles). Auto Loader tracks discovered files in RocksDB state and handles schema evolution automatically, making it the recommended Databricks source for incremental file ingestion.',
              'Every streaming write requires a checkpointLocation. That directory stores the transaction offset log and operator state so if a cluster restarts mid-batch, Spark resumes from the exact byte offset where it left off without duplicating rows into bytebite.bronze.orders.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Delete or Reuse a Checkpoint Directory',
              text: 'Deleting a checkpoint forces the stream to reprocess every historical file from scratch, causing duplicates unless you merge idempotently. Sharing one checkpoint between two different queries corrupts offset tracking immediately.',
            },
            codeBlocks: [
              {
                title: 'Auto Loader + Structured Streaming for ByteBite Orders',
                language: 'python',
                code: `from pyspark.sql import functions as F

orders_stream = (
    spark.readStream
    .format("cloudFiles")
    .option("cloudFiles.format", "json")
    .option("cloudFiles.schemaLocation", "/Volumes/bytebite/raw/schemas/orders")
    .load("/Volumes/bytebite/raw/landing/orders/")
    .withColumn("ingested_at", F.current_timestamp())
)

query = (
    orders_stream.writeStream
    .format("delta")
    .option("checkpointLocation", "/Volumes/bytebite/raw/checkpoints/orders_bronze")
    .outputMode("append")
    .trigger(availableNow=True)
    .toTable("bytebite.bronze.orders")
)`,
                expectedOutput: `StreamingQuery started: orders_bronze
trigger: availableNow=True (processed 14,820 new JSON rows in 2 micro-batches)
Committed batchId=12 to bytebite.bronze.orders
Query terminated cleanly after draining all pending files.`,
              },
            ],
          },
          {
            heading: '2. Choosing Trigger Modes: availableNow vs processingTime',
            body: [
              'A common myth is that Structured Streaming requires an expensive 24/7 cluster. With trigger(availableNow=True), Databricks runs a streaming job like a smart batch job: it reads all newly arrived files across bounded micro-batches, updates the checkpoint, commits to Delta Lake, and shuts the cluster down.',
              'When dashboards genuinely need sub-minute freshness—such as live courier tracking or active kitchen delays—switch to trigger(processingTime="30 seconds") on a continuously running cluster. For legacy workloads you may still see trigger(once=True), which Databricks recommends replacing with availableNow=True because availableNow respects maxFilesPerTrigger and scales safely across huge backlogs.',
            ],
            tablePreview: {
              title: 'Structured Streaming Trigger Modes at ByteBite',
              columns: ['Trigger Mode', 'Cluster Behavior', 'Best ByteBite Use Case', 'Cost Profile'],
              rows: [
                ['availableNow=True', 'Drains backlog in micro-batches then stops', 'Hourly orders & menu_items ingestion', 'Lowest (pay per minute)'],
                ['processingTime="30 seconds"', 'Runs micro-batches every 30s continuously', 'Live kitchen SLA & courier ETA board', 'Moderate to high'],
                ['continuous="1 second"', 'Millisecond experimental engine (limited ops)', 'Ultra-low-latency stateless filtering', 'High (always on)'],
              ],
              caption: 'Default to availableNow=True until a business stakeholder proves a need for sub-minute latency.',
            },
          },
          {
            heading: '3. Handling Late Data with Event-Time Watermarks',
            body: [
              'Mobile delivery apps often lose signal in elevators or tunnels, so an order placed at 19:02 may arrive at 19:18. If you run a streaming aggregation without a watermark, Spark must hold every historical 5-minute window in memory forever until the cluster crashes with an OutOfMemoryError.',
              'A watermark tells Spark how long to wait for late events before finalizing a window and evicting its state from memory. In the snippet below, withWatermark("order_ts", "10 minutes") accepts orders up to 10 minutes late relative to the maximum event timestamp seen so far, and safely drops older stragglers.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Event Time Beats Processing Time',
              text: 'Always watermark and window on the timestamp when the customer tapped Place Order (order_ts), never on ingested_at. Network backlogs distort ingested_at and silently break revenue-per-hour reports.',
            },
            codeBlocks: [
              {
                title: '5-Minute Windowed Revenue with 10-Minute Watermark',
                language: 'python',
                code: `late_safe_metrics = (
    spark.readStream.table("bytebite.bronze.orders")
    .withWatermark("order_ts", "10 minutes")
    .groupBy(
        F.window("order_ts", "5 minutes"),
        "restaurant_id"
    )
    .agg(F.sum("total_amount").alias("gross_sales"))
)`,
                expectedOutput: `watermark: 10 minutes on order_ts
window: [19:00-19:05] | restaurant_id: R-104 | gross_sales: 842.50
window: [19:05-19:10] | restaurant_id: R-104 | gross_sales: 1094.00
State evicted for windows older than max(order_ts) - 10m.`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite wants incremental ingestion of raw order JSON files once every hour with minimal cloud cost and automatic recovery if a job fails halfway through a backlog. Which configuration should you pick?',
          options: [
            'spark.read.json() with overwrite mode on a 24/7 cluster',
            'cloudFiles + checkpointLocation + trigger(availableNow=True)',
            'cloudFiles without a checkpointLocation + trigger(processingTime="1 second")',
            'withWatermark("ingested_at", "24 hours") with no trigger',
          ],
          answer: 'cloudFiles + checkpointLocation + trigger(availableNow=True)',
          explanation:
            'Auto Loader (cloudFiles) discovers only new files, checkpointLocation preserves exactly-once offsets across failures, and availableNow=True drains all pending micro-batches and terminates the cluster to save cost.',
        },
        toolbox: [
          'spark.readStream / writeStream',
          'Auto Loader (cloudFiles)',
          'checkpointLocation',
          'trigger(availableNow=True)',
          'withWatermark()',
        ],
      },
      {
        id: 'dbx-dlt-pipelines',
        title: 'Delta Live Tables (DLT) Declarative Pipelines',
        subtitle: '@dlt.table, Streaming Tables vs Materialized Views, Triggered vs Continuous',
        readTimeMinutes: 11,
        visualId: 'dbx-medallion',
        storyHook:
          'Writing 12 separate notebooks to orchestrate Bronze, Silver, and Gold dependencies turns every schema change into a fragile domino game. Delta Live Tables lets ByteBite declare what each table should look like—and Databricks builds, schedules, optimizes, and recovers the DAG automatically.',
        sections: [
          {
            heading: '1. Declarative Pipelines with @dlt.table',
            body: [
              'With Delta Live Tables (DLT), you stop writing imperative boilerplate like saveAsTable, retry loops, and manual MERGE scheduling. Instead, you decorate Python functions with @dlt.table (or write CREATE OR REFRESH SQL statements) and reference upstream datasets using dlt.read("...") or dlt.read_stream("...").',
              'Databricks parses the pipeline code before running anything, constructs the dependency graph automatically across Bronze, Silver, and Gold, chooses cluster sizing via Enhanced Autoscaling, and emits operational event logs tracking every row read, dropped, and written.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think Recipe, Not Kitchen Choreography',
              text: 'In imperative notebooks, you tell Spark the exact execution order step by step. In DLT, you declare the final tables and their upstream links—the DLT engine figures out parallelism, ordering, checkpointing, and incremental refresh.',
            },
            codeBlocks: [
              {
                title: 'Bronze and Silver ByteBite Orders in Python DLT',
                language: 'python',
                code: `import dlt
from pyspark.sql import functions as F

@dlt.table(
    name="bronze_orders",
    comment="Raw ByteBite orders ingested incrementally via Auto Loader"
)
def bronze_orders():
    return (
        spark.readStream.format("cloudFiles")
        .option("cloudFiles.format", "json")
        .load("/Volumes/bytebite/raw/landing/orders/")
    )

@dlt.table(
    name="silver_orders_clean",
    comment="Deduplicated, typed orders joined with active restaurants"
)
def silver_orders_clean():
    orders = dlt.read_stream("bronze_orders")
    restaurants = dlt.read("bytebite.silver.restaurants")
    return (
        orders.join(restaurants, "restaurant_id", "inner")
        .select("order_id", "customer_id", "restaurant_id", "cuisine", "total_amount", "order_ts")
    )`,
                expectedOutput: `DLT DAG compiled:
  [bronze_orders] (Streaming Table)
         |
         v
  [silver_orders_clean] (Streaming Table) <-- [bytebite.silver.restaurants] (Lookup)`,
              },
            ],
          },
          {
            heading: '2. Streaming Tables vs Materialized Views',
            body: [
              'Every DLT dataset falls into one of two core execution models. A Streaming Table processes each input row strictly once in append-only fashion using dlt.read_stream() (or CREATE STREAMING TABLE in SQL). It is ideal for Bronze ingestion and Silver event enrichment.',
              'A Materialized View (defined via dlt.read() or CREATE MATERIALIZED VIEW in SQL) reflects the exact result of a query—including complex aggregations, window functions, and multi-table joins—and refreshes incrementally when Databricks detects changed source rows. Use Materialized Views for Gold KPIs like daily revenue per city or top menu_items.',
            ],
            tablePreview: {
              title: 'Streaming Table vs Materialized View',
              columns: ['Feature', 'Streaming Table', 'Materialized View'],
              rows: [
                ['Read API', 'dlt.read_stream() / STREAM()', 'dlt.read() / SQL FROM table'],
                ['Row Semantics', 'Each new row processed exactly once', 'Always matches query over current source state'],
                ['Handles Updates/Deletes?', 'Append-only (use APPLY CHANGES for CDC)', 'Yes, recomputes or incrementally refreshes'],
                ['ByteBite Layer', 'Bronze orders & Silver order_items', 'Gold restaurant_daily_revenue'],
              ],
              caption: 'Stream-static joins work naturally in Streaming Tables when enriching orders with slowly changing restaurants.',
            },
          },
          {
            heading: '3. Triggered vs Continuous Pipeline Modes',
            body: [
              'Just like Structured Streaming triggers, DLT pipelines run in two modes. Triggered mode processes all newly available data once, refreshes every downstream Materialized View, and shuts down compute when finished—perfect for scheduled hourly or daily SLAs.',
              'Continuous mode keeps the pipeline cluster alive indefinitely, pushing micro-batches as soon as files arrive to maintain sub-second to few-second latency for real-time operations. You can also toggle Development mode while coding so Databricks keeps the cluster warm between test runs and skips expensive retries.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Leave Development Mode On in Production',
              text: 'Development mode disables automatic error retries and keeps idle clusters running to speed up iteration. Always switch production pipelines to Production mode so transient cloud hiccups recover automatically and clusters terminate cleanly.',
            },
            codeBlocks: [
              {
                title: 'Gold Materialized View in DLT SQL',
                language: 'sql',
                code: `CREATE OR REFRESH MATERIALIZED VIEW gold_daily_city_sales
COMMENT "Daily ByteBite revenue aggregated by city and cuisine"
AS
SELECT
    DATE(o.order_ts) AS order_date,
    r.city,
    r.cuisine,
    COUNT(DISTINCT o.order_id) AS order_count,
    ROUND(SUM(o.total_amount), 2) AS gross_revenue
FROM LIVE.silver_orders_clean o
JOIN bytebite.silver.restaurants r
  ON o.restaurant_id = r.restaurant_id
GROUP BY DATE(o.order_ts), r.city, r.cuisine;`,
                expectedOutput: `Materialized View bytebite.gold.gold_daily_city_sales refreshed.
Updated 42 partitions in 4.8s (incremental refresh mode).`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'Which DLT dataset type should ByteBite use for a Gold table computing SUM(total_amount) grouped by city and cuisine where upstream Silver orders can receive late updates and cancellations?',
          options: [
            'Streaming Table reading with dlt.read_stream()',
            'Materialized View reading with dlt.read()',
            'Temporary view with no persistence',
            'External CSV table without Delta transaction logs',
          ],
          answer: 'Materialized View reading with dlt.read()',
          explanation:
            'Materialized Views support full aggregation semantics and stay accurate when upstream rows are updated or deleted, whereas Streaming Tables are designed for append-only once-only processing.',
        },
        toolbox: [
          '@dlt.table',
          'dlt.read() vs dlt.read_stream()',
          'Streaming Tables',
          'Materialized Views',
          'Triggered vs Continuous Mode',
        ],
      },
      {
        id: 'dbx-dlt-expectations',
        title: 'DLT Expectations & Quarantine Tables',
        subtitle: 'expect, expect_or_drop, expect_or_fail, and isolating bad records',
        readTimeMinutes: 9,
        storyHook:
          'A partner restaurant POS bug sends 300 orders with negative prices and NULL customer IDs during lunch rush. Without guardrails, those rows skew executive revenue dashboards; with DLT Expectations, ByteBite catches and quarantines them automatically while valid orders keep flowing.',
        sections: [
          {
            heading: '1. The Three Action Modes for Data Quality Rules',
            body: [
              'DLT Expectations embed data quality assertions directly inside your table definitions using boolean SQL expressions. Instead of running separate brittle validation scripts after bad data has already landed, every row is checked during pipeline execution.',
              'Choose among three severity modes based on business impact: expect (warn and log metric only—row still flows through), expect_or_drop (silently drop violating rows and record counts in the event log), and expect_or_fail (abort the entire pipeline update immediately before corrupting downstream tables).',
            ],
            tablePreview: {
              title: 'DLT Expectation Actions Compared',
              columns: ['Python Decorator', 'SQL Clause', 'Row Handling', 'When to Use at ByteBite'],
              rows: [
                ['@dlt.expect', 'ON VIOLATION (warn)', 'Kept in table, metric logged', 'Non-critical fields like delivery_note'],
                ['@dlt.expect_or_drop', 'ON VIOLATION DROP ROW', 'Dropped from target table', 'Malformed optional promo events'],
                ['@dlt.expect_or_fail', 'ON VIOLATION FAIL UPDATE', 'Fails entire update atomically', 'Duplicate PK or corrupted payout ledger'],
              ],
              caption: 'Use @dlt.expect_all_or_drop({"rule1": "...", "rule2": "..."}) to group multiple rules cleanly in a dictionary.',
            },
          },
          {
            heading: '2. Applying Expectations in Python and SQL',
            body: [
              'Expectations are version-controlled right beside your transformation logic and automatically tracked in the DLT UI Data Quality tab and system event log table. Managers can inspect exact pass/fail percentages over time without writing custom monitoring queries.',
              'Remember that expect_or_drop keeps your Silver table spotless, but dropped rows disappear from downstream tables unless you also route them to a quarantine table for engineering triage and restaurant support.',
            ],
            codeBlocks: [
              {
                title: 'Multi-Rule Quality Gate on Silver Orders',
                language: 'python',
                code: `import dlt

silver_rules = {
    "valid_order_id": "order_id IS NOT NULL",
    "positive_total": "total_amount > 0",
    "valid_status": "order_status IN ('placed', 'preparing', 'delivered', 'cancelled')"
}

@dlt.table(name="silver_orders_validated")
@dlt.expect_all_or_drop(silver_rules)
@dlt.expect("known_customer", "customer_id IS NOT NULL")
def silver_orders_validated():
    return dlt.read_stream("bronze_orders")`,
                expectedOutput: `Data Quality Metrics (silver_orders_validated):
  valid_order_id  : 100.0% passed (0 dropped)
  positive_total  :  98.9% passed (142 dropped)
  valid_status    : 100.0% passed (0 dropped)
  known_customer  :  99.6% passed (51 warned, kept)`,
              },
            ],
          },
          {
            heading: '3. Building a Quarantine Table Pattern',
            body: [
              'Dropping bad records solves dashboard pollution but destroys auditability—finance still wants to investigate those 142 negative-amount orders. The standard Lakehouse pattern adds a boolean column is_quarantined by evaluating the rules once on a shared intermediate table or view.',
              'From that tagged dataset, one downstream table filters WHERE NOT is_quarantined to feed Silver analytics, while a parallel table filters WHERE is_quarantined to store rejected payloads along with ingestion metadata so engineers can fix the upstream bug and replay them later.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Lose Bad Money Rows Silently',
              text: 'For financial entities like orders and payments, prefer the quarantine pattern over plain expect_or_drop. Once dropped without a quarantine table, recovering bad POS payloads requires hunting back through raw Bronze files.',
            },
            codeBlocks: [
              {
                title: 'Quarantine Routing in SQL DLT',
                language: 'sql',
                code: `CREATE OR REFRESH STREAMING TABLE silver_orders_quarantine
AS
SELECT *, current_timestamp() AS quarantined_at
FROM STREAM(LIVE.bronze_orders)
WHERE order_id IS NULL
   OR total_amount <= 0
   OR order_status NOT IN ('placed', 'preparing', 'delivered', 'cancelled');`,
                expectedOutput: `Quarantined 142 invalid order records into bytebite.silver.silver_orders_quarantine.
Zero data loss; ready for POS partner debugging.`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite Finance insists that zero negative-amount orders may enter Gold revenue tables, AND every rejected row must remain queryable for auditing. What is the best DLT pattern?',
          options: [
            'Use @dlt.expect("pos", "total_amount > 0") so bad rows stay in Gold',
            'Use @dlt.expect_or_drop without any secondary table',
            'Filter valid rows to Silver and route invalid rows to a quarantine table',
            'Disable expectations and fix rows manually in Excel',
          ],
          answer: 'Filter valid rows to Silver and route invalid rows to a quarantine table',
          explanation:
            'A quarantine table isolates invalid records for auditing and replay while keeping Silver and Gold strictly clean—delivering both data quality and zero data loss.',
        },
        toolbox: [
          '@dlt.expect',
          '@dlt.expect_or_drop',
          '@dlt.expect_or_fail',
          '@dlt.expect_all_or_drop',
          'Quarantine Table Pattern',
        ],
      },
    ],
  },
  {
    id: 'dbx-ch8-unity-catalog',
    track: 'databricks',
    numberLabel: 'Lesson 8',
    title: 'Unity Catalog & Data Governance',
    tagline: 'Govern every ByteBite table, volume, and ML model with one 3-level namespace and fine-grained security.',
    summary:
      'Master Unity Catalog architecture: the catalog.schema.table hierarchy, external locations, managed vs external tables, Volumes for unstructured files, row filters, column masks, and automatic column-level lineage.',
    topics: [
      {
        id: 'dbx-uc-namespace',
        title: '3-Level Namespace, Metastores & Storage Credentials',
        subtitle: 'catalog.schema.table, External Locations, and centralized governance',
        readTimeMinutes: 9,
        storyHook:
          'When ByteBite expands from one region to three—and separates analytics, finance, and ML workspaces—the legacy Hive Metastore collapses under duplicate permissions. Unity Catalog replaces siloed metastores with one centralized governance layer across all workspaces.',
        sections: [
          {
            heading: '1. Understanding the 3-Level Namespace',
            body: [
              'Every securable data asset in Unity Catalog is uniquely addressed with three levels: catalog.schema.object. Typically, catalogs isolate environments or business domains (bytebite_dev, bytebite_prod), schemas group logical layers or subjects (bronze, silver, gold, ml), and objects represent tables, views, volumes, functions, or registered models.',
              'Above all catalogs sits a single regional Metastore per cloud region. Because identities (users, groups, service principals) and grants live at the Metastore level, granting SELECT on bytebite_prod.gold.orders works identically in SQL warehouses, Python notebooks, and DLT pipelines.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Catalogs Separate Environments, Schemas Separate Layers',
              text: 'Prefer bytebite_dev.silver.orders and bytebite_prod.silver.orders over mixing dev_orders and prod_orders inside one schema. Clean catalog boundaries make promoting code and locking down production permissions effortless.',
            },
            codeBlocks: [
              {
                title: 'Provisioning ByteBite Catalog and Medallion Schemas',
                language: 'sql',
                code: `CREATE CATALOG IF NOT EXISTS bytebite_prod
  COMMENT 'Production lakehouse for ByteBite food delivery';

USE CATALOG bytebite_prod;

CREATE SCHEMA IF NOT EXISTS bronze COMMENT 'Raw ingested tables';
CREATE SCHEMA IF NOT EXISTS silver COMMENT 'Cleaned, conformed entities';
CREATE SCHEMA IF NOT EXISTS gold   COMMENT 'Business KPIs and BI marts';

SELECT current_catalog(), current_schema();`,
                expectedOutput: `current_catalog() | current_schema()
------------------+-----------------
bytebite_prod     | default`,
              },
            ],
          },
          {
            heading: '2. Storage Credentials and External Locations',
            body: [
              'Historically, engineers pasted AWS access keys or Azure SAS tokens straight into notebooks—a massive security risk. Unity Catalog eliminates hardcoded secrets using two paired objects: a Storage Credential (wrapping a cloud IAM role or Managed Identity) and an External Location (binding a cloud bucket prefix like s3://bytebite-raw-prod/ to that credential).',
              'Once an admin configures the External Location, data engineers can read or write governed paths using simple grants (READ FILES, WRITE FILES, CREATE EXTERNAL TABLE) without ever seeing or rotating raw cloud keys.',
            ],
            tablePreview: {
              title: 'Unity Catalog Hierarchy Objects',
              columns: ['Object Level', 'Example', 'Primary Purpose'],
              rows: [
                ['Metastore', 'us-east-1-metastore', 'Top-level container holding catalogs & credentials'],
                ['Catalog', 'bytebite_prod', 'Top boundary for environment or business unit'],
                ['Schema', 'silver', 'Logical grouping of tables, views, and volumes'],
                ['External Location', 's3://bytebite-raw-prod/', 'Governed bridge between path and IAM credential'],
              ],
              caption: 'One External Location per bucket/prefix prevents overlapping, ambiguous cloud access policies.',
            },
          },
          {
            heading: '3. Inspecting Metadata via INFORMATION_SCHEMA',
            body: [
              'Unity Catalog exposes an ANSI-standard system.information_schema catalog containing tables, columns, privileges, and table constraints. Platform engineers query it directly to audit table ownership, locate PII columns, or verify that every Gold table carries descriptive comments for analysts.',
            ],
            codeBlocks: [
              {
                title: 'Auditing Table Ownership and Comments',
                language: 'sql',
                code: `SELECT table_schema, table_name, table_type, table_owner
FROM bytebite_prod.information_schema.tables
WHERE table_schema IN ('silver', 'gold')
ORDER BY table_schema, table_name;`,
                expectedOutput: `table_schema | table_name          | table_type | table_owner
-------------+---------------------+------------+------------------
gold         | daily_city_sales    | MANAGED    | de_platform_group
silver       | customers           | MANAGED    | de_platform_group
silver       | orders              | EXTERNAL   | ingest_sp`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'How does Unity Catalog eliminate hardcoded AWS access keys and Azure SAS tokens in ByteBite notebooks?',
          options: [
            'By storing keys as plain text inside table comments',
            'By pairing a Storage Credential (IAM role/Managed Identity) with an External Location',
            'By moving all data into local driver memory',
            'By switching from Delta format to Parquet format',
          ],
          answer: 'By pairing a Storage Credential (IAM role/Managed Identity) with an External Location',
          explanation:
            'Storage Credentials wrap cloud-native identities and External Locations bind those identities to specific bucket prefixes, letting Databricks enforce least-privilege access centrally.',
        },
        toolbox: [
          'catalog.schema.table',
          'Metastore',
          'Storage Credential',
          'External Location',
          'information_schema',
        ],
      },
      {
        id: 'dbx-managed-external-volumes',
        title: 'Managed vs External Tables & Unity Catalog Volumes',
        subtitle: 'Lifecycle ownership, DROP TABLE behavior, and governing unstructured files',
        readTimeMinutes: 9,
        storyHook:
          'A junior engineer runs DROP TABLE bytebite_dev.silver.orders_ext expecting to free up S3 space—and is surprised when the Parquet files are still sitting in the bucket. Meanwhile, restaurant PDF menus and receipt images have no table structure at all. Knowing when to use Managed Tables, External Tables, and Volumes fixes both problems.',
        sections: [
          {
            heading: '1. Managed Tables vs External Tables',
            body: [
              'With a Managed Table, Unity Catalog owns both the metadata and the underlying Delta files inside managed storage. Databricks automatically runs Predictive Optimization (OPTIMIZE, VACUUM, ANALYZE) for you. When you run DROP TABLE, both the metadata and the underlying cloud files are scheduled for deletion after a retention window (default 7 days).',
              'With an External Table (created with LOCATION), Unity Catalog governs metadata and permissions, while your external system owns the files. Dropping an External Table removes only the catalog entry—the underlying files remain untouched in cloud storage.',
            ],
            tablePreview: {
              title: 'Managed vs External Tables vs Volumes',
              columns: ['Aspect', 'Managed Table', 'External Table', 'UC Volume'],
              rows: [
                ['Data Format', 'Tabular Delta Lake', 'Delta, Parquet, CSV, JSON', 'Any unstructured/raw file (PDF, JPG, JSON)'],
                ['File Lifecycle Owner', 'Unity Catalog', 'User / External tool', 'Managed or External'],
                ['DROP Effect', 'Deletes metadata + files', 'Deletes metadata only', 'Managed: deletes files; External: keeps files'],
                ['ByteBite Example', 'gold.daily_city_sales', 'Shared partner export table', '/Volumes/bytebite_prod/raw/receipts/'],
              ],
              caption: 'Default to Managed Tables for all tables created and consumed solely inside Databricks.',
            },
          },
          {
            heading: '2. Governing Unstructured Files with Unity Catalog Volumes',
            body: [
              'Modern lakehouses store far more than rows and columns: ByteBite saves restaurant PDF health certificates, courier delivery photos, raw JSON landing drops, and ML pickle artifacts. Unity Catalog Volumes bring those non-tabular files under the exact same 3-level namespace and RBAC model as tables.',
              'You access files in a Volume using standard POSIX-style paths: /Volumes/<catalog>/<schema>/<volume>/<path>. Any tool—Auto Loader, Spark, Pandas, or the Databricks CLI—uses this path cleanly without referencing raw bucket URLs like s3://.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Stop Writing Raw s3:// Paths in Code',
              text: 'Volumes let you govern Auto Loader checkpoints, landing zones, and receipt images with GRANT READ VOLUME / WRITE VOLUME instead of scattering bucket URLs across 50 notebooks.',
            },
            codeBlocks: [
              {
                title: 'Creating and Reading a Unity Catalog Volume',
                language: 'sql',
                code: `CREATE VOLUME IF NOT EXISTS bytebite_prod.raw.order_receipts
  COMMENT 'PDF receipts and delivery proof photos';

GRANT READ VOLUME, WRITE VOLUME
  ON VOLUME bytebite_prod.raw.order_receipts
  TO \`data_engineering\`;

LIST '/Volumes/bytebite_prod/raw/order_receipts/2026-12/';`,
                expectedOutput: `path                                                          | size
--------------------------------------------------------------+------
/Volumes/bytebite_prod/raw/order_receipts/2026-12/ord_991.pdf | 48210
/Volumes/bytebite_prod/raw/order_receipts/2026-12/ord_992.jpg | 129440`,
              },
            ],
          },
          {
            heading: '3. Choosing the Right Storage Pattern',
            body: [
              'A clean ByteBite rule of thumb is simple: land raw incoming JSON drops and unstructured media in a Volume, ingest them into Managed Bronze/Silver/Gold Delta tables, and reserve External Tables only when another engine outside Databricks (such as Athena or an external vendor pipeline) directly manages the underlying directory.',
            ],
            callout: {
              type: 'watch-out',
              title: 'No Direct File Deletes on Managed Locations',
              text: 'Never use boto3 or dbutils.fs.rm directly on files inside a Managed Table storage folder. Doing so breaks the Delta transaction log and corrupts table history—always use SQL DELETE, TRUNCATE, or VACUUM.',
            },
            codeBlocks: [
              {
                title: 'Reading a Volume Directly in Python',
                language: 'python',
                code: `df = spark.read.json("/Volumes/bytebite_prod/raw/landing_orders/2026-12-12/")
print(f"Loaded {df.count()} raw order events from governed Volume")`,
                expectedOutput: `Loaded 18450 raw order events from governed Volume`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'You need to store thousands of courier delivery confirmation photos (.jpg) and govern access to them using the same Unity Catalog grants as your Delta tables. Which object should you create?',
          options: [
            'A Materialized View',
            'A Unity Catalog Volume',
            'A Managed Table storing raw filenames only',
            'A temporary Spark view',
          ],
          answer: 'A Unity Catalog Volume',
          explanation:
            'Unity Catalog Volumes govern non-tabular and unstructured files (images, PDFs, raw JSON drops, checkpoints) under the standard catalog.schema.volume namespace.',
        },
        toolbox: [
          'Managed Tables',
          'External Tables',
          'Unity Catalog Volumes',
          '/Volumes/<cat>/<schema>/<vol>',
          'Predictive Optimization',
        ],
      },
      {
        id: 'dbx-uc-security-lineage',
        title: 'Fine-Grained Security, Masking & Data Lineage',
        subtitle: 'GRANT/REVOKE, Row Filters, Column Masks, and column-level lineage',
        readTimeMinutes: 10,
        storyHook:
          'ByteBite support analysts need to query customers for delivery delays—but privacy laws forbid exposing full email addresses to anyone outside the Trust & Safety team, and regional managers may only inspect orders from their own city. Unity Catalog enforces both policies once, at the table itself.',
        sections: [
          {
            heading: '1. Least-Privilege Access with GRANT and REVOKE',
            body: [
              'Unity Catalog follows an explicit deny-by-default privilege model. To let an analyst query bytebite_prod.silver.orders, they need three hierarchical privileges: USE CATALOG on the catalog, USE SCHEMA on the schema, and SELECT on the table. Missing any single link blocks access.',
              'Best practice is to grant privileges to groups (such as bi_analysts or regional_managers_nyc) rather than individual user accounts, keeping onboarding and offboarding completely automatic via your identity provider (Okta, Entra ID).',
            ],
            codeBlocks: [
              {
                title: 'Least-Privilege Grants for ByteBite BI Analysts',
                language: 'sql',
                code: `GRANT USE CATALOG ON CATALOG bytebite_prod TO \`bi_analysts\`;
GRANT USE SCHEMA  ON SCHEMA  bytebite_prod.gold TO \`bi_analysts\`;
GRANT SELECT      ON TABLE   bytebite_prod.gold.daily_city_sales TO \`bi_analysts\`;

-- Revoke broad write access if mistakenly granted
REVOKE MODIFY ON TABLE bytebite_prod.gold.daily_city_sales FROM \`bi_analysts\`;`,
                expectedOutput: `Grants applied successfully to group \`bi_analysts\`.
Effective access on bytebite_prod.gold.daily_city_sales: SELECT only.`,
              },
            ],
          },
          {
            heading: '2. Dynamic Row Filters and Column Masks',
            body: [
              'Instead of building five duplicate views for five cities or copying tables with redacted emails, attach SQL UDFs directly to the base table. A Column Mask transforms sensitive values on the fly—returning the real email to Trust & Safety while masking it for everyone else.',
              'A Row Filter evaluates a boolean predicate per row before returning results, automatically scoping regional managers to their assigned city. Both policies apply identically whether someone queries via SQL, PySpark, BI tools, or REST APIs.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Use is_account_group_member() in Unity Catalog',
              text: 'Always use is_account_group_member("group_name") rather than legacy workspace-level is_member(). Account-level groups work consistently across every workspace attached to the Metastore.',
            },
            codeBlocks: [
              {
                title: 'Column Mask for Customer Email + Row Filter by City',
                language: 'sql',
                code: `-- 1. Column Mask UDF
CREATE OR REPLACE FUNCTION bytebite_prod.silver.mask_email(email STRING)
RETURNS STRING
RETURN CASE
  WHEN is_account_group_member('trust_and_safety') THEN email
  ELSE CONCAT('***@', SPLIT(email, '@')[1])
END;

ALTER TABLE bytebite_prod.silver.customers
  ALTER COLUMN email SET MASK bytebite_prod.silver.mask_email;

-- 2. Row Filter UDF
CREATE OR REPLACE FUNCTION bytebite_prod.silver.city_filter(city STRING)
RETURNS BOOLEAN
RETURN is_account_group_member('global_admins') OR city = 'NYC';

ALTER TABLE bytebite_prod.silver.orders
  SET ROW FILTER bytebite_prod.silver.city_filter ON (city);`,
                expectedOutput: `Analyst query SELECT customer_id, email FROM bytebite_prod.silver.customers LIMIT 2:
customer_id | email
------------+----------------
C-1001      | ***@gmail.com
C-1002      | ***@outlook.com`,
              },
            ],
          },
          {
            heading: '3. Automatic Column-Level Data Lineage',
            body: [
              'When an upstream column like menu_items.unit_price is about to be renamed or deprecated, guessing which dashboards will break causes production outages. Unity Catalog automatically captures runtime lineage across SQL, Python, R, Scala, and DLT without requiring manual tags.',
              'In Catalog Explorer, you can visually trace both upstream origins (where did gross_revenue come from?) and downstream consumers (which notebooks, Gold tables, and BI dashboards read orders.total_amount?). Lineage records are also queryable programmatically in system.access.table_lineage and system.access.column_lineage.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Impact Analysis in Seconds',
              text: 'Before renaming any Silver column, query system.access.column_lineage. Seeing every downstream Gold table and dashboard turns a scary schema change into a predictable checklist.',
            },
            codeBlocks: [
              {
                title: 'Querying Downstream Column Lineage',
                language: 'sql',
                code: `SELECT source_table_full_name, source_column_name, target_table_full_name, target_column_name
FROM system.access.column_lineage
WHERE source_table_full_name = 'bytebite_prod.silver.orders'
  AND source_column_name = 'total_amount'
LIMIT 5;`,
                expectedOutput: `source_table_full_name       | source_column_name | target_table_full_name              | target_column_name
-----------------------------+--------------------+-------------------------------------+-------------------
bytebite_prod.silver.orders  | total_amount       | bytebite_prod.gold.daily_city_sales | gross_revenue`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'Which Unity Catalog feature lets ByteBite store customer emails once in silver.customers while showing redacted values to analysts and real emails to Trust & Safety?',
          options: [
            'Copying the table into two separate S3 buckets nightly',
            'A Column Mask SQL UDF attached via ALTER COLUMN ... SET MASK',
            'Renaming the column to email_hidden',
            'Using Auto Loader schemaLocation',
          ],
          answer: 'A Column Mask SQL UDF attached via ALTER COLUMN ... SET MASK',
          explanation:
            'Column Masks dynamically rewrite column values at query time based on group membership (is_account_group_member), avoiding duplicate datasets and drift.',
        },
        toolbox: [
          'GRANT / REVOKE',
          'is_account_group_member()',
          'Column Masks',
          'Row Filters',
          'system.access.column_lineage',
        ],
      },
    ],
  },
  {
    id: 'dbx-ch9-dbsql',
    track: 'databricks',
    numberLabel: 'Lesson 9',
    title: 'Databricks SQL & BI Serving',
    tagline: 'Serve blazing-fast analytics to analysts, executives, and natural-language AI/BI Genie spaces.',
    summary:
      'Compare Classic, Pro, and Serverless SQL Warehouses, build AI/BI Dashboards and Alerts with Genie conversational analytics, and squeeze sub-second latency out of Photon using Query Profile.',
    topics: [
      {
        id: 'dbx-sql-warehouses',
        title: 'SQL Warehouses: Classic vs Pro vs Serverless',
        subtitle: 'Instant startup, Intelligent Workload Management, and elastic auto-scaling',
        readTimeMinutes: 8,
        storyHook:
          'At 9:00 AM Monday, 40 ByteBite finance analysts open their Tableau dashboards simultaneously. A traditional Spark cluster takes 6 minutes to boot and makes everyone wait—a Serverless SQL Warehouse wakes up in seconds and scales out smoothly for the morning rush.',
        sections: [
          {
            heading: '1. Why SQL Warehouses Replace All-Purpose Clusters for BI',
            body: [
              'All-purpose Spark clusters excel at interactive Python notebooks and ad-hoc engineering, but they are tuned for single-user throughput rather than high-concurrency SQL. Databricks SQL Warehouses are purpose-built compute endpoints optimized for BI dashboards, Power BI/Tableau connections, dbt SQL runs, and interactive SQL querying.',
              'They run Photon by default, cache query results across repeated dashboard loads, and auto-scale horizontally by spinning up additional clusters whenever concurrent queries queue up.',
            ],
            tablePreview: {
              title: 'Databricks SQL Warehouse Tiers',
              columns: ['Tier', 'Startup Time', 'Photon & IWM', 'Cloud Account', 'Best Fit'],
              rows: [
                ['Classic', '3–5 minutes', 'Photon only (no Predictive IO)', 'Customer VPC', 'Basic internal SQL with strict legacy network rules'],
                ['Pro', '3–5 minutes', 'Photon + Predictive IO + IWM', 'Customer VPC', 'Fast BI where Serverless is not yet approved'],
                ['Serverless', '~2–6 seconds', 'Full Photon + Instant Elasticity', 'Databricks-managed', 'Default choice for BI, dbt, and bursty dashboards'],
              ],
              caption: 'IWM = Intelligent Workload Management, which queues and prioritizes queries to prevent cluster overload.',
            },
          },
          {
            heading: '2. Right-Sizing T-Shirt Sizes & Auto-Stop',
            body: [
              'SQL Warehouses use simple T-shirt sizes (2X-Small through 4X-Large) paired with Min/Max cluster scaling bounds. Larger sizes cut latency for a single heavy query (vertical scaling), while more clusters handle more simultaneous analysts (horizontal scaling).',
              'Set Auto-Stop aggressively—typically 5 to 10 minutes on Serverless because restart time is only a few seconds. You never pay for an idle lunchtime warehouse while analysts are away from their desks.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Scale Out for Concurrency, Scale Up for Latency',
              text: 'If one massive query is slow, bump the T-shirt size (Small -> Medium). If 30 fast queries wait in a queue at 9:00 AM, raise Max Clusters (1 -> 4).',
            },
            codeBlocks: [
              {
                title: 'Creating a Serverless SQL Warehouse via Databricks CLI',
                language: 'bash',
                code: `databricks warehouses create --json '{
  "name": "bytebite-bi-serverless",
  "cluster_size": "Small",
  "min_num_clusters": 1,
  "max_num_clusters": 4,
  "auto_stop_mins": 5,
  "enable_serverless_compute": true,
  "warehouse_type": "PRO"
}'`,
                expectedOutput: `{
  "id": "a1b2c3d4e5f67890",
  "name": "bytebite-bi-serverless",
  "state": "RUNNING",
  "enable_serverless_compute": true
}`,
              },
            ],
          },
          {
            heading: '3. Leveraging Query Result Caching',
            body: [
              'When an executive refreshes a Monday dashboard whose underlying Delta tables have not changed, Databricks serves the answer directly from its Query Result Cache in milliseconds—using zero extra compute scans. Once new rows commit to bytebite_prod.gold.daily_city_sales, the cache automatically invalidates so nobody sees stale numbers.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Volatile Functions Bypass Result Cache',
              text: 'Queries containing current_timestamp() or rand() inside dashboard SQL return a new value on every call, which defeats result caching. Round filters to current_date() or partition boundaries whenever possible.',
            },
            codeBlocks: [
              {
                title: 'Cache-Friendly Gold Dashboard Query',
                language: 'sql',
                code: `SELECT city, SUM(gross_revenue) AS revenue_7d
FROM bytebite_prod.gold.daily_city_sales
WHERE order_date >= DATE_SUB(current_date(), 7)
GROUP BY city
ORDER BY revenue_7d DESC;`,
                expectedOutput: `city    | revenue_7d
--------+-----------
NYC     | 184920.40
Chicago | 121405.85
Austin  |  98312.10`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'ByteBite has 35 analysts opening dashboards at 9:00 AM followed by long idle periods in the afternoon. Which SQL Warehouse setting delivers instant morning startup and minimal idle cost?',
          options: [
            'Classic warehouse with auto_stop_mins = 240',
            'Serverless SQL Warehouse with auto_stop_mins = 5 and Max Clusters = 4',
            'Single-node all-purpose Python cluster running 24/7',
            '2X-Large warehouse with Min Clusters = 4 and Max Clusters = 4',
          ],
          answer: 'Serverless SQL Warehouse with auto_stop_mins = 5 and Max Clusters = 4',
          explanation:
            'Serverless wakes up in seconds, scales horizontally to 4 clusters during morning concurrency spikes, and stops 5 minutes after activity drops so you avoid paying for idle time.',
        },
        toolbox: [
          'Serverless SQL Warehouses',
          'Classic vs Pro vs Serverless',
          'Intelligent Workload Management',
          'Auto-Stop & Scaling',
          'Query Result Cache',
        ],
      },
      {
        id: 'dbx-dashboards-genie',
        title: 'AI/BI Dashboards, Alerts & Genie Spaces',
        subtitle: 'Interactive visualizations, proactive SQL alerts, and natural-language analytics',
        readTimeMinutes: 9,
        storyHook:
          'Every week, operations leads ping data engineers on Slack: "Which Austin restaurants had delivery times over 45 minutes yesterday?" With AI/BI Dashboards, SQL Alerts, and Genie, non-technical teams answer their own questions safely on governed Unity Catalog tables.',
        sections: [
          {
            heading: '1. Built-In AI/BI Dashboards (Lakeview)',
            body: [
              'Databricks AI/BI Dashboards let you combine SQL datasets, interactive cross-filters, KPI counters, maps, and bar charts inside a unified canvas directly backed by Unity Catalog. Published dashboards can be shared cleanly across your organization—even to stakeholders without full workspace authoring rights.',
              'Because dashboards execute on your governed SQL Warehouse, Row Filters and Column Masks apply automatically. One dashboard serves both NYC and Austin regional managers while showing each viewer strictly their authorized cities.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Build Dashboards on Gold, Not Bronze',
              text: 'Point dashboards at pre-aggregated Gold tables or Materialized Views instead of raw Bronze logs. Your dashboards stay snappy, warehouse bills stay tiny, and metric definitions live in one place.',
            },
            codeBlocks: [
              {
                title: 'Parameterized Dashboard Query with Delivery SLA Flag',
                language: 'sql',
                code: `SELECT
    r.restaurant_name,
    r.city,
    COUNT(*) AS orders_cnt,
    ROUND(AVG(o.delivery_minutes), 1) AS avg_delivery_min,
    SUM(CASE WHEN o.delivery_minutes > 45 THEN 1 ELSE 0 END) AS late_orders
FROM bytebite_prod.silver.orders o
JOIN bytebite_prod.silver.restaurants r
  ON o.restaurant_id = r.restaurant_id
WHERE o.order_date >= :start_date
GROUP BY r.restaurant_name, r.city
ORDER BY late_orders DESC;`,
                expectedOutput: `restaurant_name   | city   | orders_cnt | avg_delivery_min | late_orders
------------------+--------+------------+------------------+------------
Taco Orbit        | Austin | 412        | 47.2             | 89
Noodle Express    | NYC    | 630        | 34.8             | 24`,
              },
            ],
          },
          {
            heading: '2. Proactive Monitoring with SQL Alerts',
            body: [
              'Dashboards wait for humans to look at them; SQL Alerts push warnings the moment a threshold breaks. ByteBite schedules a lightweight alert every 15 minutes checking for restaurants with abnormally high cancellation rates or stale ingestion timestamps—routing notifications straight to Slack, PagerDuty, or email.',
            ],
            tablePreview: {
              title: 'Sample ByteBite Operational SQL Alerts',
              columns: ['Alert Name', 'Check Cadence', 'Trigger Condition', 'Destination'],
              rows: [
                ['Order Ingestion Lag', 'Every 15 min', 'minutes_since_last_order > 10', 'PagerDuty (Data Ops)'],
                ['High Cancellation Spike', 'Every 30 min', 'cancel_rate_pct > 12.0', 'Slack #ops-alerts'],
                ['Negative Revenue Guard', 'Hourly', 'negative_orders_cnt > 0', 'Slack #data-quality'],
              ],
              caption: 'Combine alerting with small Serverless warehouses so checks execute in seconds and cost pennies.',
            },
          },
          {
            heading: '3. Conversational Analytics with AI/BI Genie',
            body: [
              'AI/BI Genie lets business users ask plain-English questions—like "Show top 5 cuisines in Chicago by repeat customer orders last month"—and translates them into verified, auditable SQL queries against curated Unity Catalog tables.',
              'The secret to accurate Genie spaces is curation: expose only clean Gold tables, add crisp table/column comments, and attach trusted example SQL queries (like how ByteBite defines "active customer" or "net revenue"). Users see the exact generated SQL alongside the chart so trust stays high.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Genie Is Only as Good as Your Metadata',
              text: 'If a column is named amt_v2_fin with no description, even the smartest LLM will guess wrong. Document business definitions in Unity Catalog column comments and verify common KPIs with Genie sample queries.',
            },
            codeBlocks: [
              {
                title: 'Curating Column Comments for Accurate Genie SQL',
                language: 'sql',
                code: `ALTER TABLE bytebite_prod.gold.daily_city_sales
  ALTER COLUMN gross_revenue
  COMMENT 'Total order value in USD before courier tips and promo discounts';

ALTER TABLE bytebite_prod.gold.daily_city_sales
  ALTER COLUMN order_count
  COMMENT 'Distinct completed orders (excludes cancelled orders)';`,
                expectedOutput: `Metadata updated on bytebite_prod.gold.daily_city_sales.
Genie semantic context refreshed.`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'Business users ask Genie for "revenue" and sometimes get promo-inclusive totals instead of net revenue. What is the most effective fix?',
          options: [
            'Tell users to write raw PySpark instead',
            'Add clear Unity Catalog column comments and trusted example SQL definitions in the Genie space',
            'Switch from Serverless to a Classic warehouse',
            'Grant every business user admin access to Bronze tables',
          ],
          answer: 'Add clear Unity Catalog column comments and trusted example SQL definitions in the Genie space',
          explanation:
            'Genie relies on Unity Catalog metadata and curated sample SQL to resolve domain terms like net vs gross revenue accurately and consistently.',
        },
        toolbox: [
          'AI/BI Dashboards',
          'SQL Alerts',
          'AI/BI Genie Spaces',
          'Parameterized Queries',
          'Semantic Column Comments',
        ],
      },
      {
        id: 'dbx-photon-query-history',
        title: 'Photon Engine, Query History & Query Profile',
        subtitle: 'Vectorized C++ execution, reading operator trees, and eliminating bottlenecks',
        readTimeMinutes: 9,
        storyHook:
          'A quarterly finance report takes 4 minutes on standard Spark SQL. Turning on Photon drops runtime to 42 seconds—and inspecting the Query Profile spots one missing join predicate causing a 600M-row shuffle that shrinks the query to 8 seconds.',
        sections: [
          {
            heading: '1. How Photon Accelerates Lakehouse Workloads',
            body: [
              'Traditional Apache Spark executes inside the Java Virtual Machine (JVM), processing rows one record at a time and spending significant CPU cycles on garbage collection and serialization. Photon is Databricks’ native C++ vectorized query engine that processes data in columnar memory batches aligned directly with CPU SIMD instructions.',
              'Photon speaks standard Spark SQL and DataFrame APIs with zero code changes required. It shines brightest on wide scans, Delta writes/merges, aggregations, and joins over Parquet/Delta files—and runs automatically inside every Databricks SQL Warehouse.',
            ],
            tablePreview: {
              title: 'Standard JVM Spark vs Photon Engine',
              columns: ['Characteristic', 'Standard JVM Spark', 'Photon C++ Engine'],
              rows: [
                ['Runtime', 'Java Virtual Machine (JVM)', 'Native C++ (no JVM GC pauses)'],
                ['Execution Style', 'Row-at-a-time / codegen', 'Columnar vectorized SIMD batches'],
                ['Code Changes Needed?', 'Baseline', 'None (100% SQL/DataFrame compatible)'],
                ['Best ByteBite Fit', 'Heavy custom Python UDFs', 'SQL joins, merges, scans, aggregations'],
              ],
              caption: 'If a query relies heavily on Python UDFs, those steps fall back to Python workers outside Photon.',
            },
          },
          {
            heading: '2. Diagnosing Slow Queries with Query History',
            body: [
              'Query History logs every query executed on your SQL Warehouses, including user identity, duration, queued time, bytes scanned, rows returned, and warehouse size. Filter by longest duration or highest spill to disk to spot your top 5 costliest dashboards quickly.',
              'Notice the breakdown between Compilation, Queued (waiting for cluster capacity), and Execution time. High queued time means you need more Max Clusters—not rewritten SQL.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Check Files Pruned vs Files Read',
              text: 'If a query filters on order_date = "2026-12-12" yet scans 100% of files, your filter column is either wrapped in a function (like DATE(order_ts)) or lacks Liquid Clustering / data skipping stats.',
            },
            codeBlocks: [
              {
                title: 'Rewriting Non-Sargable Filter for Better Data Skipping',
                language: 'sql',
                code: `-- Slower: wrapping column in function prevents file pruning
SELECT COUNT(*) FROM bytebite_prod.silver.orders
WHERE YEAR(order_ts) = 2026 AND MONTH(order_ts) = 12;

-- Faster: range predicate enables Delta min/max file pruning
SELECT COUNT(*) FROM bytebite_prod.silver.orders
WHERE order_ts >= TIMESTAMP '2026-12-01 00:00:00'
  AND order_ts <  TIMESTAMP '2027-01-01 00:00:00';`,
                expectedOutput: `Unoptimized: 1,420 files read (48 GB scanned) -> 18.4s
Optimized  :   118 files read (3.9 GB scanned) ->  1.9s (Photon)`,
              },
            ],
          },
          {
            heading: '3. Reading the Query Profile Operator Tree',
            body: [
              'Click any query inside Query History to open the Query Profile graph. Look straight at the hottest node (highlighted by % of total time). Common red flags include: Exchange/Shuffle nodes moving gigabytes across workers, Bytes Spilled to Disk (insufficient memory), or huge row explosions after a Join node.',
              'Also verify the Photon execution badge—operators run inside Photon show a lightning bolt. If a heavy filter falls back to JVM Spark because of a custom UDF, rewriting it using native built-in SQL functions restores full vectorized speed.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Join Explosions Show Up as 100x Output Rows',
              text: 'In Query Profile, compare input rows entering a Join operator against output rows leaving it. If 1 million orders join with 50,000 menu_items and emit 500 million rows, you probably have duplicate keys or a missing join condition.',
            },
            codeBlocks: [
              {
                title: 'Checking Top Slow Queries via System Tables',
                language: 'sql',
                code: `SELECT statement_text, total_duration_ms, read_bytes, spilled_local_bytes
FROM system.query.history
WHERE execution_status = 'FINISHED'
  AND start_time >= current_timestamp() - INTERVAL 1 DAY
ORDER BY total_duration_ms DESC
LIMIT 3;`,
                expectedOutput: `statement_text                  | total_duration_ms | read_bytes  | spilled_local_bytes
--------------------------------+-------------------+-------------+--------------------
SELECT * FROM silver.orders ... | 142310            | 68719476736 | 4294967296`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'When inspecting a slow ByteBite dashboard query in Query History, you notice it spent 45 seconds in "Queued" state and only 2 seconds in "Execution". What is the right fix?',
          options: [
            'Rewrite the query using Python loops',
            'Increase the SQL Warehouse Max Clusters to handle higher concurrency',
            'Disable Photon on the warehouse',
            'Convert the Delta table to CSV',
          ],
          answer: 'Increase the SQL Warehouse Max Clusters to handle higher concurrency',
          explanation:
            'Long queued time indicates that the warehouse ran out of available execution slots during a concurrency spike. Raising Max Clusters allows auto-scaling to serve simultaneous queries immediately.',
        },
        toolbox: [
          'Photon Vectorized Engine',
          'Query History',
          'Query Profile',
          'system.query.history',
          'Data Skipping Predicates',
        ],
      },
    ],
  },
  {
    id: 'dbx-ch10-workflows-cicd',
    track: 'databricks',
    numberLabel: 'Lesson 10',
    title: 'Workflows, Orchestration & CI/CD',
    tagline: 'Orchestrate reliable multi-task DAGs and ship ByteBite code safely with Asset Bundles and GitHub Actions.',
    summary:
      'Replace fragile cron scripts with Databricks Workflows multi-task jobs, define infrastructure-as-code with Databricks Asset Bundles (DABs), and automate Dev → Staging → Prod promotion.',
    topics: [
      {
        id: 'dbx-workflows-jobs',
        title: 'Multi-Task DAG Jobs, Retries & Repair Runs',
        subtitle: 'Task dependencies, taskValues, notifications, and surgical reruns',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite runs a nightly pipeline that ingests raw orders, updates DLT Silver/Gold tables, refreshes dashboards, and emails finance. When step 4 fails due to a transient API timeout, rerunning all 4 steps wastes 40 minutes—Repair & Rerun fixes just step 4 in 30 seconds.',
        sections: [
          {
            heading: '1. Orchestrating End-to-End DAGs in Databricks Workflows',
            body: [
              'A Databricks Job coordinates multiple tasks in a Directed Acyclic Graph (DAG). Different tasks in the same job can mix runtimes seamlessly: Task 1 runs a Python wheel to pull restaurant metadata, Task 2 triggers a DLT pipeline, Task 3 executes a dbt SQL model on a Serverless warehouse, and Task 4 refreshes an AI/BI Dashboard.',
              'Sharing a single Job Cluster across consecutive notebook/Python tasks eliminates startup overhead between steps while terminating everything automatically the instant the final task completes.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Use Job Clusters, Never All-Purpose Clusters',
              text: 'Job clusters cost significantly fewer DBUs per hour than interactive all-purpose clusters and provide a clean, reproducible environment isolated from someone else’s test notebook.',
            },
            codeBlocks: [
              {
                title: 'Passing Dynamic Values Between Tasks with taskValues',
                language: 'python',
                code: `# Task 1: ingest_orders.py
batch_date = "2026-12-12"
row_count = 18450
dbutils.jobs.taskValues.set(key="batch_date", value=batch_date)
dbutils.jobs.taskValues.set(key="row_count", value=row_count)

# Task 2: notify_finance.py
date_val = dbutils.jobs.taskValues.get(taskKey="ingest_orders", key="batch_date")
rows_val = dbutils.jobs.taskValues.get(taskKey="ingest_orders", key="row_count")
print(f"Loaded {rows_val} orders for {date_val}")`,
                expectedOutput: `Task [ingest_orders] set batch_date='2026-12-12', row_count=18450
Task [notify_finance] output: Loaded 18450 orders for 2026-12-12`,
              },
            ],
          },
          {
            heading: '2. Built-In Resilience: Retries, Timeouts & Conditional Tasks',
            body: [
              'Transient cloud blips happen. Configuring task-level max_retries (for example 2 retries with exponential backoff) and explicit timeout_seconds prevents silent hung clusters from burning budget overnight.',
              'Workflows also support If/Else condition tasks and For-Each loops—letting ByteBite execute the heavy Gold ML scoring task only when upstream ingestion loaded more than 0 new orders.',
            ],
            tablePreview: {
              title: 'ByteBite Nightly DAG Task Matrix',
              columns: ['Task Key', 'Task Type', 'Depends On', 'Retry Policy'],
              rows: [
                ['ingest_orders', 'Python script (Job Cluster)', '—', '2 retries (60s wait)'],
                ['run_dlt_medallion', 'Delta Live Tables Pipeline', 'ingest_orders', '1 retry'],
                ['check_row_count', 'If/Else Condition', 'run_dlt_medallion', '0 retries'],
                ['score_eta_model', 'Python notebook', 'check_row_count (true)', '2 retries'],
              ],
              caption: 'Attach email/Slack webhooks onFailure and onDurationWarningExceeded so on-call learns immediately.',
            },
          },
          {
            heading: '3. Repair and Rerun Failed Tasks',
            body: [
              'When task 4 fails after tasks 1–3 succeeded, Databricks lets you click Repair Run directly in the Jobs UI (or call the CLI). It preserves all upstream succeeded task states and taskValues, rerunning exclusively the failed node and its downstream dependents.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Make Every Task Idempotent',
              text: 'Repair runs and automatic retries re-execute a task cleanly only if writing the same batch twice produces the same result (using MERGE, overwrite partition, or Auto Loader checkpoints rather than blind append).',
            },
            codeBlocks: [
              {
                title: 'Triggering a Repair Run via Databricks CLI',
                language: 'bash',
                code: `databricks jobs repair-run --json '{
  "run_id": 88421055,
  "rerun_tasks": ["score_eta_model"]
}'`,
                expectedOutput: `{
  "repair_id": 910442
}
Repair run started for task [score_eta_model] only.`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'In a 5-task nightly ByteBite Workflow, tasks 1–3 succeed and task 4 fails because of a brief API outage. What is the fastest safe way to recover?',
          options: [
            'Delete the job and recreate all 5 tasks',
            'Use Repair Run to re-execute only task 4 and its downstream task 5',
            'Run all 5 tasks again from scratch on an all-purpose cluster',
            'Disable retries and skip task 4 permanently',
          ],
          answer: 'Use Repair Run to re-execute only task 4 and its downstream task 5',
          explanation:
            'Repair Run preserves succeeded upstream tasks and their taskValues while rerunning only the failed task and anything depending on it—saving time and compute cost.',
        },
        toolbox: [
          'Databricks Workflows (DAG)',
          'Job Clusters',
          'dbutils.jobs.taskValues',
          'If/Else Condition Tasks',
          'Repair & Rerun',
        ],
      },
      {
        id: 'dbx-asset-bundles',
        title: 'Databricks Asset Bundles (DABs)',
        subtitle: 'YAML infrastructure-as-code for jobs, pipelines, schemas, and CLI deploys',
        readTimeMinutes: 9,
        storyHook:
          'Click-ops in the UI feels fast until someone accidentally edits a production job schedule and nobody remembers what changed. Databricks Asset Bundles package notebooks, jobs, DLT pipelines, and cluster configs into version-controlled YAML deployed with one CLI command.',
        sections: [
          {
            heading: '1. Anatomy of a databricks.yml Bundle',
            body: [
              'A Databricks Asset Bundle (DAB) turns every workspace resource into declarative YAML checked into Git alongside your Python and SQL source code. The root databricks.yml declares the bundle name, included resource files, shared variables (like catalog name), and target environments (dev, staging, prod).',
              'Because the exact same template deploys to dev and prod with different variables, drift between environments virtually disappears. Every change goes through a standard pull request code review.',
            ],
            codeBlocks: [
              {
                title: 'ByteBite databricks.yml Configuration',
                language: 'text',
                code: `bundle:
  name: bytebite_lakehouse

variables:
  catalog:
    description: Target Unity Catalog name
    default: bytebite_dev

resources:
  jobs:
    nightly_orders:
      name: "[\${bundle.target}] ByteBite Nightly Orders"
      tasks:
        - task_key: run_dlt
          pipeline_task:
            pipeline_id: \${resources.pipelines.orders_dlt.id}

targets:
  dev:
    mode: development
    default: true
    variables:
      catalog: bytebite_dev
  prod:
    mode: production
    variables:
      catalog: bytebite_prod`,
                expectedOutput: `Bundle schema parsed successfully (2 targets: dev, prod).`,
              },
            ],
          },
          {
            heading: '2. The Three Essential DAB CLI Commands',
            body: [
              'Day-to-day development with DABs revolves around three commands. databricks bundle validate checks YAML syntax and catches missing variables locally before touching any workspace. databricks bundle deploy uploads code artifacts and updates jobs/pipelines in the target environment. databricks bundle run executes a deployed job immediately for verification.',
            ],
            tablePreview: {
              title: 'Core Databricks Asset Bundle Workflow',
              columns: ['CLI Command', 'Purpose', 'When to Run'],
              rows: [
                ['databricks bundle validate', 'Verify YAML syntax, refs & variables', 'Every PR & before deploy'],
                ['databricks bundle deploy -t prod', 'Sync code & update workspace resources', 'CD pipeline on merge to main'],
                ['databricks bundle run nightly_orders', 'Trigger job immediately', 'Smoke test after deploy'],
                ['databricks bundle destroy -t dev', 'Clean up temporary dev resources', 'After feature branch merges'],
              ],
              caption: 'In development mode, DAB automatically prefixes resource names with [dev <username>] so engineers never overwrite each other.',
            },
          },
          {
            heading: '3. Parameterizing Code Inside Notebooks & DLT',
            body: [
              'Avoid hardcoding bytebite_prod inside SQL or Python files. Pass ${var.catalog} from databricks.yml into notebook widgets or DLT configuration settings so the exact same code operates safely against bytebite_dev in PRs and bytebite_prod after merge.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use Service Principals for Production Targets',
              text: 'Deploy dev bundles under your personal developer identity, but configure prod targets to run as a dedicated Service Principal so pipelines never break if an engineer changes teams.',
            },
            codeBlocks: [
              {
                title: 'Validating and Deploying the ByteBite Bundle',
                language: 'bash',
                code: `databricks bundle validate -t prod
databricks bundle deploy -t prod
databricks bundle run -t prod nightly_orders`,
                expectedOutput: `Validation OK!
Uploading bundle files to /Workspace/Users/sp-deploy/.bundle/bytebite_lakehouse/prod...
Deployment complete! Updated job [prod] ByteBite Nightly Orders (id: 50421).`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'Which Databricks Asset Bundle command checks your databricks.yml for syntax errors and unresolved variables without altering any live workspace resources?',
          options: [
            'databricks bundle destroy',
            'databricks bundle validate',
            'databricks bundle run',
            'databricks jobs delete',
          ],
          answer: 'databricks bundle validate',
          explanation:
            'validate parses your bundle configuration and verifies variable references safely before you deploy or execute anything in Databricks.',
        },
        toolbox: [
          'Databricks Asset Bundles (DABs)',
          'databricks.yml',
          'bundle validate / deploy / run',
          'Targets (dev / staging / prod)',
          'Service Principals',
        ],
      },
      {
        id: 'dbx-cicd-environments',
        title: 'Dev → Staging → Prod CI/CD with Git Folders',
        subtitle: 'GitHub Actions automation, unit tests, and safe promotion gates',
        readTimeMinutes: 9,
        storyHook:
          'Editing a live notebook inside the production workspace is the fastest way to break executive dashboards on a Friday afternoon. Pairing Databricks Git Folders with GitHub Actions creates a smooth, tested highway from developer branch to production.',
        sections: [
          {
            heading: '1. Developing Locally or in Databricks Git Folders',
            body: [
              'Databricks Git Folders (formerly Repos) connect your workspace directly to GitHub, GitLab, or Azure DevOps. Engineers create a feature branch, edit Python/SQL modules or notebooks, commit changes with clear messages, and open a Pull Request—keeping the main branch protected.',
              'Developers who prefer VS Code can install the Databricks extension and run unit tests locally with PySpark or Databricks Connect before pushing the exact same branch to GitHub.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Edit Production Git Folders Manually',
              text: 'Production deployments should be updated exclusively by your CI/CD runner (GitHub Actions) running as a Service Principal—never by someone clicking Pull directly in the production UI.',
            },
          },
          {
            heading: '2. Automating Checks with GitHub Actions',
            body: [
              'On every Pull Request, GitHub Actions executes lightweight CI checks: linting (ruff/sqlfluff), pytest unit tests for pure PySpark transformation functions, and databricks bundle validate. Only when all checks turn green can the PR merge.',
              'Once merged to main, the CD workflow deploys to staging (or dev integration), runs an automated smoke test job against staging data, and promotes the bundle to prod after an approval gate.',
            ],
            codeBlocks: [
              {
                title: 'GitHub Actions Workflow Deploying ByteBite DAB',
                language: 'text',
                code: `name: Deploy ByteBite Lakehouse
on:
  push:
    branches: [main]

jobs:
  deploy-prod:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: databricks/setup-cli@main
      - name: Run Unit Tests
        run: pytest tests/
      - name: Validate & Deploy Bundle
        env:
          DATABRICKS_HOST: \${{ secrets.DBX_PROD_HOST }}
          DATABRICKS_CLIENT_ID: \${{ secrets.DBX_SP_CLIENT_ID }}
          DATABRICKS_CLIENT_SECRET: \${{ secrets.DBX_SP_CLIENT_SECRET }}
        run: |
          databricks bundle validate -t prod
          databricks bundle deploy -t prod`,
                expectedOutput: `✓ Run Unit Tests (14 passed in 2.3s)
✓ Validate & Deploy Bundle (prod updated cleanly)`,
              },
            ],
          },
          {
            heading: '3. Isolating Data Across Environments',
            body: [
              'Code promotion only works cleanly when data stays isolated too. ByteBite maps each Git target to its own Unity Catalog: dev writes to bytebite_dev, staging tests against bytebite_staging (populated with anonymized production samples), and prod exclusively updates bytebite_prod.',
            ],
            tablePreview: {
              title: 'ByteBite Environment Promotion Matrix',
              columns: ['Environment', 'Git Branch / Trigger', 'Target Catalog', 'Auth Identity'],
              rows: [
                ['Dev', 'feature/* branch', 'bytebite_dev', 'Developer user'],
                ['Staging', 'Merge to develop / PR', 'bytebite_staging', 'CI Service Principal'],
                ['Production', 'Merge to main + approval', 'bytebite_prod', 'Prod Service Principal'],
              ],
              caption: 'Use OAuth M2M secrets (client ID + secret) for Service Principals instead of long-lived personal access tokens (PATs).',
            },
          },
        ],
        exercise: {
          prompt:
            'Why should ByteBite authenticate GitHub Actions CI/CD deployments with an OAuth Service Principal instead of a senior engineer’s personal access token (PAT)?',
          options: [
            'PATs cannot execute SQL statements',
            'Service Principals decouple production pipelines from individual employee accounts and support least-privilege automation',
            'Service Principals automatically disable Unity Catalog security',
            'GitHub Actions blocks OAuth tokens',
          ],
          answer: 'Service Principals decouple production pipelines from individual employee accounts and support least-privilege automation',
          explanation:
            'If an engineer leaves the company or revokes their PAT, production deploys break instantly. Service Principals provide stable, auditable, least-privilege automation identities.',
        },
        toolbox: [
          'Databricks Git Folders',
          'GitHub Actions',
          'OAuth Service Principals',
          'pytest CI Checks',
          'Dev → Staging → Prod',
        ],
      },
    ],
  },
  {
    id: 'dbx-ch11-spark-tuning',
    track: 'databricks',
    numberLabel: 'Lesson 11',
    title: 'Spark Performance Tuning',
    tagline: 'Read the Spark UI like a detective to eliminate shuffles, disk spills, data skew, and OOM crashes.',
    summary:
      'Learn how to diagnose bottlenecks inside Spark UI Jobs/Stages/Tasks, conquer straggler tasks with AQE and salting keys, and know when Disk Cache beats Spark .cache() and why .collect() crashes drivers.',
    topics: [
      {
        id: 'dbx-spark-ui',
        title: 'Reading the Spark UI: Stages, Shuffle & Spill',
        subtitle: 'Diagnosing slow jobs via Shuffle Read/Write, Memory/Disk Spill, and GC time',
        readTimeMinutes: 10,
        storyHook:
          'A ByteBite Spark job that normally finishes in 6 minutes suddenly drags past 45 minutes. Blindly throwing twice as many workers at it only doubles the bill—opening the Spark UI reveals the exact stage spilling 90 GB to disk.',
        sections: [
          {
            heading: '1. Jobs → Stages → Tasks Hierarchy',
            body: [
              'Every Spark action (count, write, collect) launches a Job. Spark splits each Job into Stages at shuffle boundaries—operations like groupBy, join, or repartition that must move data across the network between executors. Inside each Stage, identical Tasks process one partition each in parallel.',
              'Start debugging from the top: click the slowest Job, sort Stages by Duration, and open the Event Timeline for the worst Stage. Immediately look at four vital signs: Shuffle Read/Write, Spill (Memory & Disk), Executor GC Time, and Task Duration distribution (min vs median vs max).',
            ],
            tablePreview: {
              title: 'Spark UI Diagnostic Cheat Sheet',
              columns: ['Symptom in Spark UI', 'Root Cause', 'First Fix to Try'],
              rows: [
                ['Spill (Disk) > 0 GB', 'Partition too large for executor RAM', 'Increase shuffle partitions or larger memory nodes'],
                ['Huge Shuffle Read/Write', 'Wide join or early groupBy before filter', 'Filter early, broadcast small table, select needed cols'],
                ['Max Task >> Median Task', 'Data skew on one hot key', 'Enable AQE skew join or salt the skewed key'],
                ['GC Time > 10% of task time', 'JVM memory pressure / too many objects', 'Switch to Photon or scale memory per core'],
              ],
              caption: 'Always fix the biggest bottleneck first—tuning a 2-second stage saves nothing if Stage 7 takes 25 minutes.',
            },
          },
          {
            heading: '2. Understanding Spill (Memory vs Disk)',
            body: [
              'When an executor processes a partition that exceeds its allocated execution RAM, Spark serializes overflow rows to memory (Spill Memory) and eventually writes them to local SSD (Spill Disk). Disk spill is orders of magnitude slower than memory—turning a 1-minute aggregation into a 20-minute slog.',
              'Look at the Summary Metrics table inside a Stage. If the 75th percentile or Max task shows gigabytes of Spill (Disk), either filter rows earlier, pick memory-optimized instances, or tune spark.sql.shuffle.partitions so each partition stays comfortably around 128 MB–256 MB.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Spill ≠ OOM, It Is the Warning Right Before OOM',
              text: 'Heavy disk spill slows jobs dramatically and signals that your partitions are starving executor RAM. Adding a slightly larger partition count or pruning unused columns often removes spill completely without upgrading cluster size.',
            },
          },
          {
            heading: '3. Checking the SQL / DataFrame Tab',
            body: [
              'For DataFrame and SQL workloads, the SQL tab visualizes the physical plan (Scan → Filter → Exchange → SortMergeJoin / BroadcastHashJoin). Click the Exchange nodes to see exact shuffle byte counts and confirm that filters are pushed down to the Parquet/Delta scan node before any join runs.',
            ],
            codeBlocks: [
              {
                title: 'Inspecting Physical Plan & Broadcast Hints',
                language: 'python',
                code: `from pyspark.sql import functions as F

orders = spark.table("bytebite_prod.silver.orders").filter("order_date >= '2026-12-01'")
restaurants = spark.table("bytebite_prod.silver.restaurants")

# Small dimension table (restaurants) can be broadcast to eliminate shuffle!
enriched = orders.join(F.broadcast(restaurants), "restaurant_id", "inner")
enriched.explain(mode="formatted")`,
                expectedOutput: `== Physical Plan ==
* Project (...)
+- * BroadcastHashJoin [restaurant_id#12], [restaurant_id#41], Inner, BuildRight
   :- * Filter (order_date >= 2026-12-01)
   :  +- * ColumnarToRow -> FileScan delta bytebite_prod.silver.orders
   +- BroadcastExchange HashedRelationBroadcastMode(...)`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'In the Spark UI Stage view, you see 199 tasks finish in 4 seconds while 1 task runs for 14 minutes with 18 GB of Shuffle Read and Disk Spill. What does this pattern diagnose?',
          options: [
            'Healthy linear scaling',
            'Data skew causing a straggler task on a hot partition key',
            'Too many broadcast joins',
            'Missing cluster auto-termination',
          ],
          answer: 'Data skew causing a straggler task on a hot partition key',
          explanation:
            'When median task time is tiny (4s) and max task time is huge (14m) with heavy shuffle read and spill, one partition holds far more data than all others—classic data skew.',
        },
        toolbox: [
          'Spark UI (Jobs/Stages/Tasks)',
          'SQL / DataFrame Plan Tab',
          'Shuffle Read / Write',
          'Spill (Memory & Disk)',
          'F.broadcast()',
        ],
      },
      {
        id: 'dbx-data-skew-aqe',
        title: 'Diagnosing Data Skew, AQE & Key Salting',
        subtitle: 'Solving straggler tasks automatically with Adaptive Query Execution and manual salting',
        readTimeMinutes: 10,
        visualId: 'dbx-spark-shuffle',
        storyHook:
          'At ByteBite, 90% of guest checkouts share customer_id = "GUEST" (or NULL), and one giant NYC pizza chain generates 30x more orders than any local cafe. During joins and groupBys, every row for that hot key lands on ONE unlucky executor core while 15 other cores sit idle.',
        sections: [
          {
            heading: '1. Spotting Skew Early',
            body: [
              'Data skew happens when partition keys are heavily imbalanced. Common culprits in food delivery data include NULL foreign keys, placeholder values like "UNKNOWN", default promo codes, and mega-city buckets like NYC vs tiny towns.',
              'Before rewriting code, run a quick frequency check on your join or groupBy key to prove which exact values dominate the table.',
            ],
            codeBlocks: [
              {
                title: 'Quick Skew Audit Query on ByteBite Orders',
                language: 'sql',
                code: `SELECT
    COALESCE(customer_id, 'NULL_KEY') AS key_bucket,
    COUNT(*) AS row_count
FROM bytebite_prod.silver.orders
GROUP BY COALESCE(customer_id, 'NULL_KEY')
ORDER BY row_count DESC
LIMIT 5;`,
                expectedOutput: `key_bucket | row_count
-----------+----------
NULL_KEY   | 4820910   <-- massive skew!
C-10942    |    1240
C-88310    |    1188`,
              },
            ],
          },
          {
            heading: '2. Adaptive Query Execution (AQE) to the Rescue',
            body: [
              'Modern Databricks runtimes enable Adaptive Query Execution (AQE) by default. Instead of freezing a static execution plan before seeing real data sizes, AQE inspects runtime shuffle statistics after every stage and dynamically optimizes the rest of the query.',
              'AQE delivers three superpowers automatically: (1) coalescing tiny post-shuffle partitions to stop small-task overhead, (2) converting a slow SortMergeJoin into a fast BroadcastHashJoin if a filtered side shrinks below the threshold, and (3) splitting skewed join partitions into smaller chunks processed across multiple cores.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'AQE Handles Most Skew Automatically',
              text: 'Before building manual salting logic, confirm AQE is enabled (it is ON by default in Databricks). Most skewed SortMergeJoins self-heal once spark.sql.adaptive.skewJoin.enabled is true.',
            },
            codeBlocks: [
              {
                title: 'Verifying AQE Skew-Join Configuration',
                language: 'python',
                code: `spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.coalescePartitions.enabled", "true")
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")

print("AQE enabled:", spark.conf.get("spark.sql.adaptive.enabled"))
print("Skew join  :", spark.conf.get("spark.sql.adaptive.skewJoin.enabled"))`,
                expectedOutput: `AQE enabled: true
Skew join  : true`,
              },
            ],
          },
          {
            heading: '3. Manual Key Salting for Extreme Skew',
            body: [
              'When skew hits a groupBy aggregation or a hot key overwhelms AQE, salting splits the hot key artificially across N buckets. Append a random integer salt (0 to N-1) to the hot key, run a partial aggregation per (key, salt), then drop the salt and sum the partial results.',
              'For skewed joins, add a random salt column to the big table (orders) and explode an array of [0..N-1] onto the small matching key in the dimension table so every salted bucket joins evenly across all cluster cores.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Over-Salt Healthy Tables',
              text: 'Salting adds extra code complexity and multiplies rows on the exploded side of a join. First filter out NULL keys (process them separately and UNION back) or rely on AQE; reserve salting for verified extreme hotspots.',
            },
            codeBlocks: [
              {
                title: 'Two-Stage Salted Aggregation for Hot ByteBite Keys',
                language: 'python',
                code: `from pyspark.sql import functions as F

N_SALTS = 16
salted = orders.withColumn("salt", (F.rand() * N_SALTS).cast("int"))

# Stage 1: balanced partial aggregation across 16x partitions
partial = salted.groupBy("restaurant_id", "salt").agg(
    F.sum("total_amount").alias("partial_sales")
)

# Stage 2: tiny final combine
final = partial.groupBy("restaurant_id").agg(
    F.sum("partial_sales").alias("total_sales")
)`,
                expectedOutput: `Stage 1 max task duration dropped from 14m 10s -> 19s
Stage 2 final combine completed in 1.2s.`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'Which three optimizations does Spark Adaptive Query Execution (AQE) perform automatically using runtime shuffle statistics?',
          options: [
            'Auto-creating Unity Catalog catalogs, volumes, and dashboards',
            'Coalescing tiny partitions, switching joins to broadcast when small, and splitting skewed partitions',
            'Disabling Delta transaction logs, deleting checkpoints, and removing watermarks',
            'Running Python for-loops in parallel on the driver node',
          ],
          answer: 'Coalescing tiny partitions, switching joins to broadcast when small, and splitting skewed partitions',
          explanation:
            'AQE dynamically adjusts plans between stages: coalescing post-shuffle partitions, converting SortMergeJoins to BroadcastHashJoins, and optimizing skewed join partitions.',
        },
        toolbox: [
          'Data Skew Diagnosis',
          'Adaptive Query Execution (AQE)',
          'skewJoin.enabled',
          'coalescePartitions.enabled',
          'Two-Stage Key Salting',
        ],
      },
      {
        id: 'dbx-caching-best-practices',
        title: 'Caching, Driver OOM & Python Anti-Patterns',
        subtitle: 'Disk Cache vs Spark .cache(), avoiding .collect() crashes, and native Spark APIs',
        readTimeMinutes: 9,
        storyHook:
          'A data scientist runs orders.collect() on 80 million rows and wonders why the notebook dies with OutOfMemoryError. Even worse, a nightly job loops over Python rows with iterrows() instead of vectorized Spark expressions. Fixing these three habits speeds up pipelines 50x.',
        sections: [
          {
            heading: '1. Databricks Disk Cache vs Spark .cache()',
            body: [
              'Databricks Disk Cache (formerly Delta Cache) automatically copies remote Parquet/Delta files onto fast local NVMe SSDs on worker nodes—decompressed and ready for Photon. It operates transparently with zero code changes, frees space automatically, and never eats executor heap RAM.',
              'Spark .cache() (or .persist()) pins DataFrame partitions inside JVM executor memory (or disk). It helps when you reuse an expensive transformed intermediate DataFrame multiple times in one job, but forgetting df.unpersist() steals memory from every subsequent join.',
            ],
            tablePreview: {
              title: 'Databricks Disk Cache vs Spark .cache()',
              columns: ['Feature', 'Disk Cache (Auto)', 'Spark .cache()'],
              rows: [
                ['Storage Location', 'Local worker NVMe SSD', 'Executor JVM RAM (and/or disk)'],
                ['Code Required', 'None (automatic on read)', 'Explicit df.cache() & df.unpersist()'],
                ['Invalidates on Delta Update?', 'Yes, automatically', 'No — stale if table updates!'],
                ['Best ByteBite Fit', 'Repeated reads of Gold/Silver tables', 'Reusing one costly transformed DF 3+ times'],
              ],
              caption: 'In most Databricks workloads, automatic Disk Cache removes the need to call .cache() manually.',
            },
          },
          {
            heading: '2. Avoiding Driver OOM from .collect() and .toPandas()',
            body: [
              'Remember Spark’s split architecture: workers store and transform terabytes in parallel, while the driver node is a single machine coordinating the plan. Calling df.collect() or df.toPandas() pulls every single row across the network into the driver’s RAM—crashing the notebook immediately on large tables.',
              'Always aggregate or filter on Spark workers first, or use .limit(1000) / .take(20) for quick inspection. Write large outputs directly with df.write.saveAsTable() instead of pulling them through Python driver memory.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Single-Node Python Kills Distributed Compute',
              text: 'If you run orders_df.toPandas() on 50 GB of data, you just paid for a 10-worker cluster to hand all the work to one stressed driver node—right before it crashes with OOM.',
            },
            codeBlocks: [
              {
                title: 'Bad Driver Crash vs Safe Distributed Aggregation',
                language: 'python',
                code: `# BAD: pulls millions of rows onto the single driver node!
# rows = spark.table("bytebite_prod.silver.orders").collect()

# GOOD: aggregate across workers, bring only tiny summary to driver
city_summary = (
    spark.table("bytebite_prod.silver.orders")
    .groupBy("city")
    .agg({"total_amount": "sum"})
    .toPandas()
)
print(city_summary.head())`,
                expectedOutput: `      city  sum(total_amount)
0      NYC          942180.50
1  Chicago          618304.25
2   Austin          405912.80`,
              },
            ],
          },
          {
            heading: '3. Replacing Python Loops & UDFs with Native Expressions',
            body: [
              'Row-by-row Python loops (and standard @udf decorators) break Photon vectorization and serialize every row between the JVM and a separate Python worker process—often running 10x to 100x slower. Prefer native pyspark.sql.functions (when, coalesce, regexp_replace, date_trunc) whenever possible.',
            ],
            codeBlocks: [
              {
                title: 'Vectorized Built-In Expression vs Slow Python UDF',
                language: 'python',
                code: `from pyspark.sql import functions as F

# Fast & Photon-compatible: native Spark SQL expression
tiered = orders.withColumn(
    "order_tier",
    F.when(F.col("total_amount") >= 100, "large")
     .when(F.col("total_amount") >= 30, "medium")
     .otherwise("small")
)`,
                expectedOutput: `Executed natively in Photon C++ engine (no Python worker serialization).`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'A ByteBite notebook runs cleanly on 10,000 sample rows but crashes the driver node with OutOfMemoryError when pointed at the 60 million row production orders table. Which line is the most likely culprit?',
          options: [
            'orders.filter("total_amount > 0")',
            'orders.toPandas()',
            'orders.groupBy("city").count().write.mode("overwrite").saveAsTable("gold.city_cnt")',
            'spark.read.table("bytebite_prod.silver.orders")',
          ],
          answer: 'orders.toPandas()',
          explanation:
            '.toPandas() (like .collect()) pulls all 60 million rows onto the single driver node’s memory, causing an immediate OutOfMemoryError.',
        },
        toolbox: [
          'Databricks Disk Cache',
          'Spark .cache() / .unpersist()',
          'Avoiding .collect() / .toPandas()',
          'Native pyspark.sql.functions',
          'Photon-Safe Transforms',
        ],
      },
    ],
  },
  {
    id: 'dbx-ch12-ml-finops',
    track: 'databricks',
    numberLabel: 'Lesson 12',
    title: 'MLflow, Mosaic AI & FinOps',
    tagline: 'Ship governed ML models, RAG assistants over ByteBite docs, and keep DBU spend ruthlessly efficient.',
    summary:
      'Close the Lakehouse loop with MLflow experiment tracking and Unity Catalog Model Registry aliases, Mosaic AI Feature Store and Vector Search for RAG apps, and practical DBU FinOps levers.',
    topics: [
      {
        id: 'dbx-mlflow-registry',
        title: 'MLflow Tracking & Unity Catalog Model Registry',
        subtitle: 'Autologging experiments, registering governed models, and @champion aliases',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite ML engineers train 40 XGBoost variants predicting delivery ETA. Without tracking, nobody remembers which parameters produced the winning RMSE—or which pickle file powers tonight’s production scoring job. MLflow + Unity Catalog turns ML chaos into governed software engineering.',
        sections: [
          {
            heading: '1. Experiment Tracking with mlflow.autolog()',
            body: [
              'MLflow is built directly into Databricks. Calling mlflow.autolog() before fitting a scikit-learn, XGBoost, LightGBM, or PyTorch model automatically logs hyperparameters, evaluation metrics (RMSE, MAE, AUC), model signatures, feature artifacts, and the exact library versions used for training.',
              'Engineers compare runs side by side in the Experiments UI, reproduce any historical result with one click, and never lose track of a winning model inside an overwritten notebook variable.',
            ],
            codeBlocks: [
              {
                title: 'Tracking a ByteBite Delivery ETA Model with MLflow',
                language: 'python',
                code: `import mlflow
from sklearn.ensemble import RandomForestRegressor

mlflow.set_registry_uri("databricks-uc")
mlflow.autolog()

with mlflow.start_run(run_name="eta_rf_v3"):
    model = RandomForestRegressor(n_estimators=200, max_depth=12, random_state=42)
    model.fit(X_train, y_train)
    mlflow.log_metric("test_mae_minutes", 3.4)`,
                expectedOutput: `MLflow run [eta_rf_v3] logged:
  params : n_estimators=200, max_depth=12
  metrics: test_mae_minutes=3.4
  artifact: model/ (with inferred input/output signature)`,
              },
            ],
          },
          {
            heading: '2. Governing Models in Unity Catalog with Aliases',
            body: [
              'Because MLflow integrates with Unity Catalog, trained models live in the exact same 3-level namespace as tables: bytebite_prod.ml.delivery_eta_model. That gives your models centralized GRANT/REVOKE permissions, cross-workspace sharing, and end-to-end lineage back to the Delta training tables.',
              'Instead of hardcoding version numbers like /3 in production pipelines, Unity Catalog uses flexible Aliases like @champion and @challenger. Promoting a new winning model simply moves the @champion pointer—zero code changes required in scoring jobs.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Point Production Jobs at @champion, Never Version Numbers',
              text: 'Loading models:/bytebite_prod.ml.delivery_eta_model@champion lets ML teams promote or roll back models instantaneously while keeping batch and real-time scoring scripts untouched.',
            },
            codeBlocks: [
              {
                title: 'Loading the @champion Model for Batch Scoring',
                language: 'python',
                code: `import mlflow.pyfunc

champion_uri = "models:/bytebite_prod.ml.delivery_eta_model@champion"
eta_udf = mlflow.pyfunc.spark_udf(spark, model_uri=champion_uri)

scored_orders = orders.withColumn("predicted_eta_min", eta_udf(*feature_cols))`,
                expectedOutput: `Loaded version 7 (alias: @champion) of bytebite_prod.ml.delivery_eta_model
Scored 18,450 active orders in 6.4s.`,
              },
            ],
          },
          {
            heading: '3. Model Serving Endpoints',
            body: [
              'For real-time ETA predictions when a customer taps Checkout, Databricks Model Serving deploys any Unity Catalog registered model behind a low-latency, auto-scaling REST endpoint—scaling down to zero during quiet overnight hours to save money.',
            ],
            tablePreview: {
              title: 'MLflow + Unity Catalog Lifecycle',
              columns: ['Stage', 'Artifact / Pointer', 'Purpose'],
              rows: [
                ['Experiment', 'MLflow Run', 'Track metrics, params & plots during exploration'],
                ['Registration', 'bytebite_prod.ml.delivery_eta_model v7', 'Immutable, governed artifact with lineage'],
                ['Promotion', '@champion alias', 'Production pointer with instant rollback'],
                ['Serving', 'Batch UDF or REST Endpoint', 'Deliver predictions to orders & checkout app'],
              ],
              caption: 'Tag candidate models with @challenger to run shadow comparisons before switching @champion.',
            },
          },
        ],
        exercise: {
          prompt:
            'Why should ByteBite’s production scoring job load models:/bytebite_prod.ml.delivery_eta_model@champion instead of hardcoding version /7?',
          options: [
            'Aliases automatically retrain models every hour',
            'Moving the @champion alias promotes or rolls back model versions with zero scoring code edits',
            'Unity Catalog forbids referencing version numbers',
            'Version /7 cannot run on Photon clusters',
          ],
          answer: 'Moving the @champion alias promotes or rolls back model versions with zero scoring code edits',
          explanation:
            'Model aliases decouple deployment pointers from hardcoded version numbers, enabling instant promotion and safe rollback without modifying production jobs.',
        },
        toolbox: [
          'MLflow Tracking',
          'mlflow.autolog()',
          'Unity Catalog Model Registry',
          '@champion / @challenger Aliases',
          'mlflow.pyfunc.spark_udf()',
        ],
      },
      {
        id: 'dbx-mosaic-vector-rag',
        title: 'Mosaic AI Feature Store & Vector Search for RAG',
        subtitle: 'Reusable ML features and Delta-synced vector indexes for GenAI assistants',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite wants a support chatbot that answers courier policy questions accurately without hallucinating—and remembers the latest refund rules the minute Legal updates a table. Mosaic AI Vector Search syncs embeddings straight from a Delta table so your RAG app stays grounded and fresh.',
        sections: [
          {
            heading: '1. Preventing Training-Serving Skew with Feature Store',
            body: [
              'If an ML team computes a restaurant’s 7-day average prep time one way in a training notebook and a slightly different way in the checkout API, model accuracy collapses in production—a bug called training-serving skew.',
              'With Feature Engineering in Unity Catalog, any Delta table with a primary key acts as a Feature Table. Both training jobs and online serving endpoints look up the exact same governed feature definition (such as avg_prep_time_7d per restaurant_id), preserving lineage automatically.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'In Unity Catalog, Every Keyed Delta Table Is a Feature Table',
              text: 'You do not need a separate siloed feature database for batch ML—add a PRIMARY KEY constraint to a clean Gold Delta table and register it with FeatureEngineeringClient.',
            },
          },
          {
            heading: '2. Delta-Synced Vector Search for RAG Apps',
            body: [
              'Retrieval-Augmented Generation (RAG) feeds relevant document chunks into an LLM prompt before generating an answer. Mosaic AI Vector Search automatically monitors a source Delta table (with Change Data Feed enabled), computes embeddings when rows are inserted or updated, and keeps a fast vector similarity index in sync.',
              'When Legal updates a refund policy row in bytebite_prod.silver.policy_docs, a Triggered or Continuous sync updates the vector index automatically—no fragile standalone embedding scripts to maintain.',
            ],
            codeBlocks: [
              {
                title: 'Creating a Delta-Synced Vector Search Index',
                language: 'python',
                code: `from databricks.vector_search.client import VectorSearchClient

vsc = VectorSearchClient()

index = vsc.create_delta_sync_index(
    endpoint_name="bytebite_rag_endpoint",
    source_table_name="bytebite_prod.silver.policy_docs",
    index_name="bytebite_prod.ml.policy_docs_index",
    pipeline_type="TRIGGERED",
    primary_key="doc_id",
    embedding_source_column="chunk_text",
    embedding_model_endpoint_name="databricks-gte-large-en"
)`,
                expectedOutput: `Vector index bytebite_prod.ml.policy_docs_index created.
Sync mode: TRIGGERED | Embedding model: databricks-gte-large-en`,
              },
            ],
          },
          {
            heading: '3. Querying Similar Chunks for Grounded Answers',
            body: [
              'At chat time, the ByteBite support app queries the index with similarity_search(), grabs the top 3 matching policy snippets (respecting metadata filters like region = "US"), and passes them into the LLM prompt so every answer cites real company policy.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Enable Change Data Feed (CDF)',
              text: 'Delta Sync Vector Search requires delta.enableChangeDataFeed = true on the source Delta table so it can incrementally embed only newly added or edited document rows.',
            },
            codeBlocks: [
              {
                title: 'Running a Similarity Search Against ByteBite Policies',
                language: 'python',
                code: `results = index.similarity_search(
    query_text="Can a customer get a refund for a cold meal delivered late?",
    columns=["doc_id", "title", "chunk_text"],
    num_results=2,
    filters={"region": "US"}
)
print(results["result"]["data_array"][0][1])`,
                expectedOutput: `Late Delivery & Temperature Refund Policy (v4.2)`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'Which Delta table property must be enabled on bytebite_prod.silver.policy_docs before creating a Mosaic AI Delta Sync Vector Search index?',
          options: [
            'delta.autoTerminate = true',
            'delta.enableChangeDataFeed = true',
            'delta.disablePhoton = true',
            'delta.readOnly = true',
          ],
          answer: 'delta.enableChangeDataFeed = true',
          explanation:
            'Delta Sync Vector Search reads Change Data Feed (CDF) to detect inserted, updated, and deleted document chunks incrementally without re-embedding the entire table.',
        },
        toolbox: [
          'Feature Engineering in UC',
          'Training-Serving Skew Prevention',
          'Mosaic AI Vector Search',
          'Delta Sync Index',
          'delta.enableChangeDataFeed',
        ],
      },
      {
        id: 'dbx-finops-dbus',
        title: 'FinOps: DBU Math, Photon ROI & Cluster Policies',
        subtitle: 'Spot instances, Graviton, auto-termination, and billing system tables',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite’s monthly Databricks invoice jumps from $18,000 to $41,000 after a weekend hackathon. Three forgotten all-purpose clusters stayed idle for 60 hours. A handful of FinOps guardrails—Cluster Policies, auto-termination, Spot workers, and system billing audits—cut spend in half without slowing a single pipeline.',
        sections: [
          {
            heading: '1. Understanding Databricks Total Cost (DBUs + Cloud VM)',
            body: [
              'Every Databricks workload has two billable pieces: (1) Cloud infrastructure billed by AWS/Azure/GCP (EC2/VM compute, EBS storage, network egress), and (2) Databricks Units (DBUs)—a normalized per-second consumption metric billed by Databricks based on compute type.',
              'Job Compute DBUs cost far less than All-Purpose Interactive DBUs. Even better, turning on Photon raises the DBU rate per hour—yet if Photon finishes the job 3x faster, total cost (higher rate × 1/3 runtime) actually DROPS while your SLA improves.',
            ],
            tablePreview: {
              title: 'Photon ROI Example (Nightly ByteBite Silver Merge)',
              columns: ['Configuration', 'Runtime', 'Hourly Rate (Illustrative)', 'Total Job Cost'],
              rows: [
                ['Standard Spark (Job Cluster)', '60 min (1.0 hr)', '10 DBUs/hr × $0.15 = $1.50', '$1.50 (+ 1 hr VM)'],
                ['Photon Enabled (Job Cluster)', '18 min (0.3 hr)', '20 DBUs/hr × $0.15 = $3.00', '$0.90 (+ 0.3 hr VM)'],
              ],
              caption: 'Always judge Photon by total job cost and SLA—never solely by hourly DBU rate.',
            },
          },
          {
            heading: '2. Four High-Impact FinOps Levers',
            body: [
              'First, switch worker nodes (never the driver!) to Spot/Preemptible instances for fault-tolerant batch jobs—saving up to 60–70% on cloud VM bills. Second, prefer ARM-based Graviton/Cobalt instances where supported for stronger price-performance. Third, enforce aggressive auto-termination (10–20 min on interactive clusters, 5 min on Serverless SQL). Fourth, attach Cluster Policies so no engineer can accidentally launch a 32-node GPU cluster for a CSV import.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Keep the Driver Node On-Demand',
              text: 'If a Spot worker gets reclaimed, Spark simply recomputes those lost partitions on another worker. If the driver node gets reclaimed, the entire job dies—always keep the driver On-Demand.',
            },
          },
          {
            heading: '3. Auditing Spend with system.billing.usage',
            body: [
              'Databricks writes granular DBU consumption records directly into Unity Catalog at system.billing.usage. Tag every cluster, job, and warehouse with team and environment tags (such as team=logistics, env=prod) so Finance can slice exact spend by business unit inside an AI/BI Dashboard.',
            ],
            codeBlocks: [
              {
                title: 'Top Costly Jobs & Warehouses in the Last 7 Days',
                language: 'sql',
                code: `SELECT
    sku_name,
    COALESCE(custom_tags['team'], 'untagged') AS team,
    ROUND(SUM(usage_quantity), 2) AS total_dbus
FROM system.billing.usage
WHERE usage_date >= DATE_SUB(current_date(), 7)
GROUP BY sku_name, COALESCE(custom_tags['team'], 'untagged')
ORDER BY total_dbus DESC
LIMIT 5;`,
                expectedOutput: `sku_name                    | team       | total_dbus
----------------------------+------------+-----------
ENTERPRISE_SERVERLESS_SQL   | bi_finance | 412.80
ENTERPRISE_JOBS_COMPUTE     | data_eng   | 289.45
ENTERPRISE_ALL_PURPOSE      | untagged   | 194.20`,
              },
            ],
          },
        ],
        exercise: {
          prompt:
            'A nightly ByteBite batch job takes 60 minutes on standard Spark and 18 minutes on Photon. Even though Photon charges a higher hourly DBU rate, why can enabling Photon lower total spend?',
          options: [
            'Photon disables Unity Catalog audit logging',
            'Total cost equals rate × duration, so a 3.3x speedup cuts both DBU consumption and cloud VM hours',
            'Photon makes Spot instances free',
            'Photon runs entirely on the laptop browser',
          ],
          answer: 'Total cost equals rate × duration, so a 3.3x speedup cuts both DBU consumption and cloud VM hours',
          explanation:
            'Compute billing depends on both rate and runtime. When Photon delivers a speedup that outweighs its DBU multiplier, both total DBU spend and cloud VM charges decrease.',
        },
        toolbox: [
          'DBU + Cloud VM Cost Math',
          'Photon ROI',
          'Spot Workers / On-Demand Driver',
          'Cluster Policies & Auto-Term',
          'system.billing.usage',
        ],
      },
    ],
  },
];
