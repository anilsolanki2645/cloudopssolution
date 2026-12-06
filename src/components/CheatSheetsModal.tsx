import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Printer, Search, X } from 'lucide-react';

interface CheatSheetItem {
  cmd: string;
  desc: string;
}

interface CheatSheetCategory {
  id: string;
  label: string;
  summary: string;
  items: CheatSheetItem[];
}

const CHEAT_SHEETS: CheatSheetCategory[] = [
  {
    id: 'sql',
    label: 'SQL & Analytics',
    summary: 'CTEs, Window Functions, JOINs & Aggregations',
    items: [
      {
        cmd: 'WITH cte AS (SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) rn FROM events) SELECT * FROM cte WHERE rn = 1;',
        desc: 'Deduplicate rows keeping the latest event per user_id',
      },
      {
        cmd: 'SELECT dept, emp, salary, DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk FROM employees;',
        desc: 'Rank top salaries per department without skipping rank numbers on ties',
      },
      {
        cmd: 'SELECT dt, rev, LAG(rev) OVER (ORDER BY dt) AS prev_rev FROM daily_sales;',
        desc: 'Compare each day to the previous day using LAG()',
      },
      {
        cmd: 'SELECT a.* FROM users a LEFT JOIN orders b ON a.id = b.user_id WHERE b.user_id IS NULL;',
        desc: 'Find users who have zero orders (anti-join)',
      },
      {
        cmd: "SELECT DATE_TRUNC('month', order_date) AS m, COUNT(DISTINCT user_id) AS mau FROM orders GROUP BY 1;",
        desc: 'Monthly active users (MAU) aggregation',
      },
    ],
  },
  {
    id: 'linux',
    label: 'Linux & Bash',
    summary: 'Logs, Disk, Processes, Permissions & Networking',
    items: [
      { cmd: 'tail -n 200 -f /var/log/app.log | grep -iE "error|exception"', desc: 'Stream live log errors' },
      { cmd: 'df -h && df -i', desc: 'Check both disk space (GB) and free inodes' },
      { cmd: 'du -sh * | sort -hr | head -n 10', desc: 'Find top 10 largest folders/files in current directory' },
      { cmd: 'ss -tulpn | grep :8080', desc: 'Check which process is listening on port 8080' },
      { cmd: 'chmod 600 ~/.ssh/id_ed25519', desc: 'Fix SSH private key permissions (required by SSH)' },
      { cmd: 'lsof +L1', desc: 'Find deleted files still held open by a running process' },
      { cmd: 'rsync -avz --progress ./dist/ user@server:/var/www/app/', desc: 'Sync build artifacts fast over SSH' },
    ],
  },
  {
    id: 'docker',
    label: 'Docker',
    summary: 'Build, Debug, Logs, Compose & Cleanup',
    items: [
      { cmd: 'docker build -t my-api:v1.0 .', desc: 'Build image from Dockerfile in current folder' },
      { cmd: 'docker run -d --name api -p 8000:8000 --env-file .env my-api:v1.0', desc: 'Run container detached with env file & port map' },
      { cmd: 'docker logs -f --tail 100 api', desc: 'Follow last 100 log lines of a running container' },
      { cmd: 'docker exec -it api /bin/sh', desc: 'Open interactive shell inside a running container' },
      { cmd: 'docker compose up -d --build', desc: 'Rebuild and start multi-container stack' },
      { cmd: 'docker system prune -af --volumes', desc: 'Reclaim disk space by removing unused images & volumes' },
    ],
  },
  {
    id: 'k8s',
    label: 'Kubernetes (kubectl)',
    summary: 'Pod Debugging, Rollbacks, Scaling & Port-Forward',
    items: [
      { cmd: 'kubectl get pods -A -o wide', desc: 'List all pods across namespaces with node & IP' },
      { cmd: 'kubectl logs <pod> -n prod --previous', desc: 'Read crash logs from the previous terminated container' },
      { cmd: 'kubectl describe pod <pod> -n prod', desc: 'Inspect Events, OOMKilled status & scheduling errors' },
      { cmd: 'kubectl rollout status deploy/orders-api -n prod', desc: 'Watch zero-downtime deployment progress' },
      { cmd: 'kubectl rollout undo deploy/orders-api -n prod', desc: 'Instant rollback to previous healthy ReplicaSet' },
      { cmd: 'kubectl port-forward svc/orders-api 8080:80 -n prod', desc: 'Tunnel local port 8080 to an internal cluster Service' },
    ],
  },
  {
    id: 'terraform-git',
    label: 'Terraform & Git',
    summary: 'IaC Lifecycle, Drift & Safe Git Recovery',
    items: [
      { cmd: 'terraform init && terraform plan -out=tfplan', desc: 'Initialize providers and save dry-run plan' },
      { cmd: 'terraform apply tfplan', desc: 'Apply the exact reviewed plan' },
      { cmd: 'terraform state list', desc: 'List all cloud resources tracked in remote state' },
      { cmd: 'git switch -c feat/add-etl', desc: 'Create and switch to a new feature branch' },
      { cmd: 'git fetch origin && git rebase origin/main', desc: 'Replay local branch commits cleanly on top of latest main' },
      { cmd: 'git reset --soft HEAD~1', desc: 'Undo last commit while keeping staged file changes' },
    ],
  },
  {
    id: 'aws-pyspark',
    label: 'AWS CLI & PySpark',
    summary: 'S3, Glue/EMR & Broadcast Joins',
    items: [
      { cmd: 'aws s3 ls s3://my-lake/bronze/ --recursive --human-readable', desc: 'List S3 objects with human-readable sizes' },
      { cmd: 'aws s3 sync ./local-data s3://my-lake/bronze/dt=2026-12-06/', desc: 'Sync local files into partitioned S3 prefix' },
      { cmd: 'aws sts get-caller-identity', desc: 'Verify which IAM user or assumed role is currently active' },
      { cmd: 'df.join(F.broadcast(dim_df), "store_id", "left")', desc: 'Eliminate Spark shuffle by broadcasting small dimension table' },
      { cmd: 'df.repartition(16, "dt").write.mode("overwrite").partitionBy("dt").parquet("s3://...")', desc: 'Write partitioned Parquet files cleanly' },
    ],
  },
  {
    id: 'snowflake-dbt',
    label: 'Snowflake & dbt',
    summary: 'Stages, Streams, Dynamic Tables & dbt Slim CI',
    items: [
      { cmd: 'COPY INTO raw_orders FROM @s3_orders_stage FILE_FORMAT = (TYPE = JSON);', desc: 'Bulk load S3 JSON files into Snowflake VARIANT table' },
      { cmd: 'SELECT payload:order_id::STRING, item.value:sku::STRING FROM raw_orders, LATERAL FLATTEN(input => payload:items) item;', desc: 'Flatten nested JSON array in Snowflake' },
      { cmd: 'SELECT SYSTEM$STREAM_HAS_DATA(\'orders_stream\');', desc: 'Check if a Snowflake Stream has pending CDC rows' },
      { cmd: 'dbt build --select state:modified+ --defer --state ./prod_artifacts/', desc: 'Run & test only PR-modified dbt models + dependents (Slim CI)' },
      { cmd: 'dbt source freshness', desc: 'Verify upstream raw tables meet freshness SLAs' },
      { cmd: 'dbt test --select test_type:unit', desc: 'Run offline dbt unit tests with mocked YAML rows' },
    ],
  },
  {
    id: 'git-cicd',
    label: 'Git & CI/CD',
    summary: 'Safe Branching, Rebasing, Bisect & Recovery',
    items: [
      { cmd: 'git reflog', desc: 'Recover lost commits/branches from local Git history' },
      { cmd: 'git cherry-pick <commit-sha>', desc: 'Apply a single hotfix commit onto production branch' },
      { cmd: 'git commit --amend --no-edit', desc: 'Add forgotten staged files to the previous local commit' },
      { cmd: 'git diff --staged', desc: 'Review staged changes before committing' },
      { cmd: 'gh pr create --fill', desc: 'Open a GitHub Pull Request directly from terminal' },
    ],
  },
  {
    id: 'sre-promql',
    label: 'SRE & PromQL',
    summary: 'Error Rates, p95 Latency & Error Budgets',
    items: [
      { cmd: '100 * (sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m])))', desc: '5xx Error Rate (%) over last 5 minutes' },
      { cmd: 'histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le, service))', desc: 'p95 API latency per service' },
      { cmd: 'kube_pod_container_status_waiting_reason{reason="CrashLoopBackOff"} > 0', desc: 'Alert on pods stuck in CrashLoopBackOff' },
    ],
  },
  {
    id: 'gcp-databricks',
    label: 'BigQuery & Databricks',
    summary: 'BigQuery CLI, Delta OPTIMIZE & Unity Catalog',
    items: [
      { cmd: 'bq query --use_legacy_sql=false --dry_run "SELECT * FROM analytics.events WHERE DATE(ts)=\'2026-12-06\'"', desc: 'Estimate BigQuery bytes scanned before paying' },
      { cmd: 'OPTIMIZE retail.silver_orders; VACUUM retail.silver_orders RETAIN 168 HOURS;', desc: 'Compact small Delta files & clean 7-day-old snapshots' },
      { cmd: 'DESCRIBE HISTORY retail.silver_orders;', desc: 'Inspect Delta Lake commit audit log & Time Travel versions' },
    ],
  },
];

