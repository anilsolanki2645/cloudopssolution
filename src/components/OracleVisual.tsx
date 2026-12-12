import { useState } from 'react';
import { ArrowRight, Cpu, GitCompare, Package } from 'lucide-react';

/* 1. Oracle SGA / PGA & Background Processes */
const ARCH_NODES = [
  {
    name: 'Server Process + PGA',
    sub: 'Private memory',
    desc: 'Each user session gets private PGA memory for sorting, hash joins, and PL/SQL variables.',
  },
  {
    name: 'SGA (Shared Pool & Buffer Cache)',
    sub: 'Shared RAM',
    desc: 'Caches parsed SQL execution plans (Library Cache) and hot 8 KB data blocks (Database Buffer Cache).',
  },
  {
    name: 'LGWR → Redo Logs',
    sub: 'Crash safety',
    desc: 'Log Writer flushes Redo entries sequentially at every COMMIT — guaranteeing zero lost transactions.',
  },
  {
    name: 'DBWn → Datafiles',
    sub: 'Disk storage',
    desc: 'Database Writer lazily flushes dirty RAM blocks to disk datafiles in batches (coordinated by CKPT).',
  },
];

export function OracleArchVisual() {
  const [idx, setIdx] = useState(0);
  return (
    <div className="lv-card" aria-label="Interactive Oracle architecture diagram">
      <div className="lv-head">
        <span className="lv-badge">
          <Cpu size={13} /> Interactive Diagram · Oracle Memory &amp; Background Processes
        </span>
      </div>
      <div className="lv-flow">
        {ARCH_NODES.map((n, i) => (
          <div key={n.name} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === i ? 'active' : i < idx ? 'done' : ''}`}
              onClick={() => setIdx(i)}
            >
              <strong>{i + 1}. {n.name}</strong>
              <span>{n.sub}</span>
            </button>
            {i < ARCH_NODES.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${i < idx ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={idx}>
        <strong>{ARCH_NODES[idx].name}:</strong> {ARCH_NODES[idx].desc}
      </div>
    </div>
  );
}

/* 2. 3-Way Switcher: Oracle vs PostgreSQL vs MySQL */
const THREE_WAY = [
  { topic: "Empty String ''", oracle: "Treated as NULL! ('' IS NULL is TRUE)", pg: "Distinct empty string ('' != NULL)", mysql: "Distinct empty string ('' != NULL)" },
  { topic: 'Upsert Syntax', oracle: 'MERGE INTO ... WHEN MATCHED THEN UPDATE', pg: 'INSERT ... ON CONFLICT DO UPDATE', mysql: 'INSERT ... ON DUPLICATE KEY UPDATE' },
  { topic: 'Auto-ID', oracle: 'IDENTITY (12c+) or SEQUENCE.NEXTVAL', pg: 'GENERATED ALWAYS AS IDENTITY', mysql: 'AUTO_INCREMENT' },
  { topic: 'Top N Rows', oracle: 'FETCH FIRST 5 ROWS ONLY (12c+)', pg: 'LIMIT 5', mysql: 'LIMIT 5' },
  { topic: 'No-Table Query', oracle: 'SELECT SYSDATE FROM DUAL;', pg: 'SELECT NOW();', mysql: 'SELECT NOW();' },
  { topic: 'String Concat', oracle: 'a || b  (CONCAT takes 2 args only)', pg: 'a || b  or CONCAT(a, b, c)', mysql: 'CONCAT(a, b, c)' },
];

export function OracleVsAllVisual() {
  const [idx, setIdx] = useState(0);
  const r = THREE_WAY[idx];
  return (
    <div className="lv-card" aria-label="Interactive Oracle vs PostgreSQL vs MySQL switcher">
      <div className="lv-head">
        <span className="lv-badge">
          <GitCompare size={13} /> 3-Way Comparison · Oracle vs. PostgreSQL vs. MySQL
        </span>
      </div>
      <div className="lv-pill-row">
        {THREE_WAY.map((item, i) => (
          <button key={item.topic} type="button" className={`pg-step-pill ${idx === i ? 'active' : ''}`} onClick={() => setIdx(i)}>
            {item.topic}
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid" key={r.topic}>
        <div className="lv-upsert-box warn">
          <div className="pg-data-stage-title">Oracle DB</div>
          <code style={{ fontSize: '0.8rem' }}>{r.oracle}</code>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">PostgreSQL</div>
          <code style={{ fontSize: '0.8rem' }}>{r.pg}</code>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">MySQL 8.x</div>
          <code style={{ fontSize: '0.8rem' }}>{r.mysql}</code>
        </div>
      </div>
    </div>
  );
}

/* 3. PL/SQL Package Spec vs Body */
export function OraclePackageVisual() {
  const [part, setPart] = useState<'spec' | 'body'>('spec');
  return (
    <div className="lv-card" aria-label="Interactive PL/SQL Package Spec vs Body">
      <div className="lv-head">
        <span className="lv-badge">
          <Package size={13} /> Interactive Diagram · PL/SQL Package Architecture
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${part === 'spec' ? 'active' : ''}`} onClick={() => setPart('spec')}>
          Package Specification (Public API)
        </button>
        <button type="button" className={`pg-step-pill ${part === 'body' ? 'active' : ''}`} onClick={() => setPart('body')}>
          Package Body (Hidden Implementation)
        </button>
      </div>
      <pre className="pg-mini-sql" style={{ marginBottom: '0.65rem' }}>
        <code>
          {part === 'spec'
            ? `CREATE OR REPLACE PACKAGE order_pkg AS\n  -- Public declarations only (like a Java interface)\n  PROCEDURE place_order(p_cust_id NUMBER, p_total NUMBER);\n  FUNCTION  get_discount(p_cust_id NUMBER) RETURN NUMBER;\nEND order_pkg;`
            : `CREATE OR REPLACE PACKAGE BODY order_pkg AS\n  -- Private helper hidden from callers!\n  FUNCTION calc_tax(p_amt NUMBER) RETURN NUMBER IS ...\n\n  PROCEDURE place_order(p_cust_id NUMBER, p_total NUMBER) IS\n  BEGIN\n    -- calls calc_tax internally & inserts order\n  END;\nEND order_pkg;`}
        </code>
      </pre>
      <div className="lv-explain" key={part}>
        {part === 'spec'
          ? 'Callers only see the Spec — you can recompile and optimize the Package Body without breaking or invalidating dependent apps!'
          : 'Private helpers, constants, and implementation details stay safely hidden inside the Body, improving security and maintainability.'}
      </div>
    </div>
  );
}
