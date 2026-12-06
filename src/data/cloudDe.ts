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
      {
        id: 'cloud-regions-az-ha',
        title: 'Regions, Availability Zones & High Availability Explained Simply',
        subtitle: 'Multi-AZ vs. Multi-Region, RTO vs. RPO, and designing systems that survive outages',
        readTimeMinutes: 8,
        storyHook:
          'Imagine running a hospital in a city. You would never put the main power line and the backup generator in the exact same room—if a fire hits that room, both fail together! Cloud High Availability works on that exact same common-sense rule.',
        sections: [
          {
            heading: '1. Regions vs. Availability Zones (The Building Analogy)',
            body: [
              '**Real-life analogy:** Think of a **Region** as a **city** (like Virginia, Frankfurt, or Tokyo), and each **Availability Zone (AZ)** inside that Region as a **separate concrete building miles apart**—each with its own independent power grid, cooling system, and fiber-optic internet.',
              '**Step 1 — Pick your Region:** Choose a Region close to your users (for low latency) and compliant with local data-residency laws (e.g., keeping EU customer data inside `eu-central-1`).',
              '**Step 2 — Spread across AZs:** A Region typically has **3 or more AZs** connected by ultra-fast private fiber (< 2 ms latency). If a storm knocks out Building A (AZ-1), Building B (AZ-2) keeps serving traffic without skipping a beat.',
            ],
            callout: {
              type: 'anatomy',
              title: 'Never Confuse Durability with Availability',
              text: 'Object storage like S3 automatically copies your files across 3+ AZs by default (11 nines of durability). Compute (VMs, containers, RDS databases) does NOT automatically span multiple AZs unless you explicitly configure Multi-AZ!',
            },
          },
          {
            heading: '2. Multi-AZ vs. Multi-Region Architectures',
            body: [
              '**Multi-AZ (High Availability inside one city):** You run active web servers across AZ-1 and AZ-2 behind a Load Balancer, plus a synchronous standby database in AZ-2. If AZ-1 fails, failover takes **30–60 seconds** with **zero data loss**.',
              '**Multi-Region (Disaster Recovery across cities):** You replicate backups or read replicas to a completely different geographic Region (e.g., `us-east-1` -> `us-west-2`). This protects against rare, catastrophic region-wide events or lets global users read from the closest continent.',
            ],
            tablePreview: {
              title: 'Multi-AZ vs. Multi-Region Compared',
              columns: ['Dimension', 'Multi-AZ', 'Multi-Region'],
              rows: [
                ['Protects Against', 'Single data-center power/network failure', 'Entire geographic region outage / disaster'],
                ['Replication Latency', 'Synchronous (< 2 ms)', 'Asynchronous (seconds to minutes)'],
                ['Cost & Complexity', 'Low–Moderate (standard for production)', 'Higher (cross-region data transfer + duplicate infra)'],
                ['Data Loss Risk', 'Zero (synchronous standby)', 'Small window (depends on replication lag)'],
              ],
            },
          },
          {
            heading: '3. RTO vs. RPO: The Two Numbers Every Architect Must Know',
            body: [
              '**RPO (Recovery Point Objective) — "How much data can we afford to lose?"** Measured backwards in time from the crash. If backups run every 1 hour, your worst-case RPO is **1 hour** of lost transactions. Synchronous Multi-AZ gives **RPO = 0**.',
              '**RTO (Recovery Time Objective) — "How long can we afford to be offline?"** Measured forward in time until service is restored. Restoring a database from a cold snapshot might take 45 minutes (RTO = 45 min), while Multi-AZ automatic failover takes ~60 seconds (RTO = 1 min).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Easy Memory Trick for RTO & RPO',
              text: '**RPO** = **P**ast data loss ("Point in time" of your last backup). **RTO** = **T**ime to get back online ("Time" until recovery). Lowering either closer to zero costs more money!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'If Multi-Region is safer than Multi-AZ, why doesn’t every company run Multi-Region Active-Active?',
            a: 'Cross-region replication adds network latency, doubles infrastructure bills, introduces cross-region data transfer fees, and makes database write conflicts much harder to solve. Most apps start with **Multi-AZ + cross-region backups** and only go Active-Active Multi-Region when strict SLAs require it.',
          },
        ],
        exercise: {
          prompt:
            'Your finance team says: "If our primary database crashes, we can tolerate at most 5 minutes of lost transactions, and the system must be back online within 15 minutes." Which metric is the 5 minutes and which is the 15 minutes?',
          options: [
            'RPO = 5 minutes; RTO = 15 minutes',
            'RTO = 5 minutes; RPO = 15 minutes',
            'Both are Multi-AZ SLAs',
            'RPO = 15 minutes; Durability = 5 minutes',
          ],
          answer: 'RPO = 5 minutes; RTO = 15 minutes',
          explanation:
            'RPO (Recovery Point Objective) measures maximum tolerable data loss (5 minutes of transactions), while RTO (Recovery Time Objective) measures maximum tolerable downtime (15 minutes to restore service).',
        },
        toolbox: [
          'Regions = geographic cities; Availability Zones (AZs) = isolated buildings with independent power & network.',
          'Multi-AZ handles everyday data-center failures with zero data loss; Multi-Region handles regional disasters.',
          'RPO = max acceptable data loss (past); RTO = max acceptable downtime (recovery time).',
        ],
      },
      {
        id: 'cloud-dns-cdn-edge',
        title: 'DNS, CDNs, Edge Caching & Latency Explained Simply',
        subtitle: 'How browsers find servers in milliseconds and serve assets from around the corner',
        readTimeMinutes: 8,
        storyHook:
          'Imagine your web app lives in Virginia (`us-east-1`), and a user in Tokyo opens your homepage. Without a CDN, every logo, JavaScript bundle, and video frame has to cross the Pacific Ocean and back—adding 180+ ms per round trip. With **DNS + a CDN (Content Delivery Network)**, the user gets cached files from a Tokyo edge server in **12 ms**!',
        sections: [
          {
            heading: '1. Step-by-Step: What Happens When You Type a URL (DNS Resolution)',
            body: [
              '**Step 1 — Browser & OS Cache:** Your browser first checks if it already remembers the IP address for `cloudopssolution.site`.',
              '**Step 2 — Recursive Resolver (ISP / 1.1.1.1 / 8.8.8.8):** If not cached, your laptop asks a nearby recursive DNS resolver to track down the answer.',
              '**Step 3 — Root -> TLD -> Authoritative Nameserver:** The resolver asks the **Root** server where `.site` lives, asks the `.site` **TLD** server who owns `cloudopssolution.site`, and finally asks your **Authoritative DNS** (Route 53 / Cloudflare) for the IP.',
              '**Step 4 — TTL (Time To Live):** Every DNS record includes a **TTL** (e.g., `300` seconds). Resolvers cache the IP for that many seconds so they do not repeat the whole lookup on every click.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Lower TTL Before a Migration!',
              text: 'If you are moving servers this weekend, drop your DNS TTL from `3600` (1 hour) to `60` (1 minute) **a day before** the cutover so users switch to the new IP within 60 seconds instead of waiting an hour.',
            },
          },
          {
            heading: '2. How a CDN & Edge Caching Slash Latency',
            body: [
              'A **CDN** (CloudFront, Cloudflare, Fastly) places hundreds of **Edge Locations (PoPs)** in cities worldwide.',
              '**Cache Hit (Fast Path):** User in London requests `/logo.png` -> London Edge already has a copy -> served in **~10 ms** without touching your origin server!',
              '**Cache Miss (Origin Fetch):** First user in London requests `/app.js` -> London Edge fetches it once from your origin (S3 or ALB), saves a copy according to `Cache-Control` headers, and serves all future London users from edge.',
            ],
            tablePreview: {
              title: 'Cache-Control Headers You Actually Use',
              columns: ['Asset Type', 'Recommended Header', 'Why'],
              rows: [
                ['Versioned JS/CSS (`app.a8f3c.js`)', 'public, max-age=31536000, immutable', 'Filename hash changes on every deploy, so cache for 1 year safely'],
                ['HTML pages (`index.html`)', 'public, max-age=0, must-revalidate', 'Users always get the latest HTML pointing to new JS/CSS hashes'],
                ['Private user API (`/api/me`)', 'private, no-store', 'Never cache personal data on shared CDN edge servers!'],
              ],
            },
          },
          {
            heading: '3. Latency vs. Bandwidth & Cache Invalidation',
            body: [
              '**Latency** is how long *one* packet takes to travel (speed of light in fiber + hops, measured in `ms`). **Bandwidth** is how wide the pipe is (`Mbps` / `Gbps`). A CDN mainly fixes **latency** by moving content physically closer to users.',
              '**Cache Invalidation:** Need to remove a stale file before `max-age` expires? Either **version the filename** (best: `bundle.v2.js`) or run a **CDN Invalidation** (`/*`)—just remember wildcard invalidations can temporarily spike origin traffic.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'If I put Cloudflare or CloudFront in front of my site, does it cache my `POST /login` or user dashboard API?',
            a: 'Not by default! CDNs cache `GET`/`HEAD` requests for static assets or explicitly cacheable responses. `POST` requests and responses with `Cache-Control: private, no-store` or `Set-Cookie` bypass edge caching and go straight to your origin.',
          },
        ],
        exercise: {
          prompt:
            'Your React app deploys a new version (`index.html` now references `app.9b21d.js`), but users still see the old UI because the CDN cached `index.html` for 24 hours. Which `Cache-Control` header prevents stale `index.html` while keeping hashed JS bundles fast?',
          options: [
            'Set `max-age=0, must-revalidate` on `index.html` and `max-age=31536000, immutable` on hashed JS/CSS files',
            'Set `no-store` on every image and JS file',
            'Increase DNS TTL to 86400 seconds',
            'Disable HTTPS on the CDN',
          ],
          answer:
            'Set `max-age=0, must-revalidate` on `index.html` and `max-age=31536000, immutable` on hashed JS/CSS files',
          explanation:
            'Revalidating `index.html` ensures users immediately discover new asset filenames, while immutable 1-year caching keeps versioned JS/CSS bundles blazing fast at the edge.',
        },
        toolbox: [
          'DNS translates domains -> IPs via Root -> TLD -> Authoritative nameserver, cached for `TTL` seconds.',
          'CDNs cache static assets at nearby Edge PoPs to cut round-trip latency and offload your origin.',
          'Versioned assets get `max-age=31536000, immutable`; `index.html` gets `max-age=0, must-revalidate`; private APIs get `private, no-store`.',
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
      {
        id: 'de-idempotency-backfills',
        title: 'Idempotency, Backfills & Late-Arriving Data in Production Pipelines',
        subtitle: 'Why re-running a failed job must never double-count revenue',
        readTimeMinutes: 9,
        storyHook:
          'It is 2:00 AM and your daily sales pipeline fails halfway through. You click "Re-run." If your pipeline blindly runs `INSERT INTO daily_revenue`, yesterday’s \$100,000 in sales suddenly becomes \$200,000 on the CEO’s dashboard! Production pipelines must be safe to re-run.',
        sections: [
          {
            heading: '1. What Is Idempotency? (The Elevator Button Rule)',
            body: [
              '**Real-life analogy:** An **elevator call button** is idempotent—pressing it once calls the elevator; pressing it 10 times produces the exact same outcome (one elevator arrives). A **vending machine coin slot** is NOT idempotent—inserting \$1 twice charges you \$2!',
              'In Data Engineering, an **idempotent pipeline** guarantees that running the same job for `2026-05-01` **once, twice, or ten times** produces the **exact same final rows** with zero duplicates.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Why Plain APPEND Breaks in Production',
              text: 'If a job writes 50,000 rows and crashes on row 50,001, a naive `INSERT` or `df.write.mode("append")` leaves partial dirty data behind. Re-running it creates duplicates!',
            },
          },
          {
            heading: '2. Two Battle-Tested Idempotent Write Patterns',
            body: [
              '**Pattern A — Delete + Insert (Partition Overwrite):** Delete only the target date partition (`WHERE order_date = \'2026-05-01\'`), then insert the freshly computed rows inside a single transaction (or overwrite that S3 date partition). Simple, fast, and 100% repeatable.',
              '**Pattern B — SQL MERGE (Upsert):** Match incoming rows against existing rows by primary key (`order_id`). If the row exists, `UPDATE` it; if it is new, `INSERT` it. Ideal when records arrive out of order or get updated later.',
            ],
            codeBlocks: [
              {
                title: 'Idempotent SQL Patterns: Delete+Insert vs. MERGE',
                language: 'sql',
                code: `-- Pattern A: Idempotent Partition Replace (inside a transaction)
BEGIN;
DELETE FROM analytics.daily_orders WHERE order_date = '2026-05-01';
INSERT INTO analytics.daily_orders
SELECT order_id, order_date, amount
FROM staging.raw_orders
WHERE order_date = '2026-05-01';
COMMIT;

-- Pattern B: Idempotent Upsert with MERGE
MERGE INTO analytics.daily_orders AS target
USING staging.raw_orders AS src
ON target.order_id = src.order_id
WHEN MATCHED THEN
  UPDATE SET target.amount = src.amount, target.order_date = src.order_date
WHEN NOT MATCHED THEN
  INSERT (order_id, order_date, amount)
  VALUES (src.order_id, src.order_date, src.amount);`,
                explanation:
                  'Both patterns ensure that re-running the job for the same day or same batch of order_ids never creates duplicate revenue.',
              },
            ],
          },
          {
            heading: '3. Backfills, Watermarks & Late-Arriving Data',
            body: [
              '**Backfills:** When you fix a bug in your transformation logic, you often need to recompute the last 30 or 90 days of history. Parameterize your pipeline by `execution_date` (never hardcode `CURRENT_DATE`!) so you can cleanly loop over past dates.',
              '**Watermarks:** Instead of scanning the whole table every night, store the `last_processed_timestamp` (a **high-watermark**) in a metadata table, and only pull rows where `updated_at > last_watermark`.',
              '**Late-Arriving Data:** Mobile apps offline on a subway might send Monday’s events on Wednesday! Use a **lookback window** (e.g., reprocess the last **3 days** on every daily run using `MERGE` or partition overwrite) so late events are cleanly absorbed.',
            ],
            tablePreview: {
              title: 'Production Reliability Patterns at a Glance',
              columns: ['Problem', 'Naive Approach (Breaks)', 'Production Pattern'],
              rows: [
                ['Job crashes & retries', 'Plain INSERT / append', 'Delete+Insert partition or MERGE (Upsert)'],
                ['Bug fix in past data', 'Hardcoded TODAY() SQL', 'Parameterized execution_date for backfills'],
                ['Delayed mobile events', 'Read only today’s timestamp', '3-day lookback window + event_time partitioning'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why not just run `SELECT DISTINCT *` at the end of every query to hide duplicates?',
            a: '`SELECT DISTINCT` masks bugs temporarily, burns massive compute scanning duplicates, and fails if a row was *updated* (e.g., order status changed from `pending` to `refunded`, creating two distinct rows for the same `order_id`). Fix idempotency at write time!',
          },
        ],
        exercise: {
          prompt:
            'A mobile analytics pipeline runs every night at midnight, but users on airplanes often upload yesterday’s events 24–48 hours late. Which design ensures late events are included without duplicating already-loaded rows?',
          options: [
            'Reprocess a 3-day lookback window using idempotent MERGE or partition overwrite',
            'Switch from Parquet to uncompressed CSV',
            'Use plain APPEND mode with CURRENT_DATE()',
            'Disable retries on the orchestrator',
          ],
          answer: 'Reprocess a 3-day lookback window using idempotent MERGE or partition overwrite',
          explanation:
            'A 3-day lookback window catches late-arriving events, and MERGE/partition overwrite guarantees existing rows are updated cleanly without duplicates.',
        },
        toolbox: [
          'Idempotency = re-running a pipeline for the same date/input produces the exact same output, zero duplicates.',
          'Use Delete+Insert (for full date partitions) or SQL MERGE (for row-level updates/upserts).',
          'Parameterize execution_date for easy backfills and use a lookback window for late-arriving data.',
        ],
      },
      {
        id: 'de-scd-types-1-2-3',
        title: 'Slowly Changing Dimensions (SCD Type 1, 2 & 3) With Real Examples',
        subtitle: 'How data warehouses handle changing customer cities, prices, and job titles without breaking history',
        readTimeMinutes: 8,
        storyHook:
          'Suppose customer **Maya** lived in **Austin** when she placed a $500 order in January, and then moved to **Seattle** in March. When your VP of Sales runs a Q1 report for "Austin revenue", should Maya’s January $500 order count toward Austin or Seattle? **Slowly Changing Dimensions (SCD)** let you choose—and prove it in interviews!',
        sections: [
          {
            heading: '1. The 3 Classic SCD Types at a Glance',
            body: [
              '**SCD Type 1 (Overwrite):** Just replace `Austin` with `Seattle` in place. Zero history kept—simple, small table, great for fixing typos (`emial` -> `email`).',
              '**SCD Type 2 (Add New Historical Row):** Keep the old `Austin` row marked inactive (`is_current = FALSE`, `valid_to = 2026-03-01`) and insert a brand-new `Seattle` row (`is_current = TRUE`). **Gold standard** for accurate historical analytics!',
              '**SCD Type 3 (Add a Previous Column):** Keep one row per customer, and add a `previous_city` column alongside `current_city`. Tracks only the *most recent* change.',
            ],
            tablePreview: {
              title: 'SCD Type 1 vs. Type 2 vs. Type 3 Compared',
              columns: ['Type', 'How It Stores Change', 'History Kept', 'Best Use Case'],
              rows: [
                ['SCD Type 1', 'Overwrite existing column', 'None', 'Typo fixes, non-historical attributes (phone number)'],
                ['SCD Type 2', 'Insert new row with valid_from / valid_to / is_current', 'Full timeline', 'Customer city, subscription tier, rep territory'],
                ['SCD Type 3', 'Add previous_value column', 'Current + 1 prior value', 'Before/after territory realignment comparisons'],
              ],
            },
          },
          {
            heading: '2. Step-by-Step: How SCD Type 2 Works With Surrogate Keys',
            body: [
              'Notice that in **SCD Type 2**, Maya (`customer_id = 101`) now has **two rows** in `dim_customers`. So `customer_id` is no longer unique!',
              '**Step 1 — Surrogate Key (`customer_sk`):** Assign a unique warehouse ID per version: `customer_sk = 1` (Maya in Austin) and `customer_sk = 2` (Maya in Seattle).',
              '**Step 2 — Fact Table Join:** Maya’s January order in `fct_orders` points to `customer_sk = 1` (Austin). Her April order points to `customer_sk = 2` (Seattle).',
              '**Step 3 — Querying Today vs. History:** Want Maya’s current city? Filter `WHERE is_current = TRUE`. Want exact point-in-time attribution? Join `fct_orders` directly on `customer_sk`!',
            ],
            codeBlocks: [
              {
                title: 'SCD Type 2 Table & Merge Pattern in SQL',
                language: 'sql',
                code: `-- 1. Example dim_customers rows after Maya moves from Austin -> Seattle
-- customer_sk | customer_id | city    | valid_from | valid_to   | is_current
-- 1           | 101         | Austin  | 2025-06-01 | 2026-03-01 | FALSE
-- 2           | 101         | Seattle | 2026-03-01 | 9999-12-31 | TRUE

-- 2. Step A: Expire changed current rows
UPDATE dim_customers d
SET valid_to = s.updated_at,
    is_current = FALSE
FROM stg_customers s
WHERE d.customer_id = s.customer_id
  AND d.is_current = TRUE
  AND d.city <> s.city;

-- 3. Step B: Insert new active version for changed or brand-new customers
INSERT INTO dim_customers (customer_id, city, valid_from, valid_to, is_current)
SELECT s.customer_id, s.city, s.updated_at, DATE '9999-12-31', TRUE
FROM stg_customers s
LEFT JOIN dim_customers d
  ON s.customer_id = d.customer_id AND d.is_current = TRUE
WHERE d.customer_id IS NULL;`,
                explanation:
                  'First expire the old active row when an attribute changes, then insert the new active row. In dbt, `dbt snapshot` automates this entire pattern for you!',
              },
            ],
          },
          {
            heading: '3. Pro Tip: Use dbt Snapshots Instead of Hand-Rolling SCD2',
            body: [
              'In modern analytics engineering, **dbt Snapshots** (`check` or `timestamp` strategy) automatically generate `dbt_valid_from`, `dbt_valid_to`, and `dbt_scd_id` columns on every run—saving you from subtle edge cases in manual `UPDATE + INSERT` scripts.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for Duplicate Active Rows',
              text: 'Always test your SCD Type 2 table for **at most one `is_current = TRUE` row per business key** (`customer_id`). Two active rows for the same customer will double-count every order in downstream joins!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why do people put `9999-12-31` in `valid_to` instead of `NULL`?',
            a: 'Both work, but `9999-12-31` lets analysts write simple range joins (`WHERE order_date BETWEEN valid_from AND valid_to`) without needing `COALESCE(valid_to, CURRENT_DATE)` on every query.',
          },
        ],
        exercise: {
          prompt:
            'Your SaaS company wants to know how much revenue came from "Pro Plan" users in January, even if many of those users upgraded to "Enterprise Plan" in March. Which SCD type should you use for `dim_accounts`?',
          options: [
            'SCD Type 2 (historical rows with valid_from, valid_to, and is_current)',
            'SCD Type 1 (overwrite the plan column in place)',
            'SCD Type 0 (reject all plan changes)',
            'Drop the dimension table and store only JSON strings',
          ],
          answer: 'SCD Type 2 (historical rows with valid_from, valid_to, and is_current)',
          explanation:
            'SCD Type 2 preserves each account’s historical plan version so January invoices still attribute accurately to Pro Plan.',
        },
        toolbox: [
          'SCD Type 1 = overwrite in place (no history); SCD Type 2 = new row with `valid_from`/`valid_to`/`is_current` (full history); SCD Type 3 = `previous_col` (1 step).',
          'Use a surrogate key (`customer_sk`) in SCD Type 2 so fact tables link to the exact point-in-time version.',
          'In production, `dbt snapshot` automates SCD Type 2 tracking cleanly.',
        ],
      },
    ],
  },
];
