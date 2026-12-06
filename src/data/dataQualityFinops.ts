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
    ],
  },
];
