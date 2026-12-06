import { useState } from 'react';
import { CheckCircle2, DollarSign, TrendingDown } from 'lucide-react';

type FormatMode = 'csv' | 'parquet' | 'parquet-partitioned';

interface FinopsCalculatorProps {
  onComplete: (key: string) => void;
  solvedIds: Record<string, boolean>;
}

export function FinopsCalculator({ onComplete, solvedIds }: FinopsCalculatorProps) {
  const [dailyGb, setDailyGb] = useState(200);
  const [retentionMonths, setRetentionMonths] = useState(12);
  const [queriesPerDay, setQueriesPerDay] = useState(100);
  const [format, setFormat] = useState<FormatMode>('csv');
  const [autoSuspend, setAutoSuspend] = useState(false);

  const compressionFactor = format === 'csv' ? 1.0 : 0.25;
  const scanFraction = format === 'csv' ? 1.0 : format === 'parquet' ? 0.3 : 0.03;

  const totalRawGb = dailyGb * 30 * retentionMonths;
  const storedGb = totalRawGb * compressionFactor;
  const storedTb = storedGb / 1024;

  // Monthly query scan volume in TB
  const monthlyQueries = queriesPerDay * 30;
  const monthlyScanTb = storedTb * scanFraction * monthlyQueries;

  // Educational pricing approximations
  const awsStorage = storedGb * 0.023;
  const awsAthena = monthlyScanTb * 5.0;
  const awsTotal = awsStorage + awsAthena;

  const gcpStorage = storedGb * 0.02;
  const gcpBigQuery = monthlyScanTb * 6.25;
  const gcpTotal = gcpStorage + gcpBigQuery;

  // Snowflake XS warehouse (~$2/hr): always-on 720h vs auto-suspend (~1.5h/day + query scaling)
  const sfHours = autoSuspend ? Math.min(720, Math.max(15, (queriesPerDay * 30 * 0.5) / 60 * 1.5 + 30)) : 720;
  const sfCompute = sfHours * (format === 'csv' ? 4 : 2); // XS=1 credit (~$2-3), S=2 credits (~$4-6)
  const sfTotal = storedTb * 23 + sfCompute;

  // Baseline worst-case (Raw CSV + Always-On)
  const baseTb = totalRawGb / 1024;
  const baseAws = totalRawGb * 0.023 + baseTb * monthlyQueries * 5.0;
  const savingsPct = baseAws > 0 ? Math.max(0, Math.round(((baseAws - awsTotal) / baseAws) * 100)) : 0;

  const isOptimized = format === 'parquet-partitioned' && autoSuspend;
  const done = Boolean(solvedIds['finops-calc-optimized']);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1.15rem' }}>
      <div className="pipeline-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <span className="pillar-tag" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <DollarSign size={13} style={{ verticalAlign: 'middle', marginRight: 3 }} />
            Interactive Cloud &amp; Data FinOps Simulator
          </span>
          {done && (
            <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.84rem' }}>
              ✓ FinOps Mastered (+15 XP)
            </span>
          )}
        </div>
        <h3 style={{ margin: '0.25rem 0 0.35rem', fontSize: '1.25rem' }}>
          Data Lake &amp; Warehouse Cost Estimator
        </h3>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Adjust ingestion volume, file format, partitioning, and auto-suspend to see why{' '}
          <strong>Parquet + Partition Pruning</strong> cuts serverless query bills by 85–95% (educational estimates).
        </p>
      </div>

      {/* Controls Grid */}
      <div
        className="pipeline-box"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
          gap: '1rem',
        }}
      >
        <label style={{ display: 'grid', gap: 6, fontSize: '0.86rem', fontWeight: 600 }}>
          <span>
            Daily Ingestion: <strong style={{ color: 'var(--brand)' }}>{dailyGb} GB/day</strong>
          </span>
          <input
            type="range"
            min={10}
            max={1000}
            step={10}
            value={dailyGb}
            onChange={(e) => setDailyGb(Number(e.target.value))}
          />
        </label>

        <label style={{ display: 'grid', gap: 6, fontSize: '0.86rem', fontWeight: 600 }}>
          <span>
            Retention: <strong style={{ color: 'var(--brand)' }}>{retentionMonths} months</strong>
          </span>
          <input
            type="range"
            min={1}
            max={36}
            step={1}
            value={retentionMonths}
            onChange={(e) => setRetentionMonths(Number(e.target.value))}
          />
        </label>

        <label style={{ display: 'grid', gap: 6, fontSize: '0.86rem', fontWeight: 600 }}>
          <span>
            BI/SQL Queries: <strong style={{ color: 'var(--brand)' }}>{queriesPerDay}/day</strong>
          </span>
          <input
            type="range"
            min={10}
            max={500}
            step={10}
            value={queriesPerDay}
            onChange={(e) => setQueriesPerDay(Number(e.target.value))}
          />
        </label>

        <div style={{ display: 'grid', gap: 6, fontSize: '0.86rem', fontWeight: 600 }}>
          <span>File Format &amp; Layout</span>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as FormatMode)}
            style={{
              padding: '0.45rem 0.65rem',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--bg-subtle)',
              color: 'var(--text)',
            }}
          >
            <option value="csv">Raw Unpartitioned CSV / JSON (100% scan)</option>
            <option value="parquet">Compressed Parquet (Unpartitioned, ~30% scan)</option>
            <option value="parquet-partitioned">Parquet + Date Partitioning (~3% scan)</option>
          </select>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', fontWeight: 600, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={autoSuspend}
            onChange={(e) => setAutoSuspend(e.target.checked)}
          />
          Enable Warehouse Auto-Suspend (60s)
        </label>
      </div>

      {/* Results Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
          gap: '0.9rem',
        }}
      >
        <div className="pipeline-box" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            AWS (S3 + Athena)
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--brand)', margin: '0.25rem 0' }}>
            ${awsTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}/mo
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Storage: ${awsStorage.toFixed(0)} · Queries: ${awsAthena.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </div>
        </div>

        <div className="pipeline-box" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            GCP (GCS + BigQuery)
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-sql)', margin: '0.25rem 0' }}>
            ${gcpTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}/mo
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Storage: ${gcpStorage.toFixed(0)} · Queries: ${gcpBigQuery.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </div>
        </div>

        <div className="pipeline-box" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Snowflake (Storage + Compute)
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-de)', margin: '0.25rem 0' }}>
            ${sfTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}/mo
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {autoSuspend ? 'Auto-Suspend ON' : '24/7 Always-On (720 hrs)'} · {storedTb.toFixed(1)} TB stored
          </div>
        </div>
      </div>

      {/* Savings Callout */}
      <div className={`callout ${isOptimized ? 'callout-anatomy' : 'callout-brain-tip'}`} style={{ margin: 0 }}>
        <div className="callout-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <TrendingDown size={16} />
          Current Query Scan Savings vs. Unpartitioned CSV: {savingsPct}%
        </div>
        <p style={{ margin: '0 0 0.65rem' }}>
          Stored Lake Size: <strong>{storedTb.toFixed(1)} TB</strong> · Monthly Query Scan:{' '}
          <strong>{monthlyScanTb.toFixed(1)} TB/mo</strong>.{' '}
          {isOptimized
            ? 'You unlocked the optimal FinOps configuration (Parquet + Date Partitioning + Auto-Suspend)!'
            : 'Try switching to "Parquet + Date Partitioning" and turning ON "Auto-Suspend" to see the maximum FinOps drop!'}
        </p>
        {isOptimized && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => onComplete('finops-calc-optimized')}
          >
            <CheckCircle2 size={15} />
            {done ? 'FinOps Lab Completed!' : 'Claim FinOps Bonus (+15 XP)'}
          </button>
        )}
      </div>
    </div>
  );
}
