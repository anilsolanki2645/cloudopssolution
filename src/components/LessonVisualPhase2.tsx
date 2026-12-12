import { useState } from 'react';
import { ArrowRight, CheckCircle2, Layers, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';

/* 6. PostgreSQL Data Types Explorer */
const TYPE_ITEMS = [
  {
    name: 'NUMERIC(10, 2)',
    useCase: 'Money & prices',
    example: '14.99',
    why: 'Exact decimal math — NEVER use FLOAT for money (0.1 + 0.2 rounding bugs!).',
    size: 'Variable (exact)',
    accent: 'ok',
  },
  {
    name: 'BIGINT / IDENTITY',
    useCase: 'Order IDs',
    example: '90042158',
    why: 'Handles up to 9 quintillion rows. Preferred over legacy SERIAL in modern PostgreSQL.',
    size: '8 bytes',
    accent: 'brand',
  },
  {
    name: 'TEXT',
    useCase: 'Names, notes, addresses',
    example: 'Leave at front door',
    why: 'In PostgreSQL, TEXT and VARCHAR(n) have identical performance — add a CHECK if you need a length cap.',
    size: 'Variable',
    accent: 'brand',
  },
  {
    name: 'TIMESTAMPTZ',
    useCase: 'Order timestamps',
    example: '2026-12-12 16:20+00',
    why: 'Stores UTC internally and converts to any user’s time zone automatically.',
    size: '8 bytes',
    accent: 'ok',
  },
  {
    name: 'UUID',
    useCase: 'Public API IDs',
    example: '550e8400-e29b-41d4...',
    why: 'Hard to guess in URLs and safe to merge across distributed microservices.',
    size: '16 bytes',
    accent: 'warn',
  },
  {
    name: 'BOOLEAN',
    useCase: 'Flags',
    example: 'TRUE / FALSE',
    why: 'Clean 1-byte flag for is_vegetarian, is_delivered, or email_verified.',
    size: '1 byte',
    accent: 'ok',
  },
];

export function DataTypesVisual() {
  const [selected, setSelected] = useState(0);
  const item = TYPE_ITEMS[selected];
  return (
    <div className="lv-card" aria-label="Interactive PostgreSQL data types guide">
      <div className="lv-head">
        <span className="lv-badge">Interactive Guide · Pick the Right PostgreSQL Type</span>
        <span className="lv-inline-code">{item.size}</span>
      </div>
      <div className="lv-pill-row">
        {TYPE_ITEMS.map((t, i) => (
          <button
            key={t.name}
            type="button"
            className={`pg-step-pill ${i === selected ? 'active' : ''}`}
            onClick={() => setSelected(i)}
          >
            {t.name}
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid" key={item.name}>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Best For</div>
          <strong style={{ fontSize: '0.92rem' }}>{item.useCase}</strong>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">Sample ByteBite Value</div>
          <code style={{ fontSize: '0.84rem' }}>{item.example}</code>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Why Postgres Engineers Pick It</div>
          <span style={{ fontSize: '0.84rem' }}>{item.why}</span>
        </div>
      </div>
    </div>
  );
}

/* 7. Constraints Bouncer */
const BOUNCER_TESTS = [
  {
    id: 'pk',
    label: 'Duplicate order_id',
    rule: 'PRIMARY KEY',
    pass: false,
    row: '(order_id=101, customer_id=1, total=24.00)',
    result: 'BLOCKED — order_id 101 already exists.',
  },
  {
    id: 'fk',
    label: 'Ghost customer_id',
    rule: 'FOREIGN KEY',
    pass: false,
    row: '(order_id=205, customer_id=9999, total=18.50)',
    result: 'BLOCKED — customer_id 9999 does not exist in customers.',
  },
  {
    id: 'check',
    label: 'Negative price',
    rule: 'CHECK (total > 0)',
    pass: false,
    row: '(order_id=206, customer_id=1, total=-12.00)',
    result: 'BLOCKED — violates CHECK constraint total > 0.',
  },
  {
    id: 'ok',
    label: 'Valid order row',
    rule: 'ALL RULES PASSED',
    pass: true,
    row: '(order_id=207, customer_id=1, total=31.50)',
    result: 'ACCEPTED — safely written to ByteBite orders!',
  },
];

export function ConstraintsVisual() {
  const [idx, setIdx] = useState(2);
  const t = BOUNCER_TESTS[idx];
  return (
    <div className="lv-card" aria-label="Interactive constraints bouncer">
      <div className="lv-head">
        <span className="lv-badge">
          <ShieldCheck size={13} /> Interactive Bouncer · Watch Constraints Protect Your Data
        </span>
      </div>
      <div className="lv-pill-row">
        {BOUNCER_TESTS.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className={`pg-step-pill ${i === idx ? 'active' : ''}`}
            onClick={() => setIdx(i)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid" key={t.id}>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Incoming Row</div>
          <code style={{ fontSize: '0.8rem' }}>{t.row}</code>
        </div>
        <div className={`lv-upsert-box ${t.pass ? 'ok' : 'warn'}`}>
          <div className="pg-data-stage-title">Gatekeeper Rule</div>
          <strong style={{ fontSize: '0.86rem' }}>{t.rule}</strong>
        </div>
        <div className={`lv-upsert-box ${t.pass ? 'ok' : ''}`} style={!t.pass ? { borderColor: 'var(--danger)', background: 'var(--danger-soft)' } : undefined}>
          <div className="pg-data-stage-title">Decision</div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
            {t.pass ? <CheckCircle2 size={15} color="var(--success)" /> : <ShieldAlert size={15} color="var(--danger)" />}
            {t.result}
          </span>
        </div>
      </div>
    </div>
  );
}

/* 8. GROUP BY & HAVING Buckets */
export function GroupByVisual() {
  const [havingMin, setHavingMin] = useState(50);
  const buckets = [
    { city: 'Seattle', orders: [40, 35, 25], total: 100 },
    { city: 'Austin', orders: [30, 28], total: 58 },
    { city: 'Denver', orders: [22], total: 22 },
  ];
  return (
    <div className="lv-card" aria-label="Interactive GROUP BY and HAVING visual">
      <div className="lv-head">
        <span className="lv-badge">
          <Layers size={13} /> Interactive Buckets · GROUP BY + HAVING
        </span>
        <code className="lv-inline-code">HAVING SUM(total) &gt;= {havingMin}</code>
      </div>
      <div className="lv-pill-row">
        {[0, 50, 80].map((val) => (
          <button
            key={val}
            type="button"
            className={`pg-step-pill ${havingMin === val ? 'active' : ''}`}
            onClick={() => setHavingMin(val)}
          >
            {val === 0 ? 'Show All Cities' : `HAVING SUM >= $${val}`}
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid">
        {buckets.map((b) => {
          const kept = b.total >= havingMin;
          return (
            <div
              key={b.city}
              className={`lv-upsert-box ${kept ? 'ok' : ''}`}
              style={!kept ? { opacity: 0.42, textDecoration: 'line-through' } : undefined}
            >
              <div className="pg-data-stage-title">{b.city} ({b.orders.length} orders)</div>
              <div style={{ fontSize: '0.78rem', marginBottom: 4 }}>
                {b.orders.map((v) => `$${v}`).join(' + ')}
              </div>
              <strong style={{ fontSize: '1.08rem', fontFamily: 'var(--font-mono)' }}>
                SUM = ${b.total}
              </strong>
              <div style={{ fontSize: '0.75rem', marginTop: 4, fontWeight: 700, color: kept ? 'var(--success)' : 'var(--danger)' }}>
                {kept ? 'KEPT' : 'FILTERED BY HAVING'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 9. Inline SQL Joins Venn Diagram */
type JType = 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';
const J_INFO: Record<JType, { desc: string; l: boolean; m: boolean; r: boolean; rows: [string, string][] }> = {
  INNER: {
    desc: 'Only customers who actually placed an order.',
    l: false, m: true, r: false,
    rows: [['Maya', 'O-11 ($45)'], ['Liam', 'O-12 ($90)']],
  },
  LEFT: {
    desc: 'All customers, even if they have not ordered yet (NULL order).',
    l: true, m: true, r: false,
    rows: [['Maya', 'O-11 ($45)'], ['Liam', 'O-12 ($90)'], ['Noah', 'NULL']],
  },
  RIGHT: {
    desc: 'All orders, even guest/deleted customer orders (NULL customer).',
    l: false, m: true, r: true,
    rows: [['Maya', 'O-11 ($45)'], ['Liam', 'O-12 ($90)'], ['NULL', 'O-13 ($30)']],
  },
  FULL: {
    desc: 'Everything from both tables, unmatched sides filled with NULL.',
    l: true, m: true, r: true,
    rows: [['Maya', 'O-11 ($45)'], ['Liam', 'O-12 ($90)'], ['Noah', 'NULL'], ['NULL', 'O-13 ($30)']],
  },
};

export function JoinsVisual() {
  const [jt, setJt] = useState<JType>('LEFT');
  const info = J_INFO[jt];
  return (
    <div className="lv-card" aria-label="Interactive SQL Joins Venn diagram">
      <div className="lv-head">
        <span className="lv-badge">Interactive Venn · {jt} JOIN</span>
      </div>
      <div className="lv-pill-row">
        {(['INNER', 'LEFT', 'RIGHT', 'FULL'] as JType[]).map((t) => (
          <button
            key={t}
            type="button"
            className={`pg-step-pill ${jt === t ? 'active' : ''}`}
            onClick={() => setJt(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="pg-join-grid">
        <div className="pg-venn-wrap">
          <svg viewBox="0 0 320 180" className="pg-venn-svg" role="img" aria-label={`${jt} join Venn diagram`}>
            <defs>
              <clipPath id="lv-clip-left"><circle cx="122" cy="90" r="66" /></clipPath>
            </defs>
            <circle cx="122" cy="90" r="66" className={`pg-venn-circle ${info.l ? 'filled' : ''}`} />
            <circle cx="198" cy="90" r="66" className={`pg-venn-circle ${info.r ? 'filled' : ''}`} />
            {info.m && <circle cx="198" cy="90" r="66" clipPath="url(#lv-clip-left)" className="pg-venn-intersection" />}
            <circle cx="122" cy="90" r="66" className="pg-venn-stroke" />
            <circle cx="198" cy="90" r="66" className="pg-venn-stroke" />
            <text x="90" y="94" textAnchor="middle" className="pg-venn-label">customers</text>
            <text x="230" y="94" textAnchor="middle" className="pg-venn-label">orders</text>
          </svg>
          <p className="pg-detail" style={{ textAlign: 'center', margin: '0.3rem 0 0' }}>{info.desc}</p>
        </div>
        <div className="pg-table-scroll">
          <table className="pg-mini-table">
            <thead><tr><th>customer</th><th>order</th></tr></thead>
            <tbody>
              {info.rows.map(([c, o], i) => (
                <tr key={`${jt}-${i}`} className="pg-row-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
                  <td className={c === 'NULL' ? 'pg-null-cell' : ''}>{c}</td>
                  <td className={o === 'NULL' ? 'pg-null-cell' : ''}>{o}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* 10. Set Operations (UNION / UNION ALL / INTERSECT / EXCEPT) */
type SetOp = 'UNION' | 'UNION ALL' | 'INTERSECT' | 'EXCEPT';
const SET_A = ['Maya', 'Liam', 'Noah'];
const SET_B = ['Liam', 'Zoe', 'Ava'];

function computeSet(op: SetOp): string[] {
  if (op === 'UNION') return Array.from(new Set([...SET_A, ...SET_B]));
  if (op === 'UNION ALL') return [...SET_A, ...SET_B];
  if (op === 'INTERSECT') return SET_A.filter((x) => SET_B.includes(x));
  return SET_A.filter((x) => !SET_B.includes(x));
}

export function SetOpsVisual() {
  const [op, setOp] = useState<SetOp>('UNION');
  const res = computeSet(op);
  return (
    <div className="lv-card" aria-label="Interactive SQL set operations">
      <div className="lv-head">
        <span className="lv-badge">Interactive Set Combiner · iOS vs Android Users</span>
        <span className="lv-inline-code">{res.length} rows</span>
      </div>
      <div className="lv-pill-row">
        {(['UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT'] as SetOp[]).map((s) => (
          <button
            key={s}
            type="button"
            className={`pg-step-pill ${op === s ? 'active' : ''}`}
            onClick={() => setOp(s)}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid" key={op}>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">iOS App Users (A)</div>
          <code style={{ fontSize: '0.82rem' }}>{SET_A.join(', ')}</code>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Android App Users (B)</div>
          <code style={{ fontSize: '0.82rem' }}>{SET_B.join(', ')}</code>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">A {op} B</div>
          <strong style={{ fontSize: '0.86rem', fontFamily: 'var(--font-mono)' }}>
            {res.join(', ')}
          </strong>
        </div>
      </div>
    </div>
  );
}

/* 11. Readable CTE Chain vs Nested Subquery */
export function CteVisual() {
  const [step, setStep] = useState(0);
  const stages = [
    { name: 'WITH paid_orders AS (...)', desc: 'Step 1: Filter ByteBite orders to delivered & paid rows only.' },
    { name: 'city_totals AS (...)', desc: 'Step 2: Sum revenue per city using paid_orders from Step 1.' },
    { name: 'SELECT * FROM city_totals', desc: 'Step 3: Pick cities above average — reads top-to-bottom like English!' },
  ];
  return (
    <div className="lv-card" aria-label="Interactive CTE step-by-step pipeline">
      <div className="lv-head">
        <span className="lv-badge">Interactive CTE Chain · Top-to-Bottom Readability</span>
      </div>
      <div className="lv-flow">
        {stages.map((st, idx) => (
          <div key={st.name} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === step ? 'active' : idx < step ? 'done' : ''}`}
              onClick={() => setStep(idx)}
            >
              <strong>{st.name}</strong>
              <span>CTE Stage {idx + 1}</span>
            </button>
            {idx < stages.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${idx < step ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={step}>
        <strong>Stage {step + 1}:</strong> {stages[step].desc}
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginLeft: 8, color: 'var(--danger)', fontSize: '0.8rem' }}>
          <XCircle size={13} /> No ugly nested parentheses!
        </span>
      </div>
    </div>
  );
}
