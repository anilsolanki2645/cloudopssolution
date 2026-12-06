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
