import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, Play, RefreshCw, XCircle } from 'lucide-react';

interface InterviewQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

interface RoleTrack {
  id: string;
  title: string;
  subtitle: string;
  durationSeconds: number;
  questions: InterviewQuestion[];
}

const ROLE_TRACKS: RoleTrack[] = [
  {
    id: 'mock-aws-de',
    title: 'AWS Data Engineer',
    subtitle: 'S3, Kinesis, Glue/PySpark, Redshift, Lake Formation & SQL',
    durationSeconds: 180,
    questions: [
      {
        id: 'q1',
        topic: 'Athena & FinOps',
        question: 'Which change reduces Amazon Athena query scan costs the most on a 5 TB daily log table?',
        options: [
          'Convert CSV to Snappy Parquet partitioned by date (`dt`) and select only needed columns',
          'Increase EC2 bastion host RAM',
          'Enable S3 Versioning on the bucket',
          'Store logs in RDS PostgreSQL instead',
        ],
        answer: 'Convert CSV to Snappy Parquet partitioned by date (`dt`) and select only needed columns',
        explanation: 'Athena charges $5/TB scanned; columnar Parquet + date partition pruning typically cuts bytes scanned by 85–95%.',
      },
      {
        id: 'q2',
        topic: 'Streaming Ingestion',
        question: 'You want to stream JSON events directly into S3 as Parquet with zero custom consumer code. Which AWS service fits best?',
        options: [
          'Amazon Data Firehose',
          'AWS Transfer Family (SFTP)',
          'Amazon Redshift Spectrum',
          'AWS Glue Crawler',
        ],
        answer: 'Amazon Data Firehose',
        explanation: 'Data Firehose natively buffers, converts JSON to Parquet/ORC using a Glue schema, and delivers to S3 automatically.',
      },
      {
        id: 'q3',
        topic: 'PySpark Optimization',
        question: 'In a Glue PySpark job joining a 2 TB fact table with a 5 MB store lookup table, how do you eliminate the expensive shuffle?',
        options: [
          'Wrap the small table with `F.broadcast(stores_df)`',
          'Call `.collect()` on the 2 TB fact table',
          'Set `repartition(1)` before joining',
          'Convert both tables to CSV',
        ],
        answer: 'Wrap the small table with `F.broadcast(stores_df)`',
        explanation: 'BroadcastHashJoin sends the 5 MB lookup to every executor, avoiding a cluster-wide shuffle of the 2 TB table.',
      },
      {
        id: 'q4',
        topic: 'SQL Deduplication',
        question: 'How do you keep only the latest event per `order_id` in SQL?',
        options: [
          'Use `ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC)` in a CTE and filter `rn = 1`',
          'Use `GROUP BY *` without aggregates',
          'Run `SELECT DISTINCT *` on all columns including `updated_at`',
          'Use `CROSS JOIN`',
        ],
        answer: 'Use `ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC)` in a CTE and filter `rn = 1`',
        explanation: 'ROW_NUMBER() partitioned by the primary key and ordered descending cleanly isolates the latest record.',
      },
      {
        id: 'q5',
        topic: 'S3 Security',
        question: 'An S3 bucket uses SSE-KMS encryption. Your Glue role already has `s3:GetObject`, yet fails with `AccessDenied`. What is missing?',
        options: [
          '`kms:Decrypt` permission on the KMS key',
          '`ec2:StartInstances`',
          '`s3:CreateBucket`',
          'A public bucket policy',
        ],
        answer: '`kms:Decrypt` permission on the KMS key',
        explanation: 'SSE-KMS objects require both S3 object read permission AND KMS decrypt permission.',
      },
      {
        id: 'q6',
        topic: 'Redshift Loading',
        question: 'What is the fastest, recommended way to load 100M rows from S3 Parquet into Amazon Redshift?',
        options: [
          'Use the parallel `COPY` command with an IAM Role',
          'Run 100M individual `INSERT INTO` statements in a Python loop',
          'Download to laptop and upload via pgAdmin',
          'Use `SELECT INTO` from Lambda',
        ],
        answer: 'Use the parallel `COPY` command with an IAM Role',
        explanation: 'Redshift COPY reads S3 files in parallel across all compute slices.',
      },
    ],
  },
  {
    id: 'mock-snowflake-dbt',
    title: 'Snowflake & dbt Engineer',
    subtitle: 'Snowpipe, Streams/Tasks, Dynamic Tables, Incremental dbt & Tests',
    durationSeconds: 180,
    questions: [
      {
        id: 's1',
        topic: 'Snowflake Ingestion',
        question: 'Which Snowflake feature automatically loads files within seconds of landing in S3 using event notifications?',
        options: [
          'Snowpipe with `AUTO_INGEST = TRUE`',
          'Zero-Copy Cloning',
          'Time Travel `UNDROP`',
          'Resource Monitors',
        ],
        answer: 'Snowpipe with `AUTO_INGEST = TRUE`',
        explanation: 'Snowpipe listens to S3 SQS event notifications and ingests new files serverlessly.',
      },
      {
        id: 's2',
        topic: 'Snowflake CDC',
        question: 'How do you prevent a Snowflake Task from waking up a Virtual Warehouse when a Stream has zero new rows?',
        options: [
          'Add `WHEN SYSTEM$STREAM_HAS_DATA(\'my_stream\')` to the Task definition',
          'Set `AUTO_SUSPEND = 0`',
          'Run `DROP STREAM` after every query',
          'Use `CROSS JOIN` in the Task',
        ],
        answer: 'Add `WHEN SYSTEM$STREAM_HAS_DATA(\'my_stream\')` to the Task definition',
        explanation: 'Snowflake evaluates SYSTEM$STREAM_HAS_DATA in cloud services without resuming the warehouse if empty.',
      },
      {
        id: 's3',
        topic: 'Semi-Structured Data',
        question: 'Which SQL clause explodes a nested JSON array inside a Snowflake `VARIANT` column into relational rows?',
        options: [
          'LATERAL FLATTEN(input => payload:items)',
          'GROUP BY CUBE',
          'PIVOT',
          'UNPIVOT',
        ],
        answer: 'LATERAL FLATTEN(input => payload:items)',
        explanation: 'LATERAL FLATTEN expands each array element into its own row.',
      },
      {
        id: 's4',
        topic: 'dbt Incremental',
        question: 'In an incremental dbt model, what does `unique_key = "order_id"` enable?',
        options: [
          'Upsert/Merge behavior so updated records replace existing rows instead of creating duplicates',
          'Deleting the entire warehouse on every run',
          'Skipping all `schema.yml` tests',
          'Converting SQL into CSS',
        ],
        answer: 'Upsert/Merge behavior so updated records replace existing rows instead of creating duplicates',
        explanation: 'With `unique_key`, dbt executes a MERGE (or delete+insert) to keep incremental runs idempotent.',
      },
      {
        id: 's5',
        topic: 'dbt Testing',
        question: 'In a custom dbt generic test SQL file, when does the test PASS?',
        options: [
          'When the SQL query returns 0 failing rows',
          'When the SQL query returns 100 rows',
          'When the warehouse is suspended',
          'When `dbt docs` is open',
        ],
        answer: 'When the SQL query returns 0 failing rows',
        explanation: 'dbt tests select invalid records—0 returned rows means 0 failures.',
      },
      {
        id: 's6',
        topic: 'dbt Slim CI',
        question: 'Which dbt selector runs ONLY models modified in a PR plus their downstream dependents?',
        options: [
          '`state:modified+` with `--state` pointing to prod `manifest.json`',
          '`dbt run --full-refresh`',
          '`dbt seed`',
          '`dbt debug`',
        ],
        answer: '`state:modified+` with `--state` pointing to prod `manifest.json`',
        explanation: 'Slim CI compares your branch against the production manifest.json to build/test only impacted models.',
      },
    ],
  },
  {
    id: 'mock-cloudops-sre',
    title: 'CloudOps, K8s & SRE',
    subtitle: 'Docker, Kubernetes, Terraform, ArgoCD GitOps, PromQL & SLOs',
    durationSeconds: 180,
    questions: [
      {
        id: 'k1',
        topic: 'Kubernetes Debugging',
        question: 'A Kubernetes container restarted with Exit Code `137`. What caused it?',
        options: [
          'OOMKilled (exceeded container memory limit and killed by Linux kernel SIGKILL)',
          'DNS lookup timeout',
          'Invalid YAML indentation',
          'Read-only filesystem',
        ],
        answer: 'OOMKilled (exceeded container memory limit and killed by Linux kernel SIGKILL)',
        explanation: 'Exit code 137 = 128 + 9 (SIGKILL), which in K8s indicates Out-Of-Memory termination.',
      },
      {
        id: 'k2',
        topic: 'Docker Security',
        question: 'How do you shrink a 950 MB Python Docker image down to ~75 MB and harden security?',
        options: [
          'Use a multi-stage build, `python:3.12-slim` runtime stage, `.dockerignore`, and a non-root `USER`',
          'Run `chmod 777 /` in the Dockerfile',
          'Install `gcc` and `git` in the final runtime layer',
          'Commit `.venv` to Git',
        ],
        answer: 'Use a multi-stage build, `python:3.12-slim` runtime stage, `.dockerignore`, and a non-root `USER`',
        explanation: 'Multi-stage builds discard build compilers before shipping a lean, non-root runtime image.',
      },
      {
        id: 'k3',
        topic: 'Terraform State',
        question: 'Why should Terraform `for_each` be preferred over `count` for lists of buckets or IAM users?',
        options: [
          'Removing an item from `for_each` only destroys that key instead of shifting numeric indexes and recreating other items',
          '`count` only supports 2 resources',
          '`for_each` skips `terraform plan`',
          '`for_each` deletes remote S3 state',
        ],
        answer: 'Removing an item from `for_each` only destroys that key instead of shifting numeric indexes and recreating other items',
        explanation: 'Keying by map/set name prevents index-shift cascades.',
      },
      {
        id: 'k4',
        topic: 'GitOps / ArgoCD',
        question: 'What does `selfHeal: true` do in an ArgoCD Application?',
        options: [
          'Automatically reverts manual `kubectl` cluster edits so live state matches Git',
          'Upgrades Kubernetes node versions automatically',
          'Deletes all Secrets daily',
          'Compiles Go binaries',
        ],
        answer: 'Automatically reverts manual `kubectl` cluster edits so live state matches Git',
        explanation: 'ArgoCD continuously reconciles drift back to the Git source of truth.',
      },
      {
        id: 'k5',
        topic: 'Observability',
        question: 'Why do SREs alert on `p95` / `p99` latency instead of `mean` (average) latency?',
        options: [
          'Averages mask severe tail-latency spikes affecting your slowest 1–5% of users',
          'Prometheus cannot compute averages',
          'p99 is always lower than mean',
          'Percentiles disable logging',
        ],
        answer: 'Averages mask severe tail-latency spikes affecting your slowest 1–5% of users',
        explanation: '99 fast requests hide 1 ten-second timeout in an average, while p99 surfaces it immediately.',
      },
      {
        id: 'k6',
        topic: 'SRE Error Budgets',
        question: 'For a 99.9% availability SLO over a 30-day month (43,200 minutes), what is your Error Budget?',
        options: [
          '~43.2 minutes of allowed downtime',
          '~4.3 hours of allowed downtime',
          '0 minutes',
          '~24 hours',
        ],
        answer: '~43.2 minutes of allowed downtime',
        explanation: '0.1% of 43,200 minutes equals 43.2 minutes per 30-day window.',
      },
    ],
  },
  {
    id: 'mock-gcp-databricks',
    title: 'GCP & Databricks Engineer',
    subtitle: 'BigQuery, Pub/Sub, Auto Loader, Delta Lake & Unity Catalog',
    durationSeconds: 180,
    questions: [
      {
        id: 'gd1',
        topic: 'BigQuery Cost Control',
        question: 'Which BigQuery table option rejects queries that omit a `WHERE` filter on the partition column?',
        options: [
          'require_partition_filter = TRUE',
          'AUTO_RESUME = TRUE',
          'CLUSTER BY ALL',
          'enable_change_feed = TRUE',
        ],
        answer: 'require_partition_filter = TRUE',
        explanation: 'It blocks accidental full-table scans on multi-terabyte partitioned tables.',
      },
      {
        id: 'gd2',
        topic: 'Databricks Delta Lake',
        question: 'What does `OPTIMIZE` do on a Delta Lake table?',
        options: [
          'Compacts thousands of small Parquet files into fewer, right-sized files for faster reads',
          'Deletes the table history immediately',
          'Converts Delta into CSV',
          'Disables ACID transactions',
        ],
        answer: 'Compacts thousands of small Parquet files into fewer, right-sized files for faster reads',
        explanation: 'File compaction eliminates the small-file problem in streaming and incremental pipelines.',
      },
      {
        id: 'gd3',
        topic: 'Databricks Auto Loader',
        question: 'How does Databricks Auto Loader (`cloudFiles`) avoid re-reading already-processed S3/ADLS files?',
        options: [
          'It tracks processed file state in a checkpoint directory',
          'It deletes source files immediately after reading',
          'It uses `SELECT DISTINCT *` on every run',
          'It loads everything into local laptop RAM',
        ],
        answer: 'It tracks processed file state in a checkpoint directory',
        explanation: 'Structured Streaming checkpoints + file notification/listing guarantee exactly-once incremental ingestion.',
      },
      {
        id: 'gd4',
        topic: 'GCP Streaming',
        question: 'Which GCP service lets you stream Pub/Sub JSON events directly into BigQuery without writing Dataflow code?',
        options: [
          'Pub/Sub BigQuery Subscription',
          'Cloud Armor',
          'Cloud DNS',
          'Artifact Registry',
        ],
        answer: 'Pub/Sub BigQuery Subscription',
        explanation: 'BigQuery Subscriptions write Pub/Sub messages directly into BigQuery tables.',
      },
      {
        id: 'gd5',
        topic: 'Unity Catalog',
        question: 'What is the 3-level namespace format in Databricks Unity Catalog?',
        options: [
          'catalog.schema.table',
          'bucket/folder/file',
          'server:port/db',
          'namespace.pod.container',
        ],
        answer: 'catalog.schema.table',
        explanation: 'Unity Catalog organizes all governed assets under `catalog.schema.table`.',
      },
      {
        id: 'gd6',
        topic: 'BigLake',
        question: 'What does BigQuery BigLake let you do?',
        options: [
          'Query Parquet/Iceberg files in GCS/S3 with unified fine-grained security without loading them first',
          'Host static React websites',
          'Replace Kubernetes Ingress',
          'Send SMTP emails',
        ],
        answer: 'Query Parquet/Iceberg files in GCS/S3 with unified fine-grained security without loading them first',
        explanation: 'BigLake unifies Data Lakes and BigQuery governance over open formats.',
      },
    ],
  },
  {
    id: 'mock-devsecops-platform',
    title: 'Platform & DevSecOps Engineer',
    subtitle: 'OIDC Keyless Auth, Trivy, Linux Triage, Data Contracts & FinOps',
    durationSeconds: 180,
    questions: [
      {
        id: 'ds1',
        topic: 'CI/CD Security',
        question: 'Why should GitHub Actions use OIDC (`id-token: write`) instead of static `AWS_SECRET_ACCESS_KEY` secrets?',
        options: [
          'OIDC issues short-lived temporary credentials scoped to a specific repo/branch with zero static keys to leak',
          'OIDC makes Docker builds skip caching',
          'OIDC disables IAM permissions',
          'GitHub Secrets cannot store strings',
        ],
        answer: 'OIDC issues short-lived temporary credentials scoped to a specific repo/branch with zero static keys to leak',
        explanation: 'OIDC removes long-lived IAM keys and enforces repo/branch trust conditions.',
      },
      {
        id: 'ds2',
        topic: 'Linux Disk Triage',
        question: '`df -h` shows 40% free space, yet the app fails with `No space left on device`. Which two commands reveal why?',
        options: [
          '`df -i` (exhausted inodes) and `lsof +L1` (deleted files still held open by a process)',
          '`ping` and `traceroute`',
          '`chmod 777` and `cat`',
          '`pwd` and `whoami`',
        ],
        answer: '`df -i` (exhausted inodes) and `lsof +L1` (deleted files still held open by a process)',
        explanation: 'Full inodes or unclosed deleted file descriptors cause disk-full errors even when `df -h` shows free GB.',
      },
      {
        id: 'ds3',
        topic: 'Container Security',
        question: 'What does running `trivy image` in CI/CD catch before deploying to Kubernetes?',
        options: [
          'Known `CRITICAL`/`HIGH` OS and library CVEs inside the container image',
          'Slow SQL `JOIN` queries',
          'DNS propagation delays',
          'Missing README badges',
        ],
        answer: 'Known `CRITICAL`/`HIGH` OS and library CVEs inside the container image',
        explanation: 'Trivy scans OS packages and language dependencies for known vulnerabilities.',
      },
      {
        id: 'ds4',
        topic: 'Data Quality',
        question: 'What is the Quarantine (Dead-Letter) pattern in Data Engineering?',
        options: [
          'Routing invalid rows to a separate error table with `error_reason` so valid rows still reach Gold on time',
          'Silently deleting malformed rows',
          'Disabling schema validation in prod',
          'Rebooting the database',
        ],
        answer: 'Routing invalid rows to a separate error table with `error_reason` so valid rows still reach Gold on time',
        explanation: 'Quarantining preserves auditability and prevents 10 bad rows from blocking 10M good rows.',
      },
      {
        id: 'ds5',
        topic: 'CDC Architecture',
        question: 'Why does Debezium (log-based CDC) beat polling `WHERE updated_at > ?`?',
        options: [
          'It captures INSERT, UPDATE, and DELETE events from the WAL/binlog with minimal OLTP query load',
          'It converts Postgres into MongoDB',
          'It requires no network',
          'It deletes old partitions automatically',
        ],
        answer: 'It captures INSERT, UPDATE, and DELETE events from the WAL/binlog with minimal OLTP query load',
        explanation: 'Polling misses hard `DELETE`s and adds heavy `SELECT` load to production OLTP databases.',
      },
      {
        id: 'ds6',
        topic: 'Docker Shutdown',
        question: 'Why is `CMD ["python", "app.py"]` preferred over `CMD python app.py`?',
        options: [
          'JSON exec form runs Python as PID 1 so it receives `SIGTERM` for graceful shutdowns',
          'Shell form disables environment variables',
          'JSON exec form installs dependencies automatically',
          'Shell form cannot open ports',
        ],
        answer: 'JSON exec form runs Python as PID 1 so it receives `SIGTERM` for graceful shutdowns',
        explanation: 'Shell form wraps the command in `/bin/sh -c`, which swallows `SIGTERM` during `docker stop` or K8s pod eviction.',
      },
    ],
  },
];

