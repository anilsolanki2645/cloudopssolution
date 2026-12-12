import { useState } from 'react';
import { ArrowRight, Database, GitCompare, Zap } from 'lucide-react';

/* 1. InnoDB Clustered Index vs Secondary Index Double Lookup */
export function MysqlInnodbVisual() {
  const [mode, setMode] = useState<'pk' | 'sec'>('sec');
  return (
    <div className="lv-card" aria-label="Interactive InnoDB Clustered vs Secondary Index">
      <div className="lv-head">
        <span className="lv-badge">
          <Database size={13} /> Interactive Diagram · InnoDB Index Lookup Path
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${mode === 'pk' ? 'active' : ''}`} onClick={() => setMode('pk')}>
          WHERE order_id = 42 (Primary Key)
        </button>
        <button type="button" className={`pg-step-pill ${mode === 'sec' ? 'active' : ''}`} onClick={() => setMode('sec')}>
          WHERE email = &apos;maya@...&apos; (Secondary Index)
        </button>
      </div>
      <div className="lv-flow" key={mode}>
        {mode === 'pk' ? (
          <>
            <div className="lv-flow-item">
              <div className="lv-node active"><strong>1. Clustered PK B+ Tree</strong><span>Leaves hold FULL rows!</span></div>
              <ArrowRight size={16} className="lv-arrow lit" aria-hidden="true" />
            </div>
            <div className="lv-flow-item">
              <div className="lv-node done"><strong>2. Return Order #42</strong><span>1 tree lookup only!</span></div>
            </div>
          </>
        ) : (
          <>
            <div className="lv-flow-item">
              <div className="lv-node active"><strong>1. Secondary B+ Tree (email)</strong><span>Finds PK = 42 (not full row!)</span></div>
              <ArrowRight size={16} className="lv-arrow lit" aria-hidden="true" />
            </div>
            <div className="lv-flow-item">
              <div className="lv-node active"><strong>2. Back to Clustered PK Tree</strong><span>Double lookup (bookmark lookup)</span></div>
              <ArrowRight size={16} className="lv-arrow lit" aria-hidden="true" />
            </div>
            <div className="lv-flow-item">
              <div className="lv-node done"><strong>3. Full Row Returned</strong><span>Use covering index to skip step 2!</span></div>
            </div>
          </>
        )}
      </div>
      <div className="lv-explain">
        {mode === 'pk'
          ? 'In MySQL InnoDB, Primary Key leaves physically store every column of the row — making PK lookups ultra-fast.'
          : 'Secondary indexes store the Primary Key value, so InnoDB hops back to the Clustered PK tree unless every selected column is already in the index (Covering Index)!'}
      </div>
    </div>
  );
}

/* 2. MySQL EXPLAIN type Speed Ladder */
const EXPLAIN_TYPES = [
  { key: 'ALL', speed: 'Slowest', tone: 'bad', desc: 'Full table scan — reads every single row on disk. Add an index!' },
  { key: 'index', speed: 'Slow', tone: 'warn', desc: 'Full index scan — reads every entry in an index (still better than table scan if small).' },
  { key: 'range', speed: 'Good', tone: 'ok', desc: 'Index range scan (`BETWEEN`, `>`, `<`, `IN`). Great for date ranges.' },
  { key: 'ref', speed: 'Fast', tone: 'ok', desc: 'Non-unique index equality lookup (e.g., `WHERE city = \'Austin\'`).' },
  { key: 'eq_ref', speed: 'Very Fast', tone: 'ok', desc: 'One matching row per outer row during a JOIN on PK/UNIQUE.' },
  { key: 'const', speed: 'Fastest', tone: 'ok', desc: 'Single row lookup by Primary Key or UNIQUE constant (`WHERE id = 42`).' },
];

export function MysqlExplainVisual() {
  const [idx, setIdx] = useState(0);
  const item = EXPLAIN_TYPES[idx];
  return (
    <div className="lv-card" aria-label="Interactive MySQL EXPLAIN type ladder">
      <div className="lv-head">
        <span className="lv-badge">
          <Zap size={13} /> Interactive Ladder · EXPLAIN `type` Column (Worst → Best)
        </span>
        <span className="lv-inline-code">{item.speed}</span>
      </div>
      <div className="lv-pill-row">
        {EXPLAIN_TYPES.map((t, i) => (
          <button
            key={t.key}
            type="button"
            className={`pg-step-pill ${idx === i ? 'active' : i > idx ? 'done' : ''}`}
            onClick={() => setIdx(i)}
          >
            {t.key}
          </button>
        ))}
      </div>
      <div
        className="lv-explain"
        key={item.key}
        style={{
          borderLeftColor: item.tone === 'bad' ? 'var(--danger)' : item.tone === 'warn' ? 'var(--warning)' : 'var(--success)',
        }}
      >
        <strong>type = <code>{item.key}</code> ({item.speed}):</strong> {item.desc}
      </div>
    </div>
  );
}

/* 3. MySQL vs PostgreSQL Cheat Sheet Switcher */
const COMPARE_ROWS = [
  { topic: 'Upsert', mysql: 'INSERT ... ON DUPLICATE KEY UPDATE', pg: 'INSERT ... ON CONFLICT DO UPDATE' },
  { topic: 'Auto ID', mysql: 'BIGINT AUTO_INCREMENT', pg: 'BIGINT GENERATED ALWAYS AS IDENTITY' },
  { topic: 'NULL on ASC', mysql: 'NULLs appear FIRST', pg: 'NULLs appear LAST' },
  { topic: 'FULL OUTER JOIN', mysql: 'Emulate with LEFT JOIN UNION RIGHT JOIN', pg: 'Native FULL OUTER JOIN' },
  { topic: 'String = Case', mysql: 'Case-INSENSITIVE by default (utf8mb4_0900_ai_ci)', pg: 'Case-SENSITIVE by default (use ILIKE)' },
  { topic: 'Default Isolation', mysql: 'REPEATABLE READ', pg: 'READ COMMITTED' },
];

export function MysqlVsPgVisual() {
  const [selected, setSelected] = useState(0);
  const r = COMPARE_ROWS[selected];
  return (
    <div className="lv-card" aria-label="Interactive MySQL vs PostgreSQL switcher">
      <div className="lv-head">
        <span className="lv-badge">
          <GitCompare size={13} /> Side-by-Side · MySQL vs. PostgreSQL
        </span>
      </div>
      <div className="lv-pill-row">
        {COMPARE_ROWS.map((item, i) => (
          <button
            key={item.topic}
            type="button"
            className={`pg-step-pill ${selected === i ? 'active' : ''}`}
            onClick={() => setSelected(i)}
          >
            {item.topic}
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid" key={r.topic}>
        <div className="lv-upsert-box warn">
          <div className="pg-data-stage-title">MySQL 8.x</div>
          <code style={{ fontSize: '0.82rem' }}>{r.mysql}</code>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">PostgreSQL</div>
          <code style={{ fontSize: '0.82rem' }}>{r.pg}</code>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Feature</div>
          <strong style={{ fontSize: '0.88rem' }}>{r.topic}</strong>
        </div>
      </div>
    </div>
  );
}
