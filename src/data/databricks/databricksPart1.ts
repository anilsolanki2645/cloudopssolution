import type { Chapter } from '../../types/curriculum';

export const databricksPart1Chapters: Chapter[] = [
  {
    id: 'dbx-ch1-lakehouse',
    track: 'databricks',
    numberLabel: 'Lesson 1',
    title: 'Lakehouse Architecture & Workspace',
    tagline: 'Unify data lake scale with data warehouse reliability using Databricks workspaces, notebooks, Git Folders, and elastic compute.',
    summary:
      'Compare Lakehouse, Data Lake, and Data Warehouse architectures, organize ByteBite pipelines in collaborative notebooks and Git Folders, and pick the right compute tier—All-Purpose, Job, or Serverless with Photon.',
    topics: [
      {
        id: 'dbx-lakehouse-vs-dw',
        title: 'Lakehouse vs. Data Lake vs. Data Warehouse',
        subtitle: 'Why modern data platforms merge open object storage with ACID transactions and BI speed',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite started with a cloud Data Lake (S3) for raw order JSONs and clickstreams, plus a separate Data Warehouse for finance dashboards. Engineers spent half their week maintaining brittle ETL jobs to copy data between the two—until mismatched restaurant totals triggered a board-level incident. The Lakehouse collapses both worlds into one governed copy of data.',
        sections: [
          {
            heading: 'The Two-Tier Architecture Tax',
            body: [
              'A traditional Data Warehouse excels at ACID transactions, SQL BI dashboards, and strict schema governance, but locks your data inside proprietary formats that cost a fortune to store and struggle with unstructured images, logs, or ML training pipelines. Conversely, a raw Data Lake stores petabytes of cheap Parquet, CSV, and JSON on cloud object storage (S3, ADLS Gen2, GCS), yet offers no ACID isolation, no row-level updates, and quickly degrades into a "data swamp" when partial writes break downstream jobs.',
              'The Data Lakehouse solves this by placing an open transactional metadata layer—Delta Lake (or Apache Iceberg)—directly on top of low-cost cloud object storage. ByteBite keeps customers, restaurants, menu_items, orders, and order_items once in open Parquet files, while both SQL analysts and PySpark ML engineers read the exact same consistent snapshot.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'One Kitchen, Two Service Windows',
              text: 'Instead of copying groceries from a cheap warehouse (Data Lake) into a tiny gourmet pantry (Data Warehouse) every night, a Lakehouse puts an organized inventory ledger (Delta Lake) right inside the main warehouse so chefs (ML/ETL) and servers (BI) share fresh stock with zero duplication.',
            },
            tablePreview: {
              title: 'Data Warehouse vs. Data Lake vs. Data Lakehouse',
              columns: ['Dimension', 'Data Warehouse', 'Data Lake', 'Databricks Lakehouse'],
              rows: [
                ['Storage Format', 'Proprietary closed format', 'Open (Parquet, JSON, CSV)', 'Open Parquet + Delta _delta_log'],
                ['ACID Transactions', 'Full support', 'None (partial write risks)', 'Full ACID + snapshot isolation'],
                ['Data Types', 'Structured tabular only', 'Structured, semi, unstructured', 'All types + Unity Catalog Volumes'],
                ['BI & SQL Performance', 'Very fast', 'Slow without heavy tuning', 'Fast (Photon + Liquid Clustering)'],
                ['ML / AI Direct Access', 'Poor (requires exports)', 'Native (Spark, Python, PyTorch)', 'Native directly on governed tables'],
                ['Storage Cost & Lock-In', 'High, vendor lock-in', 'Lowest, zero lock-in', 'Lowest object storage, open spec'],
              ],
              caption: 'How ByteBite eliminated dual-storage drift and cut cross-platform ETL costs.',
            },
          },
          {
            heading: 'Inspecting Lakehouse Tables in Practice',
            body: [
              'In Databricks, every managed table inside Unity Catalog is backed by Delta Lake by default. You can verify the storage format, table type, and underlying cloud path with a single SQL command—proving there is no hidden proprietary blob locking ByteBite’s data in.',
            ],
            codeBlocks: [
              {
                title: 'Inspect ByteBite orders table metadata and storage format',
                language: 'sql',
                code: `DESCRIBE EXTENDED bytebite.silver.orders;`,
                explanation: 'Confirms Provider is delta, shows the managed cloud storage location, and lists table properties.',
                runnable: true,
                expectedOutput: `col_name        | data_type | comment
----------------+-----------+------------------------------------------
order_id        | string    | Unique ByteBite order identifier
customer_id     | string    | Foreign key to bytebite.silver.customers
restaurant_id   | string    | Foreign key to bytebite.silver.restaurants
total_amount    | decimal   | Gross order total in USD
order_status    | string    | PLACED, PREPARING, DELIVERED, CANCELLED
# Detailed Table Information
Type            | MANAGED
Provider        | delta
Location        | s3://bytebite-lakehouse/unity/silver/orders`,
              },
            ],
          },
          {
            heading: 'Avoiding the "Lakehouse in Name Only" Trap',
            body: [
              'Teams migrating to Databricks sometimes recreate the old two-tier mess by dumping raw CSVs without converting them to Delta, skipping Unity Catalog governance, or keeping a separate warehouse for executive BI. Real Lakehouse ROI comes when Delta tables serve as the single source of truth for SQL Warehouses, Spark pipelines, and ML models alike.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Serve BI Directly Off Raw JSON/CSV',
              text: 'Querying raw CSV or JSON folders directly bypasses column statistics, compression, and ACID consistency. Always ingest raw landing files into Delta tables before exposing them to dashboards or analysts.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite wants one copy of its order history on S3 that supports concurrent BI SQL queries, GDPR row-level deletes, and PySpark ML training with no vendor lock-in. Which architecture fits best?',
          options: [
            'A traditional Data Warehouse with proprietary storage',
            'A raw Data Lake storing plain CSV and JSON folders',
            'A Data Lakehouse built on Delta Lake over cloud object storage',
            'A transactional OLTP database replicated hourly to Excel',
          ],
          answer: 'A Data Lakehouse built on Delta Lake over cloud object storage',
          explanation: 'A Lakehouse layers open-source Delta Lake ACID transactions, metadata, and indexing over cheap cloud object storage so BI, ETL, and ML share a single consistent copy.',
        },
        toolbox: ['Lakehouse', 'Delta Lake', 'Open Table Formats', 'Single Source of Truth', 'DESCRIBE EXTENDED', 'Unity Catalog'],
      },
      {
        id: 'dbx-workspace-notebooks',
        title: 'Workspaces, Notebooks, Magic Commands & Git Folders',
        subtitle: 'Collaborate across SQL, Python, and cloud storage inside structured Databricks projects',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite hired two new analytics engineers, both struggled to find the "real" version of the daily orders pipeline because notebooks were scattered in personal folders named orders_v2_FINAL. Moving code into Git Folders and standardizing polyglot notebook cells turned chaotic copy-pasting into clean, peer-reviewed engineering.',
        sections: [
          {
            heading: 'Inside the Databricks Workspace UI',
            body: [
              'A Databricks Workspace is the collaborative web environment where data engineers, analysts, and ML engineers build and operate pipelines. The sidebar organizes assets into Workspace (personal and shared folders), Git Folders (formerly Repos, backed by GitHub/GitLab/Azure DevOps), Catalog (Unity Catalog explorer), Workflows (scheduled Jobs and DLT pipelines), and Compute (clusters and SQL Warehouses).',
              'Notebooks are the primary interactive authoring canvas. Each notebook has a default language (Python, SQL, Scala, or R), yet any cell can switch languages on the fly using magic commands prefixed with %. Cells share the same SparkSession and temporary views, so you can ingest with PySpark in cell 1 and immediately query the result with SQL in cell 2.',
            ],
            tablePreview: {
              title: 'Essential Databricks Notebook Magic Commands',
              columns: ['Magic Command', 'Purpose', 'Example Use Case in ByteBite'],
              rows: [
                ['%sql', 'Execute Spark SQL in a Python notebook', 'Aggregate daily order revenue from a temp view'],
                ['%python', 'Run Python/PySpark in a SQL notebook', 'Call an external geocoding API or build a UDF'],
                ['%fs', 'Shortcut to dbutils.fs file commands', 'List raw JSON drops in /Volumes/bytebite/raw'],
                ['%sh', 'Run shell commands on the driver node', 'Inspect local temp files or curl a public endpoint'],
                ['%pip', 'Install notebook-scoped Python packages', 'Pin a specific library version with %pip install'],
                ['%run', 'Execute another notebook in current scope', 'Load shared config variables and helper functions'],
              ],
              caption: 'Notebook-scoped magic commands keep ByteBite exploration fast without rebuilding cluster environments.',
            },
          },
          {
            heading: 'Combining PySpark, SQL, and %fs in One Notebook',
            body: [
              'Magic commands shine during interactive exploration. Below, a ByteBite engineer inspects incoming landing files with %fs, parses them into a temporary view using Python, and profiles restaurant revenue with %sql—all in the same notebook run.',
            ],
            codeBlocks: [
              {
                title: 'Cell 1: List incoming ByteBite landing files (%fs)',
                language: 'bash',
                code: `%fs ls /Volumes/bytebite/raw/orders_landing/`,
                explanation: 'Uses Databricks Utilities under the hood to browse Unity Catalog Volumes or cloud paths.',
                runnable: true,
                expectedOutput: `path                                                   | name                | size
-------------------------------------------------------+---------------------+-------
dbfs:/Volumes/bytebite/raw/orders_landing/2026_05.json | 2026_05.json        | 482190
dbfs:/Volumes/bytebite/raw/orders_landing/2026_06.json | 2026_06.json        | 519340`,
              },
              {
                title: 'Cell 2 (Python) + Cell 3 (%sql): Load and profile orders',
                language: 'python',
                code: `# Default notebook language: Python
orders_df = spark.read.json("/Volumes/bytebite/raw/orders_landing/")
orders_df.createOrReplaceTempView("tmp_orders")`,
                explanation: 'Registers a session-scoped temp view so subsequent %sql cells can query the DataFrame directly.',
                runnable: true,
                expectedOutput: `DataFrame loaded and registered as temporary view 'tmp_orders'.`,
              },
              {
                title: 'Cell 3: Query the temp view with %sql',
                language: 'sql',
                code: `%sql
SELECT order_status, COUNT(*) AS order_cnt, ROUND(SUM(total_amount), 2) AS gross_usd
FROM tmp_orders
GROUP BY order_status
ORDER BY order_cnt DESC;`,
                expectedOutput: `order_status | order_cnt | gross_usd
-------------+-----------+----------
DELIVERED    |     14280 | 489120.50
CANCELLED    |       612 |  19840.25
PREPARING    |       245 |   8412.00`,
              },
            ],
          },
          {
            heading: 'Production Code Hygiene with Git Folders',
            body: [
              'Personal workspace folders should only hold scratchpads. Production notebooks and Python modules belong inside Git Folders synced to a Git provider. Engineers create feature branches, commit clean diff-friendly .py or .ipynb files, open Pull Requests for code review, and configure production Jobs to pull directly from the main branch.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for %run vs. Python Imports and %sh Scope',
              text: 'Use %pip install (not %sh pip install) so packages install across both driver and worker executors. Also remember that %sh only runs on the driver node—never assume local files downloaded via %sh exist on executor nodes.',
            },
          },
        ],
        exercise: {
          prompt: 'Which magic command should you use inside a Databricks notebook to install a Python library across both the driver AND all executor nodes for that session?',
          options: [
            '%sh pip install great-expectations',
            '%pip install great-expectations',
            '%fs install great-expectations',
            '%run great-expectations',
          ],
          answer: '%pip install great-expectations',
          explanation: '%pip installs notebook-scoped libraries reliably across the driver and all executors and restarts the Python interpreter cleanly, whereas %sh pip install only modifies the driver node.',
        },
        toolbox: ['%sql', '%python', '%fs', '%sh', '%pip', '%run', 'Git Folders', 'createOrReplaceTempView'],
      },
      {
        id: 'dbx-compute-clusters',
        title: 'Compute Types: All-Purpose, Job, Serverless & Photon',
        subtitle: 'Choose the right cluster mode to cut ByteBite Databricks DBUs by 50% or more',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite’s first Databricks bill shocked the VP of Engineering: an analyst had left an 8-node All-Purpose cluster running over a three-day holiday weekend, and the nightly ETL job was also pointing at that expensive interactive cluster instead of an ephemeral Job cluster. Switching compute types immediately slashed monthly spend by 60%.',
        sections: [
          {
            heading: 'All-Purpose vs. Job vs. Serverless Compute',
            body: [
              'Databricks bills in DBUs (Databricks Units) plus underlying cloud VM costs (unless using Serverless, where cloud VMs are bundled into one per-second rate). All-Purpose Compute is built for interactive notebook development, ad-hoc exploration, and collaborative debugging. It stays alive until terminated or auto-terminated, and carries the highest DBU rate per unit.',
              'Job Compute is ephemeral and purpose-built for automated production Workflows. Databricks spins up a fresh cluster when the job starts and terminates it the instant the job completes—billing at a dramatically lower DBU rate. Serverless Compute removes VM management entirely: Databricks maintains warm pools that start in seconds, auto-scale dynamically, and shut down immediately when idle.',
            ],
            tablePreview: {
              title: 'Databricks Compute Tiers Compared',
              columns: ['Compute Type', 'Best For', 'Startup Time', 'Cost Profile', 'Lifecycle'],
              rows: [
                ['All-Purpose Cluster', 'Interactive notebooks & debugging', '3–6 minutes', 'Highest DBU + cloud VM', 'Shared, stays warm until auto-terminate'],
                ['Job Cluster', 'Scheduled production ETL workflows', '3–6 minutes', 'Much lower DBU + cloud VM', 'Ephemeral per job run'],
                ['Serverless (SQL / Jobs / NB)', 'BI SQL, fast jobs, low-ops teams', 'Seconds', 'Bundled DBU, no idle waste', 'Fully managed, instant scale'],
              ],
              caption: 'Rule of thumb: develop on Serverless or small All-Purpose; run production on Job Compute or Serverless.',
            },
          },
          {
            heading: 'Single-Node vs. Multi-Node and the Photon Engine',
            body: [
              'A Single-Node cluster runs Spark in local mode with zero worker nodes—just one driver machine. It is ideal for small-to-medium Pandas/scikit-learn workloads or lightweight API ingestion where distributed shuffle overhead actually slows you down. Multi-Node clusters distribute Spark partitions across one driver and N worker nodes (with optional autoscaling between min and max workers).',
              'Photon is Databricks’ native C++ vectorized execution engine that replaces the JVM execution layer for SQL and DataFrame operations. Instead of processing one row at a time with Java garbage-collection overhead, Photon processes columnar batches inside CPU SIMD registers—often delivering 2x–8x faster scans, joins, and aggregations on ByteBite’s billions of order_items rows.',
            ],
            codeBlocks: [
              {
                title: 'Inspect cluster compute config and Photon status via Databricks CLI',
                language: 'bash',
                code: `databricks clusters get --cluster-id 0512-143210-byte99 | jq '{
  cluster_name,
  spark_version,
  node_type_id,
  runtime_engine,
  autotermination_minutes,
  autoscale
}'`,
                explanation: 'Verifies auto-termination is enforced and checks whether Photon (runtime_engine: PHOTON) is enabled.',
                runnable: true,
                expectedOutput: `{
  "cluster_name": "bytebite-dev-interactive",
  "spark_version": "15.4.x-scala2.12",
  "node_type_id": "i3.xlarge",
  "runtime_engine": "PHOTON",
  "autotermination_minutes": 30,
  "autoscale": { "min_workers": 1, "max_workers": 4 }
}`,
              },
            ],
          },
          {
            heading: 'Practical Cost-Control Guardrails',
            body: [
              'Always enforce Cluster Policies to cap max worker counts, require auto-termination (15–30 minutes for dev clusters), and default to Spot/Preemptible instances for workers—never for the Driver node, since losing the driver kills the entire job. Also disable Photon only if a workload is dominated by pure Python UDFs that cannot execute in native C++.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Run Scheduled Jobs on All-Purpose Clusters',
              text: 'Pointing a nightly workflow at an All-Purpose cluster pays a steep interactive DBU premium AND risks library conflicts or OOM crashes from analysts sharing the same VM memory.',
            },
          },
        ],
        exercise: {
          prompt: 'Which change will typically cut Databricks compute costs the most for a nightly production PySpark ETL job currently running on an All-Purpose cluster?',
          options: [
            'Increase autotermination_minutes from 30 to 120',
            'Switch the job to an ephemeral Job Compute cluster (or Serverless)',
            'Put the driver node on a Spot instance and workers on On-Demand',
            'Remove autoscaling and pin min_workers equal to max_workers',
          ],
          answer: 'Switch the job to an ephemeral Job Compute cluster (or Serverless)',
          explanation: 'Job Compute carries a significantly lower DBU rate than All-Purpose Compute and terminates automatically the moment the job succeeds or fails, eliminating idle burn.',
        },
        toolbox: ['All-Purpose Compute', 'Job Compute', 'Serverless Compute', 'Photon Engine', 'Single-Node', 'Auto-Termination', 'Spot Workers'],
      },
    ],
  },
  {
    id: 'dbx-ch2-spark',
    track: 'databricks',
    numberLabel: 'Lesson 2',
    title: 'Apache Spark Fundamentals on Databricks',
    tagline: 'Think like a distributed systems engineer: understand drivers, executors, shuffles, and the Catalyst Optimizer.',
    summary:
      'Trace how Spark distributes ByteBite jobs across cores and partitions, distinguish narrow vs. wide shuffle-inducing transformations, and write declarative DataFrames and Spark SQL accelerated by Catalyst and Tungsten.',
    topics: [
      {
        id: 'dbx-driver-executors',
        title: 'Driver, Executors, Cores, Partitions & Lazy Evaluation',
        subtitle: 'The execution hierarchy that turns one line of PySpark into parallel cluster work',
        readTimeMinutes: 7,
        storyHook:
          'A junior engineer ran orders_df.collect() on 80 million ByteBite orders to "inspect the results." Two seconds later the entire cluster crashed with java.lang.OutOfMemoryError—on the Driver node alone, even though eight powerful worker nodes sat completely idle. Knowing who does what in Spark prevents that classic outage.',
        sections: [
          {
            heading: 'Who Does What: Driver vs. Executors',
            body: [
              'Every Spark application has exactly one Driver process running your main() program, hosting the SparkSession, building logical and physical execution plans, and scheduling tasks. It does NOT process big data itself unless you foolishly pull data back to it with .collect() or .toPandas().',
              'Executors are JVM worker processes running on the worker nodes. Each executor has CPU Cores (slots) and RAM. One core runs one Task at a time, and each Task processes one Partition—a horizontal chunk of your DataFrame (typically targeted around 128 MB on disk or in memory). If you have 16 total executor cores and 64 partitions, Spark processes them in 4 parallel waves of 16 tasks.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'The Architect and the Construction Crew',
              text: 'The Driver is the architect holding the blueprint and walkie-talkie. Executors are the crews on site. Cores are workers with shovels. Partitions are individual piles of dirt. Sending every pile of dirt into the architect’s trailer (.collect()) instantly buries the trailer.',
            },
            tablePreview: {
              title: 'Spark Execution Hierarchy',
              columns: ['Component', 'Count per Cluster', 'Role in ByteBite Order Processing'],
              rows: [
                ['Driver', 'Exactly 1', 'Runs SparkSession, optimizes DAG, schedules tasks'],
                ['Executor', '1+ per worker node', 'Holds JVM memory, caches partitions, runs tasks'],
                ['Core (Task Slot)', '4–64+ per executor', 'Executes exactly 1 task at a time in parallel'],
                ['Partition', '10s to 10,000s', 'Chunk of rows (e.g., ~128 MB of orders data)'],
              ],
              caption: 'Balanced partitions (2x–4x total executor cores) keep every core busy without scheduler bloat.',
            },
          },
          {
            heading: 'Lazy Evaluation: Building the Recipe Before Cooking',
            body: [
              'Spark does not execute transformations (filter, select, withColumn, join) when you call them. Instead, it records each step into an immutable lineage graph called a DAG (Directed Acyclic Graph). Only when you trigger an Action—such as .show(), .count(), .write, or .collect()—does Spark optimize the full DAG and launch tasks on executors.',
              'Why is lazy evaluation brilliant? Because Spark can see the entire query before reading a single byte. If you join orders to customers and then filter order_date = "2026-05-01", Catalyst pushes the filter down into the Parquet scan so 99% of irrelevant rows are never even read from S3.',
            ],
            codeBlocks: [
              {
                title: 'Inspect partition count and safely preview rows',
                language: 'python',
                code: `# Transformations — instant, zero cluster work triggered (lazy)
delivered_orders = (
    spark.table("bytebite.silver.orders")
    .filter("order_status = 'DELIVERED'")
    .select("order_id", "customer_id", "total_amount")
)

# Check how many partitions Spark plans to process
print("Partitions:", delivered_orders.rdd.getNumPartitions())

# Action — triggers execution ONLY enough to return 5 rows
delivered_orders.show(5, truncate=False)`,
                explanation: 'Use .show(n) or .limit(n) instead of .collect() when peeking at large tables.',
                runnable: true,
                expectedOutput: `Partitions: 16
+----------+-----------+------------+
|order_id  |customer_id|total_amount|
+----------+-----------+------------+
|ORD-90124 |CUST-1042  |38.50       |
|ORD-90125 |CUST-2088  |24.00       |
|ORD-90126 |CUST-1011  |61.75       |
|ORD-90127 |CUST-4590  |19.20       |
|ORD-90128 |CUST-3112  |44.10       |
+----------+-----------+------------+`,
              },
            ],
          },
          {
            heading: 'Right-Sizing Partitions and Avoiding OOM',
            body: [
              'Too few partitions leaves executor cores idle and forces huge chunks into single tasks (causing disk spill or OOM). Too many tiny partitions floods the Driver with task-scheduling overhead. Databricks Adaptive Query Execution (AQE) automatically coalesces post-shuffle partitions at runtime, reducing manual tuning dramatically.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Call .collect() or .toPandas() on Unfiltered Tables',
              text: 'Both actions pull every single row across the network into the Driver’s single-node RAM. Always aggregate, filter, or apply .limit() before converting to Python lists or local Pandas DataFrames.',
            },
          },
        ],
        exercise: {
          prompt: 'Which of the following PySpark calls is an Action that immediately triggers Spark DAG execution across the cluster?',
          options: [
            'df.filter(df.total_amount > 50)',
            'df.select("order_id", "customer_id")',
            'df.withColumn("tax", df.total_amount * 0.08)',
            'df.count()',
          ],
          answer: 'df.count()',
          explanation: 'filter, select, and withColumn are lazy transformations that only append to the logical plan. count() is an action that requires Spark to run the DAG and return a result to the driver.',
        },
        toolbox: ['Driver', 'Executors', 'Cores', 'Partitions', 'DAG', 'Lazy Evaluation', 'Actions vs. Transformations'],
      },
      {
        id: 'dbx-narrow-vs-wide',
        title: 'Narrow vs. Wide Transformations, Stages & Shuffles',
        subtitle: 'Spot the network bottlenecks that separate a 20-second job from a 20-minute outage',
        readTimeMinutes: 8,
        visualId: 'dbx-spark-shuffle',
        storyHook:
          'ByteBite’s hourly analytics job ran in 18 seconds all week—until a new engineer added groupBy("customer_id") and distinct() before a join. Suddenly the job took 14 minutes and spilled 90 GB to local SSDs. The culprit was a silent chain of wide transformations triggering massive cluster-wide network shuffles.',
        sections: [
          {
            heading: 'Narrow Transformations: Fast, Local, Pipelined',
            body: [
              'A Narrow transformation only needs data from a single input partition to produce a single output partition. Examples include select(), filter(), withColumn(), drop(), and map(). Because no rows need to travel across the network to another worker, Spark pipelines consecutive narrow transformations inside a single CPU pass—zero disk writes, zero network traffic.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Stage Boundaries = Shuffle Boundaries',
              text: 'Every time Spark encounters a Wide transformation, it draws a hard Stage boundary in the Spark UI. Tasks in Stage 1 must write intermediate shuffle files to local disk, and Stage 2 must fetch them over the network before continuing.',
            },
          },
          {
            heading: 'Wide Transformations: Network Shuffle Territory',
            body: [
              'A Wide transformation requires rows from multiple input partitions to be regrouped together by key. Examples include groupBy(), join() (non-broadcast), distinct(), orderBy() / sort(), and repartition(). Spark executes a Shuffle: hash-partitioning rows by key, serializing them to disk, transferring them across the network to target executors, and sorting/aggregating them.',
              'Contrast repartition(n) vs. coalesce(n): repartition(n) is a wide transformation that triggers a full shuffle to evenly balance data into more or fewer partitions. coalesce(n) is a narrow transformation that merges existing partitions locally to reduce partition count without a full network shuffle—making it much faster before writing final output files.',
            ],
            tablePreview: {
              title: 'Narrow vs. Wide Transformations Quick Reference',
              columns: ['Aspect', 'Narrow Transformation', 'Wide Transformation'],
              rows: [
                ['Partition Dependency', '1 input → 1 output partition', 'Many input → many output partitions'],
                ['Network Shuffle', 'None', 'Yes (disk write + network read)'],
                ['Stage Boundary', 'Stays inside current stage', 'Splits job into a new stage'],
                ['Common Examples', 'filter, select, withColumn, coalesce', 'groupBy, join, distinct, orderBy, repartition'],
              ],
              caption: 'Minimizing unnecessary shuffles is the single highest-leverage Spark optimization skill.',
            },
          },
          {
            heading: 'Reading the Physical Plan with .explain()',
            body: [
              'Whenever a query feels slow, call .explain("formatted") and look for the word Exchange. Each Exchange operator represents a shuffle boundary. Filtering early and eliminating redundant distinct() or repartition() calls shrinks the bytes moved across every Exchange.',
            ],
            codeBlocks: [
              {
                title: 'Compare narrow filter vs. wide groupBy in the execution plan',
                language: 'python',
                code: `from pyspark.sql import functions as F

daily_rev = (
    spark.table("bytebite.silver.orders")
    .filter("order_status = 'DELIVERED'")          # Narrow (no shuffle)
    .withColumn("order_date", F.to_date("order_ts"))  # Narrow (no shuffle)
    .groupBy("order_date", "restaurant_id")         # Wide (Exchange / Shuffle)
    .agg(F.sum("total_amount").alias("revenue"))
)

daily_rev.explain("formatted")`,
                expectedOutput: `== Physical Plan ==
AdaptiveSparkPlan (5)
+- HashAggregate (4)        # Final aggregation after shuffle
   +- Exchange (3)          # <-- WIDE: hashpartitioning(order_date, restaurant_id)
      +- HashAggregate (2)  # Partial map-side aggregation BEFORE shuffle
         +- Project (1)     # Narrow: compute order_date
            +- Scan delta bytebite.silver.orders [Filter: order_status = 'DELIVERED']`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which PySpark method reduces the number of partitions from 200 down to 10 WITHOUT triggering a full network shuffle?',
          options: [
            'df.repartition(10)',
            'df.coalesce(10)',
            'df.groupBy().count()',
            'df.distinct()',
          ],
          answer: 'df.coalesce(10)',
          explanation: 'coalesce(n) merges existing partitions on the same executor nodes as a narrow transformation, avoiding the expensive full shuffle performed by repartition(n).',
        },
        toolbox: ['Narrow Transformation', 'Wide Transformation', 'Shuffle', 'Stage Boundary', 'Exchange', 'coalesce vs. repartition', 'explain()'],
      },
      {
        id: 'dbx-dataframes-sparksql',
        title: 'DataFrames, Spark SQL Interop, Catalyst & Tungsten',
        subtitle: 'Why Python DataFrames and SQL queries compile to the exact same blistering-fast engine',
        readTimeMinutes: 7,
        storyHook:
          'A fierce debate broke out on ByteBite’s data team: SQL lovers argued Spark SQL was faster than PySpark, while Python engineers swore DataFrames had an edge. Their staff engineer ran .explain() on both queries side by side—and showed they compiled to the exact same physical plan, down to the millisecond.',
        sections: [
          {
            heading: 'One Engine, Multiple Languages',
            body: [
              'Whether you write Spark SQL, PySpark DataFrames, or Scala DataFrames, Spark parses your code into an identical Unresolved Logical Plan. That means you never pay a performance penalty for choosing SQL vs. PySpark built-in functions—pick whichever is clearer for your team, and even mix them freely using temp views or spark.sql().',
            ],
            codeBlocks: [
              {
                title: 'Equivalent PySpark DataFrame and Spark SQL queries',
                language: 'python',
                code: `from pyspark.sql import functions as F

# PySpark DataFrame API
df_py = (
    spark.table("bytebite.silver.orders")
    .filter(F.col("total_amount") > 50)
    .groupBy("restaurant_id")
    .agg(F.avg("total_amount").alias("avg_ticket"))
)

# Equivalent Spark SQL API
df_sql = spark.sql("""
    SELECT restaurant_id, AVG(total_amount) AS avg_ticket
    FROM bytebite.silver.orders
    WHERE total_amount > 50
    GROUP BY restaurant_id
""")`,
                explanation: 'Both produce the exact same Catalyst logical plan and Tungsten physical code.',
                runnable: true,
                expectedOutput: `Both plans resolve to identical HashAggregate -> Exchange -> Scan delta plans.`,
              },
            ],
          },
          {
            heading: 'Inside the Catalyst Optimizer & Tungsten Engine',
            body: [
              'Catalyst is Spark’s extensible query optimizer. It transforms your query through four phases: Analysis (resolving column names and types against the catalog), Logical Optimization (predicate pushdown, column pruning, constant folding), Physical Planning (choosing Broadcast Join vs. Sort-Merge Join), and Cost-Based Optimization / Code Generation.',
              'Tungsten is the low-level execution engine beneath Catalyst. It stores data in compact off-heap binary memory layouts (eliminating JVM object bloat and garbage collection pauses), performs cache-aware sorting, and uses Whole-Stage Code Generation to fuse multiple operators into a tight, compiled bytecode loop—and on Databricks, Photon takes this even further in native C++.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why Predicate Pushdown & Column Pruning Save Huge Money',
              text: 'Because Parquet is columnar, Catalyst pushes your SELECT columns and WHERE filters directly into the file reader. Asking for 3 columns out of 40 and filtering to one day skips 95%+ of bytes before they ever enter memory.',
            },
          },
          {
            heading: 'When Interop Breaks Optimization',
            body: [
              'Catalyst can optimize declarative DataFrame expressions and built-in SQL functions because it understands their exact semantics. The moment you step outside Catalyst into an opaque Python UDF, Catalyst treats the function as a black box—unable to push filters through it or execute it in Tungsten/Photon.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Avoid Classic RDD APIs for Structured Data',
              text: 'RDDs (df.rdd.map(...)) bypass Catalyst and Tungsten entirely. Always stay in the DataFrame or Spark SQL API for tabular ByteBite transformations.',
            },
          },
        ],
        exercise: {
          prompt: 'Which Spark component is responsible for rewriting your logical query using rules like predicate pushdown, column pruning, and constant folding?',
          options: [
            'Tungsten Memory Manager',
            'Catalyst Optimizer',
            'RocksDB State Store',
            'Delta Transaction Log',
          ],
          answer: 'Catalyst Optimizer',
          explanation: 'Catalyst transforms the unresolved logical plan through analysis, rule-based logical optimization (pushdown, pruning), and physical planning before Tungsten executes the generated code.',
        },
        toolbox: ['DataFrames', 'Spark SQL', 'Catalyst Optimizer', 'Tungsten', 'Predicate Pushdown', 'Column Pruning', 'Whole-Stage CodeGen'],
      },
    ],
  },
  {
    id: 'dbx-ch3-delta',
    track: 'databricks',
    numberLabel: 'Lesson 3',
    title: 'Delta Lake Foundations',
    tagline: 'Bring ACID reliability, time travel, and safe schema evolution directly to cloud object storage.',
    summary:
      'Peer inside the _delta_log JSON transaction log, travel back in time with VERSION AS OF and RESTORE TABLE, and evolve ByteBite schemas safely using enforcement, mergeSchema, and atomic MERGE INTO upserts.',
    topics: [
      {
        id: 'dbx-delta-log-acid',
        title: 'Parquet + _delta_log: ACID & MVCC on Object Storage',
        subtitle: 'How immutable JSON commit logs make S3/ADLS behave like a rock-solid database',
        readTimeMinutes: 8,
        visualId: 'dbx-delta-log',
        storyHook:
          'Before adopting Delta Lake, a ByteBite nightly Spark job crashed halfway through overwriting the orders folder in S3. The first 40% of old Parquet files were deleted, the new files were half-written, and the CEO’s morning revenue dashboard showed zero orders for Tuesday. Delta Lake makes partial-write corruption mathematically impossible.',
        sections: [
          {
            heading: 'What Actually Lives Inside a Delta Table Folder?',
            body: [
              'A Delta Lake table is NOT a mysterious binary database. On cloud storage, it is simply a directory containing standard Apache Parquet data files plus a subdirectory named _delta_log/. Every INSERT, UPDATE, DELETE, MERGE, or OPTIMIZE appends an atomic, sequentially numbered JSON file (00000000000000000000.json, 00000000000000000001.json, etc.).',
              'Each JSON commit records metadata actions: add (new Parquet files that joined the table, along with min/max column statistics for data skipping), remove (logical tombstones marking old files no longer part of the active snapshot—without deleting them immediately), and metaData (schema and table properties). Every 10 commits, Delta automatically writes a compact Parquet checkpoint file so readers never have to replay thousands of tiny JSONs.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of Git Commits for Data Files',
              text: 'Data Parquet files are immutable. Updating a row never edits a Parquet file in place—Delta writes a brand-new Parquet file containing the updated row, then appends a single JSON commit saying "remove old file, add new file." Readers only ever see committed snapshots!',
            },
            tablePreview: {
              title: 'Inside _delta_log/ Action Entries',
              columns: ['Action Type', 'What It Records', 'Why It Matters for ByteBite'],
              rows: [
                ['add', 'Path, byte size, row count, min/max stats', 'Enables fast file skipping on order_date & total_amount'],
                ['remove', 'Tombstone marking a file inactive', 'Supports rollback and concurrent readers without blocking'],
                ['metaData', 'Column schema, partition cols, properties', 'Enforces schema integrity across all writers'],
                ['commitInfo', 'Timestamp, user, operation (MERGE/WRITE)', 'Powers DESCRIBE HISTORY audit trails'],
              ],
              caption: 'Every transaction atomically creates the next numbered JSON log file.',
            },
          },
          {
            heading: 'ACID & MVCC: Readers Never Block Writers',
            body: [
              'Because files are immutable and commits are atomic, Delta Lake implements Multi-Version Concurrency Control (MVCC). When a ByteBite streaming job writes new orders at version 42 while an analyst runs a 10-minute dashboard query, the analyst continues reading the exact consistent snapshot of version 41. Readers never block writers, and writers never corrupt readers.',
              'If a Spark job crashes mid-write, the new Parquet files may sit orphaned on disk, but the final JSON commit is never written—so zero queries ever see the incomplete data.',
            ],
            codeBlocks: [
              {
                title: 'Inspect the underlying _delta_log files of a Delta table',
                language: 'bash',
                code: `%fs ls s3://bytebite-lakehouse/unity/silver/orders/_delta_log/`,
                expectedOutput: `name                         | size
-----------------------------+------
00000000000000000000.json    | 2418
00000000000000000001.json    | 1894
00000000000000000002.json    | 3120
00000000000000000010.checkpoint.parquet | 14820
_last_checkpoint             |   42`,
              },
            ],
          },
          {
            heading: 'Optimistic Concurrency Control Caveats',
            body: [
              'Delta Lake supports multiple concurrent writers using optimistic concurrency control: each writer reads the current log version, prepares its changes, and tries to commit the next version number. If two jobs modify disjoint partitions (e.g., East vs. West regions), both succeed. If both modify the exact same file concurrently, one throws a ConcurrentAppendException or ConcurrentDeleteReadException and retries.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Delete or Edit Files Inside _delta_log/ Manually',
              text: 'Manually modifying Parquet files or JSON logs inside a Delta directory breaks transaction integrity. Always use Delta SQL commands (DELETE, UPDATE, MERGE, RESTORE, VACUUM).',
            },
          },
        ],
        exercise: {
          prompt: 'How does Delta Lake guarantee that a dashboard reader never sees half-written rows when a Spark job crashes midway through overwriting a table?',
          options: [
            'It locks the entire S3 bucket until the writer finishes',
            'It modifies existing Parquet files in place with a mutex',
            'It writes new Parquet files first and only publishes them by committing a numbered JSON file in _delta_log',
            'It copies the entire table to the Driver node before writing',
          ],
          answer: 'It writes new Parquet files first and only publishes them by committing a numbered JSON file in _delta_log',
          explanation: 'Delta uses immutable Parquet files and an atomic _delta_log JSON commit. If the writer crashes before committing the JSON file, readers simply ignore the uncommitted files and continue seeing the last valid snapshot.',
        },
        toolbox: ['_delta_log', 'ACID', 'MVCC', 'Snapshot Isolation', 'Checkpoints', 'File Statistics', 'Optimistic Concurrency'],
      },
      {
        id: 'dbx-time-travel-restore',
        title: 'Time Travel, History Audits & RESTORE TABLE',
        subtitle: 'Query historical snapshots, debug bad deploys, and roll back mistakes in seconds',
        readTimeMinutes: 6,
        storyHook:
          'At 2:14 PM on a Friday, a hotfix script accidentally ran UPDATE bytebite.silver.menu_items SET price = 0 without a WHERE clause. On a traditional database, recovering meant hours of restoring from cold backups. On Delta Lake, the on-call engineer checked DESCRIBE HISTORY, previewed version 18, and executed RESTORE TABLE—recovering every price in 4 seconds flat.',
        sections: [
          {
            heading: 'Auditing Changes with DESCRIBE HISTORY',
            body: [
              'Every committed transaction leaves a rich audit entry inside _delta_log/. Running DESCRIBE HISTORY shows the exact version number, timestamp, user email, operation name (WRITE, UPDATE, DELETE, MERGE, OPTIMIZE, RESTORE), operation parameters, and metrics like numTargetRowsUpdated and numOutputBytes.',
            ],
            codeBlocks: [
              {
                title: 'Inspect the commit history of ByteBite menu_items',
                language: 'sql',
                code: `DESCRIBE HISTORY bytebite.silver.menu_items;`,
                expectedOutput: `version | timestamp           | userName              | operation | operationParameters
--------+---------------------+-----------------------+-----------+--------------------------------
19      | 2026-05-15 14:14:02 | oncall@bytebite.io    | UPDATE    | {"predicate":"true"}
18      | 2026-05-15 09:00:11 | etl_bot@bytebite.io   | MERGE     | {"predicate":"id = s.id"}
17      | 2026-05-14 09:00:08 | etl_bot@bytebite.io   | MERGE     | {"predicate":"id = s.id"}`,
              },
            ],
          },
          {
            heading: 'Querying Past Versions with Time Travel',
            body: [
              'Because Delta logically removes old Parquet files instead of immediately deleting them, you can query any retained snapshot using VERSION AS OF or TIMESTAMP AS OF. This is invaluable for reproducible ML training runs, diffing what changed between pipeline runs, and verifying a rollback before executing it.',
            ],
            codeBlocks: [
              {
                title: 'Preview the table before the bad UPDATE and diff against current',
                language: 'sql',
                code: `-- Query exact version before the mistake
SELECT item_id, item_name, price
FROM bytebite.silver.menu_items VERSION AS OF 18
LIMIT 5;

-- Or query by timestamp
SELECT COUNT(*) AS zero_price_items
FROM bytebite.silver.menu_items TIMESTAMP AS OF '2026-05-15 10:00:00';`,
                expectedOutput: `item_id | item_name          | price
--------+--------------------+------
MNU-101 | Truffle Smash Bur  | 14.50
MNU-102 | Spicy Ramen Bowl   | 16.00
MNU-103 | Garlic Fries       |  6.75`,
              },
            ],
          },
          {
            heading: 'Instant Rollback with RESTORE TABLE',
            body: [
              'Once you confirm the healthy version, RESTORE TABLE reverts the table back to that exact state. Crucially, RESTORE does NOT erase history—it simply appends a new version (version 20) pointing back to version 18’s Parquet files. That means even a rollback is fully auditable and reversible!',
            ],
            codeBlocks: [
              {
                title: 'Roll back menu_items to version 18',
                language: 'sql',
                code: `RESTORE TABLE bytebite.silver.menu_items TO VERSION AS OF 18;`,
                expectedOutput: `table_size_after_restore | num_of_files_after_restore | num_removed_files | num_restored_files
-------------------------+----------------------------+-------------------+-------------------
                  482104 |                          2 |                 2 |                  2`,
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Time Travel Is Not Infinite Backup Storage',
              text: 'Time travel depends on both log metadata (default 30 days) and un-vacuumed Parquet files (default 7 days). Once VACUUM deletes older files, querying VERSION AS OF those versions will fail with FileNotFoundException.',
            },
          },
        ],
        exercise: {
          prompt: 'If a Delta table is currently at version 19 and you run RESTORE TABLE ... TO VERSION AS OF 18, what happens to the transaction history?',
          options: [
            'Version 19 is permanently deleted from _delta_log',
            'A new version 20 is committed whose active files match version 18',
            'All Parquet files are rewritten and re-compressed from scratch',
            'Time travel is disabled until OPTIMIZE is run',
          ],
          answer: 'A new version 20 is committed whose active files match version 18',
          explanation: 'RESTORE is non-destructive: it commits a brand-new transaction version restoring the metadata snapshot of version 18, keeping version 19 intact for auditing.',
        },
        toolbox: ['DESCRIBE HISTORY', 'VERSION AS OF', 'TIMESTAMP AS OF', 'RESTORE TABLE', 'Audit Trails', 'Non-Destructive Rollback'],
      },
      {
        id: 'dbx-schema-evolution',
        title: 'Schema Enforcement, Evolution & Delta MERGE INTO',
        subtitle: 'Block bad columns at the door, safely add new fields, and handle upserts atomically',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite’s mobile team rolled out a new app release that added a tip_currency field to every order payload—and accidentally renamed total_amount to tot_amt in one microservice. Delta’s Schema Enforcement caught the broken rename before a single bad row entered the Silver table, while mergeSchema smoothly welcomed the legitimate tip_currency column.',
        sections: [
          {
            heading: 'Schema Enforcement vs. Schema Evolution',
            body: [
              'By default, Delta Lake applies Schema Enforcement (also called schema-on-write). Before committing any write, Delta checks that incoming column names, data types, and nullability match the target table schema. If an unexpected column appears or a string tries to enter a decimal column, the write fails cleanly with an AnalysisException.',
              'When an upstream schema change IS intentional (like adding tip_currency), you opt into Schema Evolution using .option("mergeSchema", "true") in PySpark or WITH SCHEMA EVOLUTION in SQL. Existing historical rows receive NULL for the new column automatically. Use .option("overwriteSchema", "true") only during full intentional overwrites where you need to rename columns or change incompatible data types.',
            ],
            tablePreview: {
              title: 'Delta Schema Modes',
              columns: ['Option / Mode', 'Behavior on New Column', 'Behavior on Type Change'],
              rows: [
                ['Default (Enforcement)', 'Rejects write (AnalysisException)', 'Rejects write'],
                ['mergeSchema = true', 'Adds new column, backfills NULL', 'Allows safe widening only'],
                ['overwriteSchema = true', 'Replaces entire table schema', 'Replaces schema (full overwrite only)'],
              ],
              caption: 'Strict by default; explicit opt-in when ByteBite products legitimately evolve.',
            },
          },
          {
            heading: 'Atomic Upserts with Delta MERGE INTO',
            body: [
              'Data engineers rarely just append forever. Orders change status from PLACED to DELIVERED, customers update addresses, and late-arriving duplicates show up. Delta MERGE INTO performs atomic upserts, deletes, and conditional updates in one ACID transaction—replacing brittle delete-then-append scripts.',
            ],
            codeBlocks: [
              {
                title: 'Add a column safely with mergeSchema in PySpark',
                language: 'python',
                code: `(
    new_orders_df.write
    .format("delta")
    .mode("append")
    .option("mergeSchema", "true")
    .saveAsTable("bytebite.silver.orders")
)`,
                explanation: 'Only use mergeSchema on curated pipelines where additive schema drift is expected.',
                runnable: true,
                expectedOutput: `Table bytebite.silver.orders updated: new column 'tip_currency' (string) appended.`,
              },
              {
                title: 'Upsert order updates and handle deletes with MERGE INTO',
                language: 'sql',
                code: `MERGE INTO bytebite.silver.orders AS target
USING bytebite.bronze.orders_updates AS source
ON target.order_id = source.order_id
WHEN MATCHED AND source.is_deleted = true THEN
    DELETE
WHEN MATCHED AND source.updated_at > target.updated_at THEN
    UPDATE SET
        target.order_status = source.order_status,
        target.total_amount = source.total_amount,
        target.updated_at   = source.updated_at
WHEN NOT MATCHED THEN
    INSERT *;`,
                expectedOutput: `num_affected_rows | num_updated_rows | num_deleted_rows | num_inserted_rows
------------------+------------------+------------------+------------------
            12480 |             4120 |               18 |              8342`,
              },
            ],
          },
          {
            heading: 'Avoiding the Duplicate Source Key Trap',
            body: [
              'MERGE INTO requires that each target row match at most ONE source row. If your staging batch (orders_updates) contains two updates for the same order_id, Spark aborts with a DeltaUnsupportedOperationException. Always deduplicate the source batch first using ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Blindly Enable Auto-Merge Everywhere',
              text: 'Turning on spark.databricks.delta.schema.autoMerge.enabled globally disables your safety net against upstream typos like tot_amt vs. total_amount. Keep enforcement on and opt into mergeSchema deliberately.',
            },
          },
        ],
        exercise: {
          prompt: 'Which Delta Lake feature blocks an upstream typo column (like tot_amt instead of total_amount) from corrupting ByteBite’s Silver orders table?',
          options: [
            'Schema Enforcement (enabled by default)',
            'overwriteSchema = true',
            'Global autoMerge.enabled = true',
            'VACUUM RETAIN 0 HOURS',
          ],
          answer: 'Schema Enforcement (enabled by default)',
          explanation: 'Schema Enforcement validates incoming DataFrame schemas against the target Delta table before writing and rejects unexpected columns or incompatible types.',
        },
        toolbox: ['Schema Enforcement', 'mergeSchema', 'overwriteSchema', 'MERGE INTO', 'Upserts', 'Deduplication'],
      },
    ],
  },
  {
    id: 'dbx-ch4-medallion',
    track: 'databricks',
    numberLabel: 'Lesson 4',
    title: 'Medallion Architecture & Ingestion',
    tagline: 'Design resilient Bronze → Silver → Gold pipelines and ingest cloud files incrementally with zero duplicates.',
    summary:
      'Structure ByteBite’s lakehouse across Bronze, Silver, and Gold tiers, stream millions of cloud files automatically with Auto Loader (cloudFiles), and compare it against idempotent SQL batch loading with COPY INTO.',
    topics: [
      {
        id: 'dbx-medallion-layers',
        title: 'Medallion Architecture: Bronze → Silver → Gold',
        subtitle: 'Progressive data refinement that isolates raw messiness from executive dashboards',
        readTimeMinutes: 7,
        visualId: 'dbx-medallion',
        storyHook:
          'Early on, ByteBite’s BI dashboards read directly from raw restaurant POS JSON feeds. Whenever a POS vendor changed a date format from MM/DD/YYYY to ISO-8601, finance reports broke instantly. Introducing the Medallion Architecture created clean contracts between raw ingestion, cleaned entities, and business KPIs.',
        sections: [
          {
            heading: 'The Three Layers of Data Quality',
            body: [
              'Bronze (Raw): Stores data as-is from source systems (Kafka, S3 JSON drops, CDC feeds) in append-only Delta tables, enriched only with ingestion metadata (_ingested_at, _source_file). Never delete or transform business logic in Bronze—it is your immutable historical replay buffer.',
              'Silver (Cleaned & Conformed): Filters out corrupt records, deduplicates repeated order events, enforces strict data types, standardizes timestamps to UTC, and joins reference data (e.g., mapping orders to restaurants and customers). Gold (Curated Business Aggregates): Models star-schema facts/dimensions or wide KPI tables optimized for BI dashboards, executive reporting, and ML feature stores.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of Water Filtration',
              text: 'Bronze is raw river water captured in a tank so you never lose flow. Silver filters out mud, bacteria, and duplicates so it is safe to drink. Gold bottles sparkling mineral water tailored for specific customers (Finance, Marketing, ML).',
            },
            tablePreview: {
              title: 'ByteBite Medallion Layer Blueprint',
              columns: ['Layer', 'ByteBite Example Tables', 'Primary Transformations', 'Consumers'],
              rows: [
                ['Bronze', 'orders_raw, clickstream_raw', 'Append-only + _ingested_at, _rescued_data', 'Data Engineers (replay & audit)'],
                ['Silver', 'orders, customers, restaurants', 'Dedupe, cast types, UTC, null checks, MERGE', 'Data Engineers, DS/ML teams'],
                ['Gold', 'daily_restaurant_kpis, ltv_features', 'Aggregations, joins, business metrics', 'BI Analysts, Execs, Dashboards'],
              ],
              caption: 'If a bug is discovered in Gold logic, fix it and recompute cleanly from Silver or Bronze.',
            },
          },
          {
            heading: 'Implementing Silver-to-Gold Aggregation',
            body: [
              'Gold tables should be simple, fast, and aligned with real business questions—like daily gross merchandise value (GMV) and average delivery time per restaurant.',
            ],
            codeBlocks: [
              {
                title: 'Build a Gold KPI table from ByteBite Silver orders',
                language: 'sql',
                code: `CREATE OR REPLACE TABLE bytebite.gold.daily_restaurant_kpis AS
SELECT
    DATE(o.order_ts)                    AS order_date,
    r.restaurant_id,
    r.restaurant_name,
    r.city,
    COUNT(DISTINCT o.order_id)          AS total_orders,
    ROUND(SUM(o.total_amount), 2)       AS gmv_usd,
    ROUND(AVG(o.delivery_minutes), 1)   AS avg_delivery_mins
FROM bytebite.silver.orders o
JOIN bytebite.silver.restaurants r
  ON o.restaurant_id = r.restaurant_id
WHERE o.order_status = 'DELIVERED'
GROUP BY 1, 2, 3, 4;`,
                expectedOutput: `Table bytebite.gold.daily_restaurant_kpis created (48,210 rows).`,
              },
            ],
          },
          {
            heading: 'Medallion Anti-Patterns to Avoid',
            body: [
              'Do not skip Bronze by transforming directly on top of raw S3 JSONs—if parsing logic has a bug, you lose replayability once source files rotate. Equally, avoid over-fragmenting into 12 unnecessary layers; stick to Bronze, Silver, and Gold unless compliance mandates a dedicated quarantine schema.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Overwrite Bronze Tables',
              text: 'Bronze is your system of record for replay. Always append to Bronze and store malformed fields safely inside _rescued_data so a single weird payload never drops an entire batch.',
            },
          },
        ],
        exercise: {
          prompt: 'In ByteBite’s Medallion Architecture, which layer should store deduplicated, UTC-standardized, type-enforced entities like orders and customers?',
          options: [
            'Bronze',
            'Silver',
            'Gold',
            'Raw S3 Landing Zone',
          ],
          answer: 'Silver',
          explanation: 'Bronze keeps raw append-only history, Silver cleans/deduplicates/conforms entities, and Gold provides business-level aggregates and star schemas for BI and ML.',
        },
        toolbox: ['Bronze Layer', 'Silver Layer', 'Gold Layer', 'Replayability', 'Quarantine', 'Star Schema'],
      },
      {
        id: 'dbx-auto-loader',
        title: 'Auto Loader (cloudFiles), RocksDB & _rescued_data',
        subtitle: 'Incrementally ingest billions of cloud files with automatic schema evolution and zero full-folder scans',
        readTimeMinutes: 8,
        storyHook:
          'Every minute, ByteBite’s delivery app drops 500 JSON files into S3. A naive spark.read.json() script had to list millions of S3 objects on every run—taking 12 minutes just to discover 500 new files! Databricks Auto Loader replaced that scan with an incremental RocksDB state checkpoint that spots new files in milliseconds.',
        sections: [
          {
            heading: 'How Auto Loader Tracks Files Without Re-Listing Everything',
            body: [
              'Auto Loader is a Structured Streaming source invoked with format("cloudFiles"). It detects newly arrived JSON, CSV, Parquet, Avro, or XML files in S3, ADLS Gen2, or GCS and processes each file exactly once—even across restarts and failures.',
              'Under the hood, Auto Loader tracks every ingested file path inside an embedded RocksDB key-value store persisted in your checkpointLocation. It supports two discovery modes: Directory Listing (default, optimized incremental listing) and File Notification (attaching cloud event queues like AWS SQS/SNS or Azure Event Grid so zero listing API calls are needed at massive scale).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why RocksDB + Checkpoints Matter',
              text: 'If a pipeline crashes on file #499 of a 500-file batch, Auto Loader reads its checkpointed RocksDB state on restart, skips the 498 already-committed files, and resumes cleanly without duplicates.',
            },
          },
          {
            heading: 'Schema Inference, Evolution & the _rescued_data Safety Net',
            body: [
              'Semi-structured JSON feeds drift constantly. Auto Loader can infer schemas automatically (storing the inferred schema in cloudFiles.schemaLocation) and handle unexpected fields gracefully via schema evolution modes such as addNewColumns or rescue. Any unexpected column or value that fails type casting (e.g., "twenty" in a DECIMAL column) is captured as a JSON string inside a special column called _rescued_data—so your pipeline never crashes and zero data is silently lost.',
            ],
            codeBlocks: [
              {
                title: 'Stream ByteBite order JSONs into Bronze using Auto Loader',
                language: 'python',
                code: `from pyspark.sql import functions as F

df = (
    spark.readStream
    .format("cloudFiles")
    .option("cloudFiles.format", "json")
    .option("cloudFiles.schemaLocation", "/Volumes/bytebite/checkpoints/orders_schema")
    .option("cloudFiles.schemaEvolutionMode", "rescue")
    .load("/Volumes/bytebite/raw/orders_landing/")
    .withColumn("_ingested_at", F.current_timestamp())
    .withColumn("_source_file", F.col("_metadata.file_path"))
)

(
    df.writeStream
    .format("delta")
    .option("checkpointLocation", "/Volumes/bytebite/checkpoints/orders_bronze")
    .trigger(availableNow=True)  # Process all available files as a cheap batch, then stop
    .toTable("bytebite.bronze.orders_raw")
)`,
                explanation: 'Notice trigger(availableNow=True): you get full Auto Loader incremental tracking while paying only for a short-lived batch job!',
                runnable: true,
                expectedOutput: `Batch 12 committed: 500 new JSON files (142,810 rows) appended to bytebite.bronze.orders_raw. 0 duplicates.`,
              },
            ],
          },
          {
            heading: 'Batch Savings with trigger(availableNow=True)',
            body: [
              'You do NOT have to pay for a 24/7 running cluster to use Auto Loader. Combining readStream with trigger(availableNow=True) processes all newly arrived files in optimal micro-batches and then shuts down the Job cluster automatically.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Protect Your checkpointLocation',
              text: 'Deleting or overwriting checkpointLocation makes Auto Loader forget every file it already ingested, causing massive duplicate loads into your Bronze table.',
            },
          },
        ],
        exercise: {
          prompt: 'Which Auto Loader feature prevents a malformed field or unexpected JSON key from crashing your ingestion pipeline while preserving the raw bad value for inspection?',
          options: [
            'The _rescued_data column',
            'VACUUM DRY RUN',
            'df.coalesce(1)',
            'spark.conf.set("spark.sql.shuffle.partitions", 1)',
          ],
          answer: 'The _rescued_data column',
          explanation: 'Auto Loader captures unparseable values and unexpected columns inside the JSON _rescued_data column instead of failing the stream or silently dropping data.',
        },
        toolbox: ['cloudFiles', 'Auto Loader', 'RocksDB', 'checkpointLocation', 'schemaLocation', '_rescued_data', 'availableNow'],
      },
      {
        id: 'dbx-copy-into-formats',
        title: 'COPY INTO vs. Auto Loader Comparison',
        subtitle: 'Pick the right idempotent ingestion tool for SQL analysts vs. scalable streaming engineers',
        readTimeMinutes: 6,
        storyHook:
          'ByteBite’s finance team drops a single monthly CSV of vendor promo credits into S3. Building a Python Auto Loader stream for 12 files a year felt like using a rocket ship to cross the street. A 6-line SQL COPY INTO statement handled the job idempotently right inside their existing SQL workflow.',
        sections: [
          {
            heading: 'Idempotent SQL Batch Ingestion with COPY INTO',
            body: [
              'COPY INTO is a declarative Spark SQL command that loads files from cloud storage into a Delta table. It is idempotent: Delta stores the list of loaded file paths in the target table metadata, so running the exact same COPY INTO statement ten times will only ingest newly arrived files and skip everything already loaded.',
              'COPY INTO works natively on Databricks SQL Warehouses—making it ideal for SQL-first analytics teams loading hundreds or low thousands of files on a schedule.',
            ],
            codeBlocks: [
              {
                title: 'Load ByteBite promo credit CSVs idempotently with COPY INTO',
                language: 'sql',
                code: `COPY INTO bytebite.bronze.promo_credits_raw
FROM '/Volumes/bytebite/raw/promo_credits/'
FILEFORMAT = CSV
FORMAT_OPTIONS ('header' = 'true', 'inferSchema' = 'true')
COPY_OPTIONS ('mergeSchema' = 'true');`,
                expectedOutput: `num_affected_rows | num_inserted_rows | num_skipped_corrupt_files
------------------+-------------------+--------------------------
             1840 |              1840 |                         0`,
              },
            ],
          },
          {
            heading: 'COPY INTO vs. Auto Loader: Which Should You Choose?',
            body: [
              'Databricks explicitly recommends Auto Loader as the default for large-scale or growing ingestion pipelines because RocksDB state scales smoothly to millions of files. COPY INTO stores file state in metadata tables suited for thousands of files—beyond that, directory listing slows down.',
            ],
            tablePreview: {
              title: 'COPY INTO vs. Auto Loader (cloudFiles)',
              columns: ['Dimension', 'COPY INTO (SQL)', 'Auto Loader (cloudFiles)'],
              rows: [
                ['Best Scale', 'Hundreds to ~10k files', 'Thousands to billions of files'],
                ['Language & Interface', 'Pure SQL (great on SQL Warehouses)', 'PySpark / Scala / DLT Streaming'],
                ['File Tracking', 'Target Delta table metadata', 'Scalable RocksDB in checkpointLocation'],
                ['Discovery Mode', 'Directory listing only', 'Directory listing OR Cloud File Notifications'],
                ['Schema Evolution', 'COPY_OPTIONS mergeSchema', 'addNewColumns, rescue (_rescued_data), failOnNewColumns'],
                ['Execution Mode', 'Scheduled batch SQL', 'Continuous stream OR batch via availableNow=True'],
              ],
              caption: 'Use COPY INTO for small SQL-only drops; choose Auto Loader for almost every production pipeline.',
            },
          },
          {
            heading: 'Re-Loading Intentionally with FORCE',
            body: [
              'Because COPY INTO skips previously loaded files by filename, overwriting a file in place with the exact same name will NOT trigger a re-load. Only pass COPY_OPTIONS ("force" = "true") when you explicitly want to re-ingest files regardless of prior state—and watch out for duplicates if you do.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Avoid force = true on Production Appends',
              text: 'Passing force = true bypasses idempotency completely and reloads every file in the source directory, duplicating historical rows unless you follow up with a deduplicating MERGE.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite expects 500,000 new JSON files per day from mobile devices and wants file-notification discovery plus _rescued_data support. Which tool should they choose?',
          options: [
            'COPY INTO with force = true',
            'Auto Loader (cloudFiles) with File Notification mode',
            'Manual spark.read.csv() in an All-Purpose notebook',
            'Importing files through the browser upload UI',
          ],
          answer: 'Auto Loader (cloudFiles) with File Notification mode',
          explanation: 'Auto Loader scales to millions/billions of files via RocksDB checkpoints and cloud event notifications, and natively supports schema evolution with _rescued_data.',
        },
        toolbox: ['COPY INTO', 'Idempotency', 'FILEFORMAT', 'COPY_OPTIONS', 'Auto Loader Comparison', 'SQL Warehouse Ingestion'],
      },
    ],
  },
  {
    id: 'dbx-ch5-pyspark',
    track: 'databricks',
    numberLabel: 'Lesson 5',
    title: 'PySpark Transformations & Joins',
    tagline: 'Write expressive, shuffle-smart PySpark pipelines using built-ins, Window Functions, broadcast joins, and Pandas UDFs.',
    summary:
      'Transform ByteBite order tables with chained DataFrame operations and Window Functions, pick between Broadcast Hash, Sort-Merge, and Shuffle Hash joins, and avoid Python UDF serialization traps with vectorized Pandas UDFs.',
    topics: [
      {
        id: 'dbx-pyspark-transforms',
        title: 'PySpark Core Transforms & Window Functions',
        subtitle: 'Chain select, filter, withColumn, groupBy/agg, and analytic windows cleanly',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s growth team needed each customer’s latest order, running lifetime spend, and rank within their city. In raw Python loops that took ages and blew up driver RAM. Using PySpark Window Functions over partitioned DataFrames computed every metric across 40 million orders in under 15 seconds.',
        sections: [
          {
            heading: 'Core Chained Transformations',
            body: [
              'Idiomatic PySpark chains immutable DataFrame methods using parentheses so every step reads like a clean top-to-bottom pipeline. Prefer explicit F.col() references and built-in pyspark.sql.functions—they compile directly into Catalyst/Photon expressions with zero Python row serialization.',
              'One subtle performance tip: if you need to add 20 new columns, prefer a single .withColumns({...}) or .select(..., expr.alias(...)) call instead of 20 chained .withColumn() calls, which can bloat Catalyst’s logical plan resolution time.',
            ],
            codeBlocks: [
              {
                title: 'Filter, enrich, and aggregate ByteBite orders in PySpark',
                language: 'python',
                code: `from pyspark.sql import functions as F

restaurant_summary = (
    spark.table("bytebite.silver.orders")
    .filter((F.col("order_status") == "DELIVERED") & (F.col("total_amount") > 0))
    .withColumn("is_large_order", F.col("total_amount") >= 75.0)
    .groupBy("restaurant_id")
    .agg(
        F.count("order_id").alias("order_cnt"),
        F.round(F.sum("total_amount"), 2).alias("total_revenue"),
        F.sum(F.when(F.col("is_large_order"), 1).otherwise(0)).alias("large_order_cnt"),
    )
    .orderBy(F.desc("total_revenue"))
)`,
                runnable: true,
                expectedOutput: `restaurant_id | order_cnt | total_revenue | large_order_cnt
--------------+-----------+---------------+----------------
REST-014      |      3420 |     148920.50 |             412
REST-007      |      2985 |     121440.00 |             305`,
              },
            ],
          },
          {
            heading: 'Deduplication & Running Totals with Window Functions',
            body: [
              'Unlike groupBy(), which collapses rows into one output row per group, Window Functions preserve every row while computing rankings, lags, leads, or cumulative sums across a defined partition and sort order. That makes row_number() the gold-standard pattern for deduplicating CDC order updates before a Silver MERGE.',
            ],
            codeBlocks: [
              {
                title: 'Deduplicate latest order event and calculate customer running spend',
                language: 'python',
                code: `from pyspark.sql.window import Window
from pyspark.sql import functions as F

# Deduplicate latest event per order_id
dedupe_w = Window.partitionBy("order_id").orderBy(F.col("updated_at").desc())
clean_orders = (
    spark.table("bytebite.bronze.orders_raw")
    .withColumn("rn", F.row_number().over(dedupe_w))
    .filter(F.col("rn") == 1)
    .drop("rn")
)

# Cumulative spend per customer ordered chronologically
spend_w = Window.partitionBy("customer_id").orderBy("order_ts").rowsBetween(
    Window.unboundedPreceding, Window.currentRow
)
orders_with_ltv = clean_orders.withColumn(
    "running_customer_spend", F.round(F.sum("total_amount").over(spend_w), 2)
)`,
                expectedOutput: `order_id  | customer_id | total_amount | running_customer_spend
----------+-------------+--------------+-----------------------
ORD-1001  | CUST-42     |        24.50 |                  24.50
ORD-1048  | CUST-42     |        31.00 |                  55.50
ORD-1122  | CUST-42     |        18.75 |                  74.25`,
              },
            ],
          },
          {
            heading: 'Watch Out for Unbounded Window Shuffles',
            body: [
              'Calling Window.orderBy("order_ts") WITHOUT a .partitionBy(...) forces Spark to move 100% of the entire table onto a SINGLE executor partition—instant bottleneck and likely OOM. Always partition your window by a high-cardinality key like customer_id, restaurant_id, or order_id.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Specify partitionBy() on Large Windows',
              text: 'A global window with no partitionBy moves every row to one executor core. If you truly need a global rank, aggregate first or check if approx_percentile / sampling solves the question.',
            },
          },
        ],
        exercise: {
          prompt: 'Which PySpark pattern is the standard way to keep only the most recent event per order_id when deduplicating a Bronze batch?',
          options: [
            'df.dropDuplicates() with no column arguments',
            'Window.partitionBy("order_id").orderBy(F.desc("updated_at")) with row_number() == 1',
            'df.groupBy("order_id").agg(F.sum("total_amount"))',
            'df.orderBy("updated_at").limit(1)',
          ],
          answer: 'Window.partitionBy("order_id").orderBy(F.desc("updated_at")) with row_number() == 1',
          explanation: 'Using row_number() over a Window partitioned by order_id and ordered by updated_at descending deterministically picks the single latest record for every order.',
        },
        toolbox: ['select', 'filter', 'withColumn', 'groupBy/agg', 'Window Functions', 'row_number()', 'Deduplication'],
      },
      {
        id: 'dbx-broadcast-joins',
        title: 'Broadcast Hash vs. Sort-Merge vs. Shuffle Hash Joins',
        subtitle: 'Eliminate massive shuffles when joining huge order facts to compact lookup tables',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite’s Silver job joined 600 million order_items rows to a tiny 4 MB restaurants table. Because statistics were stale, Spark defaulted to a Sort-Merge Join—shuffling and sorting 120 GB of order items over the network. Wrapping the lookup in F.broadcast() dropped the runtime from 9 minutes to 22 seconds.',
        sections: [
          {
            heading: 'The Three Spark Join Strategies',
            body: [
              'Spark chooses a physical join algorithm during planning based on table sizes and join conditions. A Broadcast Hash Join (BHJ) sends a full copy of the small table to every executor’s RAM, building a local hash table. Each executor then probes its local hash table against its slice of the large fact table—ZERO shuffle of the large table! By default, Spark auto-broadcasts tables under 10 MB (spark.sql.autoBroadcastJoinThreshold).',
              'When both tables are large, Spark typically picks a Sort-Merge Join (SMJ): both tables are shuffled by the join key, sorted on each executor, and merged in streaming order. It scales reliably to terabytes without blowing RAM, though it is heavy on network and disk I/O. Shuffle Hash Join (SHJ) shuffles both tables by key, then builds an in-memory hash table on the smaller side without sorting—faster than SMJ when one side fits comfortably in executor partition memory.',
            ],
            tablePreview: {
              title: 'Spark Join Algorithms Compared',
              columns: ['Join Strategy', 'Shuffles Large Table?', 'Memory Risk', 'Best ByteBite Use Case'],
              rows: [
                ['Broadcast Hash Join', 'No (broadcasts small side)', 'Driver/Executor OOM if small table grows', 'orders (600M) × restaurants (4 MB)'],
                ['Sort-Merge Join', 'Yes (shuffles + sorts both)', 'Very low (spills safely to disk)', 'orders (600M) × order_items (2B)'],
                ['Shuffle Hash Join', 'Yes (no sort phase)', 'Medium (hash table must fit in RAM)', 'Medium skewed joins with Photon'],
              ],
              caption: 'With AQE enabled, Databricks dynamically converts Sort-Merge Joins into Broadcast Joins when post-filter sizes shrink.',
            },
          },
          {
            heading: 'Applying F.broadcast() Safely',
            body: [
              'Use F.broadcast() when you know a dimension table (like restaurants or menu_items) is small and will stay small—say under 50–100 MB in memory. Verify the physical plan shows BroadcastHashJoin instead of SortMergeJoin.',
            ],
            codeBlocks: [
              {
                title: 'Broadcast-join restaurants lookup into massive orders table',
                language: 'python',
                code: `from pyspark.sql import functions as F

orders = spark.table("bytebite.silver.orders")
restaurants = spark.table("bytebite.silver.restaurants").select(
    "restaurant_id", "restaurant_name", "city"
)

# Force Broadcast Hash Join on the compact dimension table
enriched = orders.join(F.broadcast(restaurants), on="restaurant_id", how="inner")
enriched.explain("simple")`,
                expectedOutput: `== Physical Plan ==
*(2) BroadcastHashJoin [restaurant_id#12], [restaurant_id#41], Inner, BuildRight
:- *(2) ColumnarToRow
:  +- FileScan delta bytebite.silver.orders
+- BroadcastExchange HashedRelationBroadcastMode(List(input[0, string, false]))
   +- FileScan delta bytebite.silver.restaurants`,
              },
            ],
          },
          {
            heading: 'Handling Join Skew & Accidental Broadcast OOM',
            body: [
              'Never blindly broadcast a table that grows with business volume (like customers or orders)—even if it is 20 MB today, a year of growth will blow up Driver memory when it hits 2 GB. Also watch for data skew (e.g., 20% of ByteBite orders coming from one mega-franchise restaurant_id); Databricks AQE skew join handling automatically splits skewed partitions into smaller sub-tasks.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Beware Broadcasting Growing Fact Tables',
              text: 'Before broadcasting a table, the Driver must collect it first. Broadcasting a multi-gigabyte table causes immediate OutOfMemoryError on both the Driver and every executor.',
            },
          },
        ],
        exercise: {
          prompt: 'Which join strategy completely avoids shuffling the large orders fact table by sending a small copy of the restaurants dimension table to every executor?',
          options: [
            'Sort-Merge Join',
            'Broadcast Hash Join',
            'Shuffle Hash Join',
            'Cartesian Product Join',
          ],
          answer: 'Broadcast Hash Join',
          explanation: 'Broadcast Hash Join distributes the compact lookup table once to every executor so each partition of the large table joins locally with zero network shuffle.',
        },
        toolbox: ['Broadcast Hash Join', 'Sort-Merge Join', 'Shuffle Hash Join', 'F.broadcast()', 'autoBroadcastJoinThreshold', 'AQE Skew Join'],
      },
      {
        id: 'dbx-udfs-pandas',
        title: 'Built-In Functions vs. Python UDFs vs. Pandas UDFs',
        subtitle: 'Escape row-by-row Python serialization overhead with native expressions and Apache Arrow',
        readTimeMinutes: 7,
        storyHook:
          'A data scientist wrote a tiny 3-line Python UDF to normalize ByteBite promo codes to lowercase and strip dashes. Suddenly a 30-second job stretched to 14 minutes—spending 96% of its time shuttling individual rows back and forth between the JVM and a Python worker process. Switching to native F.regexp_replace() brought it back to 11 seconds.',
        sections: [
          {
            heading: 'Why Standard Python UDFs Are So Slow',
            body: [
              'Spark executors run inside the JVM (and Photon runs in native C++). When you call a standard @F.udf, Spark must serialize every single row out of JVM/Photon memory, pickle it across a socket into a separate Python worker process, execute your Python function one row at a time, and serialize the result back into the JVM. Worse, Catalyst treats the UDF as an opaque black box.',
              'Always follow this strict speed hierarchy: (1) Native Spark SQL / PySpark built-in functions (fastest—runs natively inside Photon/Tungsten with full optimization). (2) Vectorized Pandas UDFs powered by Apache Arrow (fast—transfers columnar batches in zero-copy memory and runs vectorized NumPy/Pandas C-level ops). (3) Standard row-at-a-time Python UDFs (last resort only).',
            ],
            tablePreview: {
              title: 'PySpark Transformation Speed Hierarchy',
              columns: ['Approach', 'Execution Engine', 'Data Transfer Overhead', 'Relative Speed'],
              rows: [
                ['Built-in F.* / SQL Expr', 'Photon C++ / JVM Tungsten', 'None (native)', 'Fastest (1x baseline)'],
                ['Pandas UDF (Arrow)', 'Vectorized Pandas / NumPy', 'Low (columnar Arrow batches)', 'Very Fast (~2x–4x)'],
                ['Standard Python UDF', 'Single-row Python worker', 'Severe (row-by-row pickle)', 'Slowest (10x–100x slower)'],
              ],
              caption: 'Before writing any @F.udf, check pyspark.sql.functions—90% of string, date, JSON, and array logic already exists.',
            },
          },
          {
            heading: 'Writing a Vectorized Pandas UDF with Apache Arrow',
            body: [
              'When you genuinely need custom Python logic (like calling a custom scikit-learn scorer or specialized text parser), decorate your function with @F.pandas_udf and type-hint pd.Series inputs and outputs. Spark hands your function whole Arrow-backed Pandas Series batches instead of single rows.',
            ],
            codeBlocks: [
              {
                title: 'Replace a slow Python UDF with a vectorized Pandas UDF',
                language: 'python',
                code: `import pandas as pd
from pyspark.sql import functions as F

# 1. BEST: Native built-in expression (zero Python overhead)
df_native = orders.withColumn(
    "clean_promo", F.lower(F.regexp_replace("promo_code", "-", ""))
)

# 2. GOOD (when custom Python/NumPy is truly required): Vectorized Pandas UDF
@F.pandas_udf("double")
def compute_surge_fee(distance_km: pd.Series) -> pd.Series:
    return (distance_km * 0.45).clip(lower=1.99, upper=9.99).round(2)

df_scored = orders.withColumn("surge_fee", compute_surge_fee(F.col("distance_km")))`,
                expectedOutput: `order_id  | distance_km | surge_fee
----------+-------------+----------
ORD-90124 |         1.5 |      1.99
ORD-90125 |        12.0 |      5.40
ORD-90126 |        30.0 |      9.99`,
              },
            ],
          },
          {
            heading: 'Type Hints & Null Safety',
            body: [
              'Inside a Pandas UDF, remember that Spark columns can contain nulls (NaN/None in Pandas). Test your vectorized function against empty batches and null values, and never import massive ML models inside the function body per batch—use a mapInPandas iterator to load heavy models once per partition.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Photon Compatibility Check',
              text: 'Native SQL/PySpark expressions stay 100% inside Photon C++. Even one row-level Python UDF forces a context switch out of Photon for that stage.',
            },
          },
        ],
        exercise: {
          prompt: 'Which option should you reach for FIRST when you need to parse JSON keys, extract dates, or clean strings in a ByteBite PySpark DataFrame?',
          options: [
            'Built-in pyspark.sql.functions expressions (e.g., F.regexp_replace, F.from_json)',
            'A standard row-at-a-time @F.udf Python function',
            'df.rdd.map() with a Python lambda',
            'Collecting to Pandas on the Driver node',
          ],
          answer: 'Built-in pyspark.sql.functions expressions (e.g., F.regexp_replace, F.from_json)',
          explanation: 'Built-in PySpark functions run natively inside Catalyst, Tungsten, and Photon with zero Python serialization overhead and full query optimization.',
        },
        toolbox: ['Built-in F.*', 'Python UDF Overhead', 'Pandas UDF', 'Apache Arrow', '@F.pandas_udf', 'Vectorization'],
      },
    ],
  },
  {
    id: 'dbx-ch6-delta-opt',
    track: 'databricks',
    numberLabel: 'Lesson 6',
    title: 'Delta Lake Optimization & Maintenance',
    tagline: 'Keep lakehouse queries sub-second and storage bills lean with compaction, Liquid Clustering, and safe VACUUM.',
    summary:
      'Eliminate the small-files problem with OPTIMIZE and Auto Compaction, replace rigid partitioning with Liquid Clustering (CLUSTER BY) and Z-ORDER BY, and safely reclaim cloud storage with VACUUM without breaking time travel.',
    topics: [
      {
        id: 'dbx-optimize-compaction',
        title: 'The Small Files Problem, OPTIMIZE & Auto Compaction',
        subtitle: 'Bin-pack thousands of tiny streaming files into crisp, scan-efficient Parquet files',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s Auto Loader stream ingested orders every 30 seconds for two months, quietly creating 180,000 tiny 15 KB Parquet files in S3. A simple SELECT COUNT(*) took over 4 minutes just opening HTTP connections to object storage. Running one OPTIMIZE command compacted them into 42 healthy Parquet files—and dropped the query to 1.8 seconds.',
        sections: [
          {
            heading: 'Why Small Files Kill Lakehouse Performance',
            body: [
              'Cloud object stores (S3, ADLS Gen2, GCS) have high per-request latency (tens of milliseconds to open each file). Scanning 10 GB spread across 50,000 tiny files means 50,000 HTTP GET calls and massive metadata overhead inside _delta_log. Scanning that exact same 10 GB stored in 20–80 right-sized Parquet files flies through sequential I/O.',
              'OPTIMIZE is Delta Lake’s bin-packing command: it reads small files, combines them into larger contiguous Parquet files (typically targeting 128 MB–1 GB depending on table size and Auto-Tuning), and atomically commits a new _delta_log entry swapping the old small files for the new compact ones.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Shipping Boxes, Not Loose Envelopes',
              text: 'Reading 10,000 tiny Parquet files is like shipping a truckload of bricks in 10,000 individual envelopes—you spend all your time opening envelopes instead of moving bricks. OPTIMIZE packs them into sturdy pallets.',
            },
          },
          {
            heading: 'Running OPTIMIZE Manually vs. Predictive Optimization & Auto Compaction',
            body: [
              'You can run OPTIMIZE directly on a table (and optionally filter with WHERE for recent dates), or let Databricks handle it automatically. Two automated features eliminate manual maintenance jobs: Optimized Writes (dynamically coalesces shuffle outputs right before writing so fewer small files are created in the first place) and Auto Compaction (runs a lightweight mini-OPTIMIZE synchronously after writes). On Unity Catalog managed tables, Predictive Optimization automates OPTIMIZE and VACUUM completely using AI-driven heuristics.',
            ],
            codeBlocks: [
              {
                title: 'Inspect file count, run OPTIMIZE, and enable Auto Compaction',
                language: 'sql',
                code: `-- Check file count and average file size before compacting
DESCRIBE DETAIL bytebite.silver.orders;

-- Bin-pack small files into optimal Parquet sizes
OPTIMIZE bytebite.silver.orders;

-- Enable Optimized Writes & Auto Compaction on a streaming target table
ALTER TABLE bytebite.silver.orders SET TBLPROPERTIES (
    'delta.autoOptimize.optimizeWrite' = 'true',
    'delta.autoOptimize.autoCompact'   = 'true'
);`,
                expectedOutput: `path                                        | metrics
--------------------------------------------+----------------------------------------
s3://bytebite-lakehouse/unity/silver/orders | numFilesAdded: 42, numFilesRemoved: 180420`,
              },
            ],
          },
          {
            heading: 'Remember: OPTIMIZE Does Not Immediately Delete Old Files',
            body: [
              'OPTIMIZE is fully ACID and safe to run while BI analysts query the table—it simply marks the old small files as removed inside _delta_log. Your cloud storage size will temporarily hold both old and new files until VACUUM cleans them up after the retention window.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Over-Compacting Streaming Tables Costs Extra DBUs',
              text: 'Running full-table OPTIMIZE every 5 minutes wastes compute rewriting data constantly. Use Optimized Writes + Auto Compaction for active streams, or enable Predictive Optimization on managed tables.',
            },
          },
        ],
        exercise: {
          prompt: 'Which Delta Lake command compacts thousands of tiny streaming Parquet files into larger, read-optimized files without deleting historical snapshots?',
          options: [
            'VACUUM bytebite.silver.orders',
            'OPTIMIZE bytebite.silver.orders',
            'RESTORE TABLE bytebite.silver.orders TO VERSION AS OF 1',
            'TRUNCATE TABLE bytebite.silver.orders',
          ],
          answer: 'OPTIMIZE bytebite.silver.orders',
          explanation: 'OPTIMIZE performs bin-packing compaction to replace small files with larger Parquet files atomically in _delta_log while keeping the old files intact for time travel until VACUUM runs.',
        },
        toolbox: ['Small Files Problem', 'OPTIMIZE', 'DESCRIBE DETAIL', 'optimizeWrite', 'autoCompact', 'Predictive Optimization'],
      },
      {
        id: 'dbx-liquid-zorder',
        title: 'Liquid Clustering vs. Z-ORDER BY vs. Partitioning',
        subtitle: 'Co-locate frequently filtered columns so queries skip 98% of data automatically',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite originally partitioned orders by (order_date, city, restaurant_id). That created 400,000 tiny directory folders—crippling writes and slowing cross-city queries. Migrating to Liquid Clustering (CLUSTER BY (order_date, restaurant_id)) flattened the directory layout, eliminated manual partition management, and sped up dashboards by 6x.',
        sections: [
          {
            heading: 'Traditional Partitioning vs. Z-ORDER vs. Liquid Clustering',
            body: [
              'Traditional Hive-style Partitioning physically creates subdirectories (order_date=2026-05-01/...). It works only for very low-cardinality columns on huge (multi-TB) tables. Partitioning on high-cardinality keys like customer_id or restaurant_id causes catastrophic over-partitioning and tiny files.',
              'Z-ORDER BY (used with OPTIMIZE ... ZORDER BY) co-locates related values across multiple columns inside the same set of Parquet files using a space-filling curve, letting Delta’s min/max file stats skip huge swathes of data. However, Z-ORDER is not incremental—changing Z-ORDER keys forces expensive rewrites. Liquid Clustering (CLUSTER BY) is Databricks’ modern replacement: it delivers incremental, adaptive multi-dimensional clustering with NO rigid subdirectories, lets you change clustering keys instantly without rewriting old data, and works seamlessly with Predictive Optimization.',
            ],
            tablePreview: {
              title: 'Data Layout Strategies Compared',
              columns: ['Feature', 'Partitioning (PARTITIONED BY)', 'Z-ORDER BY', 'Liquid Clustering (CLUSTER BY)'],
              rows: [
                ['Directory Layout', 'Physical nested folders', 'Flat + co-located files', 'Flat, adaptive Hilbert-curve clustering'],
                ['High-Cardinality Keys', 'Disaster (tiny file explosion)', 'Good (up to ~3–4 cols)', 'Excellent (restaurant_id, customer_id)'],
                ['Change Keys Later', 'Requires full table rewrite', 'Full Z-ORDER rewrite', 'Instant metadata change (incremental)'],
                ['Incremental on OPTIMIZE', 'No', 'No (often rewrites heavily)', 'Yes (clusters only new/unclustered data)'],
                ['Recommendation', 'Legacy only', 'Legacy tables with partitions', 'Default choice for all new Delta tables'],
              ],
              caption: 'Databricks recommends Liquid Clustering over both PARTITIONED BY and ZORDER BY for new tables.',
            },
          },
          {
            heading: 'Creating and Evolving Liquid Clustering',
            body: [
              'Simply declare CLUSTER BY on up to 4 commonly filtered or joined columns when creating a Delta table (or enable CLUSTER BY AUTO on Unity Catalog managed tables to let Databricks pick optimal keys automatically). Every subsequent OPTIMIZE incrementally maintains the clustering.',
            ],
            codeBlocks: [
              {
                title: 'Create a Liquid Clustered orders table and trigger incremental clustering',
                language: 'sql',
                code: `CREATE TABLE bytebite.silver.orders_clustered (
    order_id        STRING,
    customer_id     STRING,
    restaurant_id   STRING,
    order_date      DATE,
    total_amount    DECIMAL(10, 2),
    order_status    STRING
)
USING DELTA
CLUSTER BY (order_date, restaurant_id);

-- Incrementally cluster newly written data (skips already-clustered files!)
OPTIMIZE bytebite.silver.orders_clustered;

-- Later, change clustering keys with zero rewrite of existing files:
ALTER TABLE bytebite.silver.orders_clustered
CLUSTER BY (order_date, customer_id);`,
                expectedOutput: `Table bytebite.silver.orders_clustered clustered incrementally.
Metadata updated: clusteringColumns = ['order_date', 'customer_id'].`,
              },
            ],
          },
          {
            heading: 'Note on Compatibility',
            body: [
              'You cannot combine PARTITIONED BY with CLUSTER BY, nor can you run ZORDER BY on a Liquid Clustered table—they are mutually exclusive layout strategies. Choose up to 4 columns that appear most often in your WHERE clauses and JOIN keys, placing low-to-high query frequency columns clearly.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why Data Skipping Loves Clustering',
              text: 'Every Parquet file records min/max values for its first 32 columns inside _delta_log. When rows are clustered by (order_date, restaurant_id), each file holds a tight range—so querying one restaurant on one day skips 99% of files before opening a single byte!',
            },
          },
        ],
        exercise: {
          prompt: 'Which data layout technique should ByteBite choose for a brand-new Delta table that is heavily filtered by order_date and high-cardinality restaurant_id, with query patterns expected to evolve over time?',
          options: [
            'PARTITIONED BY (order_date, restaurant_id, customer_id)',
            'Liquid Clustering (CLUSTER BY (order_date, restaurant_id))',
            'Unpartitioned raw JSON files in S3',
            'Manual weekly CTAS rewrites',
          ],
          answer: 'Liquid Clustering (CLUSTER BY (order_date, restaurant_id))',
          explanation: 'Liquid Clustering handles high-cardinality keys cleanly without small-file directory explosions, clusters incrementally on OPTIMIZE, and lets you evolve clustering keys later with zero full rewrite.',
        },
        toolbox: ['Liquid Clustering', 'CLUSTER BY', 'Z-ORDER BY', 'Partitioning', 'Data Skipping', 'Min/Max File Stats'],
      },
      {
        id: 'dbx-vacuum-retention',
        title: 'VACUUM, 7-Day Retention, DRY RUN & Time Travel Trap',
        subtitle: 'Reclaim dead cloud storage safely without destroying active jobs or rollback history',
        readTimeMinutes: 7,
        storyHook:
          'After three months of nightly MERGE INTO and OPTIMIZE jobs, ByteBite’s S3 bill was 4x larger than the actual live data size—because millions of logically removed Parquet files still sat on disk. Running VACUUM cleaned up 18 TB instantly, right after an engineer verified the plan with DRY RUN to protect their 7-day rollback window.',
        sections: [
          {
            heading: 'What VACUUM Actually Deletes',
            body: [
              'Remember how Delta Lake implements updates, deletes, merges, and OPTIMIZE: it marks old Parquet files as removed inside _delta_log without physically deleting them from S3/ADLS/GCS. That keeps readers safe and powers Time Travel—but means your cloud storage grows forever if you never clean up stale files.',
              'VACUUM physically deletes two categories of files older than a retention threshold: (1) Parquet files marked removed in _delta_log, and (2) uncommitted orphan files left behind by crashed Spark jobs. By default, the retention threshold is 7 days (168 hours).',
            ],
            tablePreview: {
              title: 'Impact of VACUUM Retention Threshold',
              columns: ['Setting', 'Storage Reclaimed', 'Time Travel Window', 'Risk Level'],
              rows: [
                ['Default (RETAIN 168 HOURS)', 'Files older than 7 days', 'Full 7 days preserved', 'Safe (recommended)'],
                ['RETAIN 720 HOURS (30 days)', 'Files older than 30 days', 'Full 30 days preserved', 'Very safe (higher S3 cost)'],
                ['RETAIN 0 HOURS (forced)', 'Everything not in latest version', 'NONE (breaks all history)', 'DANGEROUS (corrupts active jobs)'],
              ],
              caption: 'Always preview deletions with DRY RUN before executing VACUUM.',
            },
          },
          {
            heading: 'Previewing First with DRY RUN',
            body: [
              'Always run VACUUM ... DRY RUN first to inspect how many files and bytes will be permanently removed—it deletes nothing and prints a sample list of candidate file paths.',
            ],
            codeBlocks: [
              {
                title: 'Preview and safely run VACUUM with default 7-day retention',
                language: 'sql',
                code: `-- Step 1: Always preview first (deletes nothing)
VACUUM bytebite.silver.orders RETAIN 168 HOURS DRY RUN;

-- Step 2: Execute permanent physical cleanup after review
VACUUM bytebite.silver.orders RETAIN 168 HOURS;`,
                expectedOutput: `path
--------------------------------------------------------------------------
s3://bytebite-lakehouse/unity/silver/orders/part-00014-old-removed.parquet
s3://bytebite-lakehouse/unity/silver/orders/part-00028-old-removed.parquet
(14,280 files older than 168 hours marked for deletion — 1.84 TB)`,
              },
            ],
          },
          {
            heading: 'The Time Travel & Concurrent-Writer Trap',
            body: [
              'VACUUM protects active Spark jobs and Time Travel because of its 7-day safety check. Delta literally blocks you from setting RETAIN 0 HOURS unless you explicitly disable spark.databricks.delta.retentionDurationCheck.enabled. Doing that on a live table is catastrophic: any running BI query or streaming job reading an earlier snapshot loses its Parquet files mid-flight and crashes, and all Time Travel prior to the latest version vanishes permanently.',
            ],
            callout: {
              type: 'watch-out',
              title: 'VACUUM Breaks Time Travel Beyond the Retention Window',
              text: 'Once VACUUM deletes older Parquet files, running SELECT ... VERSION AS OF or RESTORE TABLE to an older snapshot will fail permanently with FileNotFoundException. Keep retention >= 7 days (168 hours) and align it with your compliance SLA.',
            },
          },
        ],
        exercise: {
          prompt: 'What happens if an engineer disables the safety check and runs VACUUM bytebite.silver.orders RETAIN 0 HOURS on an active production table?',
          options: [
            'Nothing — Delta keeps a hidden copy for 30 days automatically',
            'Time travel to all previous versions is permanently broken and concurrent readers/writers may crash',
            'The table schema is reset to empty',
            'Only uncommitted orphan files are deleted; removed files stay safe',
          ],
          answer: 'Time travel to all previous versions is permanently broken and concurrent readers/writers may crash',
          explanation: 'Running VACUUM with 0-hour retention deletes every Parquet file not referenced by the latest commit—destroying time travel and pulling files out from under active concurrent queries.',
        },
        toolbox: ['VACUUM', 'DRY RUN', '168 Hours (7 Days)', 'Retention Check', 'Orphan Files', 'Time Travel Tradeoff'],
      },
    ],
  },
];
