import { useState } from 'react';
import { Bug, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';

interface BugChallenge {
  id: string;
  tech: string;
  title: string;
  language: string;
  code: string;
  question: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    explanation: string;
  }[];
}

const BUG_CHALLENGES: BugChallenge[] = [
  {
    id: 'bug-sql-window-where',
    tech: 'SQL',
    title: 'SQL Window Function Filter Fails',
    language: 'SQL',
    code: `SELECT order_id, customer_id,
       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC) AS rn
FROM orders
WHERE rn = 1;`,
    question: 'Why does this query throw an error in PostgreSQL, Snowflake, and BigQuery?',
    options: [
      {
        id: 'cte',
        label: '`WHERE` executes before `SELECT`/window functions—wrap it in a CTE and filter `rn = 1` outside',
        isCorrect: true,
        explanation: 'Spot on! In SQL execution order, `WHERE` runs before window functions; use a CTE (`WITH ranked AS (...)`) or `QUALIFY`.',
      },
      {
        id: 'distinct',
        label: 'Replace `ROW_NUMBER()` with `SELECT DISTINCT`',
        isCorrect: false,
        explanation: '`DISTINCT` does not pick the latest row per customer.',
      },
      {
        id: 'group-by',
        label: 'Add `GROUP BY order_id`',
        isCorrect: false,
        explanation: 'Adding `GROUP BY` does not make window aliases usable inside `WHERE`.',
      },
    ],
  },
  {
    id: 'bug-pyspark-collect',
    tech: 'PySpark',
    title: 'Driver Out-Of-Memory Crash on `.collect()`',
    language: 'PYTHON',
    code: `# orders_df has 800 million rows (1.2 TB)
rows = orders_df.filter("status = 'PAID'").collect()
print("Total paid:", len(rows))`,
    question: 'Why does this PySpark job crash the Driver node with `OutOfMemoryError`?',
    options: [
      {
        id: 'count',
        label: '`.collect()` pulls all 1.2 TB onto the single Driver JVM—use `.count()` on executors instead',
        isCorrect: true,
        explanation: 'Exact fix! Never call `.collect()` on large DataFrames; `.count()` aggregates distributedly and returns one integer.',
      },
      {
        id: 'repartition',
        label: 'Call `.repartition(1)` before `.collect()`',
        isCorrect: false,
        explanation: 'Repartitioning to 1 still pulls all 1.2 TB to the Driver on `.collect()`.',
      },
      {
        id: 'cache',
        label: 'Add `.cache()` before `.collect()`',
        isCorrect: false,
        explanation: 'Caching does not stop `.collect()` from pulling the full dataset to the Driver.',
      },
    ],
  },
  {
    id: 'bug-terraform-count',
    tech: 'Terraform',
    title: 'Terraform Destroys Healthy S3 Buckets on List Edit',
    language: 'HCL / TF',
    code: `variable "buckets" {
  default = ["bronze", "silver", "gold"]
}

resource "aws_s3_bucket" "lake" {
  count  = length(var.buckets)
  bucket = "acme-\${var.buckets[count.index]}"
}`,
    question: 'What happens if you remove `"bronze"` from `var.buckets` and run `terraform apply`?',
    options: [
      {
        id: 'for-each',
        label: 'Indexes shift (`[0]` becomes `"silver"`), destroying/recreating healthy buckets—switch `count` to `for_each`',
        isCorrect: true,
        explanation: 'Correct! `for_each = toset(var.buckets)` keys state by name so removing `"bronze"` never touches `"silver"` or `"gold"`.',
      },
      {
        id: 'nothing',
        label: 'Only `"bronze"` is deleted and `"silver"`/`"gold"` stay untouched',
        isCorrect: false,
        explanation: 'With `count`, Terraform tracks `aws_s3_bucket.lake[0]`, `[1]`, `[2]`, so removing item `0` shifts every subsequent index!',
      },
      {
        id: 'destroy-all',
        label: 'Terraform refuses to run `terraform plan`',
        isCorrect: false,
        explanation: '`terraform plan` runs, and shows destructive replacements for shifted indexes.',
      },
    ],
  },
  {
    id: 'bug-docker-exec-form',
    tech: 'Docker',
    title: 'Container Takes 10s to Stop & Ignores `SIGTERM`',
    language: 'DOCKERFILE',
    code: `FROM python:3.12-slim
WORKDIR /app
COPY . .
CMD python app.py`,
    question: 'Why does `docker stop` hang for 10 seconds before forcefully killing this container?',
    options: [
      {
        id: 'exec-form',
        label: 'Shell form `CMD python app.py` runs `/bin/sh -c` as PID 1—use JSON exec form `CMD ["python", "app.py"]`',
        isCorrect: true,
        explanation: 'Exact fix! `/bin/sh` does not forward `SIGTERM` to Python; JSON exec form makes Python PID 1 so graceful shutdown works immediately.',
      },
      {
        id: 'root',
        label: 'Because `WORKDIR` is `/app` instead of `/root`',
        isCorrect: false,
        explanation: 'Working directory path does not affect `SIGTERM` signal handling.',
      },
      {
        id: 'slim',
        label: 'Because `python:3.12-slim` disables signals',
        isCorrect: false,
        explanation: 'Slim images handle signals fine; shell-form `CMD` is the culprit.',
      },
    ],
  },
  {
    id: 'bug-python-dedup-o-n2',
    tech: 'Python',
    title: 'ETL Deduplication Script Takes 45 Minutes on 2M Rows',
    language: 'PYTHON',
    code: `seen = []
unique_events = []
for ev in events:  # 2,000,000 events
    if ev["id"] not in seen:
        seen.append(ev["id"])
        unique_events.append(ev)`,
    question: 'Why is this loop painfully slow, and what 1-line change makes it finish in ~0.4 seconds?',
    options: [
      {
        id: 'set-o1',
        label: '`seen` is a `list` (O(n) scan per check = O(n²))—change `seen = set()` and `seen.add(...)` for O(1) lookups',
        isCorrect: true,
        explanation: 'Huge speedup! Checking `in list` scans up to 2M items per event (O(n²)), whereas `in set` is O(1) hash lookup.',
      },
      {
        id: 'tuple',
        label: 'Change `seen` to a `tuple`',
        isCorrect: false,
        explanation: 'Tuples are immutable and still O(n) for `in` lookups.',
      },
      {
        id: 'sleep',
        label: 'Add `time.sleep(0.01)` inside the loop',
        isCorrect: false,
        explanation: 'Sleeping makes it even slower.',
      },
    ],
  },
  {
    id: 'bug-dbt-incremental-missing-guard',
    tech: 'dbt',
    title: 'dbt Incremental Model Still Scans Full 10-Year Table',
    language: 'SQL / JINJA',
    code: `{{ config(materialized='incremental', unique_key='order_id') }}

SELECT order_id, amount_usd, updated_at
FROM {{ ref('stg_orders') }};`,
    question: 'Even with `materialized="incremental"`, why does this model still reprocess all 10 years of rows every run?',
    options: [
      {
        id: 'is-incr',
        label: 'Missing `{% if is_incremental() %} WHERE updated_at > (SELECT MAX(updated_at) FROM {{ this }}) {% endif %}`',
        isCorrect: true,
        explanation: 'Exact fix! Setting `materialized="incremental"` alone does not filter `stg_orders`—you must add the `is_incremental()` WHERE guard.',
      },
      {
        id: 'full-refresh',
        label: 'Run `dbt run --full-refresh` every hour',
        isCorrect: false,
        explanation: '`--full-refresh` forces a complete table rebuild from scratch.',
      },
      {
        id: 'view',
        label: 'Change `materialized` to `ephemeral`',
        isCorrect: false,
        explanation: 'Ephemeral models compile as CTEs and still scan all upstream data.',
      },
    ],
  },
  {
    id: 'bug-airflow-dynamic-startdate',
    tech: 'Airflow',
    title: 'Airflow DAG Never Triggers on Schedule',
    language: 'PYTHON',
    code: `from datetime import datetime
from airflow import DAG

with DAG("daily_orders", start_date=datetime.now(), schedule="@daily") as dag:
    ...`,
    question: 'Why does this Airflow DAG stay stuck and never schedule a run?',
    options: [
      {
        id: 'static-date',
        label: '`start_date=datetime.now()` recalculates on every scheduler heartbeat—use a static past date like `datetime(2026, 1, 1)`',
        isCorrect: true,
        explanation: 'Classic Airflow trap! A moving `datetime.now()` means the scheduled interval never completes; always use a fixed `start_date`.',
      },
      {
        id: 'catchup-true',
        label: 'Set `catchup=True`',
        isCorrect: false,
        explanation: 'Does not fix a moving `datetime.now()` start_date.',
      },
      {
        id: 'rename-dag',
        label: 'Rename the DAG file to `main.py`',
        isCorrect: false,
        explanation: 'Filename does not affect `start_date` evaluation.',
      },
    ],
  },
  {
    id: 'bug-k8s-missing-readiness',
    tech: 'Kubernetes',
    title: 'Users Get 502 Errors During Rolling Deployments',
    language: 'YAML',
    code: `spec:
  containers:
    - name: orders-api
      image: orders-api:v2
      ports:
        - containerPort: 8000`,
    question: 'App takes 8 seconds to load ML models on startup. Why do users get 502 errors during deploys?',
    options: [
      {
        id: 'readiness-probe',
        label: 'Missing `readinessProbe`—Kubernetes sends traffic the instant the container starts before port 8000 is ready',
        isCorrect: true,
        explanation: 'Exact fix! Add an HTTP `readinessProbe` on `/health` so the Service waits until the app finishes warming up.',
      },
      {
        id: 'nodeport',
        label: 'Change Service type to `NodePort`',
        isCorrect: false,
        explanation: 'Service type does not delay traffic until the app finishes booting.',
      },
      {
        id: 'delete-liveness',
        label: 'Set `replicas: 1`',
        isCorrect: false,
        explanation: '1 replica makes zero-downtime rollouts impossible.',
      },
    ],
  },
  {
    id: 'bug-sql-not-in-null',
    tech: 'SQL',
    title: '`NOT IN` Subquery Silently Returns 0 Rows',
    language: 'SQL',
    code: `-- banned_users has 1 row where user_id IS NULL
SELECT user_id, email
FROM users
WHERE user_id NOT IN (SELECT user_id FROM banned_users);`,
    question: 'Why does this query return ZERO rows even though 10,000 users are not banned?',
    options: [
      {
        id: 'not-exists',
        label: '`NOT IN` evaluates to `UNKNOWN` if ANY row in the subquery is `NULL`—use `NOT EXISTS` or filter `IS NOT NULL`',
        isCorrect: true,
        explanation: 'Classic SQL NULL trap! `x NOT IN (1, NULL)` means `x != 1 AND x != NULL` -> `UNKNOWN`, filtering out every row.',
      },
      {
        id: 'distinct-banned',
        label: 'Add `ORDER BY user_id`',
        isCorrect: false,
        explanation: 'Sorting does not fix NULL three-valued logic in `NOT IN`.',
      },
      {
        id: 'inner-join',
        label: 'Replace `NOT IN` with `INNER JOIN`',
        isCorrect: false,
        explanation: 'An INNER JOIN returns banned users, the opposite of what we want.',
      },
    ],
  },
];

