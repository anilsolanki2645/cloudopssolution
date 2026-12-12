import { useState } from 'react';
import { ArrowRight, Database, Lock, RefreshCw, ShieldCheck, Zap } from 'lucide-react';

/* 18. Indexing & EXPLAIN ANALYZE */
export function ExplainVisual() {
  const [mode, setMode] = useState<'seq' | 'idx'>('idx');
  return (
    <div className="lv-card" aria-label="Interactive EXPLAIN ANALYZE comparison">
      <div className="lv-head">
        <span className="lv-badge">
          <Zap size={13} /> Interactive Plan · EXPLAIN ANALYZE
        </span>
      </div>
      <div className="lv-pill-row">
        <button
          type="button"
          className={`pg-step-pill ${mode === 'seq' ? 'active' : ''}`}
          onClick={() => setMode('seq')}
        >
          Without Index (Seq Scan)
        </button>
        <button
          type="button"
          className={`pg-step-pill ${mode === 'idx' ? 'active' : ''}`}
          onClick={() => setMode('idx')}
        >
          With B-Tree Index (Index Scan)
        </button>
      </div>
      <pre className="pg-mini-sql" style={{ marginBottom: '0.75rem' }}>
        <code>
          {mode === 'seq'
            ? `Seq Scan on orders  (cost=0.00..28450.00 rows=1)\n  Filter: (order_id = 420911)\n  Rows Removed by Filter: 999999\nExecution Time: 142.80 ms`
            : `Index Scan using orders_pkey on orders  (cost=0.43..8.45 rows=1)\n  Index Cond: (order_id = 420911)\nExecution Time: 0.08 ms`}
        </code>
      </pre>
      <div className="lv-explain" key={mode}>
        {mode === 'seq'
          ? 'PostgreSQL read all 1,000,000 rows from disk just to find 1 order (142.8 ms).'
          : 'PostgreSQL jumped down the B-Tree index in 3 hops — over 1,700× faster (0.08 ms)!'}
      </div>
    </div>
  );
}