interface MockInterviewSimulatorProps {
  onPass: (roleId: string) => void;
  solvedIds: Record<string, boolean>;
}

export function MockInterviewSimulator({ onPass, solvedIds }: MockInterviewSimulatorProps) {
  const [roleIdx, setRoleIdx] = useState(0);
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(ROLE_TRACKS[0].durationSeconds);

  const role = ROLE_TRACKS[roleIdx] ?? ROLE_TRACKS[0];

  useEffect(() => {
    if (!started || submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, submitted]);

  const startRound = (idx: number) => {
    const target = ROLE_TRACKS[idx] ?? ROLE_TRACKS[0];
    setRoleIdx(idx);
    setAnswers({});
    setQIdx(0);
    setSubmitted(false);
    setSecondsLeft(target.durationSeconds);
    setStarted(true);
  };

  const correctCount = role.questions.filter((q) => answers[q.id] === q.answer).length;
  const scorePct = Math.round((correctCount / role.questions.length) * 100);
  const passed = scorePct >= 60;

  const handleFinish = () => {
    setSubmitted(true);
    if (passed) {
      onPass(role.id);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1.15rem' }}>
      {/* Role Selector */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {ROLE_TRACKS.map((r, idx) => (
          <button
            key={r.id}
            type="button"
            className={`track-tab-btn ${roleIdx === idx ? 'active' : ''}`}
            onClick={() => {
              setRoleIdx(idx);
              setStarted(false);
              setSubmitted(false);
              setAnswers({});
              setQIdx(0);
              setSecondsLeft(r.durationSeconds);
            }}
          >
            {solvedIds[r.id] ? '✓ ' : ''}
            {r.title}
          </button>
        ))}
      </div>

      {!started ? (
        <div className="pipeline-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="pillar-tag" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
              <Award size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Timed Mock Interview ({role.questions.length} Questions · 3 Minutes)
            </span>
            {solvedIds[role.id] && (
              <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.84rem' }}>
                ✓ Passed (+30 XP)
              </span>
            )}
          </div>
          <h3 style={{ margin: '0.25rem 0 0.4rem', fontSize: '1.3rem' }}>{role.title} Screening Round</h3>
          <p style={{ margin: '0 0 1rem', color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
            Topics tested: <strong>{role.subtitle}</strong>. Score 60%+ before the 3-minute timer ends to pass and earn <strong>+30 XP</strong>!
          </p>
          <button type="button" className="btn-primary" onClick={() => startRound(roleIdx)}>
            <Play size={15} />
            Start Timed Interview
          </button>
        </div>
      ) : submitted ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1rem' }}>
          <div className="pipeline-box" style={{ borderColor: passed ? 'var(--success)' : 'var(--warning)' }}>
            <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.35rem' }}>
              Scorecard: {correctCount}/{role.questions.length} ({scorePct}%)
            </h3>
            <p style={{ margin: '0 0 0.85rem', color: 'var(--text-secondary)' }}>
              {passed
                ? 'Awesome job! You passed this screening round (+30 XP).'
                : 'Almost there—review the explanations below and retake the round to hit 60%+!'}
            </p>
            <button type="button" className="btn-primary" onClick={() => startRound(roleIdx)}>
              <RefreshCw size={15} />
              Retake Round
            </button>
          </div>

          {role.questions.map((q, idx) => {
            const userAns = answers[q.id];
            const ok = userAns === q.answer;
            return (
              <div
                key={q.id}
                className="pipeline-box"
                style={{ padding: '1rem', borderColor: ok ? 'var(--success)' : 'var(--danger)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 6, color: ok ? 'var(--success)' : 'var(--danger)' }}>
                  {ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  Q{idx + 1} · {q.topic}
                </div>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>{q.question}</div>
                {!ok && (
                  <div style={{ fontSize: '0.84rem', color: 'var(--danger)', marginBottom: 4 }}>
                    Your answer: {userAns ?? '(Not answered)'}
                  </div>
                )}
                <div style={{ fontSize: '0.84rem', color: 'var(--success)', marginBottom: 4 }}>
                  Correct answer: {q.answer}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{q.explanation}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="pipeline-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--brand)' }}>
              Question {qIdx + 1} of {role.questions.length} · {role.questions[qIdx].topic}
            </span>
            <span
              className="progress-pill"
              style={{
                background: secondsLeft <= 30 ? 'var(--danger-soft)' : 'var(--accent-py-soft)',
                color: secondsLeft <= 30 ? 'var(--danger)' : 'var(--accent-py)',
              }}
            >
              <Clock size={13} />
              {mins}:{secs}
            </span>
          </div>

          <h3 style={{ margin: '0 0 1rem', fontSize: '1.15rem', lineHeight: 1.45 }}>
            {role.questions[qIdx].question}
          </h3>

          <div style={{ display: 'grid', gap: '0.55rem', marginBottom: '1.15rem' }}>
            {role.questions[qIdx].options.map((opt) => {
              const selected = answers[role.questions[qIdx].id] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  className="preset-chip"
                  style={{
                    textAlign: 'left',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 10,
                    whiteSpace: 'normal',
                    lineHeight: 1.4,
                    background: selected ? 'var(--brand-soft)' : undefined,
                    borderColor: selected ? 'var(--brand)' : undefined,
                    color: selected ? 'var(--brand)' : undefined,
                    fontWeight: selected ? 700 : 500,
                  }}
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [role.questions[qIdx].id]: opt }))
                  }
                >
                  {opt}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem' }}>
            <button
              type="button"
              className="btn-secondary"
              disabled={qIdx === 0}
              onClick={() => setQIdx((i) => Math.max(0, i - 1))}
            >
              Previous
            </button>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              {qIdx < role.questions.length - 1 ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setQIdx((i) => Math.min(role.questions.length - 1, i + 1))}
                >
                  Next Question
                </button>
              ) : (
                <button type="button" className="btn-primary" onClick={handleFinish}>
                  <CheckCircle2 size={15} />
                  Submit Interview
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