interface CheatSheetsModalProps {
  onClose: () => void;
}

export function CheatSheetsModal({ onClose }: CheatSheetsModalProps) {
  const [activeCat, setActiveCat] = useState<string>('sql');
  const [filter, setFilter] = useState('');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const currentCategory = CHEAT_SHEETS.find((c) => c.id === activeCat) ?? CHEAT_SHEETS[0];

  const visibleItems = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return currentCategory.items;
    return CHEAT_SHEETS.flatMap((cat) =>
      cat.items
        .filter(
          (item) =>
            item.cmd.toLowerCase().includes(q) ||
            item.desc.toLowerCase().includes(q) ||
            cat.label.toLowerCase().includes(q)
        )
        .map((item) => ({ ...item, desc: `[${cat.label}] ${item.desc}` }))
    );
  }, [currentCategory, filter]);

  const handleCopy = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      setTimeout(() => setCopiedCmd((prev) => (prev === cmd ? null : prev)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel cheat-sheet-printable"
        style={{ maxWidth: 820 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="modal-search-bar no-print"
          style={{ justifyContent: 'space-between', padding: '0.85rem 1.1rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <BookOpen size={17} style={{ color: 'var(--brand)' }} />
            <span>Quick-Copy &amp; Printable Cheat Sheets</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              type="button"
              className="preset-chip"
              onClick={() => window.print()}
              title="Print or Save as PDF"
            >
              <Printer size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Print / PDF
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close cheat sheets">
              <X size={16} />
            </button>
          </div>
        </div>

        <div style={{ padding: '1rem 1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {/* Search input */}
          <div
            className="no-print"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.45rem 0.75rem',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--bg-subtle)',
            }}
          >
            <Search size={15} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter any command across all sheets (e.g. rollback, parquet, inode, lag)..."
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: 'var(--text)',
                width: '100%',
                fontSize: '0.88rem',
              }}
            />
          </div>

          {/* Category tabs */}
          {!filter.trim() && (
            <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {CHEAT_SHEETS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`preset-chip ${activeCat === cat.id ? 'active' : ''}`}
                  style={
                    activeCat === cat.id
                      ? { background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }
                      : undefined
                  }
                  onClick={() => setActiveCat(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}

          <div>
            <h3 style={{ margin: '0 0 0.2rem', fontSize: '1.05rem' }}>
              {filter.trim() ? `Matching Commands (${visibleItems.length})` : currentCategory.label}
            </h3>
            {!filter.trim() && (
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {currentCategory.summary}
              </p>
            )}

            <div style={{ display: 'grid', gap: '0.6rem', maxHeight: '52vh', overflowY: 'auto' }}>
              {visibleItems.map((item) => (
                <div
                  key={item.cmd}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.65rem 0.85rem',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                      {item.desc}
                    </div>
                    <code
                      style={{
                        display: 'block',
                        fontSize: '0.8rem',
                        fontFamily: 'var(--font-mono)',
                        color: 'var(--brand)',
                        wordBreak: 'break-word',
                      }}
                    >
                      {item.cmd}
                    </code>
                  </div>
                  <button
                    type="button"
                    className="preset-chip no-print"
                    onClick={() => handleCopy(item.cmd)}
                    style={{ flexShrink: 0 }}
                  >
                    {copiedCmd === item.cmd ? (
                      <>
                        <Check size={12} style={{ verticalAlign: 'middle', marginRight: 4, color: 'var(--success)' }} />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              ))}
              {visibleItems.length === 0 && (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No commands matched "{filter}". Try another keyword like <code>logs</code>, <code>rank</code>, or{' '}
                  <code>s3</code>.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
