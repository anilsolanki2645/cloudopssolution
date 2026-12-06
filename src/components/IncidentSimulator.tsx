import { useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, Terminal, XCircle } from 'lucide-react';

interface DiagnosticCommand {
  id: string;
  cmd: string;
  output: string;
  isHelpful: boolean;
}

interface FixOption {
  id: string;
  label: string;
  isCorrect: boolean;
  explanation: string;
}

interface IncidentScenario {
  id: string;
  severity: 'SEV-1' | 'SEV-2';
  title: string;
  alertText: string;
  diagnostics: DiagnosticCommand[];
  fixes: FixOption[];
}

const INCIDENTS: IncidentScenario[] = [
  {
    id: 'inc-k8s-oom',
    severity: 'SEV-1',
    title: 'Orders API Pod Stuck in CrashLoopBackOff',
    alertText:
      '03:14 AM PagerDuty: `orders-api-7f9b8` in namespace `prod` has restarted 14 times in 10 minutes. Customer checkouts are failing with 502.',
    diagnostics: [
      {
        id: 'describe-logs',
        cmd: 'kubectl describe pod orders-api-7f9b8 -n prod && kubectl logs orders-api-7f9b8 -n prod --previous',
        isHelpful: true,
        output: `State:          Waiting (CrashLoopBackOff)
Last State:     Terminated
  Reason:       OOMKilled
  Exit Code:    137
--- Previous Container Logs ---
Loading 1.8 GB CSV into pandas DataFrame... (Killed)`,
      },
      {
        id: 'get-nodes',
        cmd: 'kubectl get nodes',
        isHelpful: false,
        output: `NAME         STATUS   ROLES    AGE   VERSION
ip-10-0-1-4  Ready    <none>   42d   v1.30.1
(Nodes are Ready—this doesn't explain why the container died.)`,
      },
      {
        id: 'delete-pod',
        cmd: 'kubectl delete pod orders-api-7f9b8 -n prod',
        isHelpful: false,
        output: `pod "orders-api-7f9b8" deleted
(ReplicaSet recreated a new pod, and it immediately crashed again!)`,
      },
    ],
    fixes: [
      {
        id: 'raise-mem-stream',
        label: 'Stream/chunk the CSV instead of loading 1.8 GB in RAM + increase memory limit to 1Gi',
        isCorrect: true,
        explanation:
          'Exact fix! Exit code 137 = OOMKilled. Chunking prevents memory spikes and 1Gi gives safe headroom.',
      },
      {
        id: 'chmod-777',
        label: 'Run `chmod 777 /app` inside the Dockerfile',
        isCorrect: false,
        explanation: 'Wrong—file permissions did not cause Exit Code 137 (OOMKilled).',
      },
      {
        id: 'disable-probes',
        label: 'Remove livenessProbe and readinessProbe',
        isCorrect: false,
        explanation: 'Wrong—the kernel killed the process for running out of RAM, not a probe failure.',
      },
    ],
  },
  {
    id: 'inc-s3-kms',
    severity: 'SEV-1',
    title: 'Glue ETL Job Throws S3 AccessDenied Despite s3:GetObject',
    alertText:
      '04:05 AM Alert: Nightly `bronze-to-silver` Glue job failed reading `s3://acme-finance-lake/raw/2026-12-06.parquet` with `AccessDenied`. The IAM Role already has `s3:GetObject`!',
    diagnostics: [
      {
        id: 'head-object',
        cmd: 'aws s3api head-object --bucket acme-finance-lake --key raw/2026-12-06.parquet',
        isHelpful: true,
        output: `{
  "ServerSideEncryption": "aws:kms",
  "SSEKMSKeyId": "arn:aws:kms:us-east-1:123456789012:key/9a8b7c6d-finance",
  "ContentLength": 48291042
}`,
      },
      {
        id: 's3-ls',
        cmd: 'aws s3 ls s3://acme-finance-lake/raw/',
        isHelpful: false,
        output: `2026-12-06 03:55:00   48291042 2026-12-06.parquet
(Listing works because s3:ListBucket is allowed, but reading fails.)`,
      },
    ],
    fixes: [
      {
        id: 'kms-decrypt',
        label: 'Grant `kms:Decrypt` on the KMS key to the Glue IAM Role (IAM + KMS Key Policy)',
        isCorrect: true,
        explanation:
          'Spot on! Objects encrypted with SSE-KMS require BOTH `s3:GetObject` AND `kms:Decrypt` permission.',
      },
      {
        id: 'make-public',
        label: 'Turn off S3 Block Public Access and add a public bucket policy',
        isCorrect: false,
        explanation: 'Dangerous! Never make finance data lakes public—and SSE-KMS still blocks unauthenticated decrypt.',
      },
    ],
  },
  {
    id: 'inc-linux-disk',
    severity: 'SEV-2',
    title: 'Linux Reports "No Space Left on Device" While df -h Shows 58% Used',
    alertText:
      '09:20 AM Alert: Airflow worker EC2 fails writing temp Parquet files with `No space left on device`, even though `df -h` shows 42 GB free!',
    diagnostics: [
      {
        id: 'df-i-lsof',
        cmd: 'df -i && sudo lsof +L1 | head -n 5',
        isHelpful: true,
        output: `Filesystem       Inodes    IUsed     IFree IUse% Mounted on
/dev/nvme0n1p1  6553600   412000   6141600    7% /
--- Deleted open files ---
python3  4120  airflow  3w  REG  259,1  44023414784  0  /var/log/airflow/worker.log (deleted)`,
      },
      {
        id: 'free-m',
        cmd: 'free -m',
        isHelpful: false,
        output: `Mem: 16384 total, 4200 used, 12184 free
(Memory is healthy—this doesn't explain the disk error.)`,
      },
    ],
    fixes: [
      {
        id: 'restart-pid',
        label: 'Restart/reload the Airflow worker process (`PID 4120`) to release the deleted 44 GB file handle',
        isCorrect: true,
        explanation:
          'Correct! `rm` unlinks the filename, but Linux keeps the 44 GB blocks allocated until PID 4120 closes the file descriptor.',
      },
      {
        id: 'rm-rf-logs',
        label: 'Run `rm -rf /var/log/*` again',
        isCorrect: false,
        explanation: 'The file is already deleted—running `rm` again will not free an open file descriptor!',
      },
    ],
  },
  {
    id: 'inc-athena-cost',
    severity: 'SEV-2',
    title: 'Amazon Athena Daily Bill Spiked 10x Overnight',
    alertText:
      'FinOps Alert: Yesterday’s Athena spend jumped from $40/day to $410/day after a new BI dashboard went live.',
    diagnostics: [
      {
        id: 'athena-history',
        cmd: 'aws athena list-query-executions --max-results 5 && aws athena get-query-execution --query-execution-id q-991',
        isHelpful: true,
        output: `Query: SELECT * FROM raw_events_csv;
DataScannedInBytes: 2,199,023,255,552 (2.0 TB per run x 40 dashboard refreshes!)
Table Format: Uncompressed CSV, Partitioned: NO`,
      },
      {
        id: 'ec2-describe',
        cmd: 'aws ec2 describe-instances',
        isHelpful: false,
        output: `No EC2 instances running—Athena is serverless and bills $5 per TB scanned.`,
      },
    ],
    fixes: [
      {
        id: 'parquet-partition',
        label: 'Convert table to Snappy Parquet partitioned by `dt` and select only needed columns',
        isCorrect: true,
        explanation:
          'Exact FinOps fix! Columnar Parquet + `dt` partitioning typically cuts Athena scan volume by 85–95%.',
      },
      {
        id: 'increase-nat',
        label: 'Upgrade NAT Gateway bandwidth',
        isCorrect: false,
        explanation: 'Unrelated—Athena bills per TB of S3 data scanned.',
      },
    ],
  },
  {
    id: 'inc-tf-state-lock',
    severity: 'SEV-2',
    title: 'Terraform Apply Blocked by "Error Acquiring the State Lock"',
    alertText:
      'CI/CD Alert: Every infrastructure PR is failing with `Error locking state: ConditionalCheckFailedException: LockID ... already locked by ci-runner-84`.',
    diagnostics: [
      {
        id: 'tf-lock-info',
        cmd: 'gh run list --limit 5 && aws dynamodb get-item --table-name tf-locks --key \'{"LockID":{"S":"prod/main.tfstate"}}\'',
        isHelpful: true,
        output: `GitHub Actions Run #84: Cancelled mid-apply 45 mins ago (runner killed).
Lock Info: Who=ci-runner-84, Created=45m ago, Operation=OperationTypeApply`,
      },
      {
        id: 'tf-fmt',
        cmd: 'terraform fmt -check',
        isHelpful: false,
        output: `Formatting is valid—this does not clear a stale state lock.`,
      },
    ],
    fixes: [
      {
        id: 'force-unlock',
        label: 'Confirm no apply is running, then run `terraform force-unlock <LOCK_ID>`',
        isCorrect: true,
        explanation:
          'Exact fix! When a CI runner crashes mid-apply, it leaves a stale lock. Verify no job is active, then release with `force-unlock`.',
      },
      {
        id: 'delete-state',
        label: 'Delete `terraform.tfstate` from the S3 bucket',
        isCorrect: false,
        explanation: 'Catastrophic mistake—deleting `terraform.tfstate` makes Terraform forget every live cloud resource!',
      },
    ],
  },
  {
    id: 'inc-airflow-stuck-queued',
    severity: 'SEV-2',
    title: 'Airflow Daily DAG Stuck in "Queued" State for 2 Hours',
    alertText:
      '08:30 AM Alert: `daily_revenue_mart` has 40 tasks stuck in `queued` (light blue) in Airflow, and BI dashboards are stale.',
    diagnostics: [
      {
        id: 'airflow-pools',
        cmd: 'airflow pools list && kubectl get pods -n airflow',
        isHelpful: true,
        output: `pool_name       | slots | running | queued
default_pool    | 128   | 8       | 40
--- K8s Worker Pods ---
airflow-worker-0   0/1   Pending   (0/3 nodes available: Insufficient memory)`,
      },
      {
        id: 'airflow-version',
        cmd: 'airflow version',
        isHelpful: false,
        output: `2.10.2 (Version check does not explain queued tasks.)`,
      },
    ],
    fixes: [
      {
        id: 'scale-workers-mem',
        label: 'Right-size worker memory requests or scale out worker nodes so Pending pods can schedule',
        isCorrect: true,
        explanation:
          'Exact fix! The K8s worker pods were `Pending` due to `Insufficient memory`, leaving Airflow tasks stuck in `queued`.',
      },
      {
        id: 'clear-dag',
        label: 'Set `retries = 0` on every task',
        isCorrect: false,
        explanation: 'Retries do not help if worker pods cannot be scheduled on Kubernetes.',
      },
    ],
  },
];

