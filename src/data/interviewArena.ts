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
      {
        id: 'ia-pyspark-skew-joins-drills',
        title: 'PySpark Interview Drills: Repartition vs. Coalesce, Broadcast & Skew',
        subtitle: 'Fix 99%-stuck Spark stages, OOM executors, and tiny-file S3 explosions',
        readTimeMinutes: 9,
        storyHook:
          'You launch a Spark job on 500 GB of data: 199 tasks finish in 8 seconds, and **1 task sits at 99% for 40 minutes before crashing with OOM**. An interviewer asks: *"Why did that happen, and what 3 fixes do you have?"*',
        sections: [
          {
            heading: '1. Repartition vs. Coalesce (The #1 PySpark Interview Question)',
            body: [
              '• **`coalesce(n)` (Shrink Only, No Full Shuffle):** Merges existing partitions on the same executor to reduce partition count (e.g., from 1,000 down to 16 before writing to S3). Super fast because it avoids network shuffle, **but cannot increase partitions** and can leave uneven sizes.',
              '• **`repartition(n)` (Full Network Shuffle):** Uses hash/round-robin shuffle across the cluster to create *n* evenly balanced partitions. Use it when **increasing** partitions or fixing unbalanced partitions before a heavy join/write.',
            ],
            tablePreview: {
              title: 'Repartition vs. Coalesce Cheat Sheet',
              columns: ['Method', 'Triggers Full Shuffle?', 'Can Increase Partitions?', 'Best Use Case'],
              rows: [
                ['`df.coalesce(16)`', 'No (narrow)', 'No', 'Compacting many small partitions before writing Parquet to S3'],
                ['`df.repartition(200)`', 'Yes (wide)', 'Yes', 'Re-balancing skewed data or scaling parallelism up'],
                ['`df.repartition("date")`', 'Yes (wide)', 'Yes', 'Aligning partitions to a column before partitioned writes/joins'],
              ],
            },
          },
          {
            heading: '2. Broadcast Joins & Fixing Skewed Joins (Salting + AQE)',
            body: [
              '• **Broadcast Hash Join (`F.broadcast(small_df)`):** When joining a 1 TB `fact_orders` table with a 50 MB `dim_countries` table, broadcast `dim_countries` to every executor! Zero shuffle on the 1 TB table.',
              '• **Why Skew Happens:** If 80% of orders have `country_id = "US"` or `user_id = NULL`, one Spark partition gets 80% of the data and OOMs.',
              '• **Fix 1 — Enable AQE Skew Join (Spark 3+):** `spark.sql.adaptive.enabled=true` and `spark.sql.adaptive.skewJoin.enabled=true` automatically splits oversized partitions at runtime.',
              '• **Fix 2 — Key Salting (Classic Manual Fix):** Filter out `NULL` keys first, or append a random salt (`0..9`) to the hot key on the big table and explode `0..9` on the small table so the hot key spreads across 10 tasks!',
            ],
            codeBlocks: [
              {
                title: 'Broadcast Join + AQE Skew Config + Coalesce Write (PySpark)',
                language: 'python',
                code: `from pyspark.sql import functions as F

# 1. Enable Adaptive Query Execution (AQE) for automatic skew handling
spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")

# 2. Broadcast small lookup table (< ~100MB) to avoid shuffling fact_orders
enriched = fact_orders.join(
    F.broadcast(dim_countries),
    on="country_id",
    how="left"
)

# 3. Compact partitions without a full shuffle before writing to S3
enriched.coalesce(32).write.mode("overwrite").parquet("s3://lake/enriched_orders/")`,
                explanation:
                  'Broadcast eliminates the 1 TB shuffle, AQE splits skewed partitions automatically, and `coalesce(32)` prevents thousands of tiny S3 files.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why shouldn’t I call `coalesce(1)` on a 200 GB DataFrame?',
            a: 'Because `coalesce(1)` forces **all 200 GB onto a single executor core**, causing an instant Out-Of-Memory crash or a 2-hour single-threaded bottleneck! Aim for 128 MB–256 MB per output Parquet file instead.',
          },
        ],
        exercise: {
          prompt:
            'You are joining a 800 GB `events` DataFrame with a 15 MB `users_tier` lookup table in PySpark, and want to avoid shuffling the 800 GB table. Which function should you wrap around `users_tier`?',
          options: [
            'F.broadcast(users_tier)',
            'users_tier.coalesce(1)',
            'users_tier.cache().count()',
            'F.explode(users_tier)',
          ],
          answer: 'F.broadcast(users_tier)',
          explanation:
            '`F.broadcast()` sends a copy of the 15 MB table to every executor so Spark performs a map-side Broadcast Hash Join with zero shuffle of the 800 GB table.',
        },
        toolbox: [
          'Use `coalesce(n)` to shrink partitions without a shuffle; use `repartition(n)` to scale up or rebalance.',
          'Use `F.broadcast(small_df)` to eliminate shuffles when joining large facts with small dimensions.',
          'Fix **99%-stuck skew tasks** with Spark 3 **AQE Skew Join** (`spark.sql.adaptive.skewJoin.enabled`) or **key salting**.',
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
      {
        id: 'ia-cloudops-networking-drills',
        title: 'Networking Triage Drills: DNS Failures, TLS Cert Errors & Security Groups',
        subtitle: 'Diagnose "Connection timed out" vs. "Connection refused" vs. "x509" in 60 seconds',
        readTimeMinutes: 9,
        storyHook:
          'A microservice suddenly fails to reach RDS or an internal API. Half the team blames the firewall, the other half blames DNS. Senior CloudOps engineers don’t guess—they isolate **DNS → TCP/Firewall → TLS → App** in 4 exact commands.',
        sections: [
          {
            heading: '1. The 4-Layer Network Triage Ladder',
            body: [
              'Always test from the **bottom up** (DNS name → TCP port → TLS handshake → HTTP response):',
            ],
            tablePreview: {
              title: 'CloudOps Network Failure Signatures',
              columns: ['Error Message', 'Layer Failing', 'First Command & Common Root Cause'],
              rows: [
                ['`Could not resolve host` / `NXDOMAIN`', 'Layer 7: DNS', '`dig +short api.internal` or `cat /etc/resolv.conf` — CoreDNS pod down, wrong VPC DNS setting, or missing Private Hosted Zone'],
                ['`Connection timed out` (hangs 30s)', 'Layer 3/4: Firewall / Route', '`nc -zv host 5432` — **Security Group**, NACL, or missing Route Table / NAT Gateway silently dropping packets'],
                ['`Connection refused` (instant fail)', 'Layer 4: Process / Port', '`ss -tulpn | grep 5432` — Network reached the host, but **no process is listening** on that port (or bound to `127.0.0.1` instead of `0.0.0.0`)'],
                ['`x509: certificate signed by unknown authority`', 'Layer 6: TLS', '`openssl s_client -connect host:443 -servername host` — Expired cert, hostname SAN mismatch, or missing intermediate/corporate CA bundle'],
              ],
            },
            callout: {
              type: 'brain-tip',
              title: '"Timed Out" vs. "Refused" Tells You Immediately!',
              text: '**`Connection timed out`** = packets are being silently dropped by a **Security Group, NACL, or missing route**. **`Connection refused`** = packets *reached* the server, so the firewall is open—the app crashed or is listening on the wrong port/interface!',
            },
          },
          {
            heading: '2. Copy-Paste 60-Second Triage Commands',
            body: [
              'Run these four commands inside the failing pod or EC2 instance to pinpoint the exact layer:',
            ],
            codeBlocks: [
              {
                title: 'DNS → TCP Port → TLS → HTTP Triage Sequence',
                language: 'bash',
                code: `# 1. DNS: Does the hostname resolve to the expected IP?
dig +short orders-db.internal.vpc

# 2. TCP: Is the firewall/Security Group open on port 5432?
nc -zv -w 3 orders-db.internal.vpc 5432

# 3. TLS: Inspect cert expiry, SANs, and full chain
openssl s_client -connect api.company.com:443 -servername api.company.com </dev/null 2>/dev/null | openssl x509 -noout -dates -subject

# 4. Full HTTP + TLS timing breakdown
curl -vI --max-time 5 https://api.company.com/health`,
                explanation:
                  'Separating `dig` (DNS), `nc` (TCP/SG), and `openssl s_client` (TLS) tells you in under 15 seconds which team or config needs fixing.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'My AWS Security Group allows outbound traffic, and the DB Security Group allows inbound port 5432, so why does it still time out?',
            a: 'Check two classic culprits: (1) **Network ACLs (NACLs)** are *stateless*—you must allow **ephemeral return ports `1024–65535`** outbound/inbound! (2) Check the **Subnet Route Table** (peering/Transit Gateway route missing).',
          },
        ],
        exercise: {
          prompt:
            'Your EC2 app tries to connect to PostgreSQL on port 5432 and fails with `Connection refused` immediately (zero delay). What does that tell you?',
          options: [
            'Network & Security Group allowed the packet to reach the host, but PostgreSQL is down or not listening on 0.0.0.0:5432',
            'An AWS Security Group is silently dropping the packets',
            'The TLS certificate expired yesterday',
            'The DNS record does not exist',
          ],
          answer:
            'Network & Security Group allowed the packet to reach the host, but PostgreSQL is down or not listening on 0.0.0.0:5432',
          explanation:
            'Security Groups drop packets silently (causing timeouts). An instant `Connection refused` means the OS kernel on the target host actively sent a TCP RST because no process is listening on that port.',
        },
        toolbox: [
          'Triage in order: **DNS (`dig`) → TCP (`nc -zv`) → TLS (`openssl s_client`) → HTTP (`curl -vI`)**.',
          '**Timed out** = Security Group / NACL / Route Table drop; **Refused** = host reachable, service not listening.',
          'Remember **NACLs are stateless** (must allow ephemeral ports `1024–65535`), while **Security Groups are stateful**.',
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
