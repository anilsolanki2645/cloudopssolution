import { useState } from 'react';
import { CheckCircle2, Cpu, RefreshCw, Sparkles, XCircle } from 'lucide-react';

interface StageOption {
  id: string;
  label: string;
  isOptimal: boolean;
  feedback: string;
}

interface PipelineStage {
  key: 'ingestion' | 'processing' | 'storage' | 'serving';
  title: string;
  options: StageOption[];
}

interface ArchitectureScenario {
  id: string;
  title: string;
  cloud: string;
  prompt: string;
  stages: PipelineStage[];
}

const SCENARIOS: ArchitectureScenario[] = [
  {
    id: 'arch-aws-fraud',
    title: 'Sub-Second Fraud Detection on AWS',
    cloud: 'AWS',
    prompt:
      'A fintech processes 15,000 card swipes/sec and must block fraudulent transactions in under 500ms while archiving events for analytics.',
    stages: [
      {
        key: 'ingestion',
        title: '1. Ingestion',
        options: [
          {
            id: 'kinesis',
            label: 'Amazon Kinesis Data Streams',
            isOptimal: true,
            feedback: 'Optimal! Kinesis captures high-throughput real-time events with <100ms latency.',
          },
          {
            id: 'sftp',
            label: 'AWS Transfer Family (Nightly SFTP)',
            isOptimal: false,
            feedback: 'Too slow! Nightly SFTP batches cannot catch fraud in under 500ms.',
          },
          {
            id: 'dms',
            label: 'AWS DMS Full Snapshot',
            isOptimal: false,
            feedback: 'Anti-pattern: DMS snapshots replicate databases, not live card-swipe streams.',
          },
        ],
      },
      {
        key: 'processing',
        title: '2. Stream Processing',
        options: [
          {
            id: 'flink',
            label: 'Managed Apache Flink (Stateful Windows)',
            isOptimal: true,
            feedback: 'Optimal! Flink tracks 60-second sliding windows ("3 swipes in 10s") in memory.',
          },
          {
            id: 'glue-batch',
            label: 'Daily AWS Glue PySpark Batch',
            isOptimal: false,
            feedback: 'Too slow! Batch jobs run hourly/daily, missing real-time fraud.',
          },
          {
            id: 'athena-cron',
            label: 'Athena SQL on Cron',
            isOptimal: false,
            feedback: 'Anti-pattern: Athena is for ad-hoc analytics, not stateful stream windowing.',
          },
        ],
      },
      {
        key: 'storage',
        title: '3. Hot State & Archive',
        options: [
          {
            id: 'ddb-s3',
            label: 'DynamoDB (Hot Lookup) + S3 Parquet',
            isOptimal: true,
            feedback: 'Optimal! DynamoDB serves <10ms fraud checks while S3 archives history cheaply.',
          },
          {
            id: 'redshift-oltp',
            label: 'Amazon Redshift for Per-Swipe Lookups',
            isOptimal: false,
            feedback: 'Anti-pattern: Redshift is an OLAP warehouse, not built for 15k QPS single-row lookups.',
          },
          {
            id: 'efs',
            label: 'Raw CSVs on Amazon EFS',
            isOptimal: false,
            feedback: 'Anti-pattern: Searching raw CSVs on EFS cannot scale to 15k events/sec.',
          },
        ],
      },
      {
        key: 'serving',
        title: '4. Alerting & Serving',
        options: [
          {
            id: 'sns-api',
            label: 'EventBridge / SNS + Block API',
            isOptimal: true,
            feedback: 'Optimal! Instant event-driven alerts and card-freeze webhook triggers.',
          },
          {
            id: 'quicksight',
            label: 'Weekly QuickSight Email PDF',
            isOptimal: false,
            feedback: 'Too late! Weekly PDFs do not block live fraudulent swipes.',
          },
          {
            id: 'ssh-cron',
            label: 'Manual `grep` via SSH',
            isOptimal: false,
            feedback: 'Not automated or scalable for real-time fraud prevention.',
          },
        ],
      },
    ],
  },
  {
    id: 'arch-aws-lakehouse',
    title: 'Cost-Optimized Batch Lakehouse on AWS',
    cloud: 'AWS',
    prompt:
      'An e-commerce company ingests 500 GB/day of order logs and wants analysts to run SQL dashboards at the lowest possible monthly cost.',
    stages: [
      {
        key: 'ingestion',
        title: '1. Landing Storage',
        options: [
          {
            id: 's3-bronze',
            label: 'Amazon S3 (Bronze Partitioned)',
            isOptimal: true,
            feedback: 'Optimal! S3 costs ~$0.023/GB and scales to petabytes effortlessly.',
          },
          {
            id: 'ebs-gp3',
            label: 'Attach 20 TB EBS Volumes to EC2',
            isOptimal: false,
            feedback: 'Expensive & fragile: EBS is single-AZ block storage, not a shared Data Lake.',
          },
          {
            id: 'rds-json',
            label: 'Store Raw Logs in RDS PostgreSQL',
            isOptimal: false,
            feedback: 'Expensive: OLTP database storage costs 5–10x more than S3.',
          },
        ],
      },
      {
        key: 'processing',
        title: '2. ETL Transformation',
        options: [
          {
            id: 'glue-parquet',
            label: 'AWS Glue PySpark -> Snappy Parquet',
            isOptimal: true,
            feedback: 'Optimal! Serverless Spark compacts CSV/JSON into columnar Parquet.',
          },
          {
            id: 'lambda-500gb',
            label: 'Single AWS Lambda (15-min timeout)',
            isOptimal: false,
            feedback: 'Fails at scale: 500 GB exceeds Lambda memory and 15-minute execution limit.',
          },
          {
            id: 'excel',
            label: 'Download & Merge in pandas Locally',
            isOptimal: false,
            feedback: 'Anti-pattern: 500 GB/day will OOM a laptop immediately.',
          },
        ],
      },
      {
        key: 'storage',
        title: '3. Lakehouse Format',
        options: [
          {
            id: 'iceberg-s3',
            label: 'Apache Iceberg / Partitioned Parquet + Glue Catalog',
            isOptimal: true,
            feedback: 'Optimal! Supports ACID merges, Time Travel, and 90% scan cost reduction.',
          },
          {
            id: 'unpartitioned-csv',
            label: 'Uncompressed Unpartitioned CSVs',
            isOptimal: false,
            feedback: 'Costly mistake: Athena scans 100% of CSV bytes on every query.',
          },
          {
            id: 'dynamodb-scan',
            label: 'Full Table Scans on DynamoDB',
            isOptimal: false,
            feedback: 'Anti-pattern: DynamoDB is for key-value lookups, not BI aggregations.',
          },
        ],
      },
      {
        key: 'serving',
        title: '4. Query & BI',
        options: [
          {
            id: 'athena-qs',
            label: 'Amazon Athena + QuickSight (SPICE)',
            isOptimal: true,
            feedback: 'Optimal! Serverless SQL ($5/TB scanned) + fast cached BI dashboards.',
          },
          {
            id: 'opensearch-all',
            label: 'Dedicated 10-Node OpenSearch Cluster',
            isOptimal: false,
            feedback: 'Overkill: OpenSearch is for full-text search/logs, not cheap BI SQL.',
          },
          {
            id: 'ec2-sqlite',
            label: 'SQLite File on a Single EC2',
            isOptimal: false,
            feedback: 'Does not scale for concurrent BI analysts or 500 GB/day.',
          },
        ],
      },
    ],
  },
  {
    id: 'arch-gcp-streaming',
    title: 'Serverless Streaming Analytics on GCP',
    cloud: 'GCP',
    prompt:
      'A mobile app sends clickstream events globally on Google Cloud and needs SQL analytics within 1 minute with zero cluster management.',
    stages: [
      {
        key: 'ingestion',
        title: '1. Global Event Bus',
        options: [
          {
            id: 'pubsub',
            label: 'Google Cloud Pub/Sub',
            isOptimal: true,
            feedback: 'Optimal! Global, serverless messaging handling millions of events/sec.',
          },
          {
            id: 'gcs-manual',
            label: 'Manual `gsutil cp` Every Hour',
            isOptimal: false,
            feedback: 'Not real-time and requires manual/cron scripts.',
          },
          {
            id: 'cloud-sql',
            label: 'Direct Writes to Cloud SQL MySQL',
            isOptimal: false,
            feedback: 'Bottleneck: High-volume clickstreams will overwhelm a single Cloud SQL instance.',
          },
        ],
      },
      {
        key: 'processing',
        title: '2. Stream Routing / Transform',
        options: [
          {
            id: 'bq-sub-df',
            label: 'Pub/Sub BigQuery Subscription / Dataflow',
            isOptimal: true,
            feedback: 'Optimal! Zero-code direct BigQuery streaming or serverless Beam transforms.',
          },
          {
            id: 'gce-cron',
            label: 'Python Cron Job on Compute Engine VM',
            isOptimal: false,
            feedback: 'Not serverless and breaks under traffic spikes.',
          },
          {
            id: 'dataproc-static',
            label: 'Always-On 20-Node Hadoop Cluster',
            isOptimal: false,
            feedback: 'Expensive & high-ops compared to serverless Dataflow/BigQuery subscriptions.',
          },
        ],
      },
      {
        key: 'storage',
        title: '3. Analytical Warehouse',
        options: [
          {
            id: 'bq-part',
            label: 'BigQuery (Partitioned by Date + Clustered)',
            isOptimal: true,
            feedback: 'Optimal! Serverless MPP warehouse with strict partition pruning.',
          },
          {
            id: 'firestore',
            label: 'Cloud Firestore NoSQL Documents',
            isOptimal: false,
            feedback: 'Anti-pattern: Firestore is for mobile app state, not SQL aggregations.',
          },
          {
            id: 'gcs-txt',
            label: 'Plain `.txt` Files in Cloud Storage',
            isOptimal: false,
            feedback: 'Slow and expensive to scan without columnar formatting.',
          },
        ],
      },
      {
        key: 'serving',
        title: '4. BI & ML',
        options: [
          {
            id: 'looker-bqml',
            label: 'Looker Studio + BigQuery ML',
            isOptimal: true,
            feedback: 'Optimal! Native BI dashboards and in-warehouse SQL ML predictions.',
          },
          {
            id: 'csv-email',
            label: 'Export CSVs to Gmail',
            isOptimal: false,
            feedback: 'Not live or secure.',
          },
          {
            id: 'vm-jupyter',
            label: 'Shared Jupyter Notebook on Laptop',
            isOptimal: false,
            feedback: 'Not production-ready for team-wide dashboards.',
          },
        ],
      },
    ],
  },
  {
    id: 'arch-k8s-devops',
    title: 'Zero-Downtime Containerized API Platform',
    cloud: 'CloudOps / K8s',
    prompt:
      'Your engineering team ships a Python FastAPI service 10 times/day and needs automated security scans, zero dropped requests, and instant drift healing.',
    stages: [
      {
        key: 'ingestion',
        title: '1. CI Build & Security',
        options: [
          {
            id: 'gha-oidc-trivy',
            label: 'GitHub Actions + OIDC + Trivy Scan',
            isOptimal: true,
            feedback: 'Optimal! Keyless cloud auth and automated CVE blocking before push.',
          },
          {
            id: 'ftp-zip',
            label: 'Zip Code & SCP to Prod Server',
            isOptimal: false,
            feedback: 'No tests, no security scan, and causes downtime.',
          },
          {
            id: 'root-keys',
            label: 'Hardcode AWS Root Keys in `.env`',
            isOptimal: false,
            feedback: 'Critical security vulnerability!',
          },
        ],
      },
      {
        key: 'processing',
        title: '2. Container Packaging',
        options: [
          {
            id: 'multistage',
            label: 'Multi-Stage Non-Root Docker Image',
            isOptimal: true,
            feedback: 'Optimal! Shrinks image from ~950 MB to ~75 MB with minimal attack surface.',
          },
          {
            id: 'fat-root',
            label: 'Ubuntu + GCC + Root User Image (1.2 GB)',
            isOptimal: false,
            feedback: 'Bloated, slow to scale, and runs as root.',
          },
          {
            id: 'manual-pip',
            label: 'SSH & Run `pip install` on Nodes',
            isOptimal: false,
            feedback: 'Causes configuration drift across nodes.',
          },
        ],
      },
      {
        key: 'storage',
        title: '3. GitOps Deployment',
        options: [
          {
            id: 'helm-argo',
            label: 'Helm Charts + ArgoCD (`selfHeal: true`) + HPA',
            isOptimal: true,
            feedback: 'Optimal! Git stays the source of truth with rolling updates and readiness probes.',
          },
          {
            id: 'kubectl-edit',
            label: 'Manual `kubectl edit` in Production',
            isOptimal: false,
            feedback: 'Creates untracked drift and breaks repeatability.',
          },
          {
            id: 'single-pod',
            label: '1 Pod With `replicas: 1` & No Probes',
            isOptimal: false,
            feedback: 'Drops traffic during every deployment or node restart.',
          },
        ],
      },
      {
        key: 'serving',
        title: '4. Observability & SRE',
        options: [
          {
            id: 'prom-otel',
            label: 'Prometheus + Grafana + OpenTelemetry + SLOs',
            isOptimal: true,
            feedback: 'Optimal! Tracks p95 latency, error budgets, and distributed traces.',
          },
          {
            id: 'no-logs',
            label: 'Print to Console & Check When Users Complain',
            isOptimal: false,
            feedback: 'Reactive and blind to tail-latency outages.',
          },
          {
            id: 'restart-cron',
            label: 'Cron Job Restarting Pods Every Hour',
            isOptimal: false,
            feedback: 'Masks memory leaks instead of diagnosing them.',
          },
        ],
      },
    ],
  },
  {
    id: 'arch-azure-fabric',
    title: 'Enterprise Lakehouse on Microsoft Azure',
    cloud: 'Azure',
    prompt:
      'A financial enterprise on Microsoft 365 needs a passwordless Bronze -> Silver -> Gold Lakehouse feeding Power BI dashboards with row-level governance.',
    stages: [
      {
        key: 'ingestion',
        title: '1. Ingestion & Auth',
        options: [
          {
            id: 'adf-mi',
            label: 'Azure Data Factory + Managed Identity + Key Vault',
            isOptimal: true,
            feedback: 'Optimal! Metadata-driven Copy with zero stored SAS tokens or passwords.',
          },
          {
            id: 'sas-git',
            label: 'Hardcoded SAS Tokens in Python Cron',
            isOptimal: false,
            feedback: 'Security risk: Static SAS tokens should never live in source code.',
          },
          {
            id: 'ftp-vm',
            label: 'Manual FileZilla Uploads to VM',
            isOptimal: false,
            feedback: 'Manual, brittle, and unmonitored.',
          },
        ],
      },
      {
        key: 'processing',
        title: '2. Transform Engine',
        options: [
          {
            id: 'synapse-spark',
            label: 'Fabric / Synapse PySpark -> Delta Lake',
            isOptimal: true,
            feedback: 'Optimal! ACID Delta Lake merges with automatic compaction.',
          },
          {
            id: 'excel-macros',
            label: 'Excel VBA Macros on Shared Drive',
            isOptimal: false,
            feedback: 'Cannot scale to enterprise data volumes or CI/CD.',
          },
          {
            id: 'cosmos-etl',
            label: 'Transform Inside Cosmos DB Triggers',
            isOptimal: false,
            feedback: 'Anti-pattern: Burns expensive OLTP RUs for batch ETL.',
          },
        ],
      },
      {
        key: 'storage',
        title: '3. Lake Storage',
        options: [
          {
            id: 'adls-hns',
            label: 'ADLS Gen2 (Hierarchical Namespace) / OneLake',
            isOptimal: true,
            feedback: 'Optimal! Atomic directory renames and native Delta/Parquet performance.',
          },
          {
            id: 'azure-files-txt',
            label: 'Unstructured `.txt` on SMB File Share',
            isOptimal: false,
            feedback: 'Not optimized for columnar analytical scans.',
          },
          {
            id: 'sql-single',
            label: 'Store 50 TB Raw Logs in Azure SQL',
            isOptimal: false,
            feedback: 'Prohibitively expensive compared to ADLS Gen2.',
          },
        ],
      },
      {
        key: 'serving',
        title: '4. Governance & BI',
        options: [
          {
            id: 'purview-pbi',
            label: 'Microsoft Purview + Power BI Direct Lake',
            isOptimal: true,
            feedback: 'Optimal! Automated PII lineage + sub-second Power BI over Delta.',
          },
          {
            id: 'email-xlsx',
            label: 'Email Weekly `.xlsx` Extracts',
            isOptimal: false,
            feedback: 'Insecure and immediately stale.',
          },
          {
            id: 'public-blob',
            label: 'Public Anonymous Blob URLs',
            isOptimal: false,
            feedback: 'Critical data breach!',
          },
        ],
      },
    ],
  },
  {
    id: 'arch-snowflake-dbt',
    title: 'Modern ELT Stack: Snowflake + dbt + Airflow',
    cloud: 'Snowflake / dbt',
    prompt:
      'A SaaS startup wants an automated, tested ELT warehouse where SQL analysts own business models and JSON payloads from S3 load continuously.',
    stages: [
      {
        key: 'ingestion',
        title: '1. Continuous Load',
        options: [
          {
            id: 'snowpipe',
            label: 'Snowpipe (AUTO_INGEST) from S3 Stage',
            isOptimal: true,
            feedback: 'Optimal! Serverless event-driven loading into Bronze VARIANT tables.',
          },
          {
            id: 'manual-put',
            label: 'Manual SnowSQL `PUT` From Laptop',
            isOptimal: false,
            feedback: 'Requires manual runs and breaks automation.',
          },
          {
            id: 'mysql-dump',
            label: 'Nightly `mysqldump` Over SSH',
            isOptimal: false,
            feedback: 'Heavy on OLTP and not continuous.',
          },
        ],
      },
      {
        key: 'processing',
        title: '2. SQL Transformation',
        options: [
          {
            id: 'dbt-incr',
            label: 'dbt Core (Staging Views + Incremental Fact Models)',
            isOptimal: true,
            feedback: 'Optimal! Modular `ref()` DAG, `schema.yml` tests, and Slim CI.',
          },
          {
            id: 'stored-procs',
            label: '50 Unversioned Stored Procedures Edited in UI',
            isOptimal: false,
            feedback: 'No Git history, no lineage graph, and no automated unit tests.',
          },
          {
            id: 'pandas-ec2',
            label: 'Pull All Snowflake Tables Into pandas on EC2',
            isOptimal: false,
            feedback: 'Wastes network egress and slows down transformations.',
          },
        ],
      },
      {
        key: 'storage',
        title: '3. Warehouse & FinOps',
        options: [
          {
            id: 'sf-wh-rm',
            label: 'Auto-Suspend (60s) Warehouse + Resource Monitor',
            isOptimal: true,
            feedback: 'Optimal! Prevents idle credit burn and caps monthly spend.',
          },
          {
            id: 'xlarge-247',
            label: 'X-Large Warehouse Running 24/7 (`AUTO_SUSPEND = 0`)',
            isOptimal: false,
            feedback: 'Burns thousands of dollars on idle compute.',
          },
          {
            id: 'no-rbac',
            label: 'Give Every Analyst `ACCOUNTADMIN`',
            isOptimal: false,
            feedback: 'Violates least-privilege security.',
          },
        ],
      },
      {
        key: 'serving',
        title: '4. Orchestration & Quality',
        options: [
          {
            id: 'airflow-dbt-test',
            label: 'Airflow + `dbt build` + `dbt source freshness`',
            isOptimal: true,
            feedback: 'Optimal! Verifies upstream SLAs and runs tests before exposing Gold marts.',
          },
          {
            id: 'no-tests',
            label: 'Skip Tests & Refresh Dashboards Blindly',
            isOptimal: false,
            feedback: 'Silent null/duplicate bugs will reach executive dashboards.',
          },
          {
            id: 'cron-rm',
            label: 'Cron `DROP TABLE` Every Night',
            isOptimal: false,
            feedback: 'Causes dashboard downtime during rebuilds.',
          },
        ],
      },
    ],
  },
];

