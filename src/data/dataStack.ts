import type { Chapter } from '../types/curriculum';

export const dataStackChapters: Chapter[] = [
  {
    id: 'ds-mod1-pyspark',
    track: 'data-stack',
    numberLabel: 'Module 1 (PySpark)',
    title: 'Apache Spark & PySpark (Basic to Advanced)',
    tagline: 'Processing terabytes in parallel when pandas runs out of RAM',
    summary:
      'Understand Driver vs. Executors, Lazy Evaluation (Transformations vs. Actions), Narrow vs. Wide Shuffles, PySpark DataFrames, Window Functions, and Broadcast Joins.',
    topics: [
      {
        id: 'ds-pyspark-core-advanced',
        title: 'PySpark Step-by-Step: From Basics to Broadcast Joins & Window Functions',
        subtitle: 'Why Spark scales across 100 servers—and how to avoid slow data shuffles',
        readTimeMinutes: 9,
        storyHook:
          'Python’s `pandas` is awesome for a 50 MB CSV on your laptop. Try loading a 200 GB Parquet folder into pandas and your laptop freezes with `MemoryError`! **Apache Spark** splits that 200 GB across 20 worker computers so they process all chunks at the exact same time.',
        sections: [
          {
            heading: '1. Real-Life Analogy: Chef (Driver) & Line Cooks (Executors)',
            body: [
              '• **Driver:** The head chef reading your Python script, building a **DAG execution plan**, and handing out tasks.',
              '• **Executors:** The line cooks (worker nodes) actually reading S3 partitions and transforming rows in parallel.',
              '• **Lazy Evaluation (Transformations vs. Actions):** Calling `.filter()`, `.select()`, or `.withColumn()` does **nothing immediately**—Spark just writes down the recipe! Only when you call an **Action** (`.show()`, `.count()`, `.write.parquet()`) does Spark optimize the whole plan and run it.',
            ],
          },
          {
            heading: '2. Narrow vs. Wide Transformations & Broadcast Joins',
            body: [
              '• **Narrow Transformation (`filter`, `select`):** Each executor processes its own partition independently—zero network traffic, super fast!',
              '• **Wide Transformation (`groupBy`, `join`, `repartition`):** Executors must send rows across the network (**Shuffle**) so matching keys land together—expensive!',
              '• **Broadcast Join (`broadcast(small_df)`):** When joining a **huge 500 GB `orders` table** with a **tiny 5 MB `countries` lookup table**, broadcast the tiny table to every executor so there is **zero shuffle** on the 500 GB table!',
            ],
            codeBlocks: [
              {
                title: 'PySpark Pipeline: Read Parquet -> Clean -> Window Rank -> Broadcast Join',
                language: 'python',
                code: `from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window

spark = SparkSession.builder.appName("CloudOpsSales").getOrCreate()

orders = spark.read.parquet("s3://cloudopssolution-silver/orders/")
countries = spark.read.parquet("s3://cloudopssolution-silver/countries/")

# Narrow filter + Broadcast Join (avoids shuffling the big orders table!)
enriched = (
    orders.filter(F.col("amount") > 0)
          .join(F.broadcast(countries), on="country_code", how="left")
)

# Window Function: rank top orders per country without collapsing rows
w = Window.partitionBy("country_code").orderBy(F.desc("amount"))
ranked = enriched.withColumn("rank_in_country", F.dense_rank().over(w))

ranked.write.mode("overwrite").partitionBy("country_code").parquet("s3://cloudopssolution-gold/ranked_orders/")`,
                explanation:
                  'Notice how **Lazy Evaluation** fuses `.filter()`, `.join()`, and `.withColumn()` into one optimized execution plan before `.write.parquet()` triggers the job.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does Spark wait until `.write()` or `.show()` to run my `.filter()`?',
            a: 'Because waiting lets Spark’s **Catalyst Optimizer** combine steps—for example, pushing `filter(amount > 0)` *down* into the Parquet reader so it skips reading irrelevant row groups from S3!',
          },
        ],
        exercise: {
          prompt:
            'You are joining a 1 TB `clickstream` DataFrame with a 2 MB `device_types` lookup DataFrame in PySpark. How do you avoid an expensive network shuffle of the 1 TB table?',
          options: [
            'Wrap the small DataFrame in F.broadcast(device_types)',
            'Convert the 1 TB DataFrame to pandas with .toPandas()',
            'Call .show() before every filter',
            'Use a Cross Join without an ON condition',
          ],
          answer: 'Wrap the small DataFrame in F.broadcast(device_types)',
          explanation:
            '`F.broadcast()` sends a copy of the 2 MB lookup table to every executor so the 1 TB table stays in place with zero shuffle.',
        },
        toolbox: [
          'Driver plans the DAG; Executors process partitions in parallel.',
          'Transformations are lazy (`filter`, `select`, `join`); Actions trigger execution (`show`, `count`, `write`).',
          'Use `F.broadcast(small_df)` for big-to-small joins and `Window` functions for per-group rankings.',
        ],
      },
      {
        id: 'ds-spark-partitions-skew',
        title: 'Spark Memory, Repartition vs. Coalesce & Fixing Data Skew (Salting & AQE)',
        subtitle: 'Why 199 Spark tasks finish in 10 seconds while 1 straggler task hangs for 45 minutes',
        readTimeMinutes: 10,
        storyHook:
          'You launch a PySpark job on 20 executors. In the Spark UI, 199 out of 200 tasks finish in 12 seconds—and then task #200 sits at **99% complete** for 40 minutes before crashing with `OutOfMemoryError`! Welcome to **Data Skew** and partition sizing, the #1 real-world Spark bottleneck.',
        sections: [
          {
            heading: '1. Executor Memory & Partitions: The Goldilocks Rule',
            body: [
              '• **Executor Memory Split:** Each Spark executor divides its JVM heap into **Execution Memory** (shuffles, joins, sorts), **Storage Memory** (cached DataFrames), and **User/Reserved Memory**. If a single partition is larger than Execution Memory, Spark spills to disk (slow) or crashes with `OOM`.',
              '• **Target Partition Size (~128 MB):** Too many tiny files (e.g., 50,000 × 10 KB files) create massive scheduler overhead; too few giant partitions (e.g., 4 × 10 GB) leave 16 CPU cores sitting idle.',
              '• **`repartition(n)` vs. `coalesce(n)`:** `repartition(n)` does a **full network shuffle** to evenly redistribute data (use when **increasing** partitions or balancing skewed data). `coalesce(n)` **avoids a full shuffle** by merging adjacent partitions on the same executor (use only when **decreasing** partitions right before writing to S3!).',
            ],
            tablePreview: {
              title: 'repartition() vs. coalesce() at a Glance',
              columns: ['Method', 'Triggers Full Shuffle?', 'Can Increase Partitions?', 'Best Use Case'],
              rows: [
                ['repartition(200)', 'Yes (expensive)', 'Yes', 'Re-balancing uneven data or increasing parallelism'],
                ['coalesce(10)', 'No (merges locally)', 'No (only reduces)', 'Reducing tiny output files before .write.parquet()'],
              ],
            },
          },
          {
            heading: '2. Fixing Data Skew: AQE & Key Salting',
            body: [
              '• **What is Data Skew?** Suppose 80% of your `orders` have `customer_id = "GUEST_USER"`. During a `groupBy` or `join` on `customer_id`, Spark hashes `"GUEST_USER"` to **one single partition**, overloading one executor while the rest do nothing!',
              '• **Fix 1 — Adaptive Query Execution (AQE, on by default in Spark 3.2+):** Spark inspects shuffle statistics at runtime, automatically **splits skewed partitions** into smaller sub-partitions, and dynamically coalesces tiny shuffle partitions.',
              '• **Fix 2 — Key Salting (When AQE isn’t enough):** Append a random salt (`0..N-1`) to the hot key on the big table, and explode the small lookup table `N` times with all salt values so the hot key spreads evenly across `N` executors!',
            ],
            codeBlocks: [
              {
                title: 'Enabling AQE + Manual Key Salting in PySpark',
                language: 'python',
                code: `from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = (
    SparkSession.builder.appName("SkewFix")
    # 1) Adaptive Query Execution (AQE) handles most skew automatically
    .config("spark.sql.adaptive.enabled", "true")
    .config("spark.sql.adaptive.skewJoin.enabled", "true")
    .config("spark.sql.adaptive.coalescePartitions.enabled", "true")
    .getOrCreate()
)

# 2) Manual Key Salting for extreme groupBy/join skew (spread across 10 buckets)
SALT_BUCKETS = 10
salted_orders = orders.withColumn(
    "salted_key",
    F.concat(F.col("customer_id"), F.lit("_"), (F.rand() * SALT_BUCKETS).cast("int")),
)

# Two-stage aggregation: aggregate by salted_key first, then roll up by customer_id
partial = salted_orders.groupBy("salted_key", "customer_id").agg(F.sum("amount").alias("partial_sum"))
final_totals = partial.groupBy("customer_id").agg(F.sum("partial_sum").alias("total_amount"))

# Clean output: coalesce down to avoid 200 tiny S3 files
final_totals.coalesce(8).write.mode("overwrite").parquet("s3://cloudopssolution-gold/customer_totals/")`,
                explanation:
                  'Two-stage salting breaks the `"GUEST_USER"` bottleneck across 10 executors in stage 1, then sums the 10 tiny partial totals in stage 2.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Call `.coalesce(1)` on a 100 GB Dataset!',
              text: '`.coalesce(1)` forces all 100 GB through a **single executor** to write one file—usually causing an `OutOfMemoryError`. Aim for ~128 MB–256 MB per output file instead.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'If `coalesce()` avoids a shuffle, why wouldn’t I use `coalesce(200)` to go from 10 partitions up to 200?',
            a: '`coalesce()` can only **reduce** the number of partitions by merging existing ones. Calling `coalesce(200)` on a 10-partition DataFrame silently leaves it at 10 partitions! Use `repartition(200)` to increase partitions.',
          },
        ],
        exercise: {
          prompt:
            'Your PySpark `join` on `user_id` has 199 tasks finishing in 5 seconds, while 1 task handles 90% of the rows and crashes with OOM. Which combination directly solves this?',
          options: [
            'Enable Spark AQE skewJoin or apply Key Salting to spread the hot key across multiple partitions',
            'Call .coalesce(1) before the join',
            'Disable Adaptive Query Execution and set shuffle partitions to 1',
            'Convert the DataFrame to a Python dictionary with .collect()',
          ],
          answer:
            'Enable Spark AQE skewJoin or apply Key Salting to spread the hot key across multiple partitions',
          explanation:
            'One straggler task crashing with OOM is classic **data skew**. AQE `skewJoin` splits skewed partitions automatically, and Key Salting spreads hot keys across multiple executors.',
        },
        toolbox: [
          'Aim for ~128 MB partitions; use `repartition(n)` to balance/increase and `coalesce(n)` to shrink before writing.',
          'Enable **AQE** (`spark.sql.adaptive.enabled`) so Spark auto-splits skewed joins and merges tiny shuffle partitions.',
          'Use **two-stage Key Salting** when a single hot key causes a straggler task.',
        ],
      },
    ],
  },
  {
    id: 'ds-mod2-airflow',
    track: 'data-stack',
    numberLabel: 'Module 2 (Airflow)',
    title: 'Apache Airflow: Python DAGs & Scheduling',
    tagline: 'Orchestrating complex data pipelines as version-controlled Python code',
    summary:
      'Build production Airflow DAGs using TaskFlow API (@dag, @task), schedule_interval, catchup=False, retries, S3 Sensors, and idempotent backfill design.',
    topics: [
      {
        id: 'ds-airflow-dags',
        title: 'Airflow Step-by-Step: DAGs, TaskFlow API, Sensors & Idempotency',
        subtitle: 'From cron scripts to observable, retryable Python data pipelines',
        readTimeMinutes: 8,
        storyHook:
          'A cron job runs blindly—if step 1 fails, step 2 still runs on stale data, and you have no visual history of what broke. **Apache Airflow** lets you define dependencies (`extract >> transform >> load`) in Python with automatic retries, alerts, and easy historical backfills!',
        sections: [
          {
            heading: 'Core Airflow Building Blocks',
            body: [
              '• **DAG (Directed Acyclic Graph):** A workflow of tasks with clear arrows (`A >> B >> C`) and **no loops**.',
              '• **Operators / `@task`:** Each node in the DAG—e.g., `PythonOperator` (`@task`), `BashOperator`, `GlueJobOperator`, `S3KeySensor`.',
              '• **`catchup=False` & Idempotency:** Set `catchup=False` unless you intentionally want Airflow to run every past missed schedule! And make tasks **idempotent** (safe to re-run twice for the same date without duplicating rows—e.g. `DELETE WHERE dt = logical_date` + `INSERT`).',
            ],
            codeBlocks: [
              {
                title: 'Modern Airflow TaskFlow DAG (`daily_orders_dag.py`)',
                language: 'python',
                code: `from datetime import datetime, timedelta
from airflow.decorators import dag, task

@dag(
    dag_id="daily_orders_etl",
    start_date=datetime(2026, 1, 1),
    schedule="0 2 * * *",
    catchup=False,
    default_args={"retries": 2, "retry_delay": timedelta(minutes=5)},
    tags=["cloudops", "etl"],
)
def daily_orders_etl():
    @task
    def extract_orders(ds: str | None = None) -> str:
        # ds = 'YYYY-MM-DD' logical run date passed automatically by Airflow
        return f"s3://cloudopssolution-bronze/orders/dt={ds}/"

    @task
    def transform_and_load(s3_path: str) -> None:
        print(f"Running idempotent Spark/SQL load from {s3_path}")

    raw_path = extract_orders()
    transform_and_load(raw_path)

daily_orders_etl()`,
                explanation:
                  'Notice how TaskFlow (`@dag` / `@task`) passes small return values (`s3_path` string) via **XCom** automatically—never pass huge DataFrames through XCom, pass S3 paths instead!',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why shouldn’t I pass a 500 MB DataFrame from one Airflow `@task` to the next?',
            a: 'Airflow’s **XCom** stores returned values inside Airflow’s small metadata Postgres/MySQL database! Always write large datasets to **S3** and pass only the lightweight S3 path string via XCom.',
          },
        ],
        exercise: {
          prompt:
            'What makes an Airflow ETL task "idempotent"?',
          options: [
            'Re-running the task for the same date produces the exact same clean result without duplicate rows',
            'The task runs only once per year',
            'The task stores 10 GB DataFrames inside Airflow XCom',
            'The task disables all retries and alarms',
          ],
          answer: 'Re-running the task for the same date produces the exact same clean result without duplicate rows',
          explanation:
            'Idempotent tasks (e.g., overwriting a date partition or deleting+inserting for `ds`) let Airflow retry or backfill safely without creating duplicate data.',
        },
        toolbox: [
          'Define pipelines in Python with `@dag` / `@task` and clear dependencies.',
          'Keep XComs tiny (pass S3 paths, never huge DataFrames) and set `catchup=False` when needed.',
          'Design every task to be **idempotent** so retries and backfills never duplicate rows.',
        ],
      },
      {
        id: 'ds-airflow-sensors-xcoms',
        title: 'Airflow Sensors, Deferrable Operators, XComs & Dynamic Task Mapping',
        subtitle: 'Waiting for S3 files without wasting worker slots—and fanning out tasks dynamically',
        readTimeMinutes: 9,
        storyHook:
          'Suppose an upstream vendor drops 12 regional CSV files into S3 at an unpredictable time between 1:00 AM and 4:00 AM. If you use a classic `poke` Sensor, your Airflow worker sits frozen for 3 hours doing nothing! And what if tomorrow there are 25 files instead of 12? **Deferrable Operators** and **Dynamic Task Mapping** solve both.',
        sections: [
          {
            heading: '1. Sensors: `poke` vs. `reschedule` vs. Deferrable (`deferrable=True`)',
            body: [
              '• **Classic `mode="poke"`:** Holds an Airflow worker slot hostage the entire time it sleeps between checks—fine for a 30-second wait, terrible for a 2-hour wait!',
              '• **`mode="reschedule"`:** Releases the worker slot between checks and wakes up every `poke_interval` seconds.',
              '• **Deferrable Operators (`deferrable=True`, Airflow 2.2+):** Hands the wait off to Airflow’s lightweight async **Triggerer** process! One Triggerer can watch **thousands** of S3 keys or Glue jobs simultaneously using almost zero CPU/RAM.',
            ],
            tablePreview: {
              title: 'Choosing the Right Airflow Wait Mode',
              columns: ['Mode', 'Holds Worker Slot?', 'Best For'],
              rows: [
                ['mode="poke"', 'Yes (the entire wait)', 'Short waits (< 2 minutes) with frequent checks'],
                ['mode="reschedule"', 'Only during each check', 'Medium/long waits when Triggerer is not used'],
                ['deferrable=True', 'No (runs on async Triggerer)', 'Production cloud waits (S3, BigQuery, Databricks, Glue)'],
              ],
            },
          },
          {
            heading: '2. XComs & Dynamic Task Mapping (`.expand()`)',
            body: [
              '• **XComs Under the Hood:** When a `@task` returns a value (like `["us.csv", "eu.csv"]`), Airflow serializes it into the metadata DB (`xcom` table). Keep XComs small (strings, counts, S3 URIs)—never DataFrames!',
              '• **Dynamic Task Mapping (`.expand()`):** Instead of hardcoding 3 parallel tasks, let an upstream task return a list of files at runtime and call `process_file.expand(s3_key=files)`—Airflow spawns one mapped task instance per file automatically!',
            ],
            codeBlocks: [
              {
                title: 'Deferrable S3 Sensor + Dynamic Task Mapping (`.expand()`)',
                language: 'python',
                code: `from datetime import datetime
from airflow.decorators import dag, task
from airflow.providers.amazon.aws.sensors.s3 import S3KeySensor

@dag(dag_id="dynamic_s3_ingest", start_date=datetime(2026, 1, 1), schedule="@daily", catchup=False)
def dynamic_s3_ingest():
    wait_for_manifest = S3KeySensor(
        task_id="wait_for_manifest",
        bucket_name="cloudopssolution-bronze",
        bucket_key="incoming/{{ ds }}/_SUCCESS",
        poke_interval=60,
        timeout=60 * 60 * 4,
        deferrable=True,  # Frees worker slot while waiting on Triggerer!
    )

    @task
    def list_regions(ds: str | None = None) -> list[str]:
        # Returned list is stored in XCom and drives dynamic fan-out
        return [f"incoming/{ds}/us.parquet", f"incoming/{ds}/eu.parquet", f"incoming/{ds}/apac.parquet"]

    @task
    def process_region(s3_key: str) -> str:
        print(f"Processing {s3_key}")
        return s3_key

    files = list_regions()
    wait_for_manifest >> files
    process_region.expand(s3_key=files)  # Spawns 1 parallel task per file!

dynamic_s3_ingest()`,
                explanation:
                  'If `list_regions` returns 3 keys today and 15 keys tomorrow, `.expand()` automatically scales the mapped tasks without changing any DAG code.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'What happens if I pass `deferrable=True` but forgot to run the `airflow triggerer` service?',
            a: 'Tasks will stay stuck in the **`deferred`** state forever! Make sure the `triggerer` container/process is running in your Airflow deployment (MWAA, Astronomer, and Docker Compose include it).',
          },
        ],
        exercise: {
          prompt:
            'Your DAG needs to wait up to 3 hours for an upstream S3 file and then process a variable list of 5–50 files returned at runtime. Which Airflow features should you combine?',
          options: [
            'A Deferrable S3KeySensor (deferrable=True) + Dynamic Task Mapping (.expand())',
            'A poke-mode Sensor + time.sleep(10800) inside a PythonOperator',
            'Storing all 50 Parquet files inside an XCom list',
            'Setting catchup=True with max_active_runs=1',
          ],
          answer: 'A Deferrable S3KeySensor (deferrable=True) + Dynamic Task Mapping (.expand())',
          explanation:
            '`deferrable=True` frees worker slots during the 3-hour wait, and `.expand()` dynamically creates one parallel task per runtime S3 key.',
        },
        toolbox: [
          'Use `deferrable=True` (or `mode="reschedule"`) on Sensors so long waits don’t starve Airflow workers.',
          'Keep XComs lightweight (URIs, small lists, metadata) and never serialize full datasets.',
          'Use `.expand()` (Dynamic Task Mapping) to fan out parallel tasks from a runtime list.',
        ],
      },
    ],
  },
  {
    id: 'ds-mod3-dbt',
    track: 'data-stack',
    numberLabel: 'Module 3 (dbt)',
    title: 'dbt (Data Build Tool): SQL Analytics Engineering',
    tagline: 'Bringing software engineering—modularity, tests, and docs—to SQL',
    summary:
      'Transform warehouse data cleanly using dbt SQL SELECT models, ref() lineage, schema.yml data quality tests (unique, not_null, relationships), and incremental models.',
    topics: [
      {
        id: 'ds-dbt-models-tests',
        title: 'dbt Step-by-Step: `ref()`, Lineage, `schema.yml` Tests & Incremental Models',
        subtitle: 'Why modern ELT teams write SQL `SELECT` models instead of brittle stored procedures',
        readTimeMinutes: 8,
        storyHook:
          'Imagine 40 messy `CREATE TABLE ... AS` SQL scripts run in a random order, with zero automated checks if `order_id` suddenly becomes `NULL` or duplicated! **dbt** lets you write pure SQL `SELECT` models, builds the dependency graph automatically via `ref()`, and runs data quality tests on every deploy.',
        sections: [
          {
            heading: 'How dbt Works (Pure SQL + Jinja `ref()`)',
            body: [
              '• **Models (`models/*.sql`):** Each `.sql` file contains **one `SELECT` statement**. dbt wraps it in `CREATE VIEW` or `CREATE TABLE` inside Redshift, Snowflake, or BigQuery!',
              '• **`{{ ref(\'stg_orders\') }}`:** Instead of hardcoding `prod_db.public.stg_orders`, you use `ref()`—dbt automatically tracks dependencies and runs upstream models first!',
              '• **Built-in Data Quality Tests (`schema.yml`):** Out-of-the-box tests for `unique`, `not_null`, `accepted_values`, and `relationships` (foreign-key integrity).',
              '• **Incremental Models:** For billion-row event tables, `is_incremental()` processes only *new* rows since the last run instead of rebuilding the whole table every night.',
            ],
            codeBlocks: [
              {
                title: 'models/marts/fct_daily_revenue.sql + schema.yml Tests',
                language: 'sql',
                code: `-- models/marts/fct_daily_revenue.sql
{{ config(materialized='incremental', unique_key='order_day') }}

SELECT
    DATE_TRUNC('day', created_at) AS order_day,
    COUNT(DISTINCT order_id) AS total_orders,
    SUM(amount) AS revenue_usd
FROM {{ ref('stg_orders') }}
WHERE status = 'completed'
{% if is_incremental() %}
  AND created_at > (SELECT MAX(order_day) FROM {{ this }})
{% endif %}
GROUP BY 1`,
                explanation:
                  'Run `dbt run` to materialize the SQL models and `dbt test` to verify `unique` / `not_null` assertions automatically in CI/CD!',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Does dbt move data from MySQL into Snowflake/Redshift?',
            a: 'No! dbt handles the **T (Transform)** in **ELT**—data must already be loaded into your warehouse (via DMS, Firehose, Airbyte, or Fivetran), and dbt transforms it inside the warehouse using SQL.',
          },
        ],
        exercise: {
          prompt:
            'In dbt, why should models reference upstream models using `{{ ref("stg_orders") }}` instead of hardcoding `analytics.stg_orders`?',
          options: [
            'So dbt builds the dependency DAG automatically and switches cleanly between dev and prod schemas',
            'Because SQL does not support dots in table names',
            'To bypass database permissions',
            'Because ref() converts SQL into Python pandas',
          ],
          answer:
            'So dbt builds the dependency DAG automatically and switches cleanly between dev and prod schemas',
          explanation:
            '`ref()` tells dbt which models depend on which, enabling automatic execution order, lineage graphs, and isolated dev/prod targets.',
        },
        toolbox: [
          'dbt models are pure `SELECT` files materialized as Views, Tables, or Incremental tables.',
          'Use `{{ ref(...) }}` for lineage and `schema.yml` (`unique`, `not_null`, `accepted_values`) for automated data tests.',
        ],
      },
      {
        id: 'ds-dbt-snapshots-macros',
        title: 'dbt Snapshots (SCD Type 2), Jinja Macros & Slim CI (`state:modified+`)',
        subtitle: 'Tracking historical row changes, eliminating repetitive SQL, and running fast PR checks',
        readTimeMinutes: 9,
        storyHook:
          'A customer changes their subscription tier from `free` to `pro` on Tuesday. If your `dim_customers` table simply overwrites the row, Finance asks: *"Wait—how many `pro` users did we have last month?"* and you have no idea! **dbt Snapshots** automatically track full row history (SCD Type 2), while **Macros** and **Slim CI** keep large dbt projects DRY and fast.',
        sections: [
          {
            heading: '1. dbt Snapshots: Effortless SCD Type 2 History',
            body: [
              '• **What a Snapshot Does:** Each time `dbt snapshot` runs, dbt compares the source table to the snapshot table and adds `dbt_valid_from`, `dbt_valid_to` (`NULL` for the current row), and `dbt_scd_id` columns automatically.',
              '• **`strategy="timestamp"` (preferred):** Tracks changes using a reliable `updated_at` column.',
              '• **`strategy="check"`:** Compares a list of `check_cols` (or `all`) when the source table lacks an `updated_at` timestamp.',
            ],
            codeBlocks: [
              {
                title: 'snapshots/snap_customers.sql (SCD Type 2)',
                language: 'sql',
                code: `{% snapshot snap_customers %}

{{
    config(
        target_schema='snapshots',
        unique_key='customer_id',
        strategy='timestamp',
        updated_at='updated_at',
        invalidate_hard_deletes=True
    )
}}

SELECT
    customer_id,
    email,
    plan_tier,
    updated_at
FROM {{ source('app_db', 'customers') }}

{% endsnapshot %}`,
                explanation:
                  'When `customer_id=42` upgrades from `free` to `pro`, dbt closes the old row (`dbt_valid_to = now`) and inserts a new active row (`dbt_valid_to = NULL`).',
              },
            ],
          },
          {
            heading: '2. Jinja Macros & Slim CI (`state:modified+`)',
            body: [
              '• **Jinja Macros (`macros/*.sql`):** Reusable SQL functions—e.g., `{{ cents_to_dollars("amount_cents") }}`—so you never copy-paste `ROUND(col / 100.0, 2)` across 30 models.',
              '• **Slim CI (`--select state:modified+ --defer`):** In a 500-model dbt repo, running `dbt build` on every Pull Request takes 40 minutes and costs a fortune. Slim CI compares your PR against production’s `manifest.json` and **only runs models you changed plus their downstream children** (`+`), deferring unchanged upstream tables to `prod`!',
            ],
            codeBlocks: [
              {
                title: 'Reusable Macro + Slim CI GitHub Actions Command',
                language: 'bash',
                code: `# 1) Inside macros/currency.sql:
# {% macro cents_to_dollars(column_name, precision=2) %}
#     ROUND({{ column_name }} / 100.0, {{ precision }})
# {% endmacro %}

# 2) In CI on a Pull Request (only build/test modified models + downstream):
dbt build --select state:modified+ --defer --state ./prod-artifacts/`,
                explanation:
                  '`--defer --state ./prod-artifacts/` tells dbt to read unchanged upstream models straight from production instead of rebuilding all 500 models in your PR schema.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I query a snapshot like a normal table in downstream dbt models?',
            a: 'Yes! Use `{{ ref("snap_customers") }}`. Filter `WHERE dbt_valid_to IS NULL` for the current state, or `WHERE order_date BETWEEN dbt_valid_from AND COALESCE(dbt_valid_to, \'9999-12-31\')` for point-in-time joins!',
          },
        ],
        exercise: {
          prompt:
            'Your dbt project has 600 models, and running `dbt build` on every Pull Request takes 45 minutes. Which dbt feature runs only the changed models and their downstream dependents?',
          options: [
            'Slim CI with --select state:modified+ --defer --state <prod_manifest_dir>',
            'Setting materialized="ephemeral" on every model',
            'Deleting schema.yml tests before opening a PR',
            'Running dbt snapshot on every SELECT query',
          ],
          answer: 'Slim CI with --select state:modified+ --defer --state <prod_manifest_dir>',
          explanation:
            '`state:modified+` selects only modified nodes and their downstream dependents (`+`), while `--defer` points upstream references to existing production tables.',
        },
        toolbox: [
          'Use **dbt Snapshots** (`timestamp` or `check` strategy) for automatic SCD Type 2 history.',
          'Extract repeated SQL expressions into **Jinja Macros** inside `macros/`.',
          'Speed up PR checks with **Slim CI** (`dbt build --select state:modified+ --defer --state ...`).',
        ],
      },
    ],
  },
  {
    id: 'ds-mod4-lakehouse',
    track: 'data-stack',
    numberLabel: 'Module 4 (Lakehouse)',
    title: 'Cloud Warehouses & Lakehouses: Snowflake, BigQuery & Apache Iceberg',
    tagline: 'ACID transactions, Time Travel, and Zero-Copy Cloning at petabyte scale',
    summary:
      'Compare Snowflake, BigQuery, and Open Lakehouse table formats (Apache Iceberg & Delta Lake) that bring ACID transactions and Time Travel directly onto Amazon S3.',
    topics: [
      {
        id: 'ds-snowflake-bigquery-iceberg',
        title: 'Snowflake, BigQuery & Apache Iceberg Lakehouses Explained',
        subtitle: 'How modern data platforms separate storage from compute and support Time Travel',
        readTimeMinutes: 8,
        storyHook:
          'Plain Parquet files in S3 have a frustrating limit: you can’t easily `UPDATE` or `DELETE` a single GDPR customer row without rewriting giant folders, and if a Spark job crashes halfway through, readers see half-written corrupt data! Open Table Formats like **Apache Iceberg** and cloud warehouses like **Snowflake** fix that completely.',
        sections: [
          {
            heading: '1. Snowflake & Google BigQuery (Cloud-Native Warehouses)',
            body: [
              '• **Snowflake:** Separates **Storage** (cloud object store) from **Virtual Warehouses (Compute)**—spin up an `X-Small` warehouse for analysts and a separate `X-Large` warehouse for heavy ETL with **zero resource contention**!',
              '• **Time Travel & Zero-Copy Cloning:** Query a table as it looked 3 hours ago (`SELECT * FROM orders AT (OFFSET => -60*60*3)`) or clone a 10 TB production table into `dev` in 1 second without duplicating storage bytes!',
              '• **BigQuery:** 100% serverless petabyte warehouse—no clusters to size, pay per TB scanned (or slot reservations), with built-in BI Engine and ML.',
            ],
          },
          {
            heading: '2. Open Lakehouse Formats: Apache Iceberg & Delta Lake',
            body: [
              '**Real-life analogy:** If S3 Parquet files are loose printed pages in a binder, **Apache Iceberg** (supported natively by **AWS Athena, Glue, EMR, Snowflake, and Spark**) adds a **versioned transaction log / table of contents** on top!',
              '• **ACID Transactions on S3:** Readers never see partial/dirty writes while a Spark or Flink job is writing.',
              '• **Row-Level `UPDATE` / `DELETE` / `MERGE`:** Cleanly handle GDPR deletes and CDC upserts right on S3!',
              '• **Schema & Partition Evolution:** Add columns or change partitioning (`day` -> `hour`) without rewriting historical terabytes.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why is Apache Iceberg so popular on AWS right now?',
            a: 'Because **Athena, Glue, EMR, Redshift Spectrum, and Snowflake** can all read and write the *same* open Iceberg tables in your S3 bucket—zero vendor lock-in!',
          },
        ],
        exercise: {
          prompt:
            'Which feature of Apache Iceberg / Delta Lake solves the problem of readers seeing half-written files while a Spark job is updating an S3 table?',
          options: [
            'ACID transaction metadata logs / atomic snapshot commits',
            'Disabling Parquet compression',
            'Storing files in /tmp instead of S3',
            'Using FTP instead of S3 APIs',
          ],
          answer: 'ACID transaction metadata logs / atomic snapshot commits',
          explanation:
            'Iceberg/Delta track committed snapshots atomically in metadata logs, ensuring readers always see a consistent snapshot.',
        },
        toolbox: [
          'Snowflake separates Storage from Virtual Warehouses + supports Time Travel and Zero-Copy Clones.',
          'Apache Iceberg / Delta Lake bring ACID transactions, `MERGE`/`DELETE`, and Time Travel onto open S3 Parquet files.',
        ],
      },
      {
        id: 'ds-iceberg-compaction-branching',
        title: 'Apache Iceberg Compaction, Partition Evolution & Zero-Copy WAP Branching',
        subtitle: 'Keeping Iceberg tables fast in production—and testing data safely before publishing',
        readTimeMinutes: 9,
        storyHook:
          'Streaming Kafka events into Apache Iceberg every 60 seconds feels magical—until 3 months later when your table has **2 million tiny 50 KB Parquet files** and Athena queries crawl! Worse, what if a buggy ETL write publishes bad rows directly to `main`? Iceberg’s **Compaction**, **Partition Evolution**, and **Write-Audit-Publish (WAP) Branching** solve both.',
        sections: [
          {
            heading: '1. Compaction & Snapshot Expiration (Table Maintenance)',
            body: [
              '• **The Small Files Problem:** Frequent micro-batch writes create thousands of tiny Parquet files and delete-files (position/equality deletes), slowing down query planning and S3 `GET` calls.',
              '• **Compaction (`rewrite_data_files`):** Periodically merges tiny files into optimal **128 MB–512 MB** Parquet files in the background without blocking readers!',
              '• **Expire Snapshots (`expire_snapshots`):** Old snapshots enable Time Travel, but keeping 10,000 snapshots bloats metadata and blocks S3 garbage collection. Expire snapshots older than e.g. 7 days, then run `remove_orphan_files`.',
            ],
            codeBlocks: [
              {
                title: 'Iceberg Maintenance Procedures in Spark SQL',
                language: 'sql',
                code: `-- 1) Compact small files into ~256 MB Parquet files
CALL glue_catalog.system.rewrite_data_files(
    table => 'prod.events',
    options => map('target-file-size-bytes', '268435456')
);

-- 2) Expire snapshots older than 7 days to free old S3 files
CALL glue_catalog.system.expire_snapshots(
    table => 'prod.events',
    older_than => TIMESTAMP '2026-11-29 00:00:00'
);`,
                explanation:
                  'Schedule `rewrite_data_files` and `expire_snapshots` daily or weekly via Airflow/Glue (or enable AWS Glue Iceberg automated compaction).',
              },
            ],
          },
          {
            heading: '2. Hidden Partitioning, Partition Evolution & WAP Branching',
            body: [
              '• **Partition Evolution:** Started with `days(event_ts)`, then data grew 100× and you need `hours(event_ts)`? In Iceberg, `ALTER TABLE ... ADD PARTITION FIELD hours(event_ts)` updates the spec **without rewriting historical data**!',
              '• **Write-Audit-Publish (WAP) Branching:** Just like Git branches for code, Iceberg supports **zero-copy data branches**! Write nightly ETL to a `staging_audit` branch, run data quality checks (`COUNT(*)`, `NULL` checks), and **fast-forward merge** into `main` only if all checks pass.',
            ],
            codeBlocks: [
              {
                title: 'Zero-Copy Write-Audit-Publish (WAP) Pattern in Iceberg',
                language: 'sql',
                code: `-- 1) Create an isolated branch (zero bytes copied!)
ALTER TABLE prod.orders CREATE BRANCH IF NOT EXISTS audit_2026_12_06;

-- 2) Write new batch to the branch (production readers on 'main' see nothing yet)
INSERT INTO prod.orders.branch_audit_2026_12_06
SELECT * FROM staging.new_orders;

-- 3) Run quality audit on the branch; if clean, fast-forward 'main' atomically!
CALL glue_catalog.system.fast_forward('prod.orders', 'main', 'audit_2026_12_06');`,
                explanation:
                  'If the quality audit fails, you simply drop the branch—production dashboards on `main` never saw a single corrupt row.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Iceberg Branching = Git for Your Data Lakehouse',
              text: 'Because Iceberg snapshots are immutable metadata pointers, creating a branch and fast-forwarding `main` are **instantaneous metadata operations**—zero terabytes copied.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'After running `DELETE FROM prod.orders WHERE ...`, why didn’t my S3 bucket size shrink right away?',
            a: 'Iceberg keeps the old data files around for **Time Travel** until you run `expire_snapshots` (and `remove_orphan_files`). Only expired, unreferenced files are physically deleted from S3.',
          },
        ],
        exercise: {
          prompt:
            'You want to write nightly ETL data into an Apache Iceberg table, run automated quality checks on it, and only expose it to BI users if all checks pass—without copying terabytes of data. Which pattern fits best?',
          options: [
            'Write-Audit-Publish (WAP) using an Iceberg branch and fast_forward to main',
            'Copying the entire S3 bucket to a second bucket every night',
            'Disabling Iceberg snapshots',
            'Running coalesce(1) directly on the live main table before testing',
          ],
          answer: 'Write-Audit-Publish (WAP) using an Iceberg branch and fast_forward to main',
          explanation:
            'Iceberg branches are zero-copy metadata pointers: write to an audit branch, validate, and atomically `fast_forward` `main` only when checks pass.',
        },
        toolbox: [
          'Run `rewrite_data_files` (compaction) and `expire_snapshots` regularly to prevent small-file slowdowns.',
          'Use **Partition Evolution** to change granularity (`days` -> `hours`) without rewriting old data.',
          'Adopt **WAP Branching** (`CREATE BRANCH` -> audit -> `fast_forward`) so bad writes never hit `main`.',
        ],
      },
    ],
  },
  {
    id: 'ds-mod5-git',
    track: 'data-stack',
    numberLabel: 'Module 5 (Git & GitHub)',
    title: 'Git & GitHub Mastery for Cloud & Data Engineers',
    tagline: 'Branching, Pull Requests, Rebasing, and Resolving Conflicts Cleanly',
    summary:
      'Go beyond git add/commit/push: master feature branches, Pull Requests, merge vs. rebase, git stash, undoing mistakes safely (git revert vs reset), and .gitignore hygiene.',
    topics: [
      {
        id: 'ds-git-github-workflow',
        title: 'Git Step-by-Step: Branches, PRs, Merge vs. Rebase & Undoing Mistakes',
        subtitle: 'Collaborating safely on Python, SQL, dbt, and Terraform codebases',
        readTimeMinutes: 7,
        storyHook:
          'Never push untested Terraform or dbt changes straight to `main`! Learning a clean Git branch + Pull Request workflow protects production, lets teammates review your SQL/Python changes, and makes rolling back mistakes effortless.',
        sections: [
          {
            heading: 'The Everyday Feature-Branch Workflow',
            body: [
              '1. Create a branch (`git checkout -b feat/add-spark-job` or `git switch -c feat/add-spark-job`).',
              '2. Make small, clear commits (`git add ...`, `git commit -m "..."`).',
              '3. Push and open a **Pull Request (PR)** on GitHub so CI/CD tests run before merging into `main`.',
            ],
            codeBlocks: [
              {
                title: 'Essential Git Commands Beyond `add / commit / push`',
                language: 'bash',
                code: `# Create and switch to a new feature branch
git switch -c feat/dbt-revenue-model

# Temporarily save unfinished work before switching branches
git stash
git switch main && git pull origin main
git switch feat/dbt-revenue-model && git stash pop

# Safe undo on a shared branch (creates a new reverse commit—never rewrites shared history!)
git revert <commit-hash>`,
                explanation:
                  'Use **`git revert`** to undo a bad commit already pushed to `main`—it preserves history cleanly. Save `git reset --hard` only for local uncommitted experiments!',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Put `.env`, Keys, and `*.pdf` / Data Dumps in `.gitignore`!',
              text: 'Never commit AWS keys, `.pem` files, `.env` passwords, or multi-hundred-MB datasets into Git—Git remembers deleted files in history forever!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'When should I use `git revert` vs. `git reset`?',
            a: 'Use **`git revert`** on shared branches like `main` (it adds a safe new commit that undoes the change without breaking teammates’ history). Use `git reset` only on your own unpushed local commits.',
          },
        ],
        exercise: {
          prompt:
            'A broken commit was already pushed to `main` and teammates have pulled it. Which command safely undoes that commit without rewriting shared Git history?',
          options: [
            'git revert <commit-hash>',
            'git reset --hard HEAD~1 && git push --force',
            'rm -rf .git',
            'git branch -D main',
          ],
          answer: 'git revert <commit-hash>',
          explanation:
            '`git revert` creates a new commit that applies the exact inverse of the broken commit, keeping shared history safe.',
        },
        toolbox: [
          'Work in feature branches (`git switch -c ...`) and merge via Pull Requests with CI checks.',
          'Use `git stash` to pause work cleanly and `git revert` to safely undo pushed commits.',
          'Keep `.env`, credentials, `node_modules`, and large binaries in `.gitignore`.',
        ],
      },
    ],
  },
];
