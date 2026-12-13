import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Layers, Pause, Play, RefreshCw, XCircle } from 'lucide-react';
import type { PostgresVisualId } from '../types/curriculum';
import {
  ConstraintsVisual,
  CteVisual,
  DataTypesVisual,
  GroupByVisual,
  JoinsVisual,
  SetOpsVisual,
} from './LessonVisualPhase2';
import {
  FtsVisual,
  JsonbVisual,
  PlpgsqlVisual,
  TriggersVisual,
  ViewsVisual,
  WindowVisual,
} from './LessonVisualPhase3';
import {
  ExplainVisual,
  MvccVisual,
  ReplicationVisual,
  RlsVisual,
  VacuumVisual,
} from './LessonVisualPhase4';
import { NormalizationVisual, PartitioningVisual } from './LessonVisualPhase5';
import {
  AriesVisual,
  BPlusTreeVisual,
  CapVisual,
  JoinAlgoVisual,
  PrecedenceVisual,
  ThreeSchemaVisual,
} from './DbmsVisual';
import { DbmsKeysLab } from './DbmsKeysLab';
import { MysqlExplainVisual, MysqlInnodbVisual, MysqlVsPgVisual } from './MysqlVisual';
import { OracleArchVisual, OraclePackageVisual, OracleVsAllVisual } from './OracleVisual';
import { MssqlApplyVisual, MssqlFourWayVisual, MssqlTempVisual } from './SqlServerVisual';
import { SnowflakeArchVisual, SnowflakeCacheVisual, SnowflakeZeroCopyVisual } from './SnowflakeVisual';
import { DbxDeltaLogVisual, DbxMedallionVisual, DbxSparkShuffleVisual } from './DatabricksVisual';
import { PyConcurrencyVisual, PyLegbVisual, PyMutabilityVisual } from './PythonVisual';
import { AwsLakehouseVisual, AwsS3TierVisual, AwsVpcVisual } from './AwsVisual';
import { AzureFabricVisual, AzureLakehouseVisual, AzureVsAwsVisual } from './AzureVisual';

export function LessonVisual({ visualId }: { visualId: PostgresVisualId }) {
  switch (visualId) {
    case 'pg-architecture':
      return <ArchitectureVisual />;
    case 'pg-select-pipeline':
      return <SelectPipelineMiniVisual />;
    case 'pg-where-filter':
      return <WhereFilterVisual />;
    case 'pg-pagination':
      return <PaginationVisual />;
    case 'pg-upsert':
      return <UpsertVisual />;
    case 'pg-datatypes':
      return <DataTypesVisual />;
    case 'pg-constraints':
      return <ConstraintsVisual />;
    case 'pg-groupby':
      return <GroupByVisual />;
    case 'pg-joins':
      return <JoinsVisual />;
    case 'pg-set-ops':
      return <SetOpsVisual />;
    case 'pg-cte':
      return <CteVisual />;
    case 'pg-window':
      return <WindowVisual />;
    case 'pg-jsonb':
      return <JsonbVisual />;
    case 'pg-views':
      return <ViewsVisual />;
    case 'pg-fts':
      return <FtsVisual />;
    case 'pg-plpgsql':
      return <PlpgsqlVisual />;
    case 'pg-triggers':
      return <TriggersVisual />;
    case 'pg-explain':
      return <ExplainVisual />;
    case 'pg-mvcc':
      return <MvccVisual />;
    case 'pg-vacuum':
      return <VacuumVisual />;
    case 'pg-rls':
      return <RlsVisual />;
    case 'pg-replication':
      return <ReplicationVisual />;
    case 'pg-normalization':
      return <NormalizationVisual />;
    case 'pg-partitioning':
      return <PartitioningVisual />;
    case 'dbms-3schema':
      return <ThreeSchemaVisual />;
    case 'dbms-bplustree':
      return <BPlusTreeVisual />;
    case 'dbms-join-algo':
      return <JoinAlgoVisual />;
    case 'dbms-precedence':
      return <PrecedenceVisual />;
    case 'dbms-aries':
      return <AriesVisual />;
    case 'dbms-cap':
      return <CapVisual />;
    case 'dbms-keys-lab':
      return <DbmsKeysLab />;
    case 'mysql-innodb':
      return <MysqlInnodbVisual />;
    case 'mysql-explain':
      return <MysqlExplainVisual />;
    case 'mysql-vs-pg':
      return <MysqlVsPgVisual />;
    case 'oracle-arch':
      return <OracleArchVisual />;
    case 'oracle-vs-all':
      return <OracleVsAllVisual />;
    case 'oracle-package':
      return <OraclePackageVisual />;
    case 'mssql-apply':
      return <MssqlApplyVisual />;
    case 'mssql-temp-vs-var':
      return <MssqlTempVisual />;
    case 'mssql-4way':
      return <MssqlFourWayVisual />;
    case 'sf-arch':
      return <SnowflakeArchVisual />;
    case 'sf-cache':
      return <SnowflakeCacheVisual />;
    case 'sf-zero-copy':
      return <SnowflakeZeroCopyVisual />;
    case 'dbx-medallion':
      return <DbxMedallionVisual />;
    case 'dbx-delta-log':
      return <DbxDeltaLogVisual />;
    case 'dbx-spark-shuffle':
      return <DbxSparkShuffleVisual />;
    case 'py-mutability':
      return <PyMutabilityVisual />;
    case 'py-legb':
      return <PyLegbVisual />;
    case 'py-concurrency':
      return <PyConcurrencyVisual />;
    case 'aws-lakehouse':
      return <AwsLakehouseVisual />;
    case 'aws-vpc':
      return <AwsVpcVisual />;
    case 'aws-s3-tier':
      return <AwsS3TierVisual />;
    case 'azure-lakehouse':
      return <AzureLakehouseVisual />;
    case 'azure-vs-aws':
      return <AzureVsAwsVisual />;
    case 'azure-fabric':
      return <AzureFabricVisual />;
    default:
      return null;
  }
}

