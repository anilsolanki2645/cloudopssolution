import type { Chapter } from '../types/curriculum';

export const cloudDeChapters: Chapter[] = [
  {
    id: 'cloud-foundations',
    track: 'cloud-de',
    numberLabel: 'Module 1',
    title: 'Cloud Computing & CloudOps Foundations',
    tagline: 'From bare metal servers to elastic cloud infrastructure',
    summary:
      'Understand IaaS, PaaS, and Serverless compute, cloud object and block storage, VPC networking, IAM least-privilege security, and deploying Python + SQL applications to the cloud.',
    topics: [
      {
        id: 'cloud-models-compute',
        title: 'Cloud Models: IaaS, PaaS, Serverless & Compute',
        subtitle: 'Why teams moved from rack servers to elastic cloud infrastructure',
        readTimeMinutes: 7,
        storyHook:
          'Imagine building a web app like the Flask vowel-search app from our Python track—at first it runs on your laptop, then suddenly 50,000 users hit it at once. Buying physical servers takes weeks; the cloud gives you programmable infrastructure in seconds.',
        sections: [
          {
            heading: 'What Cloud Computing Really Means',
            body: [
              'Cloud computing is like **electricity from the power grid** instead of buying and maintaining your own backyard generator—you rent compute, storage, and databases over the internet and pay only for what you use.',
              'Think of the three main cloud models like getting around town: **IaaS** is leasing a car (you drive and maintain it), **PaaS** is taking a taxi (you just pick the destination), and **Serverless** is an on-demand scooter for quick trips (you only pay for the exact minutes you ride).',
            ],
            tablePreview: {
              title: 'Cloud Service Models Compared',
              columns: ['Model', 'You Manage', 'Cloud Provider Manages', 'Examples'],
              rows: [
                ['IaaS (Infrastructure)', 'OS, Runtime, App, Data', 'Virtualization, Servers, Storage, Networking', 'AWS EC2, Azure VMs, GCP Compute Engine'],
                ['PaaS (Platform)', 'Application Code & Config', 'OS, Runtime, Patching, Scaling', 'PythonAnywhere, Heroku, AWS Elastic Beanstalk'],
                ['CaaS / Containers', 'Containers & Orchestration', 'Host VMs & Control Plane (managed)', 'AWS ECS/EKS, Azure AKS, GCP GKE'],
                ['Serverless (FaaS)', 'Functions & Event Triggers', 'Everything underneath + auto-scale to zero', 'AWS Lambda, Azure Functions, Cloud Run'],
              ],
            },
          },
          {
            heading: 'Regions, Availability Zones & Fault Tolerance',
            body: [
              'Cloud providers divide the globe into **Regions** (geographic clusters like `us-east-1` or `eu-west-1`). Each Region contains multiple isolated **Availability Zones (AZs)**—distinct data centers with independent power, cooling, and networking.',
              'Production CloudOps architectures never deploy critical databases or web servers in a single AZ. By spreading workloads across 2–3 AZs behind a Load Balancer, a single data-center failure causes zero downtime.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud Deployment Connection',
              text: 'In our Python Cloud Deployment module, you deploy your Flask app to PythonAnywhere (a PaaS). You upload code, install dependencies in a virtual environment, point a WSGI config to Flask, and let the platform manage OS updates and web servers!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Is "the cloud" just someone else\'s computer?',
            a: 'At the physical level, yes—massive hyperscale data centers! What makes cloud different from renting a single VPS is automation, instant elastic scaling, managed distributed storage, fine-grained IAM security, and pay-per-second APIs.',
          },
          {
            q: 'When should I pick Containers vs. Serverless Functions?',
            a: 'Use Serverless (Lambda / Cloud Functions) for short, event-driven jobs—like parsing an uploaded CSV file or running a webhook. Use Containers (Docker + Kubernetes/ECS) for long-running APIs, predictable heavy workloads, or custom system libraries.',
          },
        ],
        exercise: {
          prompt: 'Which cloud model eliminates server OS patching while letting you focus purely on event-driven Python code that scales to zero when idle?',
          options: [
            'Bare-metal colocation',
            'Infrastructure as a Service (IaaS)',
            'Serverless / Function as a Service (FaaS)',
            'On-premise hypervisor',
          ],
          answer: 'Serverless / Function as a Service (FaaS)',
          explanation:
            'In FaaS/Serverless (like AWS Lambda), the provider handles provisioning, OS patching, and scaling down to zero when no events arrive.',
        },
        toolbox: [
          'IaaS gives OS-level control; PaaS speeds up app deployment; Serverless scales automatically per event.',
          'Deploy across multiple Availability Zones (AZs) inside a Region for high availability.',
          'CloudOps relies on automation and Infrastructure as Code instead of manual click-ops.',
        ],
      },
      {
        id: 'cloud-storage-iam-db',
        title: 'Cloud Storage, IAM Security & Managed Databases',
        subtitle: 'Buckets, least privilege, and managed SQL engines',
        readTimeMinutes: 8,
        storyHook:
          'Remember SQL Security (Ch. 12) where sharing the root account or giving interns DROP TABLE privileges almost destroyed Greg\'s database? Cloud IAM applies that exact Principle of Least Privilege across every storage bucket, VM, and database.',
        sections: [
          {
            heading: 'Object Storage vs. Block Storage vs. Managed Databases',
            body: [
              '**Object Storage** (Amazon S3, Azure Blob Storage, Google Cloud Storage) stores immutable files/objects (CSV logs, Parquet datasets, JSON events, images) in flat **buckets** with HTTP APIs, versioning, lifecycle rules, and 99.999999999% (11 nines) durability.',
              '**Block Storage** (EBS, Managed Disks) acts like a fast virtual SSD attached to a single VM—ideal for OS disks and self-hosted database storage.',
              '**Managed Relational Databases** (Amazon RDS, Aurora, Cloud SQL) run MySQL or PostgreSQL for you with automated backups, multi-AZ failover, and point-in-time recovery.',
            ],
          },
          {
            heading: 'Cloud IAM: Users, Roles, Policies & Least Privilege',
            body: [
              'Think of **Least Privilege** like a **hotel keycard**: your card opens the front lobby and *your* room—never the manager’s office or every other guest’s door. In Cloud **IAM (Identity and Access Management)**, we separate **who you are** (Authentication) from **what you are allowed to touch** (Authorization), matching SQL’s `CREATE USER`, `GRANT`, and `ROLE`.',
              'Never paste database passwords or root keys inside Python code! Store secrets in **Secrets Manager / Key Vault** and give your app a temporary **IAM Role** with only the exact permissions it needs.',
            ],
            codeBlocks: [
              {
                title: 'Example Least-Privilege IAM Policy (JSON)',
                language: 'text',
                code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::cloudopssolution-raw-zone/*"
    }
  ]
}`,
                explanation:
                  'This policy grants only read/write object access inside a single raw data bucket—no delete-bucket permissions and no access to production billing or other buckets.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why not store large CSVs or Parquet files directly inside MySQL BLOB columns?',
            a: 'Object storage (S3/GCS/Blob) costs pennies per GB, scales infinitely, and lets analytics engines (Spark, DuckDB, Athena, BigQuery) scan files in parallel. Databases excel at indexed structured rows and ACID transactions, not massive raw file dumps.',
          },
        ],
        toolbox: [
          'Use Object Storage (S3/GCS/Blob) as the durable backbone for Data Lakes and raw files.',
          'Prefer Managed Databases (RDS / Cloud SQL) over manually maintaining database servers when possible.',
          'Enforce Least Privilege via IAM Roles and never hardcode DB credentials in source control.',
        ],
      },
    ],
  },
  {
    id: 'data-engineering-core',
    track: 'cloud-de',
    numberLabel: 'Module 2',
    title: 'Data Engineering & Modern Data Pipelines',
    tagline: 'Moving, modeling, cleaning, and serving data at scale',
    summary:
      'Learn how Data Engineers combine Python and SQL across ETL/ELT pipelines, OLTP vs. OLAP systems, Data Lakes, Lakehouses, normalization vs. star schemas, and data quality checks.',
    topics: [
      {
        id: 'etl-elt-oltp-olap',
        title: 'ETL vs. ELT, Batch vs. Streaming & OLTP vs. OLAP',
        subtitle: 'The core blueprint behind every Data Engineering platform',
        readTimeMinutes: 8,
        storyHook:
          'When an application saves one user signup into MySQL, that is OLTP. When leadership asks "What was our week-over-week conversion by city across 40 million rows?", running that heavy aggregation on your live app DB will freeze checkout. That split is why Data Engineering exists.',
        sections: [
          {
            heading: 'OLTP vs. OLAP: Two Different Jobs',
            body: [
              '**OLTP (Online Transaction Processing)** databases (MySQL, PostgreSQL) handle thousands of fast, small `INSERT`, `UPDATE`, and point `SELECT` queries per second. Normalized schemas (**3NF** from SQL Ch. 7) prevent duplicate updates and preserve integrity with **ACID transactions** (Ch. 11).',
              '**OLAP (Online Analytical Processing)** Data Warehouses (Snowflake, BigQuery, Redshift, ClickHouse) use **columnar storage** and **Star/Snowflake Schemas** (Fact + Dimension tables) to scan billions of rows rapidly using `GROUP BY`, `SUM`, `AVG`, and window functions.',
            ],
            tablePreview: {
              title: 'OLTP vs OLAP Comparison',
              columns: ['Dimension', 'OLTP (App Database)', 'OLAP (Data Warehouse)'],
              rows: [
                ['Primary Goal', 'Fast transactions, strict consistency', 'Large-scale aggregations & BI analytics'],
                ['Typical SQL', 'INSERT, UPDATE, PK lookups', 'SELECT, JOIN, GROUP BY, SUM/AVG'],
                ['Schema Design', 'Normalized (1NF -> 3NF)', 'Denormalized Star / Snowflake Schema'],
                ['Storage Layout', 'Row-oriented pages', 'Columnar compressed blocks'],
              ],
            },
          },
          {
            heading: 'ETL vs. ELT and Batch vs. Streaming',
            body: [
              '**ETL (Extract, Transform, Load)**: Python workers extract raw data from APIs/CSVs/DBs, clean and transform it in memory (or Spark), then load clean rows into the target warehouse.',
              '**ELT (Extract, Load, Transform)**: Load raw files straight into a Cloud Data Lake / Warehouse staging area first, then run **SQL transformations** (like dbt models using `CREATE VIEW`, `CASE`, `JOIN`, `UNION`, and `GROUP BY`) inside the scalable warehouse engine.',
              '**Batch Pipelines** run on schedules (hourly/nightly cron or Airflow/Dagster DAGs), while **Streaming Pipelines** (Kafka, Kinesis, Pub/Sub) process events continuously within milliseconds.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why You Need Both SQL and Python',
              text: 'Python is the Swiss Army knife for Extracting APIs, parsing messy files, calling DB-API, writing context managers, and orchestrating DAGs. SQL is the declarative powerhouse for Transforming, Joining, Aggregating, and Securing relational datasets!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Does learning 3NF normalization still matter if Analytics uses Star Schemas?',
            a: '100% yes! Upstream operational databases (and Bronze/Silver clean integration layers) rely on 1NF–3NF keys and constraints so dirty duplicate data never enters your pipeline in the first place.',
          },
        ],
        exercise: {
          prompt: 'Which pattern loads raw source data into a cloud data warehouse first and performs joins, cleaning, and aggregations inside the warehouse using SQL?',
          options: ['OLTP Replication', 'ETL (Extract-Transform-Load)', 'ELT (Extract-Load-Transform)', 'Static Caching'],
          answer: 'ELT (Extract-Load-Transform)',
          explanation:
            'ELT leverages the massive compute power of modern cloud warehouses (BigQuery, Snowflake, Redshift) to execute SQL transformations after raw ingestion.',
        },
        toolbox: [
          'OLTP optimizes single-row ACID transactions (3NF); OLAP optimizes multi-million-row analytics (Star Schema).',
          'ELT loads raw data fast and transforms inside the warehouse using SQL.',
          'Data Lakes store raw/curated files (Parquet/JSON/CSV); Lakehouses (Delta/Iceberg) add ACID transactions on top.',
        ],
      },
      {
        id: 'cloudops-trifecta-pipeline',
        title: 'End-to-End Pipeline: Python + SQL + Cloud in Action',
        subtitle: 'Connecting every skill from Python and SQL into production',
        readTimeMinutes: 7,
        storyHook:
          'Let\'s trace how a single real-world Cloud Data Engineering pipeline uses almost every chapter you are about to master in SQL and Python!',
        sections: [
          {
            heading: 'Anatomy of a Production Cloud Data Pipeline',
            body: [
              '**1. Ingestion (Python Ch. 4, 6, 11, 12)**: A scheduled Python worker uses generators (`yield`) and comprehensions to stream CSV/JSON chunks without running out of RAM, wrapping network calls in `try/except` custom exception handlers.',
              '**2. Cloud Landing Zone (Cloud Storage)**: Raw files land in an object storage bucket (`s3://company-datalake/bronze/`) protected by IAM least-privilege roles.',
              '**3. Relational Storage & Context Management (Python Ch. 7–9 + SQL Ch. 1, 4, 7, 11)**: Python connects via DB-API inside a reusable Context Manager (`__enter__`/`__exit__`), inserting validated records into normalized 3NF tables inside ACID transactions (`START TRANSACTION` / `COMMIT` / `ROLLBACK`).',
              '**4. Analytical Views & Governance (SQL Ch. 6, 8–12)**: SQL `JOIN`s, `GROUP BY`, `CASE`, and `CREATE VIEW` expose curated reporting metrics while `GRANT`/`ROLE` rules keep analysts read-only.',
            ],
            codeBlocks: [
              {
                title: 'Pipeline Pattern: Python Context Manager + Parameterized SQL',
                language: 'python',
                code: `# Bridging Python (Ch 9, 11, 12) + SQL (Ch 6, 11)
def load_clean_records(raw_rows, db_config):
    # Comprehension filters out incomplete records before touching the DB
    valid = [
        (r['email'].strip().lower(), r['city'].strip(), float(r['amount']))
        for r in raw_rows
        if r.get('email') and float(r.get('amount', 0)) > 0
    ]
    # Parameterized SQL inside a Context Manager ensures safe commit/rollback
    sql = "INSERT INTO customer_orders (email, city, amount) VALUES (%s, %s, %s)"
    return valid, sql

sample = [
    {'email': '  Alice@Example.com ', 'city': 'Seattle', 'amount': '42.50'},
    {'email': '', 'city': 'Austin', 'amount': '10.00'},
]
clean, stmt = load_clean_records(sample, {})
print("Ready to load:", clean)
print("SQL:", stmt)`,
                runnable: true,
                expectedOutput: "Ready to load: [('alice@example.com', 'Seattle', 42.5)]\nSQL: INSERT INTO customer_orders (email, city, amount) VALUES (%s, %s, %s)",
              },
            ],
          },
        ],
        toolbox: [
          'Python handles ingestion, streaming/generators, API calls, error recovery, and orchestration.',
          'SQL handles schema constraints, normalization, relational joins, aggregations, views, ACID safety, and RBAC.',
          'Cloud provides durable object storage, managed databases, IAM boundaries, and elastic scaling.',
        ],
      },
    ],
  },
];