/* 19. MVCC Snapshot Visualizer */
export function MvccVisual() {
  const [step, setStep] = useState(0);
  const steps = [
    {
      label: '1. Start',
      txA: 'Reads price = $14 (v1)',
      txB: 'Idle',
      table: '[v1: $14 · active]',
      note: 'Both transactions see the original committed row version v1.',
    },
    {
      label: '2. Tx B Updates',
      txA: 'Still reads $14 (v1) — NOT blocked!',
      txB: 'Writes new copy v2 ($18) uncommitted',
      table: '[v1: $14]  [v2: $18 · pending]',
      note: 'MVCC creates a NEW row version instead of overwriting v1 — readers never block writers!',
    },
    {
      label: '3. Tx B Commits',
      txA: 'Same snapshot still sees $14 (v1)',
      txB: 'COMMIT done!',
      table: '[v1: $14 · old]  [v2: $18 · live]',
      note: 'New queries see $18 immediately; older snapshots finish consistently with $14.',
    },
  ];
  const s = steps[step];
  return (
    <div className="lv-card" aria-label="Interactive MVCC snapshot visualizer">
      <div className="lv-head">
        <span className="lv-badge">
          <Lock size={13} /> Interactive MVCC · Readers Never Block Writers
        </span>
      </div>
      <div className="lv-pill-row">
        {steps.map((item, i) => (
          <button
            key={item.label}
            type="button"
            className={`pg-step-pill ${step === i ? 'active' : i < step ? 'done' : ''}`}
            onClick={() => setStep(i)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid" key={step}>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">Transaction A (Reader)</div>
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{s.txA}</span>
        </div>
        <div className="lv-upsert-box warn">
          <div className="pg-data-stage-title">Transaction B (Writer)</div>
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{s.txB}</span>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Table Page on Disk</div>
          <code style={{ fontSize: '0.78rem' }}>{s.table}</code>
        </div>
      </div>
      <div className="lv-explain" key={`n-${step}`}>{s.note}</div>
    </div>
  );
}

/* 20. VACUUM Dead Tuples Cleaner */
export function VacuumVisual() {
  const [dead, setDead] = useState(2);
  const live = 4;
  return (
    <div className="lv-card" aria-label="Interactive VACUUM dead tuples cleaner">
      <div className="lv-head">
        <span className="lv-badge">
          <RefreshCw size={13} /> Interactive VACUUM · Reclaiming Dead Tuples
        </span>
        <span className="lv-inline-code">{dead} dead tuples</span>
      </div>
      <div className="lv-pill-row">
        <button
          type="button"
          className="pg-step-pill active"
          onClick={() => setDead((d) => Math.min(d + 2, 8))}
        >
          Simulate Heavy UPDATE (+2 dead rows)
        </button>
        <button
          type="button"
          className="pg-step-pill done"
          onClick={() => setDead(0)}
        >
          Run VACUUM
        </button>
      </div>
      <div className="pg-seq-cells" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        {Array.from({ length: live }).map((_, i) => (
          <div key={`live-${i}`} className="pg-cell found">LIVE</div>
        ))}
        {Array.from({ length: dead }).map((_, i) => (
          <div key={`dead-${i}`} className="pg-cell visited">DEAD</div>
        ))}
      </div>
      <div className="lv-explain">
        {dead === 0
          ? 'Clean! Dead row slots are marked reusable so future INSERT/UPDATE queries do not bloat the table.'
          : 'Every UPDATE leaves an old DEAD tuple behind. Autovacuum cleans these slots automatically before bloat slows queries down.'}
      </div>
    </div>
  );
}

/* 21. Row-Level Security (RLS) Switcher */
export function RlsVisual() {
  const [role, setRole] = useState<'rest_a' | 'rest_b' | 'admin'>('rest_a');
  const rows = [
    { id: 101, restaurant: 'TacoTown', total: '$28', owner: 'rest_a' },
    { id: 102, restaurant: 'RamenLab', total: '$42', owner: 'rest_b' },
    { id: 103, restaurant: 'TacoTown', total: '$19', owner: 'rest_a' },
  ];
  const visible = rows.filter((r) => role === 'admin' || r.owner === role);
  return (
    <div className="lv-card" aria-label="Interactive Row-Level Security demo">
      <div className="lv-head">
        <span className="lv-badge">
          <ShieldCheck size={13} /> Interactive RLS · Same Query, Different Visible Rows
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${role === 'rest_a' ? 'active' : ''}`} onClick={() => setRole('rest_a')}>
          Login: TacoTown
        </button>
        <button type="button" className={`pg-step-pill ${role === 'rest_b' ? 'active' : ''}`} onClick={() => setRole('rest_b')}>
          Login: RamenLab
        </button>
        <button type="button" className={`pg-step-pill ${role === 'admin' ? 'active' : ''}`} onClick={() => setRole('admin')}>
          Login: ByteBite Admin
        </button>
      </div>
      <pre className="pg-mini-sql" style={{ marginBottom: '0.65rem' }}>
        <code>SELECT order_id, restaurant, total FROM orders;</code>
      </pre>
      <div className="pg-table-scroll">
        <table className="pg-mini-table">
          <thead><tr><th>order_id</th><th>restaurant</th><th>total</th></tr></thead>
          <tbody>
            {visible.map((r) => (
              <tr key={`${role}-${r.id}`} className="pg-row-fade-in">
                <td>{r.id}</td>
                <td>{r.restaurant}</td>
                <td>{r.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* 22. Replication & High Availability Flow */
export function ReplicationVisual() {
  const [step, setStep] = useState(0);
  const stages = [
    { label: 'App + PgBouncer', sub: 'Pools connections', desc: 'PgBouncer multiplexes 5,000 app connections into 50 efficient PostgreSQL backend connections.' },
    { label: 'Primary DB', sub: 'Reads + Writes', desc: 'Handles all ByteBite INSERT/UPDATE/DELETE queries and writes changes sequentially to WAL.' },
    { label: 'WAL Stream', sub: 'Real-time sync', desc: 'Changes stream continuously over the network to standby replicas in milliseconds.' },
    { label: 'Read Replica', sub: 'Read-only + Failover', desc: 'Serves analytics & dashboard SELECTs — and gets promoted automatically if Primary fails!' },
  ];
  return (
    <div className="lv-card" aria-label="Interactive replication and HA diagram">
      <div className="lv-head">
        <span className="lv-badge">
          <Database size={13} /> Interactive HA · Primary, WAL Stream &amp; Replica
        </span>
      </div>
      <div className="lv-flow">
        {stages.map((s, idx) => (
          <div key={s.label} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === step ? 'active' : idx < step ? 'done' : ''}`}
              onClick={() => setStep(idx)}
            >
              <strong>{s.label}</strong>
              <span>{s.sub}</span>
            </button>
            {idx < stages.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${idx < step ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={step}>
        <strong>{stages[step].label}:</strong> {stages[step].desc}
      </div>
    </div>
  );
}