/* 1. PostgreSQL Request Journey */
const ARCH_STEPS = [
  { label: 'Client App / psql', sub: 'Sends SQL query', detail: 'Your Python app, web backend, or psql terminal sends plain SQL text over TCP port 5432.' },
  { label: 'Parser & Rewriter', sub: 'Checks syntax & rules', detail: 'PostgreSQL verifies every keyword, table name, and column exists — catching typos immediately.' },
  { label: 'Query Planner', sub: 'Picks fastest path', detail: 'Estimates cost using table stats: should it use a B-Tree index or scan the table?' },
  { label: 'Executor', sub: 'Runs the plan', detail: 'Reads pages from Shared Buffers (RAM) first, falling back to disk only on a cache miss.' },
  { label: 'WAL & Disk', sub: 'Saves safely', detail: 'Changes are logged to Write-Ahead Log (WAL) first so data survives crashes before hitting disk.' },
];

function ArchitectureVisual() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % ARCH_STEPS.length), 2400);
    return () => window.clearInterval(id);
  }, [playing]);

  return (
    <div className="lv-card" aria-label="PostgreSQL architecture animation">
      <div className="lv-head">
        <span className="lv-badge">
          <Layers size={13} /> Interactive Diagram · How a Query Travels
        </span>
        <button
          type="button"
          className="pg-icon-btn"
          aria-label={playing ? 'Pause animation' : 'Play animation'}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
      </div>

      <div className="lv-flow">
        {ARCH_STEPS.map((s, idx) => (
          <div key={s.label} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === step ? 'active' : idx < step ? 'done' : ''}`}
              onClick={() => {
                setPlaying(false);
                setStep(idx);
              }}
            >
              <strong>{idx + 1}. {s.label}</strong>
              <span>{s.sub}</span>
            </button>
            {idx < ARCH_STEPS.length - 1 && (
              <ArrowRight
                size={16}
                className={`lv-arrow ${idx < step ? 'lit' : ''}`}
                aria-hidden="true"
              />
            )}
          </div>
        ))}
      </div>

      <div className="lv-explain" key={step}>
        <strong>{ARCH_STEPS[step].label}:</strong> {ARCH_STEPS[step].detail}
      </div>
    </div>
  );
}

/* 2. SELECT vs Execution Order */
const MINI_STEPS = [
  { clause: 'FROM', note: 'Load the ByteBite orders table first.' },
  { clause: 'WHERE', note: 'Keep only matching rows early.' },
  { clause: 'SELECT', note: 'Choose the columns & aliases to show.' },
  { clause: 'ORDER BY', note: 'Sort the output rows (can use aliases).' },
  { clause: 'LIMIT', note: 'Return only the top N rows.' },
];

function SelectPipelineMiniVisual() {
  const [active, setActive] = useState(0);
  return (
    <div className="lv-card" aria-label="SQL execution order visual">
      <div className="lv-head">
        <span className="lv-badge">Interactive Diagram · Written Order ≠ Run Order</span>
      </div>
      <div className="lv-pill-row">
        {MINI_STEPS.map((s, idx) => (
          <button
            key={s.clause}
            type="button"
            className={`pg-step-pill ${idx === active ? 'active' : idx < active ? 'done' : ''}`}
            onClick={() => setActive(idx)}
          >
            <span className="pg-step-num">{idx + 1}</span>
            {s.clause}
          </button>
        ))}
      </div>
      <div className="lv-explain" key={active}>
        <strong>Step {active + 1} ({MINI_STEPS[active].clause}):</strong> {MINI_STEPS[active].note}
      </div>
    </div>
  );
}

/* 3. WHERE Filter Conveyor Belt */
const FILTER_ORDERS = [
  { id: 501, customer: 'Maya', city: 'Austin', status: 'delivered', total: 34, promo: 'WELCOME10' },
  { id: 502, customer: 'Liam', city: 'Seattle', status: 'delivered', total: 18, promo: null },
  { id: 503, customer: 'Zoe', city: 'Austin', status: 'canceled', total: 42, promo: null },
  { id: 504, customer: 'Noah', city: 'Austin', status: 'delivered', total: 56, promo: null },
  { id: 505, customer: 'Ava', city: 'Denver', status: 'pending', total: 29, promo: 'SAVE5' },
];

function WhereFilterVisual() {
  const [onlyDelivered, setOnlyDelivered] = useState(true);
  const [minTotal25, setMinTotal25] = useState(true);
  const [onlyNullPromo, setOnlyNullPromo] = useState(false);

  const clauses: string[] = [];
  if (onlyDelivered) clauses.push("status = 'delivered'");
  if (minTotal25) clauses.push('total >= 25');
  if (onlyNullPromo) clauses.push('promo_code IS NULL');

  const sqlText =
    clauses.length > 0
      ? `SELECT * FROM orders\nWHERE ${clauses.join('\n  AND ')};`
      : 'SELECT * FROM orders;';

  const matches = (row: (typeof FILTER_ORDERS)[number]) => {
    if (onlyDelivered && row.status !== 'delivered') return false;
    if (minTotal25 && row.total < 25) return false;
    if (onlyNullPromo && row.promo !== null) return false;
    return true;
  };

  const keptCount = FILTER_ORDERS.filter(matches).length;

  return (
    <div className="lv-card" aria-label="Interactive WHERE filter visual">
      <div className="lv-head">
        <span className="lv-badge">Interactive Filter · Toggle Conditions Live</span>
        <span className="pg-row-counter">
          {keptCount} of {FILTER_ORDERS.length} rows kept
        </span>
      </div>

      <div className="lv-toggles">
        <label className="lv-toggle">
          <input
            type="checkbox"
            checked={onlyDelivered}
            onChange={(e) => setOnlyDelivered(e.target.checked)}
          />
          <code>status = &apos;delivered&apos;</code>
        </label>
        <label className="lv-toggle">
          <input
            type="checkbox"
            checked={minTotal25}
            onChange={(e) => setMinTotal25(e.target.checked)}
          />
          <code>total &gt;= 25</code>
        </label>
        <label className="lv-toggle">
          <input
            type="checkbox"
            checked={onlyNullPromo}
            onChange={(e) => setOnlyNullPromo(e.target.checked)}
          />
          <code>promo_code IS NULL</code>
        </label>
      </div>

      <pre className="pg-mini-sql" style={{ marginBottom: '0.85rem' }}>
        <code>{sqlText}</code>
      </pre>

      <div className="pg-table-scroll">
        <table className="pg-mini-table">
          <thead>
            <tr>
              <th>match</th>
              <th>id</th>
              <th>customer</th>
              <th>status</th>
              <th>total</th>
              <th>promo_code</th>
            </tr>
          </thead>
          <tbody>
            {FILTER_ORDERS.map((row) => {
              const ok = matches(row);
              return (
                <tr key={row.id} className={ok ? 'pg-row-active' : 'pg-row-dropped'}>
                  <td>
                    {ok ? (
                      <CheckCircle2 size={15} color="var(--success)" />
                    ) : (
                      <XCircle size={15} color="var(--danger)" />
                    )}
                  </td>
                  <td>{row.id}</td>
                  <td>{row.customer}</td>
                  <td>{row.status}</td>
                  <td>${row.total}</td>
                  <td className={row.promo === null ? 'pg-null-cell' : ''}>
                    {row.promo ?? 'NULL'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* 4. LIMIT / OFFSET Sliding Window */
const PAGE_ROWS = [
  { id: 1, dish: 'Margherita Pizza', price: '$14' },
  { id: 2, dish: 'Spicy Ramen', price: '$16' },
  { id: 3, dish: 'Paneer Tikka Bowl', price: '$15' },
  { id: 4, dish: 'Caesar Salad', price: '$11' },
  { id: 5, dish: 'Street Tacos (3)', price: '$12' },
  { id: 6, dish: 'Classic Burger', price: '$13' },
  { id: 7, dish: 'Thai Green Curry', price: '$17' },
  { id: 8, dish: 'Berry Smoothie', price: '$8' },
];

function PaginationVisual() {
  const [limit, setLimit] = useState(3);
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(PAGE_ROWS.length / limit);
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * limit;

  return (
    <div className="lv-card" aria-label="Interactive LIMIT and OFFSET window">
      <div className="lv-head">
        <span className="lv-badge">Interactive Window · LIMIT &amp; OFFSET</span>
        <code className="lv-inline-code">
          LIMIT {limit} OFFSET {offset}
        </code>
      </div>

      <div className="lv-toggles" style={{ justifyContent: 'space-between' }}>
        <div className="lv-pill-row">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              className={`pg-step-pill ${safePage === p ? 'active' : ''}`}
              onClick={() => setPage(p)}
            >
              Page {p}
            </button>
          ))}
        </div>
        <div className="lv-pill-row">
          {[2, 3, 4].map((sz) => (
            <button
              key={sz}
              type="button"
              className={`pg-step-pill ${limit === sz ? 'done' : ''}`}
              onClick={() => {
                setLimit(sz);
                setPage(1);
              }}
            >
              {sz}/page
            </button>
          ))}
        </div>
      </div>

      <div className="pg-table-scroll">
        <table className="pg-mini-table">
          <thead>
            <tr>
              <th>row #</th>
              <th>dish</th>
              <th>price</th>
              <th>state</th>
            </tr>
          </thead>
          <tbody>
            {PAGE_ROWS.map((row, idx) => {
              const skipped = idx < offset;
              const visible = idx >= offset && idx < offset + limit;
              return (
                <tr
                  key={row.id}
                  className={visible ? 'pg-row-winner' : skipped ? 'pg-row-dropped' : ''}
                  style={!visible && !skipped ? { opacity: 0.45 } : undefined}
                >
                  <td>{idx + 1}</td>
                  <td>{row.dish}</td>
                  <td>{row.price}</td>
                  <td>{visible ? 'RETURNED' : skipped ? 'SKIPPED' : 'LATER'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* 5. INSERT ... ON CONFLICT (Upsert) */
function UpsertVisual() {
  const [mode, setMode] = useState<'new' | 'conflict'>('conflict');
  return (
    <div className="lv-card" aria-label="Interactive PostgreSQL Upsert conflict diagram">
      <div className="lv-head">
        <span className="lv-badge">
          <RefreshCw size={13} /> Interactive Upsert · ON CONFLICT DO UPDATE
        </span>
      </div>
      <div className="lv-pill-row" style={{ marginBottom: '0.85rem' }}>
        <button
          type="button"
          className={`pg-step-pill ${mode === 'new' ? 'active' : ''}`}
          onClick={() => setMode('new')}
        >
          Case A: New Email (sam@bytebite.app)
        </button>
        <button
          type="button"
          className={`pg-step-pill ${mode === 'conflict' ? 'active' : ''}`}
          onClick={() => setMode('conflict')}
        >
          Case B: Existing Email (maya@bytebite.app)
        </button>
      </div>

      <div className="lv-upsert-grid" key={mode}>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">1. Incoming Row</div>
          <code style={{ fontSize: '0.82rem' }}>
            {mode === 'new'
              ? "('sam@bytebite.app', 'Sam', 100)"
              : "('maya@bytebite.app', 'Maya', 150)"}
          </code>
        </div>
        <div className={`lv-upsert-box ${mode === 'conflict' ? 'warn' : 'ok'}`}>
          <div className="pg-data-stage-title">2. Unique Check (email)</div>
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
            {mode === 'new'
              ? 'No match found → Safe to INSERT'
              : 'Conflict detected! → Run DO UPDATE'}
          </span>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">3. Final Table State</div>
          <span style={{ fontSize: '0.85rem' }}>
            {mode === 'new'
              ? 'Added row for Sam with 100 loyalty points.'
              : 'Updated Maya in place (no duplicate row, no error).'}
          </span>
        </div>
      </div>
    </div>
  );
}
