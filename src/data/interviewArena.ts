import type { Chapter } from '../types/curriculum';

export const interviewArenaChapters: Chapter[] = [
  {
    id: 'ia-mod1-sql-drills',
    track: 'interview-arena',
    numberLabel: 'Module 1 (SQL Drills)',
    title: 'Top SQL Interview Patterns (Window Functions, Retention & Deduplication)',
    tagline: 'Master the 5 SQL patterns tested in 90% of Data Engineering & Analytics interviews',
    summary:
      'Step-by-step walkthrough of Nth highest salary, deduplicating event logs with ROW_NUMBER(), running totals, YoY growth with LAG(), and user retention cohorts.',
    topics: [
      {
        id: 'ia-sql-top-patterns',
        title: '5 SQL Interview Patterns Every Data Engineer Must Know',
        subtitle: 'With runnable examples you can test immediately in the Live SQL Lab',
        readTimeMinutes: 10,
        storyHook:
          'Interviewers rarely ask tricky syntax trivia—they test whether you can **deduplicate messy event logs**, **compare today vs. yesterday (`LAG`)**, and **rank top-N per group (`DENSE_RANK`)** cleanly without slow self-joins.',
        sections: [
          {
            heading: '1. Deduplicating Records & Top-N Per Group (`ROW_NUMBER` / `DENSE_RANK`)',
            body: [
              '**Real-world scenario:** Your Kafka consumer re-delivered 3 duplicate order events. Keep only the *latest* event per `order_id`.',
              'Wrap `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ... DESC)` inside a **CTE** (`WITH ranked AS (...)`) and filter `WHERE rn = 1`.',
              'Use `DENSE_RANK()` instead of `ROW_NUMBER()` when ties should share the same rank (e.g., "Top 3 salaries per department").',
            ],
            codeBlocks: [
              {
                title: 'Run in SQL Lab: Rank Cookie Sales Per Seller',
                language: 'sql',
                runnable: true,
                code: `WITH ranked_sales AS (
  SELECT
    first_name,
    sale_date,
    sales,
    DENSE_RANK() OVER (
      PARTITION BY first_name
      ORDER BY sales DESC
    ) AS day_rank
  FROM cookie_sales
)
SELECT first_name, sale_date, sales, day_rank
FROM ranked_sales
WHERE day_rank <= 2
ORDER BY first_name, day_rank;`,
                explanation:
                  'Notice how the CTE cleanly isolates the window function so we can filter `WHERE day_rank <= 2` in the outer `SELECT`.',
              },
            ],
          },
          {
            heading: '2. Day-over-Day / Month-over-Month Growth (`LAG`) & Running Totals',
            body: [
              'Whenever an interview says *"compare each day to the previous day"* or *"compute a cumulative running total"*, reach for `LAG()` and `SUM(...) OVER (ORDER BY ...)`.',
            ],
            codeBlocks: [
              {
                title: 'Run in SQL Lab: Daily Revenue + Previous Day Comparison',
                language: 'sql',
                runnable: true,
                code: `WITH daily AS (
  SELECT sale_date, ROUND(SUM(sales), 2) AS total_sales
  FROM cookie_sales
  GROUP BY sale_date
)
SELECT
  sale_date,
  total_sales,
  LAG(total_sales) OVER (ORDER BY sale_date) AS prev_day_sales,
  ROUND(
    total_sales - LAG(total_sales) OVER (ORDER BY sale_date),
    2
  ) AS diff_from_prev
FROM daily
ORDER BY sale_date;`,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why can’t I write `WHERE ROW_NUMBER() OVER (...) = 1` directly without a CTE?',
            a: 'In SQL execution order, `WHERE` runs **before** window functions (`SELECT` / `OVER`). Wrapping the window function in a CTE or subquery lets the outer `WHERE` filter on the computed rank.',
          },
        ],
        exercise: {
          prompt:
            'Which window function should you use if two employees tie for the highest salary and you want BOTH to have rank `1`, and the next salary to have rank `2`?',
          options: ['DENSE_RANK()', 'ROW_NUMBER()', 'RANK()', 'LAG()'],
          answer: 'DENSE_RANK()',
          explanation:
            '`DENSE_RANK()` gives `1, 1, 2` (no gaps), whereas `RANK()` skips to `3` (`1, 1, 3`) and `ROW_NUMBER()` assigns arbitrary `1, 2, 3`.',
        },
        toolbox: [
          'Use `ROW_NUMBER() ... WHERE rn = 1` inside a CTE to deduplicate event streams.',
          'Use `DENSE_RANK()` for Top-N per group when ties must not be skipped.',
          'Use `LAG()` / `LEAD()` for day-over-day comparisons instead of expensive self-joins.',
        ],
      },
      {
        id: 'ia-tricky-sql-edge-cases',
        title: '10 Tricky SQL Interview Edge Cases (`NULL`s, `NOT IN`, Outer Join `WHERE` Traps)',
        subtitle: 'The subtle SQL gotchas that trip up even senior engineers in live coding rounds',
        readTimeMinutes: 10,
        storyHook:
          'You wrote a clean `LEFT JOIN` and a `NOT IN` subquery—and your query silently returned **0 rows**! Why? Because SQL uses **three-valued logic (`TRUE`, `FALSE`, `UNKNOWN`)**, and `NULL` behaves like a black hole in comparisons. Master these 10 edge cases and you will never get blindsided in a SQL interview!',
        sections: [
          {
            heading: 'Trap 1–5: `NULL` Logic, `NOT IN`, `COUNT(*)`, and `LEFT JOIN ... WHERE`',
            body: [
              '• **1. `NOT IN` with a single `NULL` returns ZERO rows:** `x NOT IN (1, 2, NULL)` evaluates to `x != 1 AND x != 2 AND x != NULL` → `UNKNOWN` for every row! **Fix:** Use `NOT EXISTS` or `WHERE col IS NOT NULL` inside the subquery.',
              '• **2. `LEFT JOIN` turned into an `INNER JOIN` by `WHERE`:** Putting `WHERE r.status = \'paid\'` on the right table drops all unmatched `NULL` rows! **Fix:** Move right-table filters into the **`ON`** clause (`LEFT JOIN orders r ON u.id = r.user_id AND r.status = \'paid\'`).',
              '• **3. `COUNT(*)` vs. `COUNT(col)` vs. `AVG(col)`:** `COUNT(*)` counts `NULL`s; `COUNT(col)` and `AVG(col)` **skip `NULL`s** (which can inflate `AVG` if missing values should be `0`—use `AVG(COALESCE(col, 0))`!).',
              '• **4. `col = NULL` vs. `col IS NULL`:** `NULL = NULL` is `UNKNOWN`, never `TRUE`. Always use `IS NULL`, `IS NOT NULL`, or `IS DISTINCT FROM`.',
              '• **5. `NULL`s in `GROUP BY` & `ORDER BY`:** `GROUP BY` groups all `NULL`s into **one bucket**; in `ORDER BY`, Postgres puts `NULL`s **last** on `ASC` (use `NULLS LAST` / `NULLS FIRST` explicitly!).',
            ],
            codeBlocks: [
              {
                title: 'Safe SQL Patterns for Traps 1, 2 & 3',
                language: 'sql',
                code: `-- Trap 1 Fix: Use NOT EXISTS instead of NOT IN (immune to NULLs!)
SELECT c.customer_id
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM banned_customers b
  WHERE b.customer_id = c.customer_id
);

-- Trap 2 Fix: Filter the right table in ON, not WHERE
SELECT u.user_id, COUNT(o.order_id) AS paid_orders
FROM users u
LEFT JOIN orders o
  ON u.user_id = o.user_id AND o.status = 'paid'
GROUP BY u.user_id;`,
                explanation:
                  '`NOT EXISTS` safely handles `NULL`s in `banned_customers`, and putting `o.status = \'paid\'` in `ON` preserves users with `0` paid orders.',
              },
            ],
          },
          {
            heading: 'Trap 6–10: Join Multipliers, Window Frames, Division & Date Boundaries',
            body: [
              '• **6. Many-to-Many Join Fan-Out (Inflated `SUM`):** Joining `orders` (1 row) to `order_items` (3 rows) and `payments` (2 rows) creates `3 × 2 = 6` rows—tripling `SUM(order_total)`! **Fix:** Pre-aggregate each child table in a CTE before joining.',
              '• **7. `RANGE` vs. `ROWS` in Window Functions:** With duplicate `ORDER BY` values, `SUM(x) OVER (ORDER BY dt)` defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`—summing **all ties together**! Use `ROWS BETWEEN ...` for strict row-by-row running totals.',
              '• **8. Integer Division Truncation:** In Postgres/SQL Server, `5 / 2` returns **`2`**, not `2.5`! **Fix:** Multiply by `1.0` (`5 * 1.0 / 2`) or `CAST(5 AS DECIMAL)`.',
              '• **9. Divide-by-Zero Crash:** Always guard denominators with `NULLIF(denominator, 0)` (e.g., `revenue / NULLIF(sessions, 0)`).',
              '• **10. `BETWEEN` on Timestamps:** `dt BETWEEN \'2026-01-01\' AND \'2026-01-31\'` misses `2026-01-31 14:30:00`! **Fix:** Use half-open intervals: `dt >= \'2026-01-01\' AND dt < \'2026-02-01\'`.',
            ],
            tablePreview: {
              title: 'Quick Cheat Sheet: 10 SQL Traps & Instant Fixes',
              columns: ['Trap', 'Broken Pattern', 'Safe Production Fix'],
              rows: [
                ['NOT IN + NULL', 'WHERE id NOT IN (SELECT id ...)', 'WHERE NOT EXISTS (SELECT 1 ...)'],
                ['Outer Join + WHERE', 'LEFT JOIN b ... WHERE b.x = 1', 'LEFT JOIN b ON ... AND b.x = 1'],
                ['Integer Division', 'clicks / impressions', 'clicks * 1.0 / NULLIF(impressions, 0)'],
                ['Timestamp BETWEEN', "ts BETWEEN '2026-01-01' AND '2026-01-31'", "ts >= '2026-01-01' AND ts < '2026-02-01'"],
                ['Window Ties', 'SUM(v) OVER (ORDER BY dt)', 'SUM(v) OVER (ORDER BY dt ROWS UNBOUNDED PRECEDING)'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does `WHERE a.id NOT IN (1, 2, NULL)` return 0 rows instead of ignoring the `NULL`?',
            a: 'Because `a.id NOT IN (1, 2, NULL)` expands to `a.id != 1 AND a.id != 2 AND a.id != NULL`. Since `a.id != NULL` is `UNKNOWN`, `TRUE AND TRUE AND UNKNOWN` evaluates to `UNKNOWN`, and `WHERE` only keeps `TRUE` rows!',
          },
        ],
        exercise: {
          prompt:
            'You want all customers—including those with 0 refunded orders—along with their count of `refunded` orders. Which query is correct?',
          options: [
            "LEFT JOIN orders o ON c.id = o.customer_id AND o.status = 'refunded'",
            "LEFT JOIN orders o ON c.id = o.customer_id WHERE o.status = 'refunded'",
            "INNER JOIN orders o ON c.id = o.customer_id AND o.status = 'refunded'",
            "WHERE c.id NOT IN (SELECT customer_id FROM orders)",
          ],
          answer: "LEFT JOIN orders o ON c.id = o.customer_id AND o.status = 'refunded'",
          explanation:
            "Filtering `o.status = 'refunded'` in the `ON` clause keeps unmatched customers (returning `0` for `COUNT(o.id)`), whereas putting it in `WHERE` turns the `LEFT JOIN` into an `INNER JOIN`.",
        },
        toolbox: [
          'Prefer **`NOT EXISTS`** over `NOT IN` whenever the subquery column can be `NULL`.',
          'Put right-table filters in **`ON`** (not `WHERE`) for `LEFT JOIN`s, and use `>=` / `<` for timestamp ranges.',
          'Guard ratios with **`* 1.0 / NULLIF(denom, 0)`** and pre-aggregate before joining multiple 1-to-many tables.',
        ],
      },
    ],
  },
  {
    id: 'ia-mod2-py-drills',
    track: 'interview-arena',
    numberLabel: 'Module 2 (Python Drills)',
    title: 'Top Python & Data Engineering Coding Drills',
    tagline: 'Clean, O(n) Python patterns for log parsing, retries, and streaming deduplication',
    summary:
      'Practice the Python data-engineering coding patterns interviewers test live: dictionary grouping, bounded deduplication, and exponential backoff.',
    topics: [
      {
        id: 'ia-python-coding-drills',
        title: 'Python Coding Drills: Grouping Logs, Retries & Sliding Windows',
        subtitle: 'Write clean O(n) Python instead of nested O(n²) loops',
        readTimeMinutes: 8,
        storyHook:
          'In Data Engineering Python rounds, interviewers rarely ask binary-tree inversions—they hand you a messy list of JSON/log events and say: *"Group errors by service, deduplicate within 5 minutes, and retry failed API calls safely."* ',
        sections: [
          {
            heading: '1. O(n) Grouping & Counting With `collections.defaultdict` / `Counter`',
            body: [
              'Avoid writing `if key not in d: d[key] = []` everywhere—`defaultdict(list)` and `Counter` make aggregation code twice as short and bug-free.',
            ],
            codeBlocks: [
              {
                title: 'Run in Python Lab: Aggregate Error Counts & Latency by Service',
                language: 'python',
                runnable: true,
                code: `from collections import defaultdict

logs = [
    ("auth", 200, 18),
    ("orders", 500, 420),
    ("auth", 502, 310),
    ("orders", 500, 510),
    ("orders", 200, 45),
]

errors_by_service = defaultdict(list)
for service, status, ms in logs:
    if status >= 500:
        errors_by_service[service].append(ms)

for svc, latencies in errors_by_service.items():
    avg_ms = sum(latencies) / len(latencies)
    print(f"{svc}: {len(latencies)} errors, avg {avg_ms:.1f}ms")`,
                expectedOutput: `orders: 2 errors, avg 465.0ms
auth: 1 errors, avg 310.0ms`,
              },
            ],
          },
          {
            heading: '2. Exponential Backoff With Jitter (API Ingestion Standard)',
            body: [
              'If a downstream API returns `429 Too Many Requests` or `503`, hammering it in a `while True` loop makes the outage worse. Wait `base * (2 ** attempt) + random_jitter` seconds between retries.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why check `if item in seen_set:` instead of `if item in seen_list:`?',
            a: 'A `set` lookup is **O(1)** (instant hash lookup), whereas a `list` lookup is **O(n)** (scans from start to end). On 1 million event IDs, a `list` takes minutes while a `set` finishes in under 0.2 seconds!',
          },
        ],
        exercise: {
          prompt:
            'You need to deduplicate 5 million user IDs in Python as fast as possible while preserving order. Which data structure gives O(1) membership checks?',
          options: ['set', 'list', 'tuple', 'deque'],
          answer: 'set',
          explanation:
            'Python `set` uses a hash table for O(1) average-time `in` lookups, avoiding O(n²) slowdowns.',
        },
        toolbox: [
          'Use `set` for O(1) deduplication checks instead of `list`.',
          'Use `collections.defaultdict` and `Counter` for clean single-pass log aggregation.',
          'Always add **exponential backoff + jitter** when retrying external APIs.',
        ],
      },
    ],
  },
  {
    id: 'ia-mod3-troubleshooting',
    track: 'interview-arena',
    numberLabel: 'Module 3 (Troubleshooting)',
    title: 'Real-World CloudOps & Pipeline Troubleshooting Drills',
    tagline: 'How senior engineers diagnose broken Pods, IAM errors, and 100%-full disks in 5 minutes',
    summary:
      'Step-by-step root-cause playbook for the 4 most common production incidents and scenario-based interview questions.',
    topics: [
      {
        id: 'ia-troubleshooting-drills',
        title: '4 Production Outage Scenarios: Symptom → Root Cause → Exact Fix',
        subtitle: 'Nail "What would you check first if..." interview questions',
        readTimeMinutes: 9,
        storyHook:
          'Senior interviews always include a scenario round: *"A Kubernetes pod is in `CrashLoopBackOff`, or an S3 job throws `AccessDenied`—what exact commands do you run first?"* Having a calm, repeatable checklist beats guessing every time.',
        sections: [
          {
            heading: 'Scenario Cheat Sheet: Symptom → First Command → Root Cause',
            body: [
              'Walk through each scenario systematically from **layer to layer** (logs → config/IAM → resources → network):',
            ],
            tablePreview: {
              title: 'Production Troubleshooting Playbook',
              columns: ['Incident Symptom', 'First Diagnostic Step', 'Most Common Root Cause & Fix'],
              rows: [
                ['K8s Pod in `CrashLoopBackOff`', '`kubectl logs <pod> --previous` & `kubectl describe pod`', 'Missing env var/Secret, bad DB host, or OOMKilled (`exit code 137` → raise memory limit).'],
                ['S3 `AccessDenied` despite IAM Role', 'Check **4 gates**: IAM Policy, Bucket Policy, KMS Key Policy, VPC Endpoint Policy', 'Bucket encrypted with SSE-KMS (`kms:Decrypt` missing) or explicit `Deny` in Bucket Policy.'],
                ['Linux says `No space left on device` but `df -h` shows 60% used', 'Run `df -i` (inodes) and `lsof +L1`', 'Millions of tiny files exhausted **inodes**, OR a deleted log file is still held open by a running process (restart service).'],
                ['Airflow DAG stuck in `queued`', 'Check Scheduler logs, Pool slots, and Worker heartbeat', 'Pool full (`default_pool`), `max_active_runs` reached, or Celery/K8s worker out of memory.'],
              ],
            },
            callout: {
              type: 'brain-tip',
              title: 'The `--previous` Flag Saves Lives in Kubernetes',
              text: 'When a container crashes and restarts, `kubectl logs <pod>` shows the *new* empty container! Always add `--previous` (`kubectl logs <pod> --previous`) to read the stack trace from the container that just died.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What does Kubernetes exit code `137` mean?',
            a: '`137 = 128 + 9 (SIGKILL)`. In Kubernetes, it almost always means the container exceeded its memory `limits` and was **OOMKilled** (Out-Of-Memory Killed) by the Linux kernel.',
          },
        ],
        exercise: {
          prompt:
            'Your S3 bucket uses SSE-KMS encryption. An EC2 IAM Role already has `s3:GetObject` on the bucket, yet downloads still fail with `AccessDenied`. What permission is most likely missing?',
          options: [
            '`kms:Decrypt` on the KMS key used to encrypt the S3 objects',
            '`ec2:RebootInstances` on the EC2 instance',
            '`route53:ListHostedZones` on DNS',
            '`s3:CreateBucket` on the account',
          ],
          answer: '`kms:Decrypt` on the KMS key used to encrypt the S3 objects',
          explanation:
            'With SSE-KMS, the caller needs **both** `s3:GetObject` and `kms:Decrypt` (allowed in both the IAM policy and the KMS key policy).',
        },
        toolbox: [
          'Always check `kubectl logs <pod> --previous` and `kubectl describe pod` for `CrashLoopBackOff` / `OOMKilled` (exit 137).',
          'For S3 `AccessDenied`, check IAM Policy + Bucket Policy + KMS Key Policy (`kms:Decrypt`).',
          'Check `df -i` (inodes) and `lsof +L1` (deleted open files) when disk errors contradict `df -h`.',
        ],
      },
    ],
  },
  {
    id: 'ia-mod4-resume-playbook',
    track: 'interview-arena',
    numberLabel: 'Module 4 (Career)',
    title: 'Resume, Portfolio & LinkedIn Playbook',
    tagline: 'Turn your CloudOpsSolution projects into recruiter-ready impact bullets',
    summary:
      'How to frame Medallion Lakehouse, Streaming Fraud, and Docker/K8s/Terraform capstones using the X-Y-Z impact formula.',
    topics: [
      {
        id: 'ia-resume-linkedin-playbook',
        title: 'How to Present Your Capstone Projects on Resumes & Interviews',
        subtitle: 'Replacing weak "Built a pipeline" bullets with measurable engineering impact',
        readTimeMinutes: 6,
        storyHook:
          'Recruiters spend 7 seconds scanning a resume. Saying *"Worked on AWS S3 and Spark"* blends into 500 other applicants. Saying *"Designed a 3-layer Medallion Lakehouse on S3 + PySpark + dbt, cutting query scan costs by 65% via Parquet partitioning"* gets callbacks!',
        sections: [
          {
            heading: '1. The Google X-Y-Z Resume Bullet Formula',
            body: [
              'Write every project bullet as: **Accomplished [X], measured by [Y], by doing [Z].**',
              '• **Data Engineering (Capstone 1):** *"Built an idempotent Bronze→Silver→Gold Lakehouse on S3, PySpark, and dbt with automated schema/null tests, reducing Athena query scan volume by ~70% via Parquet columnar partitioning."*',
              '• **Real-Time Streaming (Capstone 2):** *"Engineered a sub-second fraud detection pipeline using Kinesis/Kafka, Python stream consumers, and DynamoDB deduplication, flagging anomalous transactions in <500ms."*',
              '• **CloudOps / DevOps (Capstone 3):** *"Containerized a FastAPI + PostgreSQL stack using multi-stage non-root Docker builds (reducing image size from ~950 MB to ~75 MB) and automated zero-downtime Kubernetes rollouts via GitHub Actions + Terraform."*',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Include an Architecture Diagram in Every GitHub README',
              text: 'Before writing a single line of extra polish, add a clear 1-image architecture diagram (`Ingestion → Processing → Storage → Serving`) and a 3-command `Quick Start` in your GitHub `README.md`. Hiring managers check READMEs before reading code!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Should I put 10 small toy scripts on my resume or 2–3 deep end-to-end capstones?',
            a: 'Always **2–3 deep end-to-end projects**! Hiring managers want to see that you understand how ingestion, transformation, testing, security, CI/CD, and monitoring connect together.',
          },
        ],
        exercise: {
          prompt:
            'Which resume bullet best follows the measurable X-Y-Z engineering format?',
          options: [
            'Reduced Docker image size from 950 MB to 75 MB and automated K8s rollouts by implementing multi-stage non-root builds and GitHub Actions CI/CD',
            'Used Docker and Kubernetes for a school project',
            'Learned Python, SQL, and AWS S3',
            'Made an API in FastAPI that works well',
          ],
          answer:
            'Reduced Docker image size from 950 MB to 75 MB and automated K8s rollouts by implementing multi-stage non-root builds and GitHub Actions CI/CD',
          explanation:
            'It states what was accomplished, quantifies the improvement (950 MB → 75 MB), and names the exact engineering techniques used.',
        },
        toolbox: [
          'Use the **X-Y-Z formula** (Accomplished X, measured by Y, by doing Z) for every project bullet.',
          'Highlight **2–3 end-to-end Capstones** with architecture diagrams in `README.md`.',
          'Mention **reliability, cost savings, latency, and security** (e.g., non-root Docker, least-privilege IAM, dbt tests).',
        ],
      },
      {
        id: 'ia-behavioral-star-tradeoffs',
        title: 'Answering Behavioral & Architecture Tradeoff Questions (STAR + Tradeoff Matrix)',
        subtitle: 'Turning "Tell me about a time..." and "Why Kafka over SQS?" into senior-level answers',
        readTimeMinutes: 8,
        storyHook:
          'Technical rounds test whether you *can* code; behavioral and architecture tradeoff rounds decide **what level (Mid vs. Senior/Staff) and compensation band** you get hired at! Rambling for 6 minutes without metrics loses points—using **STAR-L** and a **Tradeoff Matrix** makes your answers crisp, memorable, and senior.',
        sections: [
          {
            heading: 'Step 1: The STAR-L Framework (With the Missing "L" That Seniors Nail)',
            body: [
              '• **S — Situation (15 sec):** Brief context only (*"Our nightly Redshift ETL took 4.5 hours and missed the 7 AM finance SLA."*).',
              '• **T — Task (10 sec):** What you personally owned (*"I was asked to cut runtime under 1 hour without doubling warehouse cost."*).',
              '• **A — Action (60 sec):** **I** (not just "we") profiled query plans, converted 12 TB of CSVs to partitioned Parquet, and replaced `DELETE + INSERT` with incremental `MERGE`.',
              '• **R — Result (20 sec):** Quantified impact (*"Runtime dropped from 4.5 hrs to 28 min, and monthly compute fell 38% ($4,200/mo)."*).',
              '• **L — Learning / Guardrail (15 sec):** What systemic fix you left behind (*"Added dbt freshness SLAs and an S3 size alert in CI so it never regressed."*).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Prepare 5 "Swiss-Army" Stories Before Every Loop',
              text: 'You don’t need 20 stories! Prepare **5 deep STAR-L stories** covering: **(1) Production Outage/Incident**, **(2) Cost/Performance Win**, **(3) Disagreement with a Stakeholder**, **(4) Ambiguous Project from Scratch**, and **(5) A Mistake You Made & Fixed**.',
            },
          },
          {
            heading: 'Step 2: The 4-Step Architecture Tradeoff Matrix',
            body: [
              '• Whenever an interviewer asks *"Why did you choose X over Y?"* (e.g., **Kafka vs. SQS**, **Snowflake vs. Athena**, **Spark vs. DuckDB**), never say *"X is better."* Instead use this 4-step structure:',
              '• **1. State the Constraint:** Scale, latency, team size, or budget (*"We had 500 MB/day, 2 engineers, and needed SQL analytics."*).',
              '• **2. Compare 2–3 Options Briefly:** Contrast latency, ops overhead, and cost.',
              '• **3. Explain Why Your Choice Won:** Tie directly to the constraint (*"Athena + Parquet had zero idle cost vs. paying $1,500/mo for an always-on cluster."*).',
              '• **4. State When You Would Switch (Flip Condition!):** *"If concurrency grew past 50 BI users or we needed sub-second updates, I’d migrate to Snowflake or ClickHouse."* Interviewers **love** flip conditions!',
            ],
            tablePreview: {
              title: 'Common Data & Cloud Tradeoff Cheat Sheet',
              columns: ['Decision', 'Pick Option A When...', 'Pick Option B When...', 'Key Tradeoff'],
              rows: [
                ['Kafka vs. SQS', 'Need event replay, multiple consumers, <100ms stream', 'Simple decoupled work queue, zero ops', 'Ops complexity vs. replayability'],
                ['DuckDB / Polars vs. Spark', 'Data fits on 1 beefy node (<100 GB), fast CI/local', 'Terabytes+ across distributed cluster', 'Single-node speed vs. horizontal scale'],
                ['Batch vs. Streaming', 'Hourly/daily BI, lower cost & simpler recovery', 'Fraud, real-time alerts, live inventory', 'Cost & simplicity vs. freshness'],
                ['Managed (RDS/Snowflake) vs. Self-Hosted', 'Small team, want HA/backups out of the box', 'Strict custom tuning or massive scale savings', 'Engineering hours vs. cloud markup'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What if an interviewer asks about a time I disagreed with my manager—won’t that make me look difficult?',
            a: 'Not if you frame it with **data and empathy**! Show that you listened to their constraint (e.g., tight deadline), built a small 1-day proof-of-concept or cost calculation, presented the tradeoff objectively, and either aligned on a hybrid solution or **disagreed and committed** professionally.',
          },
        ],
        exercise: {
          prompt:
            'An interviewer asks: "Why did you use AWS Lambda + DuckDB instead of an EMR Spark cluster for your 15 GB daily pipeline?" Which response sounds most senior?',
          options: [
            '"For 15 GB/day, DuckDB on Lambda finishes in 40 seconds for pennies with zero cluster startup overhead; if volume grows past ~200 GB/day, we’d switch to EMR Serverless or Glue."',
            '"Because Spark is outdated and nobody uses it anymore."',
            '"My teammate told me to use DuckDB so I didn’t ask why."',
            '"Because Lambda has infinite RAM and never times out."',
          ],
          answer:
            '"For 15 GB/day, DuckDB on Lambda finishes in 40 seconds for pennies with zero cluster startup overhead; if volume grows past ~200 GB/day, we’d switch to EMR Serverless or Glue."',
          explanation:
            'It states the data-volume constraint, explains the cost/latency win, and gives a clear architectural flip condition.',
        },
        toolbox: [
          'Answer behavioral questions in 2 minutes using **STAR-L** (Situation, Task, Action, Result with metrics, Learning).',
          'For architecture choices, always state: **Constraint -> Options -> Choice -> Flip Condition**.',
          'Prepare **5 versatile stories** (Outage, Cost/Perf Win, Conflict, Ambiguity, Mistake) before every interview.',
        ],
      },
    ],
  },
];