interface IncidentSimulatorProps {
  onSolved: (incidentId: string) => void;
  solvedIds: Record<string, boolean>;
}

export function IncidentSimulator({ onSolved, solvedIds }: IncidentSimulatorProps) {
  const [incIdx, setIncIdx] = useState(0);
  const [ranCmdId, setRanCmdId] = useState<string | null>(null);
  const [pickedFixId, setPickedFixId] = useState<string | null>(null);

  const incident = INCIDENTS[incIdx] ?? INCIDENTS[0];
  const ranCmd = incident.diagnostics.find((d) => d.id === ranCmdId);
  const pickedFix = incident.fixes.find((f) => f.id === pickedFixId);

  const selectIncident = (idx: number) => {
    setIncIdx(idx);
    setRanCmdId(null);
    setPickedFixId(null);
  };

  const handlePickFix = (fix: FixOption) => {
    setPickedFixId(fix.id);
    if (fix.isCorrect) {
      onSolved(incident.id);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1.15rem' }}>
      {/* Incident Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {INCIDENTS.map((inc, idx) => (
          <button
            key={inc.id}
            type="button"
            className={`track-tab-btn ${incIdx === idx ? 'active' : ''}`}
            onClick={() => selectIncident(idx)}
          >
            {solvedIds[inc.id] ? '✓ ' : ''}
            {inc.severity}: {inc.title}
          </button>
        ))}
      </div>

      {/* Alert Banner */}
      <div className="pipeline-box" style={{ borderColor: 'var(--warning)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <span className="pillar-tag" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
            <AlertTriangle size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {incident.severity} Production Incident
          </span>
          {solvedIds[incident.id] && (
            <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.84rem' }}>
              ✓ Resolved (+25 XP)
            </span>
          )}
        </div>
        <h3 style={{ margin: '0.25rem 0 0.4rem', fontSize: '1.25rem' }}>{incident.title}</h3>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
          {incident.alertText}
        </p>
      </div>

      {/* Step 1: Run Diagnostics */}
      <div className="pipeline-box">
        <div style={{ fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.65rem', color: 'var(--brand)' }}>
          Step 1: Choose a Diagnostic Command to Inspect
        </div>
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          {incident.diagnostics.map((d) => (
            <button
              key={d.id}
              type="button"
              className="preset-chip"
              style={{
                textAlign: 'left',
                padding: '0.6rem 0.8rem',
                borderRadius: 10,
                whiteSpace: 'normal',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                background: ranCmdId === d.id ? 'var(--brand-soft)' : undefined,
                borderColor: ranCmdId === d.id ? 'var(--brand)' : undefined,
                color: ranCmdId === d.id ? 'var(--brand)' : undefined,
              }}
              onClick={() => setRanCmdId(d.id)}
            >
              <Terminal size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {d.cmd}
            </button>
          ))}
        </div>

        {ranCmd && (
          <div className="code-card" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
            <div className="code-card-head">
              <span>
                <strong>SIMULATED TERMINAL OUTPUT</strong>
              </span>
            </div>
            <pre className="code-pre" style={{ color: ranCmd.isHelpful ? '#86efac' : '#cbd5e1' }}>
              {ranCmd.output}
            </pre>
          </div>
        )}
      </div>

      {/* Step 2: Apply Root-Cause Fix */}
      <div className="pipeline-box">
        <div style={{ fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.65rem', color: 'var(--brand)' }}>
          Step 2: Apply the Root-Cause Fix
        </div>
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          {incident.fixes.map((fix) => {
            const selected = pickedFixId === fix.id;
            return (
              <button
                key={fix.id}
                type="button"
                className="preset-chip"
                style={{
                  textAlign: 'left',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 10,
                  whiteSpace: 'normal',
                  lineHeight: 1.4,
                  background: selected
                    ? fix.isCorrect
                      ? 'var(--success-soft)'
                      : 'var(--danger-soft)'
                    : undefined,
                  borderColor: selected
                    ? fix.isCorrect
                      ? 'var(--success)'
                      : 'var(--danger)'
                    : undefined,
                }}
                onClick={() => handlePickFix(fix)}
              >
                {fix.label}
              </button>
            );
          })}
        </div>

        {pickedFix && (
          <div
            className={`callout ${pickedFix.isCorrect ? 'callout-anatomy' : 'callout-watch-out'}`}
            style={{ marginTop: '0.9rem', marginBottom: 0 }}
          >
            <div className="callout-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {pickedFix.isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              {pickedFix.isCorrect ? 'Incident Resolved! (+25 XP)' : 'Not the Root Cause'}
            </div>
            <p style={{ margin: 0 }}>{pickedFix.explanation}</p>
          </div>
        )}
      </div>

      <div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setRanCmdId(null);
            setPickedFixId(null);
          }}
        >
          <RefreshCw size={15} />
          Reset Incident
        </button>
      </div>
    </div>
  );
}
