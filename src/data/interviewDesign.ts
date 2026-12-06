import type { Chapter } from '../types/curriculum';

export const interviewDesignChapters: Chapter[] = [
  {
    id: 'id-mod1-window-ctes',
    track: 'interview-design',
    numberLabel: 'Module 1 (Advanced SQL)',
    title: 'CTEs (`WITH`) & SQL Window Functions',
    tagline: 'Solving 80% of Data Engineering SQL interviews cleanly',
    summary:
      'Master Common Table Expressions (CTEs) and Window Functions (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, running SUM OVER) with live runnable queries.',
    topics: [
      {
        id: 'id-ctes-window-functions',
        title: 'CTEs & Window Functions: `ROW_NUMBER`, `RANK`, `DENSE_RANK` & `LAG`',
        subtitle: 'Calculating rankings and running totals WITHOUT collapsing rows',
        readTimeMinutes: 9,
        storyHook:
          '`GROUP BY` squashes 12 daily cookie sales rows down into 4 summary rows. But what if your manager asks: *"Show EVERY individual sale, PLUS each girl’s running total and her rank for that day?"* That’s what **Window Functions (`OVER`)** do—like adding a side-window calculation to every row!',
        sections: [
          {
            heading: '1. `ROW_NUMBER` vs. `RANK` vs. `DENSE_RANK` (Tie-Breaking Analogy)',
            body: [
              'Suppose two runners tie for 1st place (`100` pts, `100` pts, `90` pts):',
              '• **`ROW_NUMBER()`:** Assigns `1, 2, 3` (breaks ties arbitrarily—great for deduplicating!).',
              '• **`RANK()`:** Assigns `1, 1, 3` (Olympic medals: skips 2nd place after a tie!).',
              '• **`DENSE_RANK()`:** Assigns `1, 1, 2` (no gaps—best for "Top N highest salaries"!).',
            ],
            codeBlocks: [
              {
                title: 'Live SQL Lab: CTE + Window Rankings & Running Totals on cookie_sales',
                language: 'sql',
                code: `WITH daily_totals AS (
  SELECT first_name,
         sale_date,
         sales,
         SUM(sales) OVER (
           PARTITION BY first_name
           ORDER BY sale_date
         ) AS running_total,
         DENSE_RANK() OVER (
           PARTITION BY sale_date
           ORDER BY sales DESC
         ) AS daily_rank
  FROM cookie_sales
)
SELECT *
FROM daily_totals
ORDER BY sale_date, daily_rank;`,
                explanation:
                  'Click **Run in Live SQL Lab**! Notice `WITH daily_totals AS (...)` (a **CTE**) keeps the query readable, `PARTITION BY first_name` resets the running total per person, and `DENSE_RANK()` ranks each day’s sales!',
                runnable: true,
                expectedOutput:
                  'Every cookie_sales row appears alongside its cumulative running_total and daily_rank.',
              },
            ],
          },
          {
            heading: '2. Comparing Today vs. Yesterday With `LAG` & `LEAD`',
            body: [
              '• **`LAG(col, 1)`:** Peeks at the **previous** row in the window (e.g., yesterday’s sales to compute day-over-day growth!).',
              '• **`LEAD(col, 1)`:** Peeks at the **next** row in the window.',
            ],
            codeBlocks: [
              {
                title: 'Live SQL Lab: Day-over-Day Sales Change Using LAG()',
                language: 'sql',
                code: `SELECT first_name,
       sale_date,
       sales,
       LAG(sales) OVER (PARTITION BY first_name ORDER BY sale_date) AS prev_day_sales,
       ROUND(sales - LAG(sales) OVER (PARTITION BY first_name ORDER BY sale_date), 2) AS change_from_prev
FROM cookie_sales
ORDER BY first_name, sale_date;`,
                explanation:
                  'On each person’s first day, `LAG(sales)` returns `NULL` because there is no prior row in that `PARTITION BY first_name` window.',
                runnable: true,
                expectedOutput:
                  'Shows each sale alongside prev_day_sales and day-over-day delta per seller.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'When should I use a CTE (`WITH`) instead of a subquery?',
            a: 'Use a **CTE** whenever a query has 2+ logical steps or when you need to reuse the same intermediate result—it reads top-to-bottom like clean Python code instead of inside-out nested parentheses!',
          },
        ],
        exercise: {
          prompt:
            'If three employees earn `[100k, 100k, 90k]`, what ranks does `DENSE_RANK() OVER (ORDER BY salary DESC)` return?',
          options: ['1, 1, 2', '1, 1, 3', '1, 2, 3', '1, 2, 2'],
          answer: '1, 1, 2',
          explanation:
            '`DENSE_RANK()` gives tied rows the same rank (`1, 1`) and does NOT skip the next number (`2`).',
        },
        toolbox: [
          '`WITH cte AS (...)` breaks complex SQL into readable top-to-bottom steps.',
          '`OVER (PARTITION BY ... ORDER BY ...)` computes analytics without collapsing rows.',
          '`ROW_NUMBER` (1,2,3), `RANK` (1,1,3), `DENSE_RANK` (1,1,2), and `LAG`/`LEAD` (previous/next row).',
        ],
      },
    ],
  },
  {
    id: 'id-mod2-dimensional-modeling',
    track: 'interview-design',
    numberLabel: 'Module 2 (Data Modeling)',
    title: 'Dimensional Modeling: Star Schema & SCD Types 1, 2, 3',
    tagline: 'How analytics warehouses model Facts, Dimensions, and historical changes',
    summary:
      'Learn Fact vs. Dimension tables, Star vs. Snowflake Schemas, and Slowly Changing Dimensions (SCD Type 1, Type 2, Type 3) with real-life examples.',
    topics: [
      {
        id: 'id-star-schema-scd',
        title: 'Star Schema, Fact/Dimension Tables & Slowly Changing Dimensions (SCD)',
        subtitle: 'Tracking customer address or price changes accurately over time',
        readTimeMinutes: 8,
        storyHook:
          'Suppose customer **Alice** lived in **Seattle** in 2025 and bought 3 laptops, then moved to **Austin** in 2026. If you overwrite Alice’s city in the warehouse, all 2025 Seattle revenue suddenly looks like Austin revenue! **SCD Type 2** solves this cleanly.',
        sections: [
          {
            heading: '1. Fact Tables vs. Dimension Tables (Star Schema)',
            body: [
              '• **Fact Table (`fact_orders`):** Stores **measurable business events** (numbers you `SUM`/`AVG`: `amount`, `quantity`, `discount`) plus foreign keys to Dimensions. Narrow and very tall (millions/billions of rows).',
              '• **Dimension Tables (`dim_customer`, `dim_product`, `dim_date`):** Store **descriptive context** ("who, what, where, when": `customer_name`, `city`, `category`). Wide and shorter.',
              '• **Star vs. Snowflake Schema:** A **Star Schema** keeps dimensions denormalized for fast 1-hop `JOIN`s; a **Snowflake Schema** normalizes dimensions into sub-tables (`dim_city -> dim_state`).',
            ],
          },
          {
            heading: '2. Slowly Changing Dimensions (SCD Type 1, 2, 3)',
            body: [
              '• **SCD Type 1 (Overwrite):** Just `UPDATE` the old value with the new one. No history kept (good for fixing typos like `Seatle -> Seattle`).',
              '• **SCD Type 2 (Add New Row — Most Common!):** Keeps full history using `effective_from`, `effective_to`, and `is_current` (`TRUE`/`FALSE`) + a surrogate key (`customer_sk`). Old 2025 orders stay linked to Seattle; 2026 orders link to Austin!',
              '• **SCD Type 3 (Add Previous Column):** Keeps current + 1 previous value (`current_city`, `previous_city`) in the same row.',
            ],
            tablePreview: {
              title: 'SCD Type 2 Example (`dim_customer`)',
              columns: ['customer_sk', 'customer_id', 'city', 'effective_from', 'effective_to', 'is_current'],
              rows: [
                [101, 42, 'Seattle', '2025-01-01', '2026-02-28', 'false'],
                [102, 42, 'Austin', '2026-03-01', '9999-12-31', 'true'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does SCD Type 2 need a surrogate key (`customer_sk = 101, 102`) instead of just `customer_id = 42`?',
            a: 'Because `customer_id = 42` appears **twice** in `dim_customer` (once for Seattle, once for Austin)! A unique `customer_sk` lets `fact_orders` point to the exact historical version Alice had when she placed that order.',
          },
        ],
        exercise: {
          prompt:
            'Your finance team needs historical sales reports to reflect the exact city a customer lived in *at the time of purchase*, even after the customer moves. Which SCD type should you implement?',
          options: ['SCD Type 2', 'SCD Type 1', 'SCD Type 0', 'Drop the Dimension table'],
          answer: 'SCD Type 2',
          explanation:
            'SCD Type 2 inserts a new versioned row with `effective_from`, `effective_to`, `is_current`, and a surrogate key so historical facts stay accurate.',
        },
        toolbox: [
          'Fact tables store numeric metrics + FKs; Dimension tables store descriptive attributes.',
          'Star Schema = fast 1-hop joins; SCD Type 1 = overwrite; SCD Type 2 = versioned history rows; SCD Type 3 = `previous_*` column.',
        ],
      },
    ],
  },
  {
    id: 'id-mod3-kafka',
    track: 'interview-design',
    numberLabel: 'Module 3 (Kafka Streaming)',
    title: 'Apache Kafka Architecture & Event Streaming',
    tagline: 'Topics, Partitions, Consumer Groups, Offsets & Dead Letter Queues',
    summary:
      'Understand how Apache Kafka achieves million-events/sec throughput using Partitions, Consumer Groups, committed Offsets, and Dead Letter Queues (DLQs).',
    topics: [
      {
        id: 'id-kafka-deep-dive',
        title: 'Kafka Explained Simply: Topics, Partitions, Consumer Groups & DLQs',
        subtitle: 'How real-time event backbones scale without losing messages',
        readTimeMinutes: 8,
        storyHook:
          'Imagine a busy highway toll plaza: 1 lane backs up traffic for miles, so you open **6 parallel lanes (Partitions)** and hire **6 toll workers (a Consumer Group)**—each worker handles 1 lane independently at full speed!',
        sections: [
          {
            heading: 'Core Kafka Mechanics',
            body: [
              '• **Topic & Partitions:** A **Topic** (e.g., `orders-events`) is split into numbered **Partitions (`0, 1, 2...`)** across brokers. Ordering is guaranteed **within a single Partition** (via Message Key like `order_id`), NOT globally across all partitions.',
              '• **Consumer Group:** A team of consumer instances sharing one `group.id`. Kafka assigns each Partition to **at most one** consumer in the group! *(Rule of thumb: having more consumers than partitions leaves extra consumers idle!)*',
              '• **Offset:** Each message in a partition has a sequential ID (`0, 1, 2...`). Consumers commit their offset so after a crash they resume right where they stopped.',
              '• **Dead Letter Queue (DLQ):** If a corrupt/poison message crashes a consumer 3 times, send it to a `orders-dlq` topic instead of blocking the whole partition forever!',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'If a Topic has 4 Partitions and I start 6 Consumers in the same Consumer Group, what happens?',
            a: '4 consumers each read 1 partition, and **2 consumers sit completely idle**! To scale beyond 4 consumers, increase the topic’s partition count.',
          },
        ],
        exercise: {
          prompt:
            'A Kafka topic `payments` has `3` partitions. You launch `5` consumer instances in the same Consumer Group `billing-workers`. How many instances actively receive messages?',
          options: ['3 instances (2 sit idle)', '5 instances', '1 instance', '15 instances'],
          answer: '3 instances (2 sit idle)',
          explanation:
            'In Kafka, each partition can be assigned to at most one consumer within a single Consumer Group—so max active parallelism equals the partition count (3).',
        },
        toolbox: [
          'Kafka guarantees message order **per Partition** (use a Partition Key like `user_id`).',
          'Max active consumers per Consumer Group = number of Partitions.',
          'Always route poison/unparseable messages to a **Dead Letter Queue (DLQ)**.',
        ],
      },
    ],
  },
  {
    id: 'id-mod4-system-design',
    track: 'interview-design',
    numberLabel: 'Module 4 (System Design)',
    title: 'Cloud & Data System Design Principles',
    tagline: 'Partitioning, Caching, Rate Limiting, Backpressure & Data Skew',
    summary:
      'Design resilient cloud systems: handling data skew, caching with Redis, API rate limiting, backpressure with SQS/Kafka queues, and CAP theorem trade-offs.',
    topics: [
      {
        id: 'id-system-design-patterns',
        title: 'Scalable System Design: Queues, Caching, Data Skew & CAP Theorem',
        subtitle: 'Practical architectural trade-offs for Cloud & Data Engineers',
        readTimeMinutes: 8,
        storyHook:
          'Why does a system handling 100 requests/sec smoothly suddenly melt down at 10,000 requests/sec? Because databases saturate! Adding caches, queues, and balanced partitions turns brittle pipelines into elastic systems.',
        sections: [
          {
            heading: '5 Essential Cloud & Data Design Patterns',
            body: [
              '• **Buffering & Backpressure (SQS / Kafka):** Put a durable queue in front of databases/workers—during traffic spikes, the queue absorbs the burst while workers process at a steady safe pace.',
              '• **Read Caching (Redis / ElastiCache):** Cache hot read queries in RAM (sub-millisecond) so 90% of repeated reads never hit RDS/Postgres.',
              '• **Data Skew & Salting:** In Spark or Kinesis, if 80% of events have `customer_id = NULL` or one celebrity user, 1 partition melts down while 99 sit idle! Fix skew by filtering `NULL`s early or adding a random **salt prefix** (`0_key .. 9_key`).',
              '• **Small Files Problem in Data Lakes:** Writing 100,000 tiny 2 KB files to S3 makes Athena/Spark super slow because of S3 API overhead. Periodically **compact** them into 128 MB–512 MB Parquet files!',
              '• **CAP Theorem:** During a network **Partition (P)**, a distributed store chooses **Consistency (CP — reject stale reads)** or **Availability (AP — always respond, even if slightly stale)**.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the "Small Files Problem" in S3 Data Lakes?',
            a: 'Streaming pipelines that flush every 5 seconds create millions of tiny KB-sized Parquet files. Opening each file costs an S3 HTTP call—slowing Athena/Spark dramatically. Fix it with larger Firehose buffers or Iceberg/Spark `OPTIMIZE` compaction jobs!',
          },
        ],
        exercise: {
          prompt:
            'Your streaming job writes 50,000 tiny 10 KB Parquet files per day to S3, making Athena queries take minutes. What is the clean fix?',
          options: [
            'Compact small files into larger 128–256 MB Parquet files (e.g., via Spark/Iceberg compaction)',
            'Switch from Parquet to uncompressed XML',
            'Delete the Glue Data Catalog',
            'Disable S3 encryption',
          ],
          answer:
            'Compact small files into larger 128–256 MB Parquet files (e.g., via Spark/Iceberg compaction)',
          explanation:
            'Compacting tiny files into ~128–256 MB Parquet files eliminates thousands of S3 metadata/GET calls and unlocks fast columnar scans.',
        },
        toolbox: [
          'Use queues (SQS/Kafka) for backpressure and Redis for hot-read caching.',
          'Solve **Data Skew** with salting/filtering and solve **Small Files** with Parquet compaction.',
        ],
      },
      {
        id: 'id-saas-multitenant-dw',
        title: 'System Design: Multi-Tenant SaaS Analytics Warehouse (Isolation vs. Cost)',
        subtitle: 'Serving 5,000 B2B customers on one analytics platform without leaking a single row',
        readTimeMinutes: 9,
        storyHook:
          'You are building embedded analytics for a B2B SaaS app (like Shopify or Toast). You have **4,800 small coffee shops** and **20 massive enterprise chains**. If you spin up 4,820 separate Snowflake/Redshift clusters, your cloud bill explodes; if you dump everyone into one table without guardrails, one noisy enterprise query slows down everyone—or worse, **Customer A sees Customer B’s revenue**!',
        sections: [
          {
            heading: 'Step 1: The Three Multi-Tenancy Storage Models',
            body: [
              '• **1. Pooled (Shared DB + Shared Tables + `tenant_id`):** All tenants live in one `fact_orders` table partitioned/clustered by `(tenant_id, order_date)`. Cheapest and easiest to migrate schemas, but requires strict **Row-Level Security (RLS)**.',
              '• **2. Bridge (Shared Cluster + Schema-per-Tenant):** Each tenant gets `tenant_42.fact_orders`. Cleaner logical isolation and easy GDPR delete (`DROP SCHEMA`), but 5,000 tenants = 50,000 tables (slows down catalog metadata & dbt!).',
              '• **3. Silo (Dedicated Database / Warehouse per Tenant):** Enterprise VIPs get their own isolated Snowflake account or S3 prefix + KMS key. Highest cost, zero noisy-neighbor risk, required for strict HIPAA/PCI compliance.',
            ],
            tablePreview: {
              title: 'Multi-Tenant Warehouse Tradeoff Matrix',
              columns: ['Model', 'Cost Efficiency', 'Isolation & Compliance', 'Operational Overhead'],
              rows: [
                ['Pooled (`tenant_id` column + RLS)', 'Highest (best packing)', 'Logical (Row-Level Security)', 'Low (1 schema, 1 dbt run)'],
                ['Bridge (Schema per tenant)', 'Medium', 'Schema-level + per-schema IAM', 'High at >1,000 tenants'],
                ['Silo (Dedicated DB / KMS key)', 'Lowest (idle capacity)', 'Physical + BYOK encryption', 'Automated via Terraform'],
              ],
            },
          },
          {
            heading: 'Step 2: Preventing Data Leaks & Noisy Neighbors (Hybrid Tiered Design)',
            body: [
              '• **Hybrid Tiered Architecture (Interview Gold Answer!):** Put 95% of SMB tenants in a **Pooled** tier (clustered by `tenant_id`), and offer a **Silo** tier (dedicated compute warehouse + S3 prefix + Customer-Managed KMS Key) as an Enterprise add-on!',
              '• **Enforce Row-Level Security (RLS) in the DB, Not Just App Code:** Never trust `WHERE tenant_id = ?` in Python alone. Use Postgres/Snowflake **Row Access Policies** bound to a session variable (`SET app.current_tenant = \'t_42\'`) so even a forgotten `WHERE` clause returns 0 rows.',
              '• **Tame Noisy Neighbors:** Route SMB interactive queries to a fast auto-scaling warehouse with a **15-second statement timeout**, and route heavy Enterprise CSV exports to a separate async compute pool.',
            ],
            codeBlocks: [
              {
                title: 'PostgreSQL / Warehouse Row-Level Security (RLS) Policy',
                language: 'sql',
                code: `-- 1. Enable RLS on the shared multi-tenant table
ALTER TABLE fact_orders ENABLE ROW LEVEL SECURITY;

-- 2. Database enforces tenant_id automatically on every SELECT/INSERT
CREATE POLICY tenant_isolation_policy ON fact_orders
  USING (tenant_id = current_setting('app.current_tenant', true));

-- 3. At query time, the API sets the tenant from the verified JWT:
SET LOCAL app.current_tenant = 'tenant_coffee_shop_42';
SELECT COUNT(*), SUM(amount_usd) FROM fact_orders;`,
                explanation:
                  'Even if a developer writes `SELECT * FROM fact_orders` without a `WHERE` clause, the database automatically filters to `tenant_coffee_shop_42`.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does `tenant_id` come FIRST in the clustering/sort key `(tenant_id, order_date)`?',
            a: 'Because 99% of SaaS dashboard queries filter by **one tenant** (`WHERE tenant_id = 42 AND order_date >= ...`). Putting `tenant_id` first lets the warehouse skip 99.9% of micro-partitions!',
          },
        ],
        exercise: {
          prompt:
            'You are designing an analytics warehouse for 10,000 SMB customers and 15 regulated Enterprise banks. Which architecture balances cost, security, and maintainability?',
          options: [
            'Hybrid: Pooled tables with Row-Level Security & `(tenant_id, date)` clustering for SMBs + Silo dedicated warehouses/KMS for Enterprise banks',
            '10,015 separate Redshift clusters managed manually',
            'One shared table with no `tenant_id` column, filtered only in React',
            'Exporting CSVs to a public S3 bucket every night',
          ],
          answer:
            'Hybrid: Pooled tables with Row-Level Security & `(tenant_id, date)` clustering for SMBs + Silo dedicated warehouses/KMS for Enterprise banks',
          explanation:
            'A hybrid tiered model keeps SMB unit economics low while giving regulated Enterprise tenants physical & cryptographic isolation.',
        },
        toolbox: [
          'Know the 3 models: **Pooled** (`tenant_id`), **Bridge** (schema-per-tenant), and **Silo** (dedicated DB/KMS).',
          'Use **Hybrid Tiering** (Pooled for SMB + Silo for Enterprise) + **DB-enforced Row-Level Security (RLS)**.',
          'Isolate **noisy neighbors** with separate compute pools and query timeouts.',
        ],
      },
    ],
  },
  {
    id: 'id-mod5-interview-qa',
    track: 'interview-design',
    numberLabel: 'Module 5 (Interview Prep)',
    title: 'Top Cloud, Data Engineering, SQL & Python Interview Q&A',
    tagline: 'Crisp, memorable answers to the most frequently asked interview questions',
    summary:
      'Review side-by-side answers to classic interview questions across SQL, Python OOP, AWS Data Engineering, Docker, and Kubernetes.',
    topics: [
      {
        id: 'id-top-interview-questions',
        title: 'Must-Know Interview Questions & Real-Life Answers',
        subtitle: 'SQL, Python, Cloud, Data Engineering & DevOps rapid-fire review',
        readTimeMinutes: 8,
        storyHook:
          'Interviews rarely ask you to recite textbook paragraphs—they test whether you understand *why* things work and can explain them clearly with real examples!',
        sections: [
          {
            heading: 'Top 8 Interview Comparisons at a Glance',
            body: [
              'Review these high-frequency questions before every technical screen:',
            ],
            tablePreview: {
              title: 'Rapid-Fire Interview Cheat Sheet',
              columns: ['Question', 'Crisp Plain-English Answer'],
              rows: [
                ['WHERE vs. HAVING (SQL)', 'WHERE filters raw rows BEFORE grouping; HAVING filters aggregated groups AFTER GROUP BY.'],
                ['DELETE vs. TRUNCATE vs. DROP', 'DELETE removes filtered rows (logged, rollbackable); TRUNCATE empties whole table fast; DROP deletes table + schema.'],
                ['Python List vs. Tuple vs. Set vs. Dict', 'List = ordered mutable; Tuple = ordered immutable; Set = unique unordered O(1) lookup; Dict = key/value O(1) lookup.'],
                ['OOP: Vehicle->Car vs. PeterParker->SpiderMan', 'Use permanent "is-a" subtypes (Vehicle->Car, Payment->CreditCardPayment), NOT temporary role-switching (PeterParker->SpiderMan).'],
                ['ETL vs. ELT', 'ETL transforms in Spark/Python BEFORE loading; ELT loads raw to Cloud Warehouse/Lake first and transforms via SQL/dbt.'],
                ['AWS Glue vs. EMR Serverless', 'Glue = integrated serverless PySpark + Crawlers + Bookmarks; EMR Serverless = pure open-source Spark/Hive with fine tuning.'],
                ['CloudWatch vs. CloudTrail', 'CloudWatch watches metrics & app logs; CloudTrail records an audit trail of WHO ran WHICH AWS API call.'],
                ['K8s Readiness vs. Liveness Probe', 'Readiness stops routing traffic to busy Pods; Liveness restarts stuck/deadlocked containers.'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the #1 mistake candidates make when asked a System Design or OOP question?',
            a: 'Jumping straight into buzzwords without clarifying requirements or using confusing analogies! Start with a concrete, standard example (`Vehicle -> Car`, `S3 -> Glue -> Redshift`), state your assumptions, and explain *why* you chose each piece.',
          },
        ],
        exercise: {
          prompt:
            'In SQL, you want to find only cities where the **average** order amount is over `$100`. Which clause filters on `AVG(amount) > 100`?',
          options: ['HAVING AVG(amount) > 100', 'WHERE AVG(amount) > 100', 'ORDER BY AVG(amount) > 100', 'DISTINCT AVG(amount)'],
          answer: 'HAVING AVG(amount) > 100',
          explanation:
            '`WHERE` runs before `GROUP BY` and cannot reference aggregate functions like `AVG()`; `HAVING` filters grouped results after `GROUP BY`.',
        },
        toolbox: [
          '`WHERE` filters rows; `HAVING` filters groups.',
          'Always pair technical definitions with clean real-world examples (`Vehicle -> Car`, `S3 -> Glue -> Athena`).',
        ],
      },
      {
        id: 'id-rate-limiter-idempotency',
        title: 'System Design: Distributed Rate Limiter & Idempotent Payment/ETL APIs',
        subtitle: 'Stopping abusive traffic spikes and preventing double-charges when clients retry',
        readTimeMinutes: 9,
        storyHook:
          'Two classic production disasters happen on the same Friday night: **(1)** A buggy partner script hammers your ingestion API with 50,000 requests/sec and crashes your database; **(2)** A mobile user’s network drops mid-checkout, their app retries `POST /charge` 3 times, and they get **charged $300 instead of $100**. Solving both requires a **Distributed Rate Limiter** and **Idempotency Keys**!',
        sections: [
          {
            heading: 'Step 1: Distributed Rate Limiting Algorithms (Why Redis Wins)',
            body: [
              '• **Why In-Memory Counters Fail:** If you have 10 API servers behind a Load Balancer and each counts requests in local RAM, a user gets `10 × limit`! You need a **central, ultra-fast shared store like Redis** (with atomic Lua scripts or `INCR` + `EXPIRE`).',
              '• **Token Bucket (Best All-Rounder):** A bucket holds up to `B` tokens and refills at `R` tokens/sec. Allows short healthy **bursts** while enforcing a steady average rate (used by AWS API Gateway & Stripe).',
              '• **Sliding Window Log / Counter:** Avoids the "boundary spike" of Fixed Windows (where a user sends 100 requests at `12:00:59` and 100 more at `12:01:01`—200 requests in 2 seconds!).',
              '• **Fail-Open vs. Fail-Closed:** If Redis goes down, should your API **fail-open** (allow requests briefly so customers aren’t blocked) or **fail-closed** (block requests—used for high-security auth/payments)? Always state this tradeoff in interviews!',
            ],
            tablePreview: {
              title: 'Rate Limiting Algorithms at a Glance',
              columns: ['Algorithm', 'Burst Handling', 'Memory / Redis Cost', 'Best Use Case'],
              rows: [
                ['Fixed Window Counter', 'Poor (2x boundary spike)', 'Tiny (1 key per window)', 'Simple internal quotas'],
                ['Token Bucket', 'Great (allows controlled burst)', 'Tiny (2 fields: tokens, last_refill)', 'Public REST APIs (Stripe, AWS)'],
                ['Sliding Window Counter', 'Smooth (weighted overlap)', 'Small (2 counters)', 'Strict per-minute SLA enforcement'],
              ],
            },
          },
          {
            heading: 'Step 2: Idempotent Payment & ETL APIs (`Idempotency-Key`)',
            body: [
              '• **What Idempotency Means:** Calling the same operation 1 time or 5 times with the same **`Idempotency-Key` (UUID)** produces the **exact same result**—never a duplicate charge or duplicate ETL row!',
              '• **How It Works Step-by-Step:**',
              '• **1.** Client generates a UUID (`Idempotency-Key: 9b1deb4d-...`) before calling `POST /payments` or `POST /etl/trigger`.',
              '• **2.** Server checks `idempotency_store` (Postgres unique constraint or DynamoDB conditional write `attribute_not_exists(key)`).',
              '• **3.** **First request:** Acquires lock (`status = IN_PROGRESS`), executes charge/ETL, saves `(status = COMPLETED, response_body)`, and returns `200 OK`.',
              '• **4.** **Retry request (same key):** Sees `COMPLETED` and immediately returns the **saved `200 OK` response** without charging the card again! (If payload differs for the same key, return `422 Unprocessable Entity`).',
            ],
            codeBlocks: [
              {
                title: 'Runnable Demo: Token Bucket + Idempotency Store in Python',
                language: 'python',
                code: `import time

class TokenBucket:
    def __init__(self, capacity: int, refill_per_sec: float):
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self.tokens = float(capacity)
        self.last = time.monotonic()

    def allow(self) -> bool:
        now = time.monotonic()
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.refill_per_sec)
        self.last = now
        if self.tokens >= 1.0:
            self.tokens -= 1.0
            return True
        return False

idempotency_cache: dict[str, dict] = {}
def charge_once(idem_key: str, amount: int) -> dict:
    if idem_key in idempotency_cache:
        return {"status": "cached_replay", **idempotency_cache[idem_key]}
    result = {"charged_usd": amount, "tx_id": "tx_1001"}
    idempotency_cache[idem_key] = result
    return {"status": "new_charge", **result}

bucket = TokenBucket(capacity=2, refill_per_sec=1.0)
print("Req 1 allowed:", bucket.allow(), "|", charge_once("uuid-abc", 100))
print("Req 2 allowed:", bucket.allow(), "|", charge_once("uuid-abc", 100))
print("Req 3 allowed (burst exhausted):", bucket.allow())`,
                explanation:
                  'Run this in the Live Python Lab! Notice how the 2nd call with `uuid-abc` replays the cached transaction instead of double-charging, and the 3rd rapid call is rate-limited (`False` -> `HTTP 429`).',
                runnable: true,
                expectedOutput:
                  "Req 1 allowed: True | {'status': 'new_charge', 'charged_usd': 100, 'tx_id': 'tx_1001'}\nReq 2 allowed: True | {'status': 'cached_replay', 'charged_usd': 100, 'tx_id': 'tx_1001'}\nReq 3 allowed (burst exhausted): False",
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'What HTTP status code should a Rate Limiter return, and what header helps well-behaved clients?',
            a: 'Return **`429 Too Many Requests`** along with a **`Retry-After`** header (e.g., `Retry-After: 5`) so SDKs know to back off instead of retrying immediately in a tight loop.',
          },
        ],
        exercise: {
          prompt:
            'A client’s network times out after sending `POST /v1/payments` with `Idempotency-Key: k-999`, even though your server actually succeeded. The client retries with the same `Idempotency-Key: k-999`. What should your server do?',
          options: [
            'Return the stored original response (`200 OK` + original `tx_id`) without charging the customer again',
            'Charge the customer a second time and return a new `tx_id`',
            'Delete the first transaction from the database',
            'Return `429 Too Many Requests` permanently',
          ],
          answer: 'Return the stored original response (`200 OK` + original `tx_id`) without charging the customer again',
          explanation:
            'Idempotency keys guarantee at-most-once side effects even when clients safely retry on network timeouts.',
        },
        toolbox: [
          'Use **Redis + Token Bucket** (or Sliding Window) for distributed rate limiting; return **`429 Too Many Requests`** + `Retry-After`.',
          'State the **Fail-Open vs. Fail-Closed** Redis outage tradeoff explicitly in system design interviews.',
          'Protect `POST` mutations & ETL triggers with an **`Idempotency-Key` + DB unique constraint** so retries never duplicate work.',
        ],
      },
    ],
  },
];
