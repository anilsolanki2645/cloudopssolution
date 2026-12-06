import type { Chapter } from '../types/curriculum';

export const projectsMulticloudChapters: Chapter[] = [
  {
    id: 'pm-mod1-multicloud',
    track: 'projects-multicloud',
    numberLabel: 'Module 1 (Multi-Cloud)',
    title: 'AWS vs. Azure vs. GCP: Cloud & Data Service Mapping',
    tagline: 'Learn once, speak fluent AWS, Azure, and Google Cloud',
    summary:
      'Side-by-side translation guide mapping AWS Data Engineering & CloudOps services to Microsoft Azure and Google Cloud Platform (GCP).',
    topics: [
      {
        id: 'pm-aws-azure-gcp-map',
        title: 'Multi-Cloud Rosetta Stone: AWS vs. Azure vs. GCP',
        subtitle: 'Translating storage, streaming, ETL, warehouses, and Kubernetes across all 3 clouds',
        readTimeMinutes: 7,
        storyHook:
          'You learned S3, Glue, Kinesis, and Redshift on AWS—then your next client uses **Microsoft Azure** or **Google Cloud (GCP)**! Good news: the core concepts are 95% identical, only the product names change.',
        sections: [
          {
            heading: 'Side-by-Side Cloud & Data Engineering Map',
            body: [
              'Use this cheat sheet whenever switching between AWS, Azure, and GCP:',
            ],
            tablePreview: {
              title: 'AWS vs. Azure vs. GCP Services',
              columns: ['Capability', 'AWS', 'Microsoft Azure', 'Google Cloud (GCP)'],
              rows: [
                ['Object Storage (Lake)', 'Amazon S3', 'Azure Blob / ADLS Gen2', 'Cloud Storage (GCS)'],
                ['Streaming Ingestion', 'Kinesis / MSK', 'Event Hubs', 'Cloud Pub/Sub'],
                ['Serverless ETL / Spark', 'AWS Glue / EMR', 'Azure Data Factory / Synapse', 'Cloud Dataflow / Dataproc'],
                ['Serverless SQL on Lake', 'Amazon Athena', 'Synapse Serverless SQL', 'BigQuery Omni / BigLake'],
                ['Cloud Data Warehouse', 'Amazon Redshift', 'Azure Synapse / Fabric', 'Google BigQuery'],
                ['Serverless Functions', 'AWS Lambda', 'Azure Functions', 'Cloud Functions / Cloud Run'],
                ['Managed Kubernetes', 'Amazon EKS', 'Azure AKS', 'Google GKE'],
                ['IAM & Secrets', 'AWS IAM / Secrets Manager', 'Entra ID / Key Vault', 'Cloud IAM / Secret Manager'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Which cloud should I learn deeply first—AWS, Azure, or GCP?',
            a: 'Master **one cloud deeply** (AWS has the largest market share and clearest Data Engineering ecosystem), and learn the **concepts** (object storage, IAM, VPC, serverless Spark, MPP warehouse). Switching to Azure or GCP then takes days instead of months!',
          },
        ],
        exercise: {
          prompt:
            'Your team moves a streaming pipeline from AWS Kinesis Data Streams + S3 to Google Cloud (GCP). Which pair of GCP services replaces Kinesis + S3?',
          options: [
            'Cloud Pub/Sub + Cloud Storage (GCS)',
            'BigQuery + Cloud IAM',
            'GKE + Cloud DNS',
            'Azure Event Hubs + ADLS Gen2',
          ],
          answer: 'Cloud Pub/Sub + Cloud Storage (GCS)',
          explanation:
            'In GCP, **Cloud Pub/Sub** is the real-time messaging/streaming backbone and **Cloud Storage (GCS)** is the object-storage Data Lake.',
        },
        toolbox: [
          'Core cloud & data patterns stay the same across AWS, Azure, and GCP—only service names change.',
          'S3 = ADLS Gen2 = GCS; Kinesis = Event Hubs = Pub/Sub; Redshift = Synapse = BigQuery.',
        ],
      },
    ],
  },
  {
    id: 'pm-mod2-lakehouse-project',
    track: 'projects-multicloud',
    numberLabel: 'Module 2 (Project 1)',
    title: 'Capstone 1: End-to-End S3 Lakehouse Pipeline',
    tagline: 'From raw CSV/JSON drops to Athena, dbt marts, and QuickSight dashboards',
    summary:
      'Step-by-step architecture blueprint for a batch/incremental Medallion (Bronze -> Silver -> Gold) Lakehouse pipeline on AWS.',
    topics: [
      {
        id: 'pm-capstone-medallion',
        title: 'Building a Medallion Lakehouse (Bronze -> Silver -> Gold)',
        subtitle: 'Complete production architecture you can explain in any Data Engineer interview',
        readTimeMinutes: 8,
        storyHook:
          'Want a project that hits 80% of Data Engineering job descriptions? Build a **Medallion Lakehouse**: raw data lands in Bronze, Glue/PySpark cleans and deduplicates into Silver Iceberg/Parquet, and dbt + Redshift/Athena serve Gold analytics!',
        sections: [
          {
            heading: 'Step-by-Step Medallion Architecture',
            body: [
              '• **Step 1 — Ingest (Bronze Layer):** Python + `boto3` (or AWS DMS / AppFlow) lands immutable raw JSON/CSV into `s3://company-lake/bronze/orders/dt=YYYY-MM-DD/`.',
              '• **Step 2 — Clean & Compact (Silver Layer):** **AWS Glue PySpark** job (with **Job Bookmarks**) removes duplicates, casts types, drops corrupt rows to a quarantine prefix, and writes partitioned **Apache Iceberg / Parquet** into `silver/`.',
              '• **Step 3 — Business Marts (Gold Layer):** **dbt** transforms `silver/` into star-schema `fct_orders` and `dim_customers` (SCD Type 2) with `unique` + `not_null` tests.',
              '• **Step 4 — Orchestrate & Govern:** **Airflow (MWAA)** or **Step Functions** triggers daily runs; **Lake Formation** restricts PII columns; **QuickSight** powers executive charts.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why keep raw files untouched in the **Bronze** layer instead of overwriting them?',
            a: 'If you discover a bug in your Silver transformation logic three weeks later, you can fix the Glue/dbt code and **replay cleanly from Bronze** without begging upstream teams to re-export data!',
          },
        ],
        exercise: {
          prompt:
            'In a Medallion Lakehouse, which layer holds **immutable raw source files** exactly as they arrived from APIs or databases?',
          options: ['Bronze Layer', 'Silver Layer', 'Gold Layer', 'QuickSight SPICE'],
          answer: 'Bronze Layer',
          explanation:
            'Bronze stores raw, immutable history for replayability; Silver holds cleaned/conformed tables; Gold holds business-ready aggregates and marts.',
        },
        toolbox: [
          'Bronze = raw immutable landing; Silver = cleaned/deduplicated Parquet/Iceberg; Gold = business star-schema marts.',
          'Add Glue Job Bookmarks, dbt quality tests, and Lake Formation governance for production readiness.',
        ],
      },
      {
        id: 'pm-capstone-dbt-snowflake',
        title: 'Capstone 6: End-to-End Snowflake + dbt + Airflow + GitHub Actions',
        subtitle: 'The most in-demand Modern Data Stack portfolio project for Analytics & Data Engineers',
        readTimeMinutes: 9,
        storyHook:
          'If you look at 100 Data & Analytics Engineering job postings, **Snowflake + dbt + Airflow + GitHub Actions** appears more than almost any other combo. Here is the exact step-by-step blueprint to build it cleanly on a free/low-cost trial and explain every piece in interviews.',
        sections: [
          {
            heading: '1. Architecture Overview (Raw -> Staging -> Marts)',
            body: [
              '• **Extract & Load:** A Python script (or Airbyte/Fivetran) pulls daily e-commerce orders & clickstream JSON into **S3** and loads them into Snowflake `RAW` schema via **`COPY INTO`** (or **Snowpipe**).',
              '• **Transform & Test (dbt Core):** **dbt** transforms `RAW` -> `STAGING` (views: type casting, renaming, deduplication) -> `MARTS` (incremental tables: `fct_orders`, `dim_customers` via `dbt snapshot` SCD Type 2).',
              '• **Orchestrate (Airflow):** An **Apache Airflow DAG** runs daily at 02:00 UTC: `load_s3_to_snowflake >> dbt_run >> dbt_test >> slack_notify`.',
              '• **CI/CD (GitHub Actions):** Every Pull Request runs `sqlfluff lint` and `dbt build --select state:modified+` against a temporary PR schema in Snowflake before merging to `main`.',
            ],
          },
          {
            heading: '2. Step-by-Step Build Checklist',
            body: [
              '**Step 1 — Snowflake RBAC & Warehouses:** Create separate roles (`LOADER_ROLE`, `TRANSFORMER_ROLE`, `BI_READER_ROLE`) and a `TRANSFORM_WH` (`X-SMALL` with `AUTO_SUSPEND = 60` seconds so you never burn trial credits!).',
              "**Step 2 — Incremental Fact Model:** Configure `fct_orders` with `materialized='incremental'` and `unique_key='order_id'` so dbt runs `MERGE` on new/updated orders instead of rebuilding 5 years of history nightly.",
              '**Step 3 — Automated Data Contracts:** Add `not_null`, `unique`, `accepted_values`, and `relationships` tests in `schema.yml`, plus **dbt source freshness** checks so Airflow alerts you if upstream S3 files are late.',
            ],
            codeBlocks: [
              {
                title: 'GitHub Actions CI Workflow for dbt + Snowflake (.github/workflows/dbt_ci.yml)',
                language: 'bash',
                code: `name: dbt CI
on: [pull_request]
jobs:
  dbt-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install dbt-snowflake sqlfluff
      - run: sqlfluff lint models/ --dialect snowflake
      - run: dbt deps && dbt build --target ci
        env:
          SNOWFLAKE_ACCOUNT: \${{ secrets.SNOWFLAKE_ACCOUNT }}
          SNOWFLAKE_USER: \${{ secrets.SNOWFLAKE_USER }}
          SNOWFLAKE_PASSWORD: \${{ secrets.SNOWFLAKE_PASSWORD }}`,
                explanation:
                  'Slim CI (`dbt build --target ci`) catches broken SQL, failing `not_null`/`unique` tests, and style issues on every Pull Request before bad models reach production.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why use BOTH Airflow and dbt? Doesn’t dbt already run SQL?',
            a: '**dbt** is great at SQL transformations, snapshots, and tests *inside* Snowflake—but dbt does not extract APIs, copy S3 files, or coordinate Python ML jobs. **Airflow** orchestrates the whole end-to-end pipeline (Extract -> Load -> dbt -> BI refresh).',
          },
        ],
        exercise: {
          prompt:
            'Your `fct_orders` table in Snowflake has 800 million rows, and each day only 200,000 rows are added or updated. How should you configure the dbt model to keep nightly runs fast and cheap?',
          options: [
            'Use `materialized="incremental"` with `unique_key="order_id"` and a lookback filter on `updated_at`',
            'Use `materialized="table"` to drop and rebuild all 800M rows every night',
            'Use `materialized="view"` and scan 800M raw JSON rows on every BI dashboard click',
            'Set Snowflake warehouse size to 4X-Large with `AUTO_SUSPEND = 0`',
          ],
          answer:
            'Use `materialized="incremental"` with `unique_key="order_id"` and a lookback filter on `updated_at`',
          explanation:
            'Incremental materialization with `unique_key` runs a `MERGE` on only recent rows, slashing compute time and Snowflake credits.',
        },
        toolbox: [
          'Snowflake (`AUTO_SUSPEND=60`, separate RBAC roles) + dbt (staging -> incremental marts + snapshots + tests).',
          'Airflow orchestrates Extract/Load -> `dbt run` -> `dbt test` -> alerting.',
          'GitHub Actions runs `sqlfluff` and `dbt build --target ci` on every PR.',
        ],
      },
    ],
  },
  {
    id: 'pm-mod3-streaming-project',
    track: 'projects-multicloud',
    numberLabel: 'Module 3 (Project 2)',
    title: 'Capstone 2: Real-Time Streaming & Fraud Alert Pipeline',
    tagline: 'Sub-second event ingestion, windowed aggregation, and Dead Letter Queues',
    summary:
      'Step-by-step blueprint for a real-time anomaly detection pipeline using Kinesis/Kafka, Managed Flink/Lambda, DynamoDB, OpenSearch, and SNS.',
    topics: [
      {
        id: 'pm-capstone-streaming',
        title: 'Real-Time Fraud & Clickstream Alerting Architecture',
        subtitle: 'Handling 10,000 events/sec with sliding windows and zero lost messages',
        readTimeMinutes: 7,
        storyHook:
          'When a stolen credit card is used 8 times in 60 seconds across different cities, waiting for tomorrow’s batch job is too late. Let’s walk through a real-time streaming architecture!',
        sections: [
          {
            heading: 'Step-by-Step Streaming Pipeline',
            body: [
              '• **Step 1 — Capture Events:** Checkout API publishes JSON transactions keyed by `card_id` into **Kinesis Data Streams** (or **Amazon MSK / Kafka**).',
              '• **Step 2 — Stateful Windowing:** **Managed Apache Flink** reads the stream and computes a **60-second sliding count** per `card_id`.',
              '• **Step 3 — Alert & Store:** If `tx_count >= 5` in 60 seconds, Flink writes an alert to **DynamoDB** + triggers **SNS/EventBridge** to freeze the card; meanwhile **Data Firehose** archives every raw event to **S3 Parquet** + **OpenSearch Dashboards**.',
              '• **Step 4 — Error Safety:** Corrupt JSON payloads go to an **SQS Dead Letter Queue (DLQ)** + **CloudWatch Alarm** instead of crashing the stream.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why send streaming events to BOTH Flink AND Data Firehose -> S3?',
            a: 'That’s the classic **Lambda/Kappa dual-path**: Flink reacts in milliseconds for real-time fraud alerts, while Firehose cheaply archives every raw event into S3 for future model training and Athena queries.',
          },
        ],
        exercise: {
          prompt:
            'In a real-time streaming pipeline, what prevents one malformed JSON event from crashing and blocking your consumer forever?',
          options: [
            'Routing failed records to a Dead Letter Queue (DLQ)',
            'Disabling all logging',
            'Lowering Kinesis retention to 0 hours',
            'Replacing Parquet with CSV',
          ],
          answer: 'Routing failed records to a Dead Letter Queue (DLQ)',
          explanation:
            'A DLQ isolates poison messages for inspection while letting healthy events keep flowing.',
        },
        toolbox: [
          'Key streams by entity ID (`card_id`, `user_id`) to keep per-entity order.',
          'Pair real-time Flink windowing with Firehose -> S3 archival and a DLQ for poison records.',
        ],
      },
    ],
  },
  {
    id: 'pm-mod4-devops-project',
    track: 'projects-multicloud',
    numberLabel: 'Module 4 (Project 3)',
    title: 'Capstone 3: Containerized Python API + CI/CD on Kubernetes',
    tagline: 'From FastAPI + pytest to Multi-Stage Docker, GitHub Actions & EKS',
    summary:
      'Step-by-step CloudOps deployment blueprint connecting FastAPI, PostgreSQL, Multi-Stage Docker, GitHub Actions CI/CD, Terraform, and Kubernetes.',
    topics: [
      {
        id: 'pm-capstone-cloudops',
        title: 'Shipping a Production Microservice: FastAPI -> Docker -> GitHub Actions -> K8s',
        subtitle: 'Uniting Python, SQL, Linux, Docker, Terraform, and Kubernetes in one project',
        readTimeMinutes: 8,
        storyHook:
          'This final blueprint ties together almost every track on **CloudOpsSolution**: Python FastAPI + PostgreSQL SQL -> `pytest` -> Multi-Stage Dockerfile -> GitHub Actions -> AWS ECR -> Kubernetes Deployment with Readiness Probes and HPA!',
        sections: [
          {
            heading: 'Step-by-Step Production Delivery Flow',
            body: [
              '• **Step 1 — App & DB:** Build a typed **FastAPI** service connecting to **RDS PostgreSQL** (via Secret Manager creds and parameterized SQL).',
              '• **Step 2 — Local Stack:** Test locally with **`compose.yml`** (`api` + `postgres` + `redis`) and run **`pytest`**.',
              '• **Step 3 — Containerize:** Package with a **Multi-Stage `Dockerfile`**, non-root `USER`, and `/health` `HEALTHCHECK`.',
              '• **Step 4 — Infra & CI/CD:** Provision VPC, RDS, ECR, and EKS with **Terraform**; **GitHub Actions** runs `lint` + `pytest`, builds the Docker image tagged by `github.sha`, pushes to **ECR**, and triggers a zero-downtime **Kubernetes rolling update** monitored by **Prometheus + Grafana**!',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'How do I showcase these projects to recruiters?',
            a: 'Put clean code, a clear `README.md` architecture diagram, `Dockerfile`, `compose.yml`, `pytest` tests, and `.github/workflows/ci.yml` in a public GitHub repo—recruiters love seeing working tests and clean IaC!',
          },
        ],
        exercise: {
          prompt:
            'In an automated CI/CD pipeline, what is the best tag to assign when pushing a newly built Docker image to AWS ECR?',
          options: [
            'The Git commit SHA or semantic version (e.g., v1.2.0 or ${{ github.sha }})',
            'Always overwrite :latest with no version history',
            'Your database password',
            'A random number without tracking',
          ],
          answer: 'The Git commit SHA or semantic version (e.g., v1.2.0 or ${{ github.sha }})',
          explanation:
            'Immutable Git SHA or semantic version tags tie every running container directly back to exact source code and allow instant rollbacks.',
        },
        toolbox: [
          'Combine FastAPI + Postgres + pytest + Multi-Stage Docker + GitHub Actions + Terraform + K8s.',
          'Tag images immutably (Git SHA / semver) and protect production with probes, non-root users, and monitoring.',
        ],
      },
      {
        id: 'pm-capstone-terraform-eks',
        title: 'Capstone 7: Multi-Env Terraform + ArgoCD GitOps + Prometheus/Grafana',
        subtitle: 'Enterprise-grade DevOps & Platform Engineering blueprint with zero manual kubectl apply',
        readTimeMinutes: 9,
        storyHook:
          'Running `kubectl apply` from your laptop works for a demo—until two engineers overwrite each other’s changes or nobody knows what is actually running in `prod`. In this capstone, **Terraform** builds isolated `dev`/`prod` EKS clusters, **ArgoCD** syncs Kubernetes manifests automatically from Git (GitOps), and **Prometheus + Grafana** watch your Golden Signals!',
        sections: [
          {
            heading: '1. Two-Repo Separation: Infra (Terraform) vs. App/GitOps (Helm/Kustomize)',
            body: [
              '• **Step 1 — Terraform Infra (`environments/dev` & `environments/prod`):** Reusable Terraform modules provision VPC, private subnets, EKS cluster, ECR, and IAM OIDC roles. Remote state lives in **S3 + DynamoDB state locking**.',
              '• **Step 2 — CI Builds & Updates GitOps Repo:** GitHub Actions runs tests, builds the Docker image tagged `sha-9a2f1c`, pushes to ECR, and opens a PR (or commits) updating `image.tag` in your **GitOps manifests repo**.',
              '• **Step 3 — ArgoCD Pull-Based Sync:** **ArgoCD** runs *inside* EKS, watches the GitOps repo, detects the new tag, and performs a zero-downtime rolling update—with one-click `git revert` rollbacks!',
              '• **Step 4 — Observability Stack:** **kube-prometheus-stack** (Helm) deploys Prometheus + Grafana + Alertmanager, giving you CPU/memory, pod restarts, HTTP latency (`p95`), and error rate dashboards out of the box.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why Pull-Based GitOps Beats Push-Based CI',
              text: 'With **ArgoCD**, GitHub Actions never needs admin `kubeconfig` credentials to your production EKS cluster! ArgoCD pulls from Git from inside the cluster and automatically heals manual drift.',
            },
          },
          {
            heading: '2. Multi-Env Promotion Flow (`dev` -> `staging` -> `prod`)',
            body: [
              'Use **Kustomize overlays** (or Helm `values-dev.yaml` / `values-prod.yaml`) so `dev` runs `1` replica with small resource requests, while `prod` runs `3+` replicas with **HPA (Horizontal Pod Autoscaler)** and **PodDisruptionBudgets**.',
              'Require a GitHub Pull Request approval to promote an image tag from `overlays/dev` to `overlays/prod`—giving you a complete audit trail of who deployed what and when.',
            ],
            tablePreview: {
              title: 'Capstone 7 Stack Responsibilities',
              columns: ['Tool', 'Owns', 'Key Production Practice'],
              rows: [
                ['Terraform', 'VPC, EKS, RDS, IAM (AWS Infra)', 'Remote S3 state + DynamoDB lock + `plan` on PR'],
                ['GitHub Actions', 'Build, test, scan, push ECR image', 'Tag by Git SHA; never store long-lived AWS keys (use OIDC)'],
                ['ArgoCD', 'Syncing K8s manifests from Git', 'Auto-sync `dev`; PR-gated sync for `prod`'],
                ['Prometheus + Grafana', 'Metrics, dashboards, alerts', 'Track Latency, Traffic, Errors, Saturation (Golden Signals)'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'If Terraform can deploy Kubernetes Helm charts too, why use ArgoCD at all?',
            a: 'Terraform is ideal for **cloud infrastructure** (VPCs, EKS, RDS) that changes weekly, while **ArgoCD** is purpose-built for **continuous Kubernetes app delivery** (fast image tag rollouts, drift detection, pod health visualization, and instant Git rollbacks).',
          },
        ],
        exercise: {
          prompt:
            'In a GitOps workflow using ArgoCD, someone manually runs `kubectl edit deployment api` in production and changes replicas from 3 to 1. What happens when ArgoCD `selfHeal` is enabled?',
          options: [
            'ArgoCD detects the cluster drifted from Git and automatically restores replicas back to 3',
            'ArgoCD deletes the entire EKS cluster',
            'ArgoCD overwrites the Git repository with 1 replica',
            'Nothing happens until someone runs `terraform apply`',
          ],
          answer: 'ArgoCD detects the cluster drifted from Git and automatically restores replicas back to 3',
          explanation:
            'With `selfHeal: true`, Git is the single source of truth—ArgoCD reconciles manual out-of-band cluster changes back to the declared Git state.',
        },
        toolbox: [
          'Separate **Terraform** (AWS VPC/EKS/RDS with S3 remote state) from **ArgoCD** (K8s app GitOps sync).',
          'Use **GitHub Actions OIDC -> ECR (Git SHA tags)** -> **GitOps PR** -> **ArgoCD** for secure, auditable deployments.',
          'Monitor clusters with **Prometheus + Grafana** tracking the 4 Golden Signals.',
        ],
      },
    ],
  },
  {
    id: 'pm-mod5-gcp-azure-capstones',
    track: 'projects-multicloud',
    numberLabel: 'Module 5 (Projects 4–5)',
    title: 'Multi-Cloud Capstones: GCP & Azure Production Blueprints',
    tagline: 'Build full end-to-end data platforms on Google Cloud and Microsoft Azure',
    summary:
      'Step-by-step portfolio blueprints for Google Cloud (Pub/Sub -> Dataflow -> BigQuery) and Microsoft Azure (ADLS Gen2 -> Fabric/Synapse -> Key Vault).',
    topics: [
      {
        id: 'pm-capstone-gcp-streaming',
        title: 'Capstone 4 (GCP): Pub/Sub -> Dataflow -> Partitioned BigQuery -> Looker',
        subtitle: 'Serverless Google Cloud streaming analytics with zero cluster administration',
        readTimeMinutes: 8,
        storyHook:
          'Imagine building a live analytics platform for a mobile game with 2 million daily players—without provisioning a single server. **Google Cloud Pub/Sub + Dataflow + BigQuery** scales automatically from 10 events/sec at 4 AM to 50,000 events/sec at 8 PM!',
        sections: [
          {
            heading: 'End-to-End GCP Architecture & Cost Guardrails',
            body: [
              '• **Step 1 — Ingestion (Cloud Pub/Sub):** Mobile clients send JSON events to an HTTPS ingestion API (Cloud Run), which publishes to a global Pub/Sub topic.',
              '• **Step 2 — Transform & DLQ (Cloud Dataflow):** Serverless Apache Beam parses timestamps, enriches country codes, and routes malformed JSON to a dead-letter GCS bucket.',
              '• **Step 3 — Warehouse (BigQuery):** Stream into a table `PARTITION BY DATE(event_ts) CLUSTER BY country` with `require_partition_filter = TRUE` so BI analysts never accidentally scan 5 years of history.',
              '• **Step 4 — Serving (Looker Studio + Authorized Views):** Expose pre-aggregated daily KPIs through an Authorized View.',
            ],
            codeBlocks: [
              {
                title: 'BigQuery Partitioned & Clustered Capstone DDL',
                language: 'sql',
                code: `CREATE TABLE IF NOT EXISTS analytics.game_events (
  event_id STRING NOT NULL,
  player_id STRING NOT NULL,
  country STRING,
  event_name STRING,
  event_ts TIMESTAMP NOT NULL
)
PARTITION BY DATE(event_ts)
CLUSTER BY country, event_name
OPTIONS (require_partition_filter = TRUE);`,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'When do I need Cloud Dataflow instead of a direct Pub/Sub BigQuery Subscription?',
            a: 'Use a direct **Pub/Sub BigQuery Subscription** when payloads already match your BigQuery schema. Add **Cloud Dataflow** when you need complex transformations, enrichment, deduplication, or dead-letter routing before writing.',
          },
        ],
        exercise: {
          prompt:
            'Which BigQuery table option prevents analysts from accidentally running an expensive full-table scan without a date `WHERE` clause?',
          options: [
            'require_partition_filter = TRUE',
            'AUTO_SUSPEND = 60',
            'DISTSTYLE ALL',
            'chmod 600',
          ],
          answer: 'require_partition_filter = TRUE',
          explanation:
            '`require_partition_filter = TRUE` rejects any query that does not filter on the partition column.',
        },
        toolbox: [
          'Use `PARTITION BY DATE(event_ts)` + `CLUSTER BY` + `require_partition_filter = TRUE` on BigQuery.',
          'Route malformed streaming JSON to a GCS dead-letter prefix in Dataflow.',
        ],
      },
      {
        id: 'pm-capstone-azure-lakehouse',
        title: 'Capstone 5 (Azure): ADLS Gen2 -> Synapse/Fabric -> Key Vault -> Power BI',
        subtitle: 'Enterprise Microsoft Azure Lakehouse with Managed Identity security',
        readTimeMinutes: 8,
        storyHook:
          'Large enterprises running Microsoft 365 and Power BI almost always build on **Azure**. Here is the exact blueprint connecting **ADLS Gen2**, **Azure Data Factory**, **Fabric/Synapse Delta Lake**, and **Managed Identity** with zero passwords!',
        sections: [
          {
            heading: 'End-to-End Azure Enterprise Flow',
            body: [
              '• **Step 1 — Secure Auth (Managed Identity + Key Vault):** Store external API tokens in **Azure Key Vault**; grant ADF and Synapse **Managed Identities** RBAC access (`Storage Blob Data Contributor`, `Key Vault Secrets User`).',
              '• **Step 2 — Metadata-Driven Ingestion (ADF):** One parameterized Copy pipeline reads a SQL control table and lands raw Bronze files into **ADLS Gen2** (`isHnsEnabled = true`).',
              '• **Step 3 — Medallion Delta Lake (Fabric / Synapse Spark):** Clean, deduplicate, and `MERGE INTO` Silver & Gold Delta tables.',
              '• **Step 4 — BI Serving (Power BI Direct Lake):** Power BI reads Gold Delta Parquet files directly from OneLake/ADLS with sub-second visuals.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why enable Hierarchical Namespace (`isHnsEnabled = true`) on ADLS Gen2?',
            a: 'Without Hierarchical Namespace, Blob Storage simulates folders using flat object keys—meaning renaming a directory with 10,000 Parquet files requires copying 10,000 objects. ADLS Gen2 makes directory renames and Spark/Delta commits atomic and instant!',
          },
        ],
        exercise: {
          prompt:
            'How should Azure Data Factory and Synapse authenticate to ADLS Gen2 and Key Vault in production without storing connection strings?',
          options: [
            'Microsoft Entra Managed Identity with RBAC roles',
            'Hardcoded SAS tokens committed to Git',
            'Public anonymous blob containers',
            'Shared personal Hotmail accounts',
          ],
          answer: 'Microsoft Entra Managed Identity with RBAC roles',
          explanation:
            'Managed Identities issue automatic short-lived Entra ID tokens with zero secrets to rotate.',
        },
        toolbox: [
          'Always enable **Hierarchical Namespace (`isHnsEnabled = true`)** for ADLS Gen2 Data Lakes.',
          'Use **Managed Identity + Key Vault** instead of SAS tokens or storage account keys.',
        ],
      },
    ],
  },
];