interface BugHunterSimulatorProps {
  onSolved: (id: string) => void;
  solvedIds: Record<string, boolean>;
}

export function BugHunterSimulator({ onSolved, solvedIds }: BugHunterSimulatorProps) {
  const [idx, setIdx] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);

  const challenge = BUG_CHALLENGES[idx] ?? BUG_CHALLENGES[0];
  const picked = challenge.options.find((o) => o.id === pickedId);

  const handleSelect = (optId: string, isCorrect: boolean) => {
    setPickedId(optId);
    if (isCorrect) {
      onSolved(challenge.id);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1.15rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {BUG_CHALLENGES.map((ch, i) => (
          <button
            key={ch.id}
            type="button"
            className={`track-tab-btn ${idx === i ? 'active' : ''}`}
            onClick={() => {
              setIdx(i);
              setPickedId(null);
            }}
          >
            {solvedIds[ch.id] ? '✓ ' : ''}
            {ch.tech}: {ch.title}
          </button>
        ))}
      </div>

      <div className="pipeline-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <span className="pillar-tag" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
            <Bug size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {challenge.tech} Bug &amp; Performance Review
          </span>
          {solvedIds[challenge.id] && (
            <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.84rem' }}>
              ✓ Fixed (+20 XP)
            </span>
          )}
        </div>

        <h3 style={{ margin: '0.25rem 0 0.65rem', fontSize: '1.2rem' }}>{challenge.title}</h3>

        <div className="code-card" style={{ marginTop: 0 }}>
          <div className="code-card-head">
            <span>
              <strong>{challenge.language}</strong>
            </span>
          </div>
          <pre className="code-pre">
            <code>{challenge.code}</code>
          </pre>
        </div>

        <p style={{ fontWeight: 700, margin: '0.5rem 0 0.75rem' }}>{challenge.question}</p>

        <div style={{ display: 'grid', gap: '0.5rem' }}>
          {challenge.options.map((opt) => {
            const selected = pickedId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                className="preset-chip"
                style={{
                  textAlign: 'left',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 10,
                  whiteSpace: 'normal',
                  lineHeight: 1.4,
                  background: selected
                    ? opt.isCorrect
                      ? 'var(--success-soft)'
                      : 'var(--danger-soft)'
                    : undefined,
                  borderColor: selected
                    ? opt.isCorrect
                      ? 'var(--success)'
                      : 'var(--danger)'
                    : undefined,
                }}
                onClick={() => handleSelect(opt.id, opt.isCorrect)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {picked && (
          <div
            className={`callout ${picked.isCorrect ? 'callout-anatomy' : 'callout-watch-out'}`}
            style={{ marginTop: '0.9rem', marginBottom: 0 }}
          >
            <div className="callout-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {picked.isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              {picked.isCorrect ? 'Bug Squashed! (+20 XP)' : 'Try Again'}
            </div>
            <p style={{ margin: 0 }}>{picked.explanation}</p>
          </div>
        )}
      </div>

      <div>
        <button type="button" className="btn-secondary" onClick={() => setPickedId(null)}>
          <RefreshCw size={15} />
          Reset Choice
        </button>
      </div>
    </div>
  );
}
