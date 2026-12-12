import { useState } from 'react';
import { ArrowRight, BellRing, Braces, RefreshCw, Search, Sparkles } from 'lucide-react';

/* 12. Window Functions Ranking Comparer */
type WinFn = 'ROW_NUMBER' | 'RANK' | 'DENSE_RANK';
const DISH_RANKS = [
  { dish: 'Spicy Ramen', rating: 4.9 },
  { dish: 'Truffle Pizza', rating: 4.9 },
  { dish: 'Paneer Tikka', rating: 4.7 },
  { dish: 'Street Tacos', rating: 4.5 },
];

function calcRank(fn: WinFn, idx: number): number {
  if (fn === 'ROW_NUMBER') return idx + 1;
  if (fn === 'RANK') return [1, 1, 3, 4][idx];
  return [1, 1, 2, 3][idx];
}

export function WindowVisual() {
  const [fn, setFn] = useState<WinFn>('RANK');
  const note: Record<WinFn, string> = {
    ROW_NUMBER: 'Always gives unique numbers (1, 2, 3, 4) — even when ratings tie.',
    RANK: 'Gives ties the same rank, then SKIPS the next number (1, 1, 3, 4).',
    DENSE_RANK: 'Gives ties the same rank with NO gaps (1, 1, 2, 3).',
  };
  return (
    <div className="lv-card" aria-label="Interactive window function ranking visual">
      <div className="lv-head">
        <span className="lv-badge">
          <Sparkles size={13} /> Interactive Window · Tied Ratings Comparison
        </span>
      </div>
      <div className="lv-pill-row">
        {(['ROW_NUMBER', 'RANK', 'DENSE_RANK'] as WinFn[]).map((w) => (
          <button
            key={w}
            type="button"
            className={`pg-step-pill ${fn === w ? 'active' : ''}`}
            onClick={() => setFn(w)}
          >
            {w}()
          </button>
        ))}
      </div>
      <div className="pg-table-scroll">
        <table className="pg-mini-table">
          <thead><tr><th>dish</th><th>rating</th><th>{fn}()</th></tr></thead>
          <tbody>
            {DISH_RANKS.map((d, i) => (
              <tr key={`${fn}-${d.dish}`} className="pg-row-fade-in" style={{ animationDelay: `${i * 55}ms` }}>
                <td>{d.dish}</td>
                <td>{d.rating}</td>
                <td><strong style={{ color: 'var(--accent-sql)' }}>#{calcRank(fn, i)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lv-explain" key={fn}>
        <strong>{fn}() OVER (ORDER BY rating DESC):</strong> {note[fn]}
      </div>
    </div>
  );
}

/* 13. JSONB Operator Explorer */
const JSON_OPS = [
  {
    expr: "meta -> 'spice'",
    result: '"high" (jsonb)',
    desc: 'Single arrow -> returns the value still wrapped as JSONB.',
  },
  {
    expr: "meta ->> 'spice'",
    result: 'high (text)',
    desc: 'Double arrow ->> extracts clean plain TEXT — ideal for WHERE and SELECT.',
  },
  {
    expr: "meta @> '{\"vegan\": true}'",
    result: 'TRUE (boolean)',
    desc: 'Containment @> uses GIN indexes to filter JSONB fast across millions of rows.',
  },
  {
    expr: "meta #>> '{nutrition,cal}'",
    result: '640 (text)',
    desc: 'Hash path #>> walks nested objects and returns plain TEXT.',
  },
];

export function JsonbVisual() {
  const [idx, setIdx] = useState(1);
  const op = JSON_OPS[idx];
  return (
    <div className="lv-card" aria-label="Interactive JSONB operator explorer">
      <div className="lv-head">
        <span className="lv-badge">
          <Braces size={13} /> Interactive JSONB · Extract &amp; Filter Nested Data
        </span>
      </div>
      <pre className="pg-mini-sql" style={{ marginBottom: '0.75rem' }}>
        <code>{`meta = {"spice": "high", "vegan": true, "nutrition": {"cal": 640}}`}</code>
      </pre>
      <div className="lv-pill-row">
        {JSON_OPS.map((item, i) => (
          <button
            key={item.expr}
            type="button"
            className={`pg-step-pill ${idx === i ? 'active' : ''}`}
            onClick={() => setIdx(i)}
          >
            {item.expr}
          </button>
        ))}
      </div>
      <div className="lv-explain" key={idx}>
        <strong>Result:</strong> <code>{op.result}</code> — {op.desc}
      </div>
    </div>
  );
}

/* 14. Regular View vs Materialized View */
export function ViewsVisual() {
  const [ordersAdded, setOrdersAdded] = useState(0);
  const [matSnapshot, setMatSnapshot] = useState(100);
  const liveCount = 100 + ordersAdded;

  return (
    <div className="lv-card" aria-label="Interactive View vs Materialized View">
      <div className="lv-head">
        <span className="lv-badge">Interactive Comparison · Live View vs. Cached Snapshot</span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className="pg-step-pill active" onClick={() => setOrdersAdded((c) => c + 1)}>
          +1 New ByteBite Order
        </button>
        <button type="button" className="pg-step-pill done" onClick={() => setMatSnapshot(liveCount)}>
          <RefreshCw size={13} /> REFRESH MATERIALIZED VIEW
        </button>
      </div>
      <div className="lv-upsert-grid">
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Base Table (orders)</div>
          <strong style={{ fontSize: '1.15rem', fontFamily: 'var(--font-mono)' }}>{liveCount} rows</strong>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">Regular VIEW (Always Fresh)</div>
          <strong style={{ fontSize: '1.15rem', fontFamily: 'var(--font-mono)' }}>{liveCount} rows</strong>
          <div style={{ fontSize: '0.75rem', marginTop: 2 }}>Re-runs query every time</div>
        </div>
        <div className={`lv-upsert-box ${matSnapshot !== liveCount ? 'warn' : 'ok'}`}>
          <div className="pg-data-stage-title">MATERIALIZED VIEW (Fast Cache)</div>
          <strong style={{ fontSize: '1.15rem', fontFamily: 'var(--font-mono)' }}>{matSnapshot} rows</strong>
          <div style={{ fontSize: '0.75rem', marginTop: 2 }}>
            {matSnapshot === liveCount ? 'Up to date — instant reads' : 'Stale until refreshed!'}
          </div>
        </div>
      </div>
    </div>
  );
}

/* 15. Full-Text Search Matcher */
const FTS_DISHES = [
  { dish: 'Spicy Grilled Noodles', tokens: "'grill':2 'noodl':3 'spici':1" },
  { dish: 'Roasted Garlic Pizza', tokens: "'garlic':2 'pizza':3 'roast':1" },
  { dish: 'Grilled Paneer Wrap', tokens: "'grill':1 'paneer':2 'wrap':3" },
];

export function FtsVisual() {
  const [term, setTerm] = useState<'grill' | 'pizza' | 'spicy'>('grill');
  const queryMap = {
    grill: 'grilled & noodles',
    pizza: 'garlic | pizza',
    spicy: 'spicy',
  };
  const matches = (dish: string) => {
    const d = dish.toLowerCase();
    if (term === 'grill') return d.includes('grill') && d.includes('noodle');
    if (term === 'pizza') return d.includes('garlic') || d.includes('pizza');
    return d.includes('spic');
  };
  return (
    <div className="lv-card" aria-label="Interactive PostgreSQL Full-Text Search">
      <div className="lv-head">
        <span className="lv-badge">
          <Search size={13} /> Interactive Full-Text Search · tsvector @@ tsquery
        </span>
      </div>
      <div className="lv-pill-row">
        {(['grill', 'pizza', 'spicy'] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={`pg-step-pill ${term === t ? 'active' : ''}`}
            onClick={() => setTerm(t)}
          >
            to_tsquery(&apos;{queryMap[t]}&apos;)
          </button>
        ))}
      </div>
      <div className="pg-table-scroll">
        <table className="pg-mini-table">
          <thead><tr><th>dish</th><th>tsvector (stemmed tokens)</th><th>match</th></tr></thead>
          <tbody>
            {FTS_DISHES.map((d) => {
              const ok = matches(d.dish);
              return (
                <tr key={d.dish} className={ok ? 'pg-row-winner' : 'pg-row-dropped'}>
                  <td>{d.dish}</td>
                  <td>{d.tokens}</td>
                  <td>{ok ? 'MATCH' : 'skip'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* 16. PL/pgSQL Flow */
export function PlpgsqlVisual() {
  const [step, setStep] = useState(0);
  const steps = [
    { name: 'DECLARE', sub: 'Variables', text: 'Create local variable v_balance NUMERIC := 0;' },
    { name: 'BEGIN', sub: 'Start logic', text: 'Fetch current ByteBite wallet balance with SELECT ... INTO.' },
    { name: 'IF / ELSE', sub: 'Decision', text: 'Check if v_balance >= order_total before charging.' },
    { name: 'EXCEPTION', sub: 'Safety net', text: 'Raise a clear error message if balance is too low (auto-rollback!).' },
  ];
  return (
    <div className="lv-card" aria-label="Interactive PL/pgSQL execution flow">
      <div className="lv-head">
        <span className="lv-badge">Interactive Flow · Inside a PL/pgSQL Function</span>
      </div>
      <div className="lv-flow">
        {steps.map((s, idx) => (
          <div key={s.name} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === step ? 'active' : idx < step ? 'done' : ''}`}
              onClick={() => setStep(idx)}
            >
              <strong>{s.name}</strong>
              <span>{s.sub}</span>
            </button>
            {idx < steps.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${idx < step ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={step}>
        <strong>{steps[step].name}:</strong> {steps[step].text}
      </div>
    </div>
  );
}

/* 17. Trigger Audit Log Firing */
export function TriggersVisual() {
  const [price, setPrice] = useState(14);
  const [logs, setLogs] = useState<{ oldP: number; newP: number }[]>([
    { oldP: 12, newP: 14 },
  ]);

  const bumpPrice = () => {
    const next = price + 2;
    setLogs((prev) => [{ oldP: price, newP: next }, ...prev].slice(0, 4));
    setPrice(next);
  };

  return (
    <div className="lv-card" aria-label="Interactive PostgreSQL trigger audit log">
      <div className="lv-head">
        <span className="lv-badge">
          <BellRing size={13} /> Interactive Trigger · Automatic Price Audit Log
        </span>
        <button type="button" className="pg-step-pill active" onClick={bumpPrice}>
          Update Pizza Price (${price} → ${price + 2})
        </button>
      </div>
      <div className="lv-upsert-grid">
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">1. menu_items (live)</div>
          <strong style={{ fontFamily: 'var(--font-mono)' }}>Margherita Pizza = ${price}.00</strong>
        </div>
        <div className="lv-upsert-box warn">
          <div className="pg-data-stage-title">2. AFTER UPDATE Trigger</div>
          <span style={{ fontSize: '0.82rem' }}>Fires automatically with <code>OLD</code> &amp; <code>NEW</code> rows!</span>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">3. price_audit_log ({logs.length})</div>
          {logs.map((l, i) => (
            <div key={`${l.oldP}-${l.newP}-${i}`} style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}>
              ${l.oldP} → ${l.newP}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
