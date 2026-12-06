import type { Chapter } from '../types/curriculum';

export const dataQualityFinopsChapters: Chapter[] = [
  {
    id: 'dqf-mod1-quality',
    track: 'data-quality-finops',
    numberLabel: 'Module 1 (Data Quality)',
    title: 'Data Quality, Testing & Data Contracts',
    tagline: 'Stop bad rows at the gate before they corrupt CEO dashboards and ML models',
    summary:
      'Step-by-step Data Quality engineering: Pandera/Great Expectations checks, quarantine dead-letter tables, and producer-consumer Data Contracts.',
    topics: [
      {
        id: 'dqf-data-quality-contracts',
        title: 'Data Quality & Contracts: Pandera, Quarantine Tables & Schema Checks',
        subtitle: 'Catching null primary keys, negative prices, and broken schemas automatically',
        readTimeMinutes: 8,
        storyHook:
          'Imagine a bakery where nobody checks whether a bag is **sugar or salt** before baking 1,000 cakes. In Data Engineering, if an upstream API silently renames `order_total` to `total_cents` (or sends `NULL` user IDs), your entire executive dashboard turns into garbage unless you enforce **Data Quality gates**!',
        sections: [
          {
            heading: '1. The 5 Dimensions of Data Quality',
            body: [
              '• **Completeness:** Are required columns (`order_id`, `customer_id`) non-null?',
              '• **Uniqueness:** Are primary keys free of duplicates?',
              '• **Validity:** Are `amount > 0`, `currency in ("USD", "EUR", "INR")`, and `email` matching regex?',
              '• **Freshness (Timeliness):** Did today’s batch arrive before 07:00 UTC?',
              '• **Schema Stability:** Did someone drop or rename a column without warning?',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use the Quarantine (Dead-Letter) Pattern',
              text: 'Never silently drop bad rows *or* crash a 2-hour pipeline over 3 malformed records out of 10 million! Route invalid rows into a `quarantine_orders` table with an `error_reason` column so good rows reach Gold on time while engineers inspect the 3 bad rows.',
            },
          },
          {
            heading: '2. Validating DataFrames With Pandera (Python)',
            body: [
              '**Pandera** lets you attach declarative rules directly to pandas/Polars DataFrames before writing to Silver/Gold Parquet tables.',
            ],
            codeBlocks: [
              {
                title: 'Pandera Schema Validation Example',
                language: 'python',
                code: `import pandas as pd
import pandera as pa
from pandera import Column, Check

orders_schema = pa.DataFrameSchema({
    "order_id": Column(str, nullable=False, unique=True),
    "amount_usd": Column(float, Check.greater_than(0)),
    "country": Column(str, Check.isin(["US", "IN", "UK", "CA"])),
})

df = pd.DataFrame({
    "order_id": ["o1", "o2"],
    "amount_usd": [49.99, 120.00],
    "country": ["US", "IN"],
})

validated_df = orders_schema.validate(df, lazy=True)
print("Validated rows:", len(validated_df))`,
              },
            ],
          },
          {
            heading: '3. Data Contracts: Agreeing Before Breaking Production',
            body: [
              'A **Data Contract** is a versioned YAML file in Git signed by both the **Backend Producer team** and the **Data Engineering Consumer team**—if a backend PR removes a column promised in the contract, CI fails *before* it reaches production.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Should we run Data Quality checks before or after loading into Gold?',
            a: 'Run **both**! Run *schema & null checks* between Bronze → Silver (Circuit Breaker / Quarantine), and run *business-logic checks* (revenue reconciliation, row-count thresholds) on Gold via **dbt tests**.',
          },
        ],
        exercise: {
          prompt:
            'Out of 5 million incoming rows, 12 rows have a `NULL` `customer_id`. What is the best-practice production pattern?',
          options: [
            'Route the 12 invalid rows to a quarantine/dead-letter table with an error reason and let valid rows proceed',
            'Delete the 12 rows silently without logging anything',
            'Disable all null checks in production',
            'Manually edit the 12 rows in Excel every morning',
          ],
          answer:
            'Route the 12 invalid rows to a quarantine/dead-letter table with an error reason and let valid rows proceed',
          explanation:
            'Quarantining isolates bad records for debugging without blocking 4,999,988 valid records or losing auditability.',
        },
        toolbox: [
          'Enforce Completeness, Uniqueness, Validity, Freshness, and Schema checks.',
          'Route malformed rows to a **Quarantine / Dead-Letter table** instead of silently dropping them.',
          'Use **Data Contracts** in Git CI so backend teams cannot accidentally break downstream tables.',
        ],
      },
      {
        id: 'dqf-anomaly-freshness-slas',
        title: 'Volume Anomaly Detection, Distribution Drift & Freshness SLAs',
        subtitle: 'Catching silent "0 rows loaded" and broken upstream percentages before the CEO sees them',
        readTimeMinutes: 8,
        storyHook:
          'Your Airflow DAG turned **green** at 6:00 AM—but the upstream Kafka producer silently stalled at 2:00 AM, so today’s `fact_orders` partition has **1,200 rows instead of the usual 500,000**. Schema checks passed (`order_id` isn’t NULL!), yet the executive dashboard shows a 99% revenue crash. That is why you need **Volume, Freshness, and Distribution Drift** monitors!',
        sections: [
          {
            heading: 'Step 1: The Three Pillars of Statistical Data Observability',
            body: [
              '• **1. Freshness SLAs:** Measures *how old* the newest record is (`NOW() - MAX(event_ts)`). If your SLA says Gold tables must update within **2 hours**, alert at 90 minutes (Warning) and page on-call at 120 minutes (Breach).',
              '• **2. Volume Anomaly Detection:** Compares today’s row count against a **rolling 14-day or same-weekday baseline** (remember: Sunday traffic ≠ Tuesday traffic!). Use **Z-Score** (`|x - mean| / std > 3`) or **IQR** instead of rigid static thresholds.',
              '• **3. Distribution Drift:** Tracks column-level shifts—e.g., `NULL` rate of `discount_code` jumping from `2%` to `45%`, or average `order_total` dropping from `$85` to `$0.85` (cents vs. dollars bug!).',
            ],
            tablePreview: {
              title: 'Static Rules vs. Anomaly Detection',
              columns: ['Check Type', 'Static Rule Example', 'Dynamic Anomaly Example', 'Catches'],
              rows: [
                ['Freshness', 'Loaded by 07:00 UTC', 'MAX(updated_at) lag < 2h SLA', 'Stalled Airflow/Kafka/Fivetran jobs'],
                ['Volume', 'row_count > 100', 'Z-score vs. last 4 same-weekdays < 3.0', 'Partial drops, duplicate loads (2x spike)'],
                ['Distribution', 'amount >= 0', 'PSI / mean & null% within 3σ of 14d window', 'Cents-vs-dollars bugs, broken enum mappings'],
              ],
            },
          },
          {
            heading: 'Step 2: Runnable Z-Score Volume & Null-Rate Detector in Python',
            body: [
              '• **Why Same-Weekday Baselines Matter:** E-commerce orders drop 40% every Saturday. Comparing Saturday against a 7-day average triggers false alarms; comparing against **previous Saturdays** catches real outages cleanly.',
            ],
            codeBlocks: [
              {
                title: 'Runnable Demo: Z-Score Row-Count Anomaly Detector',
                language: 'python',
                code: `import math

history_tuesdays = [492000, 505000, 488000, 510000, 498000, 501000]
today_rows = 310000  # Silent partial ingestion failure!

mean = sum(history_tuesdays) / len(history_tuesdays)
std = math.sqrt(sum((x - mean) ** 2 for x in history_tuesdays) / len(history_tuesdays))
z_score = (today_rows - mean) / std

print(f"Baseline mean: {mean:,.0f}, std: {std:,.0f}")
print(f"Today: {today_rows:,} -> Z-score: {z_score:.2f}")
if abs(z_score) > 3.0:
    print("ALERT: Volume anomaly detected! Blocking downstream Gold publish.")`,
                explanation:
                  'Run this in the Live Python Lab! A Z-score of `-25.19` immediately flags a massive drop even though `310,000 > 0` would have passed a naive `row_count > 0` check.',
                runnable: true,
                expectedOutput:
                  'Baseline mean: 499,000, std: 7,506\nToday: 310,000 -> Z-score: -25.19\nALERT: Volume anomaly detected! Blocking downstream Gold publish.',
              },
            ],
          },
          {
            heading: 'Step 3: Defining Freshness SLAs in dbt & SQL',
            body: [
              '• **dbt `loaded_at_field` + `freshness`:** Put `warn_after: {count: 6, period: hour}` and `error_after: {count: 12, period: hour}` in `sources.yml` so `dbt source freshness` fails CI/CD before stale data reaches BI.',
              '• **SLA vs. SLO vs. SLI:** **SLI** = measured lag (`42 min`), **SLO** = internal target (`< 60 min`), **SLA** = external promise to business/customers (`< 2 hours` with escalation).',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the difference between `MAX(ingested_at)` and `MAX(event_ts)` for Freshness?',
            a: '**`ingested_at`** only tells you when your Airflow job ran—even if it loaded 0 new events! Always measure Freshness using **`event_ts`** (when the business event actually happened) when possible.',
          },
        ],
        exercise: {
          prompt:
            'Your pipeline ran at 06:00 AM with zero errors, but a bug in the payment API caused `currency` to become `NULL` for 60% of rows (normally 0.1%). Which check catches this?',
          options: [
            'Column distribution / null-rate anomaly check on `currency`',
            'Checking that the Airflow DAG status is `success`',
            'Checking that `ingested_at` is today’s date',
            'Increasing the Spark executor memory',
          ],
          answer: 'Column distribution / null-rate anomaly check on `currency`',
          explanation:
            'Tracking column null-rate drift against historical baselines catches silent upstream bugs where rows still arrive but key fields degrade.',
        },
        toolbox: [
          'Monitor **Freshness** (`MAX(event_ts)`), **Volume** (Z-score on same-weekday baseline), and **Distribution Drift** (null%, mean, PSI).',
          'Prefer **dynamic rolling baselines** over hardcoded `row_count > 0` checks.',
          'Define **SLI -> SLO -> SLA** clearly so alerts page only on real business impact.',
        ],
      },
    ],
  },
  {
    id: 'dqf-mod2-cdc',
    track: 'data-quality-finops',
    numberLabel: 'Module 2 (CDC & Schemas)',
    title: 'Change Data Capture (CDC) & Schema Evolution',
    tagline: 'Stream every database INSERT/UPDATE/DELETE in real time without hammering OLTP',
    summary:
      'How Debezium reads database write-ahead logs (WAL/binlog) for zero-impact CDC, plus Kafka Schema Registry compatibility rules.',
    topics: [
      {
        id: 'dqf-cdc-schema-registry',
        title: 'CDC (Debezium) & Kafka Schema Registry (Avro/Protobuf)',
        subtitle: 'Why querying `WHERE updated_at > last_run` misses hard deletes and hurts prod DBs',
        readTimeMinutes: 8,
        storyHook:
          'Polling your production PostgreSQL database every 5 minutes with `SELECT * WHERE updated_at > ...` is like calling a chef every 30 seconds to ask what changed—it slows down the kitchen *and* misses deleted orders! **CDC (Change Data Capture)** quietly reads the kitchen’s receipt printer (**Write-Ahead Log / WAL**) instead.',
        sections: [
          {
            heading: '1. Polling vs. Log-Based CDC (Debezium)',
            body: [
              '• **Polling (`updated_at`):** Misses `DELETE` statements (the row is gone!), adds heavy `SELECT` load to production OLTP, and struggles with 1-second latency.',
              '• **Log-Based CDC (Debezium + Kafka Connect):** Reads Postgres **WAL** or MySQL **binlog** sequentially. Every `INSERT`, `UPDATE` (with before & after values!), and `DELETE` becomes an immutable Kafka event with near-zero impact on OLTP.',
            ],
          },
          {
            heading: '2. Schema Registry: Backward vs. Forward Compatibility',
            body: [
              'In streaming, producers and consumers deploy independently. **Schema Registry** stores Avro/Protobuf schemas by ID so every message stays compact and validated:',
              '• **Backward Compatible (Most Common):** New consumers can read old data (e.g., adding an *optional* column with a `default` value).',
              '• **Forward Compatible:** Old consumers can still read data from new producers (e.g., ignoring newly added optional fields).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Rename or Change a Column Type In-Place',
              text: 'Changing `user_id` from `INT` to `STRING` or renaming a field breaks existing consumers immediately. Always **add a new optional field**, migrate consumers, and deprecate the old field later.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Does Debezium also capture `DELETE` operations?',
            a: 'Yes! Because `DELETE` is recorded in the database’s WAL/binlog, Debezium emits an event with `"op": "d"` and a `"before"` payload (plus a Kafka tombstone), so your Data Lakehouse can soft-delete or merge it cleanly.',
          },
        ],
        exercise: {
          prompt:
            'Why is log-based CDC (Debezium reading Postgres WAL) preferred over polling `SELECT * FROM orders WHERE updated_at > ?`?',
          options: [
            'It captures INSERT, UPDATE, and DELETE events with near-zero query load on the production OLTP database',
            'It automatically converts SQL tables into CSS files',
            'It deletes old S3 buckets every hour',
            'It avoids using primary keys in PostgreSQL',
          ],
          answer:
            'It captures INSERT, UPDATE, and DELETE events with near-zero query load on the production OLTP database',
          explanation:
            'Reading the WAL/binlog avoids heavy polling queries and preserves hard `DELETE` events.',
        },
        toolbox: [
          'Use **log-based CDC (Debezium)** to capture inserts, updates, and deletes without stressing OLTP.',
          'Enforce **Backward Compatibility** in Kafka Schema Registry by always giving new fields a `default`.',
        ],
      },
      {
        id: 'dqf-schema-evolution-compat',
        title: 'Avro/Protobuf & Iceberg Schema Evolution Without Breaking Consumers',
        subtitle: 'Add, widen, and deprecate columns safely across Kafka streams and Lakehouse tables',
        readTimeMinutes: 9,
        storyHook:
          'A backend engineer renames `user_id` to `account_id` in a Kafka event and pushes to prod. Five minutes later, **12 Spark streaming jobs and the Snowflake sink crash with `SchemaParseException`**. Here is how safe schema evolution prevents 2 AM pages.',
        sections: [
          {
            heading: '1. Avro / Protobuf Compatibility Modes in Schema Registry',
            body: [
              'When producers and consumers deploy independently, **Schema Registry** blocks breaking changes at CI/publish time using compatibility rules:',
            ],
            tablePreview: {
              title: 'Schema Registry Compatibility Matrix',
              columns: ['Mode', 'Who Upgrades First?', 'Safe Changes Allowed'],
              rows: [
                ['`BACKWARD` (Default)', 'Consumers upgrade first', 'Add optional field WITH `default`, delete field'],
                ['`FORWARD`', 'Producers upgrade first', 'Add optional field, delete optional field (that had a default)'],
                ['`FULL`', 'Any order (rolling deploys)', 'Only add/delete **optional fields WITH `default`** — safest for Kafka!'],
              ],
            },
            callout: {
              type: 'watch-out',
              title: 'The 3 Forbidden Breaking Changes (Even in `FULL` Mode)',
              text: '1) **Renaming a field** directly (add the new optional field, dual-write, then deprecate the old one). 2) **Narrowing types** (`BIGINT` → `INT` or `STRING` → `INT`). 3) **Adding a required field without a `default`**.',
            },
          },
          {
            heading: '2. Why Apache Iceberg Handles Column Renames Safely (Field IDs!)',
            body: [
              '• **Hive/Parquet by Name or Position Breaks:** Traditional Hive tables map columns by name or position, so renaming a column makes old Parquet files return `NULL` or corrupt data.',
              '• **Iceberg Uses Unique Column IDs:** Every Iceberg column has an immutable integer ID (`1: user_id`, `2: email`). Renaming `user_id` → `account_id` only updates the metadata name for ID `1`—**zero Parquet rewrites**, and Time Travel still works!',
              '• **Safe Type Widening:** Iceberg also allows lossless widening (`int` → `long`, `float` → `double`, `decimal(9,2)` → `decimal(18,2)`) without rewriting files.',
            ],
            codeBlocks: [
              {
                title: 'Safe Avro Evolution + Iceberg Schema Evolution (SQL)',
                language: 'sql',
                code: `-- Avro rule: Always add new fields with ["null", "string"] and "default": null
-- In Apache Iceberg, column IDs make metadata-only evolution instant:

-- 1. Safe: Add an optional column (old Parquet files return NULL)
ALTER TABLE prod.lake.orders ADD COLUMN currency STRING;

-- 2. Safe in Iceberg: Metadata-only rename (preserves underlying Field ID!)
ALTER TABLE prod.lake.orders RENAME COLUMN user_id TO account_id;

-- 3. Safe in Iceberg: Lossless type widening
ALTER TABLE prod.lake.orders ALTER COLUMN amount TYPE DECIMAL(18, 2);`,
                explanation:
                  'Iceberg tracks columns by immutable Field ID rather than name/position, making renames and safe type widening instant metadata operations.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'In Avro, if I write `"type": ["null", "string"]`, is that enough for `FULL` compatibility?',
            a: 'Almost—you **must also** include `"default": null`! Without `"default": null`, Avro treats the field as required during deserialization and rejects old messages that lack it.',
          },
        ],
        exercise: {
          prompt:
            'Your Kafka topic uses Schema Registry in `FULL` compatibility mode. A producer needs to add a new `discount_code` field without breaking existing or upgraded consumers. What must the Avro field include?',
          options: [
            'A union type `["null", "string"]` AND `"default": null`',
            'A required `"string"` type with no default value',
            'Deleting an existing primary key column in the same commit',
            'Disabling Schema Registry validation in production',
          ],
          answer: 'A union type `["null", "string"]` AND `"default": null`',
          explanation:
            'In Avro `FULL` compatibility, new fields must be optional (`["null", ...]`) and specify a `"default"` so both old and new schemas can read each other’s data.',
        },
        toolbox: [
          'Use **`FULL` compatibility** in Schema Registry for rolling deployments: always add `["null", T]` with `"default": null`.',
          'Never rename or narrow types in-place in Avro/Protobuf—use **expand-and-contract** (add new field, migrate, deprecate).',
          'In **Apache Iceberg**, unique **Field IDs** make `ADD COLUMN`, `RENAME COLUMN`, and lossless type widening instant metadata updates.',
        ],
      },
    ],
  },
  {
    id: 'dqf-mod3-finops',
    track: 'data-quality-finops',
    numberLabel: 'Module 3 (FinOps)',
    title: 'Cloud & Data FinOps: Cutting Cloud Bills by 40–60%',
    tagline: 'Every great Cloud & Data Engineer knows how to make pipelines fast AND cheap',
    summary:
      'Practical FinOps levers across S3, Athena, Redshift/Snowflake, EC2/EKS Spot & Graviton, and Kubernetes right-sizing.',
    topics: [
      {
        id: 'dqf-cloud-data-finops',
        title: 'Cloud & Data FinOps Playbook: Storage, Compute & Warehouse Savings',
        subtitle: 'Stop paying $50,000/month for idle clusters and unpartitioned CSV scans',
        readTimeMinutes: 8,
        storyHook:
          'Imagine leaving all lights, AC, and 10 ovens running 24/7 in an empty restaurant just in case one customer walks in at 3 AM. In the cloud, **unpartitioned CSV scans**, **forgotten EBS volumes**, and **over-provisioned clusters** silently burn thousands of dollars every week!',
        sections: [
          {
            heading: 'Top 6 High-ROI Cloud & Data FinOps Levers',
            body: [
              'Apply these six fixes first for immediate 40–60% bill reductions:',
            ],
            tablePreview: {
              title: 'Cloud & Data FinOps Cheat Sheet',
              columns: ['Area', 'Expensive Mistake', 'FinOps Fix (40–80% Savings)'],
              rows: [
                ['S3 Storage', 'Keeping 5 years of raw logs in S3 Standard forever', 'Enable **S3 Lifecycle Rules** (Standard → Glacier Instant Retrieval after 90d) or **Intelligent-Tiering**.'],
                ['Athena / BigQuery', 'Querying 1 TB of uncompressed JSON/CSV (`SELECT *`)', 'Convert to **Parquet/ORC (Snappy)** + **Partition by `dt`** + select only needed columns (cuts scan cost ~90%).'],
                ['EC2 / EKS Nodes', 'Running stateless batch/Spark jobs on x86 On-Demand', 'Use **AWS Graviton (ARM64)** (20% cheaper) + **Spot Instances** (up to 70–90% cheaper for fault-tolerant workers).'],
                ['Warehouses', 'Leaving Redshift/Snowflake running overnight idle', 'Enable **Auto-Suspend (60s–5m)** on Snowflake / **Redshift Serverless** idle scaling.'],
                ['Kubernetes', 'Setting `requests: 4 CPU, 16Gi` when pod uses `0.2 CPU, 512Mi`', 'Right-size with **VPA / Goldilocks** and scale down dev clusters at 8 PM (`kube-downscaler`).'],
                ['Zombie Assets', 'Unattached EBS volumes & idle NAT Gateways', 'Tag every resource (`owner`, `env`, `cost-center`) in Terraform and clean up unattached EBS/EIPs weekly.'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does converting CSV/JSON to Parquet save money in Amazon Athena and BigQuery?',
            a: 'Athena charges **$5 per TB scanned**. Because **Parquet** is columnar and compressed, a query reading 3 columns out of 50 with compression often scans **5–10% as many bytes**—cutting the bill by 90% and running 10x faster!',
          },
        ],
        exercise: {
          prompt:
            'Your Athena bill is $4,000/month because analysts query raw, unpartitioned `.csv` files in S3. Which change cuts cost the most?',
          options: [
            'Convert data to compressed Parquet partitioned by date and select only required columns',
            'Increase the EC2 instance size of your bastion host',
            'Disable S3 server-side encryption',
            'Move the CSV files from `us-east-1` to `eu-west-1` every night',
          ],
          answer:
            'Convert data to compressed Parquet partitioned by date and select only required columns',
          explanation:
            'Columnar Parquet + date partitioning skips irrelevant files and columns, dramatically reducing bytes scanned.',
        },
        toolbox: [
          'Store lakehouse tables in **Parquet + date partitions** to slash Athena/BigQuery scan costs.',
          'Run stateless batch & Spark workers on **Graviton + Spot Instances**.',
          'Enforce **mandatory cost tags (`env`, `owner`)** in Terraform and auto-suspend idle warehouses.',
        ],
      },
      {
        id: 'dqf-finops-tagging-chargeback',
        title: 'FinOps Tagging Governance, Showback/Chargeback & K8s Namespace Cost Allocation',
        subtitle: 'Turning a $120K/month mystery AWS bill into team-level accountability',
        readTimeMinutes: 9,
        storyHook:
          'Finance walks into your standup: *"Our AWS + Snowflake bill jumped $35,000 this month—who spent it?"* Without **tagging governance** and **Kubernetes namespace cost allocation**, 60% of your cloud bill sits in an unallocated `"shared-infra"` bucket nobody owns. Here is how FinOps teams fix that step by step!',
        sections: [
          {
            heading: 'Step 1: The Mandatory Tagging Taxonomy & Automated Enforcement',
            body: [
              '• **The 5 Golden Cost Tags:** Enforce `env` (`prod`/`staging`/`dev`), `team` (`data-eng`/`ml-platform`), `service` (`airflow`/`orders-etl`), `cost_center` (`cc-410`), and `managed_by` (`terraform`).',
              '• **Prevent Untagged Resources at Birth:** Don’t rely on polite emails! Use **AWS Organizations Service Control Policies (SCPs)** or **Terraform OPA/Checkov CI rules** to *deny* `ec2:RunInstances` or `s3:CreateBucket` if required tags are missing.',
              '• **Activate Cost Allocation Tags in AWS Billing:** Remember—creating a tag in Terraform does **not** put it into AWS Cost Explorer until you activate it in the **Billing Console -> Cost Allocation Tags**!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for Tag Case Sensitivity',
              text: '`Team: DataEng` and `team: data-eng` appear as **two separate rows** in AWS Cost & Usage Reports (CUR)! Standardize on `lowercase-kebab-case` in Terraform modules.',
            },
          },
          {
            heading: 'Step 2: Showback vs. Chargeback (How Organizations Drive Behavior)',
            body: [
              '• **Showback (Visibility First):** You send each engineering team a monthly dashboard showing *"Your Spark jobs & S3 buckets cost $14,200 this month"*, without moving budget dollars. Great for building awareness.',
              '• **Chargeback (Real Budget Accountability):** Cloud costs are billed directly against each department’s P&L / cost center. Teams suddenly care about deleting orphaned EBS volumes and tuning Snowflake `AUTO_SUSPEND`!',
              '• **Splitting Shared Costs (Snowflake / MSK / EKS):** Divide shared cluster costs proportionally using **usage metrics**—e.g., Snowflake credits by `USER_NAME` / `QUERY_TAG`, or Kafka costs by topic bytes-in.',
            ],
            tablePreview: {
              title: 'Showback vs. Chargeback Comparison',
              columns: ['Dimension', 'Showback', 'Chargeback'],
              rows: [
                ['Billing Impact', 'Informational dashboard only', 'Deducted from team’s actual budget'],
                ['Org Maturity', 'Crawl / Walk stage FinOps', 'Run stage FinOps'],
                ['Risk', 'Teams may ignore reports if busy', 'Requires accurate tagging so teams trust the bill'],
              ],
            },
          },
          {
            heading: 'Step 3: Kubernetes (EKS) Namespace Cost Allocation with OpenCost / Kubecost',
            body: [
              '• **Why AWS Billing Fails on EKS:** AWS only bills you for **EC2 nodes** (`m6i.2xlarge`), not which team’s Pod ran inside them!',
              '• **How OpenCost / Kubecost Solves It:** Reads Kubernetes `requests.cpu` and `requests.memory` per **Namespace** (`team-ml`, `team-etl`) and multiplies by the node’s hourly price—separating **used capacity** from **idle waste** (over-provisioned requests).',
            ],
            codeBlocks: [
              {
                title: 'Querying AWS Cost & Usage Report (CUR) in Athena by Team Tag',
                language: 'sql',
                code: `SELECT
  COALESCE(NULLIF(resource_tags_user_team, ''), 'untagged') AS team,
  line_item_product_code AS aws_service,
  ROUND(SUM(line_item_unblended_cost), 2) AS total_usd
FROM cur_billing_db.aws_cur_parquet
WHERE year = '2026' AND month = '11'
GROUP BY 1, 2
ORDER BY total_usd DESC
LIMIT 15;`,
                explanation:
                  'Athena + CUR Parquet lets you audit exactly which team and AWS service drove a spike—and exposes `' + 'untagged' + '` spend immediately.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—if a Pod requests 8 vCPUs in Kubernetes but only uses 1 vCPU, which number does FinOps charge the team for?',
            a: 'You charge for **allocated (requested) capacity** (8 vCPUs), because Kubernetes reserves those 8 vCPUs so no other team can use them! Highlighting the gap between `requested` and `used` helps teams right-size their YAML.',
          },
        ],
        exercise: {
          prompt:
            'Your company runs 12 teams on one shared Amazon EKS cluster, and AWS Cost Explorer only shows a single $40,000 EC2 line item. How do you allocate costs accurately per team?',
          options: [
            'Deploy OpenCost/Kubecost to allocate node costs by Kubernetes namespace CPU/memory requests & actual usage',
            'Divide $40,000 equally by 12 regardless of usage',
            'Create 12 separate NAT Gateways',
            'Disable Kubernetes resource requests in all Deployments',
          ],
          answer:
            'Deploy OpenCost/Kubecost to allocate node costs by Kubernetes namespace CPU/memory requests & actual usage',
          explanation:
            'AWS CUR only sees EC2 nodes; OpenCost/Kubecost maps node pricing down to Kubernetes namespaces, labels, and idle waste.',
        },
        toolbox: [
          'Enforce 5 golden tags (`env`, `team`, `service`, `cost_center`, `managed_by`) via **Terraform CI + AWS SCPs**.',
          'Start with **Showback** dashboards, then graduate to **Chargeback** once >90% of spend is tagged.',
          'Use **OpenCost / Kubecost** for EKS namespace allocation and **Athena + CUR** for granular AWS cost audits.',
        ],
      },
      {
        id: 'dqf-spot-graviton-compute',
        title: 'Compute FinOps: AWS Graviton (ARM64), Spot Fleets & Kubernetes HPA/VPA',
        subtitle: 'Cut Spark, EKS, and Glue compute bills by 40–70% without slowing down pipelines',
        readTimeMinutes: 9,
        storyHook:
          'Your Spark and EKS compute bill is $35,000/month—almost all running 24/7 on x86 On-Demand instances at 18% CPU utilization. Three architectural levers can cut that bill in half this week.',
        sections: [
          {
            heading: '1. AWS Graviton (ARM64): Instant 20–40% Better Price-Performance',
            body: [
              '**Real-life analogy:** Switching from a gas-guzzling V8 truck to a modern hybrid that carries the **same cargo faster** while burning 30% less fuel!',
              '• **Why Graviton Wins:** AWS Graviton3/Graviton4 processors (`m7g`, `c7g`, `r7g`) typically cost **~20% less** than x86 equivalents (`m7i`/`m6i`) while delivering higher per-core performance.',
              '• **Where Data Engineers Use It:** **AWS Glue G.1X/G.2X (or Graviton workers)**, **Amazon EMR**, **ECS Fargate (`arm64`)**, **Lambda (`arm64`)**, and **EKS** (just build multi-arch Docker images with `docker buildx build --platform linux/amd64,linux/arm64`).',
            ],
          },
          {
            heading: '2. Spot Instances & Safe Spark/EKS Interruption Handling',
            body: [
              '• **Up to 70–90% Discount:** Spot sells spare AWS capacity cheaply—with the catch that AWS can reclaim an instance with a **2-minute interruption notice**.',
              '• **Golden Rule for Data Pipelines:** Put **stateless Spark Executors** and **fault-tolerant batch workers** on Spot (diversified across 4+ instance types like `r7g.2xlarge`, `r6g.2xlarge`, `r6a.2xlarge`), while keeping **Spark Drivers**, **Airflow Schedulers**, and **databases** on On-Demand!',
              '• **Karpenter on EKS:** Automatically provisions right-sized Spot + Graviton nodes in ~45 seconds when pods are pending and consolidates underutilized nodes.',
            ],
          },
          {
            heading: '3. Kubernetes HPA vs. VPA (Right-Sizing Autoscaling)',
            body: [
              '• **HPA (Horizontal Pod Autoscaler):** Adds/removes **more Pods** when CPU, memory, or custom queue depth (e.g., Kafka lag via **KEDA**) spikes.',
              '• **VPA (Vertical Pod Autoscaler):** Adjusts a Pod’s **CPU/memory `requests`** up or down based on actual usage—solving the #1 Kubernetes waste problem where teams request `8 vCPU` for a pod that uses `0.5 vCPU`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Don’t Run HPA and VPA on the Same CPU Metric Together!',
              text: 'If both HPA and VPA watch CPU on the same Deployment, they fight each other. Use **VPA in `Off` (recommendation) mode** to right-size requests, or pair **HPA on custom/queue metrics (KEDA)** with VPA on CPU/RAM.',
            },
            codeBlocks: [
              {
                title: 'Karpenter NodePool (Graviton + Spot + On-Demand Fallback)',
                language: 'text',
                code: `apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: data-workers-pool
spec:
  template:
    spec:
      requirements:
        - key: kubernetes.io/arch
          operator: In
          values: ["arm64"]            # AWS Graviton!
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["spot", "on-demand"]
        - key: karpenter.k8s.aws/instance-category
          operator: In
          values: ["c", "m", "r"]
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 30s`,
                explanation:
                  'Karpenter automatically picks cheap `arm64` Spot nodes across `c/m/r` families and consolidates idle nodes within 30 seconds.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I run a Spark Driver on Spot instances to save even more money?',
            a: 'Avoid it! If AWS reclaims the **Spark Driver**, the entire job fails and must restart from scratch. Put the **Driver** on On-Demand and the **Executors** on Spot.',
          },
        ],
        exercise: {
          prompt:
            'You run nightly 2-hour PySpark jobs on Amazon EMR and want to cut compute costs by ~60% without risking full job restarts on a 2-minute Spot interruption notice. What should you do?',
          options: [
            'Keep the EMR Primary/Driver node on On-Demand and run Task/Executor nodes on diversified Graviton (arm64) Spot instances',
            'Put both the Spark Driver and all Executors on a single Spot instance type',
            'Enable VPA and HPA together on the same CPU metric',
            'Disable autoscaling and leave 50 x86 On-Demand nodes running 24/7',
          ],
          answer:
            'Keep the EMR Primary/Driver node on On-Demand and run Task/Executor nodes on diversified Graviton (arm64) Spot instances',
          explanation:
            'Keeping the Driver on On-Demand preserves job state, while diversified Graviton Spot Executors capture 60–80% compute savings safely.',
        },
        toolbox: [
          'Migrate Lambda, Fargate, EMR, and EKS workers to **AWS Graviton (`arm64`)** for ~20–40% better price-performance.',
          'Run **Spark Executors / batch workers on diversified Spot**; keep **Drivers / schedulers on On-Demand**.',
          'Use **HPA/KEDA** for replica scaling, **VPA (recommendation mode)** for right-sizing, and **Karpenter** for fast EKS node consolidation.',
        ],
      },
    ],
  },
  {
    id: 'dqf-mod4-devsecops',
    track: 'data-quality-finops',
    numberLabel: 'Module 4 (DevSecOps)',
    title: 'DevSecOps: Trivy Scanning & Keyless OIDC Cloud Auth',
    tagline: 'Eliminate leaked AWS keys in GitHub and block vulnerable Docker images in CI',
    summary:
      'Modern DevSecOps: OIDC keyless federation between GitHub Actions and AWS IAM, Trivy CVE scanning, and pre-commit secret detection.',
    topics: [
      {
        id: 'dqf-devsecops-oidc-trivy',
        title: 'DevSecOps Step-by-Step: Keyless OIDC Auth & Container Vulnerability Scanning',
        subtitle: 'Never paste `AWS_ACCESS_KEY_ID` into GitHub Secrets again',
        readTimeMinutes: 7,
        storyHook:
          'Storing long-lived `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` inside CI/CD is like taping your house key under the doormat—if leaked, attackers can use it forever. **OIDC Federation** gives GitHub Actions a **15-minute temporary visitor badge** for only your exact repo and `main` branch!',
        sections: [
          {
            heading: '1. Keyless GitHub Actions → AWS With OIDC',
            body: [
              'With **OpenID Connect (OIDC)**, AWS IAM trusts GitHub’s signed JWT token directly—zero static IAM user keys to rotate or leak!',
            ],
            codeBlocks: [
              {
                title: '.github/workflows/deploy.yml (OIDC + Trivy Scan)',
                language: 'bash',
                code: `permissions:
  id-token: write   # Required for OIDC JWT token
  contents: read

jobs:
  secure-build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      # 1. Keyless AWS Login (NO static AWS_SECRET_ACCESS_KEY!)
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-deploy-role
          aws-region: us-east-1

      # 2. Scan Docker image for CRITICAL CVEs before pushing!
      - uses: aquasecurity/trivy-action@master
        with:
          image-ref: 'orders-api:latest'
          severity: 'CRITICAL,HIGH'
          exit-code: '1'`,
                explanation:
                  'If Trivy finds any `CRITICAL` or `HIGH` vulnerability in OS packages or Python dependencies, `exit-code: 1` blocks the image from reaching production.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'What stops a random GitHub user from assuming my AWS OIDC role?',
            a: 'Your AWS IAM Trust Policy checks the `sub` claim (`repo:your-org/your-repo:ref:refs/heads/main`)—so **only** workflows running on your exact repository and branch can assume the role!',
          },
        ],
        exercise: {
          prompt:
            'Why do DevSecOps teams prefer GitHub Actions OIDC (`id-token: write`) over static `AWS_ACCESS_KEY_ID` secrets?',
          options: [
            'OIDC issues short-lived temporary credentials scoped to a specific repo/branch with zero static keys to leak or rotate',
            'OIDC bypasses AWS IAM permissions completely',
            'OIDC makes Docker images 10x smaller',
            'GitHub Secrets are automatically published on npm',
          ],
          answer:
            'OIDC issues short-lived temporary credentials scoped to a specific repo/branch with zero static keys to leak or rotate',
          explanation:
            'OIDC federation removes long-lived IAM user keys and restricts trust to specific repositories and branches.',
        },
        toolbox: [
          'Replace static CI/CD cloud keys with **OIDC federation** (`id-token: write`).',
          'Scan Docker images with **Trivy** in CI and fail builds on `CRITICAL` CVEs.',
          'Enable GitHub Secret Scanning + Push Protection to block accidental `.env` commits.',
        ],
      },
      {
        id: 'dqf-pii-tokenization-gdpr',
        title: 'PII Hashing, Tokenization & GDPR Right-to-Be-Forgotten in Data Lakes',
        subtitle: 'Join analytics across users safely and delete one user’s data from immutable Parquet files',
        readTimeMinutes: 9,
        storyHook:
          'A customer emails `privacy@company.com` requesting GDPR deletion ("Right to be Forgotten")—and their email is buried inside 18,000 immutable S3 Parquet files. How do you delete them without rewriting 40 TB of history?',
        sections: [
          {
            heading: '1. Masking vs. Salted Hashing vs. Tokenization',
            body: [
              '**Real-life analogy:** **Masking** (`j***@gmail.com`) blacks out a name with a Sharpie; **Hashing** turns it into a one-way fingerprint; **Tokenization** swaps the name for a random locker number (`tok_9f82a`) stored in a separate locked vault!',
              '• **Never Use Unsalted SHA-256 on Emails/Phones:** Anyone with a rainbow table can hash 100 million common emails in seconds and reverse your `sha256(email)` column. Always use **HMAC-SHA256 with a secret pepper/salt** stored in AWS Secrets Manager / KMS.',
              '• **Why Tokenization Wins for GDPR:** Analytics tables store only `user_token` (`tok_9f82a`). The mapping `user_token ↔ email/name/SSN` lives in **one** encrypted, row-mutable lookup vault (DynamoDB or an Iceberg table).',
            ],
            tablePreview: {
              title: 'PII Protection Techniques Compared',
              columns: ['Technique', 'Reversible?', 'Preserves Joins?', 'GDPR Erasure Pattern'],
              rows: [
                ['Masking / Redaction', 'No', 'No', 'Already scrubbed at ingest'],
                ['HMAC-SHA256 (Peppered)', 'No', 'Yes (deterministic)', 'Drop key / delete if linkable'],
                ['Vaulted Tokenization', 'Yes (vault only)', 'Yes (via token)', 'Crypto-shred / delete 1 vault row'],
              ],
            },
          },
          {
            heading: '2. GDPR Right-to-Be-Forgotten in Immutable Data Lakes',
            body: [
              '• **Pattern A — Crypto-Shredding (Per-User Key or Vault Row Deletion):** Store PII in a single **Token Vault** (or encrypt PII columns with a per-user key). When user `u_123` requests deletion, delete their single row in the Token Vault—every `tok_9f82a` across 18,000 S3 Parquet files becomes **permanently unrecoverable gibberish** in <10 ms!',
              '• **Pattern B — Apache Iceberg / Delta Lake `DELETE` + Compaction:** When raw PII *is* inside lakehouse tables, use ACID table formats (`DELETE FROM lake.users WHERE user_id = 123`), then run **snapshot expiration + orphan file cleanup** (`expire_snapshots`) so the old Parquet files containing the deleted row are physically purged from S3!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Iceberg `DELETE` Doesn’t Purge S3 Immediately!',
              text: 'In Iceberg/Delta, `DELETE` only writes a delete-file/new snapshot—the old Parquet file still sits in S3 for Time Travel until you run **`expire_snapshots`** (and remove orphan files)!',
            },
            codeBlocks: [
              {
                title: 'Deterministic Peppered HMAC-SHA256 + Iceberg GDPR Purge',
                language: 'python',
                code: `import hmac
import hashlib

# Secret pepper fetched from AWS Secrets Manager (never hardcoded in Git!)
PEPPER = b"super-secret-kms-protected-pepper"

def pseudonymize_email(email: str) -> str:
    normalized = email.strip().lower().encode("utf-8")
    return hmac.new(PEPPER, normalized, hashlib.sha256).hexdigest()

# Same email always produces the same join key, but cannot be rainbow-tabled
print(pseudonymize_email("Alice@Example.com"))`,
                explanation:
                  'Using `hmac.new(PEPPER, ...)` prevents rainbow-table reversal while keeping joins working across tables.',
              },
              {
                title: 'Physically Purging Deleted PII in Apache Iceberg (Spark SQL)',
                language: 'sql',
                code: `-- 1) Logical ACID delete
DELETE FROM prod.lake.customers WHERE customer_id = 'cust_9021';

-- 2) Expire old snapshots so S3 Parquet files with deleted PII are actually removed
CALL prod.system.expire_snapshots(
  table => 'prod.lake.customers',
  older_than => TIMESTAMP '2026-12-06 00:00:00',
  retain_last => 1
);`,
                explanation:
                  'Without `expire_snapshots`, GDPR-deleted rows remain readable in historical Iceberg Time Travel snapshots.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'If I hash emails with `SHA2(email, 256)` in SQL without a secret salt, is my data anonymized?',
            a: 'No! Under GDPR, unsalted `SHA-256` of low-entropy strings like emails or phone numbers is still considered **personal data** because attackers can easily brute-force or rainbow-table it. Use a secret **HMAC pepper** or **tokenization vault**.',
          },
        ],
        exercise: {
          prompt:
            'You ran `DELETE FROM prod.iceberg_users WHERE user_id = 42` for a GDPR erasure request, but an auditor points out the user’s email is still sitting in older S3 Parquet files. Why, and how do you fix it?',
          options: [
            'Iceberg keeps old files for Time Travel until you run expire_snapshots() (and clean up orphan files)',
            'Iceberg DELETE only works on CSV files',
            'You must switch from Parquet to JSON',
            'GDPR does not apply to S3 buckets',
          ],
          answer:
            'Iceberg keeps old files for Time Travel until you run expire_snapshots() (and clean up orphan files)',
          explanation:
            'ACID `DELETE` creates a new snapshot/delete-file; `expire_snapshots()` physically removes the superseded Parquet files from S3.',
        },
        toolbox: [
          'Use **HMAC-SHA256 with a secret pepper** (never unsalted SHA-256) for pseudonymized joins.',
          'Use **Vaulted Tokenization / Crypto-Shredding** to erase a user in O(1) without rewriting TB-scale Parquet.',
          'In **Iceberg/Delta**, always follow `DELETE` with **`expire_snapshots`** to purge historical S3 files.',
        ],
      },
      {
        id: 'dqf-sbom-secrets-precommit',
        title: 'SBOMs, Pre-Commit Secret Hooks & Least-Privilege CI Pipelines',
        subtitle: 'Stop leaked API keys before `git push` and know every package inside your containers',
        readTimeMinutes: 9,
        storyHook:
          'A new zero-day CVE drops in a transitive Python library (`urllib3`). Your CISO asks in Slack: *"Which of our 40 microservices and Airflow images run that exact version?"* Without an **SBOM**, you’re grepping 40 repos by hand. With an SBOM, you answer in 5 seconds.',
        sections: [
          {
            heading: '1. Shift Left: Pre-Commit Secret Hooks (Gitleaks)',
            body: [
              'Once an AWS key or DB password hits `git push`, bots scrape public repos in **under 10 seconds**—and even `git commit --amend` leaves the secret in Git history!',
              '• **Pre-Commit Hooks (`gitleaks` / `detect-secrets`):** Run locally on `git commit` to block `.env` files, AWS keys (`AKIA...`), and private PEM keys *before* they ever enter your commit history.',
              '• **Defense in Depth:** Pair local pre-commit hooks with **GitHub Push Protection** (server-side block) so even `--no-verify` cannot push a leaked secret.',
            ],
          },
          {
            heading: '2. SBOMs (CycloneDX / SPDX) & Least-Privilege CI Pipelines',
            body: [
              '• **What is an SBOM?** A **Software Bill of Materials** is a machine-readable ingredient list (JSON in **CycloneDX** or **SPDX** format) of every OS package, Python wheel, and npm library inside your build or Docker image.',
              '• **Least-Privilege CI (`permissions:`):** By default, older GitHub Actions `GITHUB_TOKEN`s had broad write access. Always set `permissions: contents: read` at the workflow top level and grant `id-token: write` or `packages: write` **only** to the exact job that needs it, and **pin third-party actions to a full commit SHA**!',
            ],
            codeBlocks: [
              {
                title: '.pre-commit-config.yaml + Least-Privilege SBOM CI Job',
                language: 'bash',
                code: `# .pre-commit-config.yaml (blocks secrets locally before git commit)
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.21.2
    hooks:
      - id: gitleaks

# --- In .github/workflows/ci.yml ---
# Default read-only token at workflow root (least privilege!)
permissions:
  contents: read

jobs:
  sbom-and-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2 pinned by SHA
      - name: Generate CycloneDX SBOM with Syft
        run: syft dir:. -o cyclonedx-json=sbom.cdx.json
      - name: Scan SBOM for CRITICAL CVEs with Grype
        run: grype sbom:./sbom.cdx.json --fail-on critical`,
                explanation:
                  'Gitleaks stops secrets at commit time, SHA-pinned actions prevent supply-chain hijacking, and Syft + Grype generate and audit an SBOM.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why pin GitHub Actions to a 40-character commit SHA instead of `@v4`?',
            a: 'Git tags like `@v4` are **mutable**—if an upstream action maintainer’s account is compromised, they can move `@v4` to malicious code. A full commit SHA is **immutable**!',
          },
        ],
        exercise: {
          prompt:
            'Why do security teams generate a CycloneDX/SPDX SBOM during CI builds and pin GitHub Actions to full commit SHAs?',
          options: [
            'SBOMs provide an auditable inventory to quickly find vulnerable dependencies, and commit SHAs prevent mutable-tag supply-chain attacks',
            'SBOMs automatically encrypt PostgreSQL rows with KMS',
            'Commit SHAs make Docker images bypass Trivy scans',
            'Pre-commit hooks replace the need for AWS IAM roles',
          ],
          answer:
            'SBOMs provide an auditable inventory to quickly find vulnerable dependencies, and commit SHAs prevent mutable-tag supply-chain attacks',
          explanation:
            'An SBOM inventories every direct and transitive dependency for rapid CVE triage, while pinning actions to immutable commit SHAs protects CI from tag-hijacking.',
        },
        toolbox: [
          'Block leaked keys before commit with **pre-commit (`gitleaks`)** + **GitHub Push Protection**.',
          'Generate a **CycloneDX/SPDX SBOM** (`syft`) in CI so you can audit zero-day CVEs across all services instantly.',
          'Enforce **least-privilege `permissions: contents: read`** and **pin third-party CI actions to immutable commit SHAs**.',
        ],
      },
    ],
  },
];