interface ArchitectureSimulatorProps {
  onSolved: (scenarioId: string) => void;
  solvedIds: Record<string, boolean>;
}

export function ArchitectureSimulator({ onSolved, solvedIds }: ArchitectureSimulatorProps) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const scenario = SCENARIOS[scenarioIdx] ?? SCENARIOS[0];
  const allSelected = scenario.stages.every((st) => Boolean(picks[st.key]));

  const allOptimal =
    allSelected &&
    scenario.stages.every((st) => st.options.find((o) => o.id === picks[st.key])?.isOptimal);

  const handleValidate = () => {
    if (!allSelected) return;
    setChecked(true);
    if (allOptimal) {
      onSolved(scenario.id);
    }
  };

  const handleSelectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setPicks({});
    setChecked(false);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1.15rem' }}>
      {/* Scenario Picker */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {SCENARIOS.map((sc, idx) => (
          <button
            key={sc.id}
            type="button"
            className={`track-tab-btn ${scenarioIdx === idx ? 'active' : ''}`}
            onClick={() => handleSelectScenario(idx)}
          >
            {solvedIds[sc.id] ? '✓ ' : ''}
            {sc.cloud}: {sc.title}
          </button>
        ))}
      </div>

      {/* Prompt Card */}
      <div className="pipeline-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <span className="pillar-tag" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
            <Cpu size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {scenario.cloud} Architecture Challenge
          </span>
          {solvedIds[scenario.id] && (
            <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.84rem' }}>
              ✓ Solved (+25 XP)
            </span>
          )}
        </div>
        <h3 style={{ margin: '0.25rem 0 0.4rem', fontSize: '1.25rem' }}>{scenario.title}</h3>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
          {scenario.prompt}
        </p>
      </div>

      {/* 4 Pipeline Stages Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
          gap: '0.9rem',
        }}
      >
        {scenario.stages.map((stage) => {
          const pickedId = picks[stage.key];
          const pickedOpt = stage.options.find((o) => o.id === pickedId);
          return (
            <div
              key={stage.key}
              className="pipeline-box"
              style={{
                padding: '1rem',
                borderColor:
                  checked && pickedOpt
                    ? pickedOpt.isOptimal
                      ? 'var(--success)'
                      : 'var(--danger)'
                    : undefined,
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: '0.65rem', color: 'var(--brand)' }}>
                {stage.title}
              </div>
              <div style={{ display: 'grid', gap: '0.45rem' }}>
                {stage.options.map((opt) => {
                  const selected = pickedId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className="preset-chip"
                      style={{
                        textAlign: 'left',
                        padding: '0.55rem 0.7rem',
                        borderRadius: 10,
                        whiteSpace: 'normal',
                        lineHeight: 1.35,
                        background: selected ? 'var(--brand-soft)' : undefined,
                        borderColor: selected ? 'var(--brand)' : undefined,
                        color: selected ? 'var(--brand)' : undefined,
                        fontWeight: selected ? 700 : 500,
                      }}
                      onClick={() => {
                        setPicks((prev) => ({ ...prev, [stage.key]: opt.id }));
                        setChecked(false);
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {checked && pickedOpt && (
                <div
                  style={{
                    marginTop: '0.7rem',
                    paddingTop: '0.6rem',
                    borderTop: '1px solid var(--border)',
                    fontSize: '0.82rem',
                    color: pickedOpt.isOptimal ? 'var(--success)' : 'var(--danger)',
                    display: 'flex',
                    gap: 6,
                    alignItems: 'flex-start',
                  }}
                >
                  {pickedOpt.isOptimal ? (
                    <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <XCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span>{pickedOpt.feedback}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
        <button
          type="button"
          className="btn-primary"
          disabled={!allSelected}
          onClick={handleValidate}
        >
          <Sparkles size={15} />
          Validate Architecture
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setPicks({});
            setChecked(false);
          }}
        >
          <RefreshCw size={15} />
          Reset Choices
        </button>
        {!allSelected && (
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Select 1 component for each of the 4 stages to validate.
          </span>
        )}
      </div>
    </div>
  );
}
