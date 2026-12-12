import { useState } from 'react';
import { GitCompare, Layers, Table2 } from 'lucide-react';

/* 1. CROSS APPLY vs OUTER APPLY */
export function MssqlApplyVisual() {
  const [mode, setMode] = useState<'cross' | 'outer'>('outer');
  const rows = [
    { rest: 'TacoTown', order: 'O-101 ($28)' },
    { rest: 'RamenLab', order: 'O-102 ($42)' },
    ...(mode === 'outer' ? [{ rest: 'NewBistro (0 orders)', order: 'NULL' }] : []),
  ];
  return (
    <div className="lv-card" aria-label="Interactive CROSS APPLY vs OUTER APPLY">
      <div className="lv-head">
        <span className="lv-badge">
          <Table2 size={13} /> Interactive Diagram · CROSS APPLY vs. OUTER APPLY
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${mode === 'cross' ? 'active' : ''}`} onClick={() => setMode('cross')}>
          CROSS APPLY (like INNER)
        </button>
        <button type="button" className={`pg-step-pill ${mode === 'outer' ? 'active' : ''}`} onClick={() => setMode('outer')}>
          OUTER APPLY (like LEFT)
        </button>
      </div>
      <div className="pg-table-scroll" style={{ marginBottom: '0.65rem' }}>
        <table className="pg-mini-table">
          <thead><tr><th>restaurant</th><th>latest_order (TOP 1)</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${mode}-${r.rest}`} className="pg-row-fade-in">
                <td>{r.rest}</td>
                <td className={r.order === 'NULL' ? 'pg-null-cell' : ''}>{r.order}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lv-explain" key={mode}>
        {mode === 'cross'
          ? 'CROSS APPLY drops NewBistro because its correlated subquery returned 0 rows.'
          : 'OUTER APPLY keeps NewBistro with NULL order columns — ideal for "all restaurants + their latest order"!'}
      </div>
    </div>
  );
}

/* 2. #TempTable vs @TableVar vs CTE */
const TEMP_INFO = {
  temp: {
    name: '#TempTable',
    storage: 'tempdb (can add indexes!)',
    stats: 'YES — full column statistics',
    best: 'Large intermediate results (1,000+ rows) reused across multiple steps.',
  },
  var: {
    name: '@TableVariable',
    storage: 'tempdb (lightweight metadata)',
    stats: 'No (historically assumes 1 row!)',
    best: 'Tiny sets (< 100 rows) or inside functions/triggers surviving ROLLBACK.',
  },
  cte: {
    name: 'WITH CTE',
    storage: 'Not stored (single statement)',
    stats: 'Inline view of base table stats',
    best: 'Readable single-query pipelines and recursive hierarchies.',
  },
};

export function MssqlTempVisual() {
  const [pick, setPick] = useState<'temp' | 'var' | 'cte'>('temp');
  const info = TEMP_INFO[pick];
  return (
    <div className="lv-card" aria-label="Interactive T-SQL #Temp vs @TableVar vs CTE">
      <div className="lv-head">
        <span className="lv-badge">
          <Layers size={13} /> Interactive Picker · #Temp vs. @TableVar vs. CTE
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${pick === 'temp' ? 'active' : ''}`} onClick={() => setPick('temp')}>#TempTable</button>
        <button type="button" className={`pg-step-pill ${pick === 'var' ? 'active' : ''}`} onClick={() => setPick('var')}>@TableVariable</button>
        <button type="button" className={`pg-step-pill ${pick === 'cte' ? 'active' : ''}`} onClick={() => setPick('cte')}>WITH CTE</button>
      </div>
      <div className="lv-upsert-grid" key={pick}>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Storage</div>
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{info.storage}</span>
        </div>
        <div className="lv-upsert-box warn">
          <div className="pg-data-stage-title">Optimizer Stats</div>
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{info.stats}</span>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">Best When</div>
          <span style={{ fontSize: '0.84rem' }}>{info.best}</span>
        </div>
      </div>
    </div>
  );
}

/* 3. 4-Way Relational DB Switcher */
const FOUR_WAY = [
  { topic: 'Top N Rows', mssql: 'SELECT TOP (5) ...', pg: 'LIMIT 5', mysql: 'LIMIT 5', oracle: 'FETCH FIRST 5 ROWS ONLY' },
  { topic: 'Auto ID', mssql: 'IDENTITY(1,1)', pg: 'GENERATED ALWAYS AS IDENTITY', mysql: 'AUTO_INCREMENT', oracle: 'IDENTITY / SEQUENCE' },
  { topic: 'String Concat', mssql: 'a + b or CONCAT()', pg: 'a || b', mysql: 'CONCAT(a, b)', oracle: 'a || b' },
  { topic: 'NULL Replace', mssql: 'ISNULL(a, b)', pg: 'COALESCE(a, b)', mysql: 'IFNULL(a, b)', oracle: 'NVL(a, b)' },
  { topic: 'Current Time', mssql: 'SYSDATETIME()', pg: 'NOW()', mysql: 'NOW()', oracle: 'SYSTIMESTAMP' },
  { topic: 'Top-N Per Group', mssql: 'CROSS/OUTER APPLY', pg: 'LATERAL JOIN', mysql: 'LATERAL JOIN (8.0.14+)', oracle: 'CROSS/OUTER APPLY' },
];

export function MssqlFourWayVisual() {
  const [idx, setIdx] = useState(0);
  const r = FOUR_WAY[idx];
  return (
    <div className="lv-card" aria-label="4-Way comparison across SQL Server, PostgreSQL, MySQL, Oracle">
      <div className="lv-head">
        <span className="lv-badge">
          <GitCompare size={13} /> Big 4 Switcher · SQL Server vs. Postgres vs. MySQL vs. Oracle
        </span>
      </div>
      <div className="lv-pill-row">
        {FOUR_WAY.map((item, i) => (
          <button key={item.topic} type="button" className={`pg-step-pill ${idx === i ? 'active' : ''}`} onClick={() => setIdx(i)}>
            {item.topic}
          </button>
        ))}
      </div>
      <div className="pg-seq-cells" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }} key={r.topic}>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">SQL Server (T-SQL)</div>
          <code style={{ fontSize: '0.78rem' }}>{r.mssql}</code>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">PostgreSQL</div>
          <code style={{ fontSize: '0.78rem' }}>{r.pg}</code>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">MySQL 8.x</div>
          <code style={{ fontSize: '0.78rem' }}>{r.mysql}</code>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Oracle DB</div>
          <code style={{ fontSize: '0.78rem' }}>{r.oracle}</code>
        </div>
      </div>
    </div>
  );
}
