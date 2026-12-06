import type { PlatformTutorial } from '../platformTutorials';

export const DBT_TUTORIALS: PlatformTutorial[] = [
  {
    id: 'dbt-incremental-testing-project',
    platform: 'dbt',
    category: 'Analytics Engineering',
    difficulty: 'Beginner',
    durationMinutes: 25,
    title: 'Build & Test an Incremental dbt Fact Model From Scratch',
    summary: 'Set up `sources.yml`, a staging view, an incremental `fct_orders` model, automated tests, and lineage docs.',
    prerequisites: ['dbt-core or dbt Cloud'],
    outcome: 'Version-controlled, tested, self-documenting SQL transformations.',
    steps: [
      {
        stepNumber: 1,
        title: 'Initialize dbt Project & Test Connection',
        explanation: 'Scaffold the dbt project and verify warehouse credentials.',
        language: 'bash',
        code: `dbt init retail_analytics && cd retail_analytics && dbt debug`,
      },
      {
        stepNumber: 2,
        title: 'Create Staging View (`models/staging/stg_orders.sql`)',
        explanation: 'Standardize column names and cast types.',
        language: 'sql',
        code: `{{ config(materialized='view') }}
SELECT id AS order_id, customer_id, CAST(amount_cents / 100.0 AS NUMERIC(10,2)) AS amount_usd, updated_at
FROM {{ source('raw_retail', 'orders') }} WHERE id IS NOT NULL`,
      },
      {
        stepNumber: 3,
        title: 'Create Incremental Mart & Run `dbt build`',
        explanation: 'Process only new rows on incremental runs.',
        language: 'sql',
        code: `{{ config(materialized='incremental', unique_key='order_id') }}
SELECT order_id, customer_id, amount_usd, updated_at FROM {{ ref('stg_orders') }}
{% if is_incremental() %} WHERE updated_at > (SELECT MAX(updated_at) FROM {{ this }}) {% endif %}`,
        tip: 'Run `dbt build` to execute models + tests together!',
      },
    ],
  },
  {
    id: 'dbt-sources-freshness-checks',
    platform: 'dbt',
    category: 'Data Quality',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Detect Stale Upstream Data With `dbt source freshness`',
    summary: 'Alert immediately if Fivetran, Airbyte, or S3 ingestion stops delivering fresh rows on time.',
    prerequisites: ['dbt `sources.yml` configured'],
    outcome: 'Automated SLA freshness monitoring.',
    steps: [
      {
        stepNumber: 1,
        title: 'Add `freshness` Block in `sources.yml`',
        explanation: 'Warn after 12 hours, error after 24 hours.',
        language: 'bash',
        code: `sources:
  - name: raw_retail
    loaded_at_field: ingested_at
    freshness:
      warn_after: { count: 12, period: hour }
      error_after: { count: 24, period: hour }
    tables:
      - name: orders`,
      },
      {
        stepNumber: 2,
        title: 'Run Freshness Check via CLI',
        explanation: 'Queries `MAX(ingested_at)` automatically.',
        language: 'bash',
        code: `dbt source freshness`,
      },
      {
        stepNumber: 3,
        title: 'Select Only Fresh Models Downstream',
        explanation: 'Skip building marts if source failed freshness.',
        language: 'bash',
        code: `dbt build --select source_status:fresher+`,
      },
    ],
  },
  {
    id: 'dbt-snapshots-scd-type2',
    platform: 'dbt',
    category: 'Data Modeling',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Track Historical Attribute Changes With dbt Snapshots (SCD Type 2)',
    summary: 'Capture full `dbt_valid_from` and `dbt_valid_to` history whenever customer tiers or product prices change.',
    prerequisites: ['Source table with `id` and `updated_at`'],
    outcome: 'Accurate point-in-time historical reporting.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Snapshot File (`snapshots/snap_customers.sql`)',
        explanation: 'Use `timestamp` strategy on `updated_at`.',
        language: 'sql',
        code: `{% snapshot snap_customers %}
{{ config(target_schema='snapshots', unique_key='customer_id', strategy='timestamp', updated_at='updated_at') }}
SELECT customer_id, email, loyalty_tier, updated_at FROM {{ source('raw_retail', 'customers') }}
{% endsnapshot %}`,
      },
      {
        stepNumber: 2,
        title: 'Execute Snapshot Run',
        explanation: 'dbt automatically closes old rows and inserts new versions.',
        language: 'bash',
        code: `dbt snapshot`,
      },
      {
        stepNumber: 3,
        title: 'Query Current Active Records (`dbt_valid_to IS NULL`)',
        explanation: 'Filter for active rows or join by historical date.',
        language: 'sql',
        code: `SELECT customer_id, loyalty_tier, dbt_valid_from, dbt_valid_to FROM snapshots.snap_customers WHERE dbt_valid_to IS NULL;`,
      },
    ],
  },
  {
    id: 'dbt-custom-generic-tests',
    platform: 'dbt',
    category: 'Data Quality',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Write Reusable Custom Generic Tests & Singular Tests in dbt',
    summary: 'Build custom tests like `test_positive_amount` reusable across 50+ models in `schema.yml`.',
    prerequisites: ['dbt project'],
    outcome: 'DRY, reusable data quality testing across your warehouse.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Generic Test (`tests/generic/is_positive.sql`)',
        explanation: 'A dbt test passes when the SELECT returns **0 failing rows**.',
        language: 'sql',
        code: `{% test is_positive(model, column_name) %}
SELECT * FROM {{ model }} WHERE {{ column_name }} <= 0
{% endtest %}`,
      },
      {
        stepNumber: 2,
        title: 'Attach Test in `schema.yml`',
        explanation: 'Apply `is_positive` to any numeric column.',
        language: 'bash',
        code: `models:
  - name: fct_orders
    columns:
      - name: amount_usd
        tests:
          - not_null
          - is_positive`,
      },
      {
        stepNumber: 3,
        title: 'Run Tests Only',
        explanation: 'Execute tests and inspect failures if any.',
        language: 'bash',
        code: `dbt test --select fct_orders`,
      },
    ],
  },
  {
    id: 'dbt-jinja-macros-dry-sql',
    platform: 'dbt',
    category: 'Analytics Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Eliminate Copy-Pasted SQL With dbt Jinja Loops & Macros',
    summary: 'Write reusable Jinja macros (`cents_to_dollars`) and dynamic `PIVOT` loops cleanly inside dbt SQL.',
    prerequisites: ['dbt project'],
    outcome: 'Clean, maintainable SQL templates.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Macro (`macros/cents_to_dollars.sql`)',
        explanation: 'Standardize currency rounding in one place.',
        language: 'sql',
        code: `{% macro cents_to_dollars(column_name, scale=2) %}
  ROUND(CAST({{ column_name }} AS NUMERIC) / 100.0, {{ scale }})
{% endmacro %}`,
      },
      {
        stepNumber: 2,
        title: 'Use Jinja Loop for Dynamic Payment Method Columns',
        explanation: 'Generate `SUM(CASE WHEN ...)` columns without repetition.',
        language: 'sql',
        code: `{% set methods = ['card', 'upi', 'wallet'] %}
SELECT order_id,
{% for m in methods %}
  SUM(CASE WHEN pay_method = '{{ m }}' THEN {{ cents_to_dollars('amount_cents') }} ELSE 0 END) AS {{ m }}_usd{% if not loop.last %},{% endif %}
{% endfor %}
FROM {{ ref('stg_payments') }} GROUP BY 1`,
      },
      {
        stepNumber: 3,
        title: 'Compile & Preview Generated SQL',
        explanation: 'Inspect exact SQL rendered by Jinja.',
        language: 'bash',
        code: `dbt compile && cat target/compiled/*/models/marts/fct_payments.sql`,
      },
    ],
  },
  {
    id: 'dbt-packages-dbt-utils',
    platform: 'dbt',
    category: 'Analytics Engineering',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Supercharge Models With `dbt_utils` & `dbt_expectations` Packages',
    summary: 'Generate surrogate keys (`generate_surrogate_key`), date spines, and Great-Expectations-style tests out of the box.',
    prerequisites: ['dbt project'],
    outcome: 'Battle-tested community macros in 2 minutes.',
    steps: [
      {
        stepNumber: 1,
        title: 'Add Packages to `packages.yml`',
        explanation: 'Declare `dbt-labs/dbt_utils`.',
        language: 'bash',
        code: `packages:
  - package: dbt-labs/dbt_utils
    version: 1.3.0`,
      },
      {
        stepNumber: 2,
        title: 'Install Packages With `dbt deps`',
        explanation: 'Download community macros into `dbt_packages/`.',
        language: 'bash',
        code: `dbt deps`,
      },
      {
        stepNumber: 3,
        title: 'Use `generate_surrogate_key` in a Model',
        explanation: 'Create deterministic composite hash keys.',
        language: 'sql',
        code: `SELECT {{ dbt_utils.generate_surrogate_key(['order_id', 'sku']) }} AS order_item_sk, *
FROM {{ ref('stg_order_items') }}`,
      },
    ],
  },
  {
    id: 'dbt-slim-ci-state-modified',
    platform: 'dbt',
    category: 'DevOps & CI/CD',
    difficulty: 'Advanced',
    durationMinutes: 25,
    title: 'Slash CI Time by 80% With dbt Slim CI (`state:modified+`)',
    summary: 'Run and test ONLY models changed in a Pull Request plus their downstream dependents.',
    prerequisites: ['GitHub Actions + `manifest.json` from main branch'],
    outcome: 'Fast, low-cost PR validation in CI/CD.',
    steps: [
      {
        stepNumber: 1,
        title: 'Save Production `manifest.json` Artifact',
        explanation: 'Upload `target/manifest.json` after every `main` merge.',
        language: 'bash',
        code: `dbt compile --target prod && cp target/manifest.json ./prod_artifacts/`,
      },
      {
        stepNumber: 2,
        title: 'Run Only Modified Models & Children on PRs',
        explanation: 'Use `state:modified+` against the prod manifest.',
        language: 'bash',
        code: `dbt build --select state:modified+ --defer --state ./prod_artifacts/`,
      },
      {
        stepNumber: 3,
        title: 'Clean Up Ephemeral PR Schema After Merge',
        explanation: 'Keep your warehouse tidy after PR closes.',
        language: 'sql',
        code: `DROP SCHEMA IF EXISTS pr_142_ci CASCADE;`,
      },
    ],
  },
  {
    id: 'dbt-unit-testing-mock-inputs',
    platform: 'dbt',
    category: 'Data Quality',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Test Complex SQL Logic Offline With dbt Unit Tests (v1.8+)',
    summary: 'Mock input rows in YAML and assert exact expected output rows before touching real production data.',
    prerequisites: ['dbt-core >= 1.8'],
    outcome: 'Software-grade unit testing for SQL edge cases.',
    steps: [
      {
        stepNumber: 1,
        title: 'Define Unit Test in `models/marts/unit_tests.yml`',
        explanation: 'Provide mock input rows and expected output rows.',
        language: 'bash',
        code: `unit_tests:
  - name: test_discount_rounding
    model: fct_orders
    given:
      - input: ref('stg_orders')
        rows:
          - { order_id: 'o1', amount_usd: 100.00, discount_pct: 15 }
    expect:
      rows:
        - { order_id: 'o1', net_usd: 85.00 }`,
      },
      {
        stepNumber: 2,
        title: 'Run Unit Tests',
        explanation: 'Execute unit tests via `dbt test --select test_type:unit`.',
        language: 'bash',
        code: `dbt test --select test_type:unit`,
      },
      {
        stepNumber: 3,
        title: 'Include Unit Tests in `dbt build`',
        explanation: '`dbt build` runs unit tests BEFORE materializing tables!',
        language: 'bash',
        code: `dbt build --select fct_orders`,
      },
    ],
  },
  {
    id: 'dbt-model-contracts-versions',
    platform: 'dbt',
    category: 'Data Quality',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Enforce Column Types With dbt Model Contracts & Versions',
    summary: 'Guarantee Gold table schemas never silently break downstream BI dashboards or ML pipelines.',
    prerequisites: ['dbt-core >= 1.5'],
    outcome: 'Strict schema enforcement at build time.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable `contract: { enforced: true }` in YAML',
        explanation: 'Declare exact column names and data types.',
        language: 'bash',
        code: `models:
  - name: fct_orders
    config:
      contract:
        enforced: true
    columns:
      - name: order_id
        data_type: string
        constraints: [{ type: not_null }]
      - name: amount_usd
        data_type: numeric`,
      },
      {
        stepNumber: 2,
        title: 'Run `dbt build` to Verify Schema Match',
        explanation: 'If SQL returns a different type or missing column, dbt fails fast!',
        language: 'bash',
        code: `dbt build --select fct_orders`,
      },
      {
        stepNumber: 3,
        title: 'Deprecate Safely With Model Versions (`v1` / `v2`)',
        explanation: 'Run `fct_orders_v1.sql` and `fct_orders_v2.sql` in parallel during migrations.',
        language: 'bash',
        code: `dbt run --select fct_orders --version 2`,
      },
    ],
  },
  {
    id: 'dbt-python-models-snowpark-databricks',
    platform: 'dbt',
    category: 'Python & Snowpark',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Write dbt Python Models (`.py`) for ML Scoring & Complex Parsing',
    summary: 'Mix SQL models and Python DataFrame models seamlessly inside the same dbt lineage graph (`dbt.ref()`).',
    prerequisites: ['Snowflake Snowpark, Databricks, or BigQuery Dataproc'],
    outcome: 'Unified SQL + Python DAG in one dbt project.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Python Model (`models/marts/customer_segments.py`)',
        explanation: 'Define `def model(dbt, session):` returning a DataFrame.',
        language: 'python',
        code: `def model(dbt, session):
    dbt.config(materialized="table")
    orders = dbt.ref("fct_orders").to_pandas()
    orders["tier"] = orders["amount_usd"].apply(lambda x: "VIP" if x >= 500 else "STD")
    return orders`,
      },
      {
        stepNumber: 2,
        title: 'Run Python Model & Downstream SQL',
        explanation: 'dbt executes `.py` in Snowpark/Spark and passes output to downstream SQL.',
        language: 'bash',
        code: `dbt run --select customer_segments+`,
      },
      {
        stepNumber: 3,
        title: 'Test Python Model Output With `schema.yml`',
        explanation: 'Same `unique` and `not_null` tests apply to Python models!',
        language: 'bash',
        code: `dbt test --select customer_segments`,
      },
    ],
  },
  {
    id: 'dbt-seeds-lookup-tables',
    platform: 'dbt',
    category: 'Analytics Engineering',
    difficulty: 'Beginner',
    durationMinutes: 10,
    title: 'Version-Control Small Mapping CSVs With `dbt seed`',
    summary: 'Load country codes, tax rates, or store mappings from Git CSVs cleanly into your warehouse.',
    prerequisites: ['dbt project'],
    outcome: 'Git-tracked static reference tables.',
    steps: [
      {
        stepNumber: 1,
        title: 'Place CSV in `seeds/country_codes.csv`',
        explanation: 'Keep seed files small (< 1 MB) for static lookup data.',
        language: 'bash',
        code: `code,country_name,region
US,United States,NA
IN,India,APAC
UK,United Kingdom,EMEA`,
      },
      {
        stepNumber: 2,
        title: 'Load Seed Into Warehouse',
        explanation: 'Run `dbt seed` to create/refresh the table.',
        language: 'bash',
        code: `dbt seed`,
      },
      {
        stepNumber: 3,
        title: 'Join Seed Using `ref("country_codes")`',
        explanation: 'Reference it in SQL models like any other model.',
        language: 'sql',
        code: `SELECT o.*, c.region FROM {{ ref('stg_orders') }} o LEFT JOIN {{ ref('country_codes') }} c ON o.country = c.code`,
      },
    ],
  },
  {
    id: 'dbt-exposures-bi-lineage',
    platform: 'dbt',
    category: 'BI & Governance',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Connect Dashboards to Lineage With dbt Exposures',
    summary: 'Document downstream Looker/Tableau/QuickSight dashboards in YAML so engineers know who breaks if a model changes.',
    prerequisites: ['dbt project'],
    outcome: 'End-to-end lineage from raw source to executive dashboard.',
    steps: [
      {
        stepNumber: 1,
        title: 'Declare Exposure in `models/marts/exposures.yml`',
        explanation: 'Link the dashboard owner, URL, and `depends_on` models.',
        language: 'bash',
        code: `exposures:
  - name: executive_revenue_dashboard
    type: dashboard
    owner: { name: Finance Analytics, email: analytics@acme.com }
    depends_on:
      - ref('fct_orders')`,
      },
      {
        stepNumber: 2,
        title: 'Run All Upstream Models Feeding a Dashboard',
        explanation: 'Use `+exposure:executive_revenue_dashboard` selector!',
        language: 'bash',
        code: `dbt build --select +exposure:executive_revenue_dashboard`,
      },
      {
        stepNumber: 3,
        title: 'View Dashboard Node in `dbt docs`',
        explanation: 'Regenerate docs to see the orange Exposure node.',
        language: 'bash',
        code: `dbt docs generate && dbt docs serve`,
      },
    ],
  },
  {
    id: 'dbt-on-run-end-grants-hooks',
    platform: 'dbt',
    category: 'Security & Governance',
    difficulty: 'Intermediate',
    durationMinutes: 15,
    title: 'Automate Warehouse Permissions With `post-hook` & `on-run-end`',
    summary: 'Automatically grant `SELECT` to BI roles whenever dbt recreates a table.',
    prerequisites: ['dbt project'],
    outcome: 'Zero broken BI dashboard permissions after model rebuilds.',
    steps: [
      {
        stepNumber: 1,
        title: 'Configure `grants` in `dbt_project.yml`',
        explanation: 'Apply `select` grants automatically across marts.',
        language: 'bash',
        code: `models:
  retail_analytics:
    marts:
      +grants:
        select: ['ANALYST_ROLE', 'BI_READER']`,
      },
      {
        stepNumber: 2,
        title: 'Add `on-run-end` Audit Log Hook',
        explanation: 'Run cleanup or audit SQL after every `dbt run`.',
        language: 'bash',
        code: `on-run-end:
  - "INSERT INTO metadata.dbt_runs (run_id, finished_at) VALUES ('{{ invocation_id }}', CURRENT_TIMESTAMP);"`,
      },
      {
        stepNumber: 3,
        title: 'Execute & Verify Grants',
        explanation: 'Run marts and check warehouse privileges.',
        language: 'bash',
        code: `dbt run --select marts`,
      },
    ],
  },
  {
    id: 'dbt-duckdb-local-analytics',
    platform: 'dbt',
    category: 'Local Development',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Develop & Test dbt Pipelines Free on Your Laptop With DuckDB',
    summary: 'Query local Parquet/S3 files at blazing speed using `dbt-duckdb` without paying cloud warehouse credits.',
    prerequisites: ['`pip install dbt-duckdb`'],
    outcome: 'Zero-cost local dbt development loop.',
    steps: [
      {
        stepNumber: 1,
        title: 'Configure `profiles.yml` for DuckDB',
        explanation: 'Point to a local `.duckdb` file.',
        language: 'bash',
        code: `retail_local:
  target: dev
  outputs:
    dev:
      type: duckdb
      path: './local_lakehouse.duckdb'`,
      },
      {
        stepNumber: 2,
        title: 'Query Local Parquet Directly Inside a dbt Model',
        explanation: 'DuckDB reads Parquet files directly via SQL.',
        language: 'sql',
        code: `SELECT * FROM read_parquet('./data/orders_*.parquet') WHERE amount > 0`,
      },
      {
        stepNumber: 3,
        title: 'Run Full Build Locally in <2 Seconds',
        explanation: 'Execute models and tests offline.',
        language: 'bash',
        code: `dbt build`,
      },
    ],
  },
  {
    id: 'dbt-sqlfluff-linting-ci',
    platform: 'dbt',
    category: 'DevOps & CI/CD',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Enforce Clean SQL Style in dbt Pull Requests With SQLFluff',
    summary: 'Auto-format SQL keywords, indentation, and trailing commas across your entire dbt repo.',
    prerequisites: ['`pip install sqlfluff sqlfluff-templater-dbt`'],
    outcome: 'Consistent, readable SQL across your entire team.',
    steps: [
      {
        stepNumber: 1,
        title: 'Configure `.sqlfluff` for dbt Templater',
        explanation: 'Set dialect (snowflake/bigquery/postgres) and dbt templater.',
        language: 'bash',
        code: `[sqlfluff]
dialect = snowflake
templater = dbt`,
      },
      {
        stepNumber: 2,
        title: 'Lint All dbt Models',
        explanation: 'Catch anti-patterns and style issues before code review.',
        language: 'bash',
        code: `sqlfluff lint models/`,
      },
      {
        stepNumber: 3,
        title: 'Auto-Fix Formatting Issues',
        explanation: 'Automatically format SQL cleanly.',
        language: 'bash',
        code: `sqlfluff fix models/`,
      },
    ],
  },
  {
    id: 'dbt-semantic-layer-metricflow',
    platform: 'dbt',
    category: 'Analytics Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Define Consistent Business KPIs With the dbt Semantic Layer (MetricFlow)',
    summary: 'Centralize revenue, order count, and ratio metrics in YAML so every BI tool queries the exact same MetricFlow definition.',
    prerequisites: ['dbt-core 1.6+ or dbt Cloud', 'MetricFlow CLI (`pip install dbt-metricflow`)'],
    outcome: 'Single source of truth for business KPIs across BI dashboards and ad-hoc queries.',
    steps: [
      {
        stepNumber: 1,
        title: 'Define a Semantic Model (`models/marts/sem_orders.yml`)',
        explanation: 'Declare entities, time dimensions, and base measures on top of `fct_orders`.',
        language: 'bash',
        code: `semantic_models:
  - name: orders
    defaults:
      agg_time_dimension: order_date
    model: ref('fct_orders')
    entities:
      - name: order_id
        type: primary
      - name: customer_id
        type: foreign
    dimensions:
      - name: order_date
        type: time
        type_params:
          time_granularity: day
    measures:
      - name: order_total
        agg: sum
        expr: amount_usd
      - name: order_count
        agg: count
        expr: order_id`,
      },
      {
        stepNumber: 2,
        title: 'Define Governed Metrics in YAML',
        explanation: 'Expose simple and ratio metrics derived from your semantic model measures.',
        language: 'bash',
        code: `metrics:
  - name: total_revenue
    type: simple
    label: Total Revenue (USD)
    type_params:
      measure: order_total
  - name: average_order_value
    type: ratio
    label: Average Order Value
    type_params:
      numerator: total_revenue
      denominator: order_count`,
      },
      {
        stepNumber: 3,
        title: 'Validate & Query Metrics With `mf` CLI',
        explanation: 'Verify semantic configs and preview generated SQL by month.',
        language: 'bash',
        code: `mf validate-configs && mf query --metrics total_revenue,average_order_value --group-by metric_time__month`,
      },
    ],
  },
  {
    id: 'dbt-incremental-microbatch',
    platform: 'dbt',
    category: 'Analytics Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Process Partitioned Time-Series Data Cleanly With dbt Microbatch (v1.9+)',
    summary: 'Replace boilerplate `is_incremental()` filters with dbt microbatch to process and backfill large event tables batch by batch.',
    prerequisites: ['dbt-core 1.9+'],
    outcome: 'Idempotent, parallelizable time-partitioned incremental models with zero custom Jinja.',
    steps: [
      {
        stepNumber: 1,
        title: 'Configure `event_time` on Upstream Model (`models/staging/stg_events.yml`)',
        explanation: 'Tell dbt which timestamp column to filter when slicing microbatches.',
        language: 'bash',
        code: `models:
  - name: stg_events
    config:
      event_time: event_ts`,
      },
      {
        stepNumber: 2,
        title: 'Create a Microbatch Incremental Model (`models/marts/fct_events_daily.sql`)',
        explanation: 'Set `incremental_strategy="microbatch"` and `batch_size="day"` — dbt injects the time filter per batch.',
        language: 'sql',
        code: `{{
  config(
    materialized='incremental',
    incremental_strategy='microbatch',
    event_time='event_ts',
    begin='2026-01-01',
    batch_size='day',
    lookback=1
  )
}}
SELECT
  DATE_TRUNC('day', event_ts) AS event_day,
  event_ts,
  user_id,
  event_name
FROM {{ ref('stg_events') }}`,
      },
      {
        stepNumber: 3,
        title: 'Backfill a Specific Date Window With `--event-time-start`',
        explanation: 'Reprocess only the affected days without touching the rest of the table.',
        language: 'bash',
        code: `dbt run --select fct_events_daily --event-time-start "2026-12-01" --event-time-end "2026-12-06"`,
      },
    ],
  },
  {
    id: 'dbt-ci-github-actions-workflow',
    platform: 'dbt',
    category: 'DevOps & CI/CD',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Complete GitHub Actions CI/CD Workflow for dbt Core',
    summary: 'Automate `dbt deps`, Slim CI `state:modified+` builds on PRs, and production `dbt build` on merge to `main`.',
    prerequisites: ['GitHub repository with dbt project', 'Warehouse credentials stored in GitHub Secrets'],
    outcome: 'Automated PR validation and zero-downtime production dbt deployments.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create `.github/workflows/dbt_ci.yml` for Pull Requests',
        explanation: 'Install dbt, pull the production manifest artifact, and run only modified models + tests.',
        language: 'bash',
        code: `name: dbt CI
on:
  pull_request:
    branches: [main]
jobs:
  dbt-slim-ci:
    runs-on: ubuntu-latest
    env:
      DBT_PASSWORD: \${{ secrets.DBT_PASSWORD }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install dbt-snowflake
      - run: dbt deps
      - run: dbt build --select state:modified+ --state ./prod_artifacts --target ci`,
      },
      {
        stepNumber: 2,
        title: 'Add Production Deployment Job on Merge to `main`',
        explanation: 'Run full `dbt build` and upload `target/manifest.json` for future Slim CI runs.',
        language: 'bash',
        code: `  dbt-prod-deploy:
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pip install dbt-snowflake && dbt deps && dbt build --target prod
      - uses: actions/upload-artifact@v4
        with:
          name: prod-manifest
          path: target/manifest.json`,
      },
      {
        stepNumber: 3,
        title: 'Require the `dbt-slim-ci` Status Check in GitHub',
        explanation: 'Enable branch protection on `main` so broken SQL or failing schema tests cannot be merged.',
        language: 'bash',
        code: `# In GitHub Repo -> Settings -> Branches -> Branch protection rules:
# Require status check: "dbt-slim-ci"`,
      },
    ],
  },
  {
    id: 'dbt-mesh-cross-project-ref',
    platform: 'dbt',
    category: 'Architecture & Mesh',
    difficulty: 'Advanced',
    durationMinutes: 30,
    title: 'Scale Multi-Team Analytics With dbt Mesh & Cross-Project `ref()`',
    summary: 'Split a monolithic dbt repo into domain-owned projects connected by `access: public` model contracts and cross-project `ref()`.',
    prerequisites: ['dbt Cloud Enterprise or dbt-core with `dbt-loom`', 'Two domain dbt projects (`core_finance`, `marketing_analytics`)'],
    outcome: 'Decoupled, contract-enforced multi-project analytics architecture.',
    steps: [
      {
        stepNumber: 1,
        title: 'Expose a Public Model With a Contract in `core_finance`',
        explanation: 'Set `access: public` and `contract.enforced: true` so downstream teams can depend on a stable schema.',
        language: 'bash',
        code: `models:
  - name: fct_revenue_daily
    config:
      access: public
      contract:
        enforced: true
    columns:
      - name: revenue_date
        data_type: date
      - name: net_revenue_usd
        data_type: numeric`,
      },
      {
        stepNumber: 2,
        title: 'Declare the Upstream Dependency in `marketing_analytics`',
        explanation: 'Reference the upstream project in `dependencies.yml` (dbt Cloud Mesh) or `dbt_loom` config.',
        language: 'bash',
        code: `projects:
  - name: core_finance`,
      },
      {
        stepNumber: 3,
        title: 'Query the Upstream Model With Two-Argument `ref()`',
        explanation: 'Pass the upstream project name as the first argument to `ref()`.',
        language: 'sql',
        code: `SELECT
  r.revenue_date,
  r.net_revenue_usd,
  c.ad_spend_usd,
  ROUND(r.net_revenue_usd / NULLIF(c.ad_spend_usd, 0), 2) AS roas
FROM {{ ref('core_finance', 'fct_revenue_daily') }} AS r
JOIN {{ ref('fct_ad_spend_daily') }} AS c
  ON r.revenue_date = c.spend_date`,
      },
    ],
  },
  {
    id: 'dbt-clone-zero-copy-dev',
    platform: 'dbt',
    category: 'DevOps & CI/CD',
    difficulty: 'Intermediate',
    durationMinutes: 15,
    title: 'Create Zero-Copy Dev/PR Environments With `dbt clone`',
    summary: 'Instantly clone production tables into a developer or CI schema using zero-copy warehouse cloning before running `state:modified+`.',
    prerequisites: ['Snowflake, Databricks Unity Catalog, or BigQuery', 'Production `manifest.json`'],
    outcome: 'Instantaneous, zero-storage-cost dev/CI environments seeded with production data.',
    steps: [
      {
        stepNumber: 1,
        title: 'Clone Unmodified Production Models Into Your Target Schema',
        explanation: 'Use `--state` pointing to production artifacts so `dbt clone` creates zero-copy clones of prod tables.',
        language: 'bash',
        code: `dbt clone --state ./prod_artifacts --target dev`,
      },
      {
        stepNumber: 2,
        title: 'Build Only Your Modified Models on Top of the Clones',
        explanation: 'Combine `dbt clone` with `state:modified+` so downstream incremental models read from cloned prod data.',
        language: 'bash',
        code: `dbt build --select state:modified+ --state ./prod_artifacts --target dev`,
      },
      {
        stepNumber: 3,
        title: 'Clone Only a Specific Upstream Subgraph',
        explanation: 'Limit cloning to the models needed for your feature branch to save even more time.',
        language: 'bash',
        code: `dbt clone --select +fct_orders --state ./prod_artifacts --target dev`,
        tip: 'On Snowflake and BigQuery, zero-copy clones incur zero additional storage cost until rows diverge.',
      },
    ],
  },
  {
    id: 'dbt-retry-failed-models',
    platform: 'dbt',
    category: 'DevOps & CI/CD',
    difficulty: 'Beginner',
    durationMinutes: 10,
    title: 'Resume Long Warehouse Runs From Point of Failure With `dbt retry`',
    summary: 'Skip already-succeeded models after a transient warehouse timeout or permission error using `dbt retry`.',
    prerequisites: ['dbt-core 1.6+ or dbt Cloud', 'A failed `run_results.json` in `target/`'],
    outcome: 'Faster incident recovery without re-computing expensive upstream models.',
    steps: [
      {
        stepNumber: 1,
        title: 'Run a Pipeline That Encounters a Mid-Run Failure',
        explanation: 'When `dbt build` fails partway through, dbt writes exact node statuses to `target/run_results.json`.',
        language: 'bash',
        code: `dbt build --target prod`,
      },
      {
        stepNumber: 2,
        title: 'Fix the Issue & Resume With `dbt retry`',
        explanation: 'Execute `dbt retry` to re-run only the failed nodes and any skipped downstream dependents.',
        language: 'bash',
        code: `dbt retry`,
      },
      {
        stepNumber: 3,
        title: 'Point `dbt retry` to a Custom Artifact Path in CI/CD',
        explanation: 'Use `--state` if `run_results.json` was archived outside the default `target/` directory.',
        language: 'bash',
        code: `dbt retry --state ./ci_artifacts --target prod`,
      },
    ],
  },
  {
    id: 'dbt-state-selection-patterns',
    platform: 'dbt',
    category: 'Analytics Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Master dbt Node Selection Syntax (`+model+`, `tag:`, `config.materialized:`)',
    summary: 'Target exact subgraphs of your dbt DAG using graph operators, intersections, exclusions, and config selectors.',
    prerequisites: ['dbt project with multiple models and tags'],
    outcome: 'Precision command execution for faster local development and targeted production jobs.',
    steps: [
      {
        stepNumber: 1,
        title: 'Use Graph Operators (`+` and `@`) for Upstream/Downstream Runs',
        explanation: 'Run a model with its ancestors (`+model`), descendants (`model+`), or both plus tests (`@model`).',
        language: 'bash',
        code: `# Run stg_orders and all downstream models
dbt run --select stg_orders+

# Build fct_orders, its upstream dependencies, and downstream children of those dependencies
dbt build --select @fct_orders`,
      },
      {
        stepNumber: 2,
        title: 'Combine Tags & Materialization Selectors With Intersection',
        explanation: 'Use a comma `,` for set intersection (AND) and space ` ` for union (OR).',
        language: 'bash',
        code: `# Run only incremental models tagged "finance"
dbt run --select tag:finance,config.materialized:incremental`,
      },
      {
        stepNumber: 3,
        title: 'Exclude Slow or Unrelated Models With `--exclude`',
        explanation: 'Run everything in `marts/` except heavy ML feature tables.',
        language: 'bash',
        code: `dbt build --select path:models/marts --exclude tag:heavy_ml`,
        tip: 'Preview what any selector will run without touching your warehouse using `dbt ls --select ...`.',
      },
    ],
  },
  {
    id: 'dbt-semantic-layer-metrics-exports',
    platform: 'dbt',
    category: 'Semantic Layer',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Schedule Pre-Aggregated KPI Exports With dbt Saved Queries',
    summary: 'Define reusable `saved_queries` in MetricFlow and materialize pre-aggregated KPI tables into your warehouse on a schedule.',
    prerequisites: ['dbt project with MetricFlow semantic models configured', 'dbt Cloud or MetricFlow CLI'],
    outcome: 'Consistent, governed KPI tables exported directly to BI tools without duplicating metric SQL.',
    steps: [
      {
        stepNumber: 1,
        title: 'Define a `saved_query` With Exports in `saved_queries.yml`',
        explanation: 'Combine governed metrics, dimensions, and an `exports:` block that writes results as a warehouse table.',
        language: 'sql',
        code: `-- models/marts/metrics/saved_queries.yml
-- saved_queries:
--   - name: weekly_revenue_by_region
--     description: "Pre-aggregated weekly revenue and order count by region"
--     query_params:
--       metrics:
--         - total_revenue
--         - order_count
--       group_by:
--         - "Dimension('customer__region')"
--         - "TimeDimension('metric_time', 'week')"
--       where:
--         - "{{ TimeDimension('metric_time', 'day') }} >= '2026-01-01'"
--     exports:
--       - name: fct_weekly_revenue_by_region
--         config:
--           export_as: table
--           schema: bi_exports`,
      },
      {
        stepNumber: 2,
        title: 'Validate the Saved Query Locally With MetricFlow CLI',
        explanation: 'Preview the generated SQL and returned rows before scheduling the export.',
        language: 'bash',
        code: `mf validate-configs
mf query --saved-query weekly_revenue_by_region --explain`,
      },
      {
        stepNumber: 3,
        title: 'Materialize the Export Table Into Your Warehouse',
        explanation: 'Run `dbt sl export` (or trigger via dbt Cloud job) to populate `bi_exports.fct_weekly_revenue_by_region`.',
        language: 'bash',
        code: `dbt sl export --saved-query weekly_revenue_by_region`,
        tip: 'Use `export_as: view` for low-latency exploration or `export_as: table` for executive dashboards with high concurrency.',
      },
    ],
  },
  {
    id: 'dbt-docs-custom-blocks',
    platform: 'dbt',
    category: 'Documentation',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Write Rich Markdown Model Descriptions With dbt Docs Blocks',
    summary: 'Keep `schema.yml` clean by moving multi-line business definitions, caveats, and formulas into reusable `{% docs %}` markdown files.',
    prerequisites: ['Existing dbt project with models and YAML schema files'],
    outcome: 'Maintainable, rich documentation rendered cleanly in `dbt docs generate` and `dbt docs serve`.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Reusable Docs Block Markdown File',
        explanation: 'Store long-form markdown explanations inside `models/marts/_docs.md` using `{% docs %}` tags.',
        language: 'sql',
        code: `-- models/marts/_docs.md
{% docs fct_orders_overview %}
### Orders Fact Table (\`fct_orders\`)
Contains one row per completed or refunded customer order.

**Business Rules:**
- Excludes internal QA test accounts (\`is_test_account = false\`).
- Net revenue equals \`gross_amount - discount_amount - refunded_amount\`.
- Refreshed hourly via incremental merge.
{% enddocs %}`,
      },
      {
        stepNumber: 2,
        title: 'Reference the Docs Block Inside `schema.yml`',
        explanation: 'Use `{{ doc("fct_orders_overview") }}` in any model or column description.',
        language: 'sql',
        code: `-- models/marts/schema.yml
-- models:
--   - name: fct_orders
--     description: '{{ doc("fct_orders_overview") }}'
--     columns:
--       - name: net_revenue_usd
--         description: '{{ doc("net_revenue_definition") }}'`,
      },
      {
        stepNumber: 3,
        title: 'Compile & Preview the Updated dbt Documentation Site',
        explanation: 'Generate `catalog.json` and `manifest.json` and launch the local docs server.',
        language: 'bash',
        code: `dbt docs generate
dbt docs serve --port 8081`,
        tip: 'Share a single `{% docs %}` block across multiple status or currency columns so definitions never drift between models.',
      },
    ],
  },
  {
    id: 'dbt-elementary-observability',
    platform: 'dbt',
    category: 'Observability',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Monitor Data Anomaly & Test History With Elementary + dbt',
    summary: 'Install the Elementary dbt package to persist test results, detect volume and freshness anomalies, and generate an interactive HTML observability report.',
    prerequisites: ['dbt project connected to Snowflake, BigQuery, Databricks, or Postgres', 'Python 3.9+'],
    outcome: 'Automated historical test tracking, anomaly detection, and shareable data health dashboards.',
    steps: [
      {
        stepNumber: 1,
        title: 'Add `elementary` to `packages.yml` & Configure Its Schema',
        explanation: 'Install the package and route Elementary metadata tables to a dedicated `elementary` schema.',
        language: 'sql',
        code: `-- packages.yml
-- packages:
--   - package: elementary-data/elementary
--     version: 0.16.1

-- dbt_project.yml
-- models:
--   elementary:
--     +schema: elementary`,
      },
      {
        stepNumber: 2,
        title: 'Install Dependencies & Add Volume Anomaly Tests',
        explanation: 'Run `dbt deps`, build Elementary models, and attach `elementary.volume_anomalies` to a critical table.',
        language: 'bash',
        code: `dbt deps
dbt run --select elementary
dbt test --select fct_orders`,
      },
      {
        stepNumber: 3,
        title: 'Generate the Interactive Elementary Observability Report',
        explanation: 'Install `elementary-data` CLI and export a self-contained HTML report with test history and lineage.',
        language: 'bash',
        code: `pip install elementary-data
edr report --file-path ./target/elementary_report.html`,
        tip: 'Run `edr monitor` in CI or a scheduled GitHub Action to send Slack alerts whenever a schema change or volume anomaly is detected.',
      },
    ],
  },
];
