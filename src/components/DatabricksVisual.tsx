import { useState } from 'react';
import { ArrowRight, GitBranch, Layers, Shuffle } from 'lucide-react';

/* 1. Medallion Architecture (Bronze -> Silver -> Gold) */
const MEDALLION = [
  {
    name: 'Bronze (Raw)',
    sub: 'As-is history',
    desc: 'Append-only raw JSON/CSV/Parquet ingested via Auto Loader. Keeps every original column + audit metadata so you can always replay pipelines!',
  },
  {
    name: 'Silver (Cleaned)',
    sub: 'Conformed & valid',
    desc: 'Deduplicated, typed, null-handled, enriched with joins and checked by DLT Expectations — single trusted source of truth.',
  },
  {
    name: 'Gold (Business)',
    sub: 'BI & ML ready',
    desc: 'Aggregated KPI tables (daily city revenue, customer 360, ML features) serving dashboards and executives in milliseconds.',
  },
];

export function DbxMedallionVisual() {
  const [idx, setIdx] = useState(0);
  return (
    <div className="lv-card" aria-label="Interactive Databricks Medallion Architecture">
      <div className="lv-head">
        <span className="lv-badge">
          <Layers size={13} /> Interactive Diagram · Medallion Lakehouse (Bronze → Silver → Gold)
        </span>
      </div>
      <div className="lv-flow">
        {MEDALLION.map((m, i) => (
          <div key={m.name} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === i ? 'active' : i < idx ? 'done' : ''}`}
              onClick={() => setIdx(i)}
            >
              <strong>{i + 1}. {m.name}</strong>
              <span>{m.sub}</span>
            </button>
            {i < MEDALLION.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${i < idx ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={idx}>
        <strong>{MEDALLION[idx].name}:</strong> {MEDALLION[idx].desc}
      </div>
    </div>
  );
}

/* 2. Delta Lake _delta_log Time Travel */
const DELTA_VERSIONS = [
  { v: 'v0', file: '000000.json', op: 'CREATE + INSERT 1,000 rows', files: '[part-001.parquet]' },
  { v: 'v1', file: '000001.json', op: 'MERGE 50 updated orders', files: '[part-001.parquet (removed), part-002.parquet (added)]' },
  { v: 'v2', file: '000002.json', op: 'DELETE 10 test rows', files: '[part-002.parquet (removed), part-003.parquet (added)]' },
];

export function DbxDeltaLogVisual() {
  const [idx, setIdx] = useState(2);
  const d = DELTA_VERSIONS[idx];
  return (
    <div className="lv-card" aria-label="Interactive Delta Lake transaction log">
      <div className="lv-head">
        <span className="lv-badge">
          <GitBranch size={13} /> Interactive Diagram · Delta Lake `_delta_log` Time Travel
        </span>
      </div>
      <div className="lv-pill-row">
        {DELTA_VERSIONS.map((item, i) => (
          <button key={item.v} type="button" className={`pg-step-pill ${idx === i ? 'active' : i < idx ? 'done' : ''}`} onClick={() => setIdx(i)}>
            VERSION AS OF {i} ({item.file})
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid" key={d.v}>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Operation</div>
          <strong style={{ fontSize: '0.86rem' }}>{d.op}</strong>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">Log File</div>
          <code style={{ fontSize: '0.8rem' }}>_delta_log/{d.file}</code>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Parquet Snapshot</div>
          <code style={{ fontSize: '0.78rem' }}>{d.files}</code>
        </div>
      </div>
      <div className="lv-explain">
        Old Parquet files stay on disk until <code>VACUUM</code> runs — so reading <code>VERSION AS OF 0</code> is instant and never breaks concurrent writers!
      </div>
    </div>
  );
}

/* 3. Spark Narrow vs Wide Transformation */
export function DbxSparkShuffleVisual() {
  const [kind, setKind] = useState<'narrow' | 'wide'>('wide');
  return (
    <div className="lv-card" aria-label="Interactive Spark narrow vs wide transformation">
      <div className="lv-head">
        <span className="lv-badge">
          <Shuffle size={13} /> Interactive Diagram · Spark Narrow vs. Wide Transformations
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${kind === 'narrow' ? 'done' : ''}`} onClick={() => setKind('narrow')}>
          Narrow (filter / select / withColumn)
        </button>
        <button type="button" className={`pg-step-pill ${kind === 'wide' ? 'active' : ''}`} onClick={() => setKind('wide')}>
          Wide (groupBy / join / distinct)
        </button>
      </div>
      <div className="lv-explain" key={kind} style={{ borderLeftColor: kind === 'narrow' ? 'var(--success)' : 'var(--warning)' }}>
        {kind === 'narrow' ? (
          <>
            <strong>Narrow Transformation (FAST — Zero Network Shuffle):</strong> Each output partition reads from <strong>exactly 1 input partition</strong> inside the same executor RAM (pipelined in 1 stage!).
          </>
        ) : (
          <>
            <strong>Wide Transformation (EXPENSIVE — Network Shuffle!):</strong> Rows sharing the same key (e.g., <code>city = &apos;Austin&apos;</code>) must be <strong>sent across the network</strong> between executors, creating a new Spark Stage boundary!
          </>
        )}
      </div>
    </div>
  );
}
