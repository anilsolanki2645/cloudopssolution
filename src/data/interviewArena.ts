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
    ],
  },
];
