import { useState } from 'react';
import { ArrowRight, Copy, Cpu, Layers } from 'lucide-react';

/* 1. Mutable vs Immutable References */
export function PyMutabilityVisual() {
  const [mode, setMode] = useState<'alias' | 'copy'>('alias');
  return (
    <div className="lv-card" aria-label="Interactive Python mutability and aliasing visual">
      <div className="lv-head">
        <span className="lv-badge">
          <Copy size={13} /> Interactive Memory · Aliasing vs. Copy
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${mode === 'alias' ? 'active' : ''}`} onClick={() => setMode('alias')}>
          cart_b = cart_a  (Same List!)
        </button>
        <button type="button" className={`pg-step-pill ${mode === 'copy' ? 'done' : ''}`} onClick={() => setMode('copy')}>
          cart_b = cart_a.copy()  (New List!)
        </button>
      </div>
      <pre className="pg-mini-sql" style={{ marginBottom: '0.65rem' }}>
        <code>
          {mode === 'alias'
            ? `cart_a = ["pizza"]\ncart_b = cart_a          # Both point to SAME list in RAM!\ncart_b.append("ramen")\nprint(cart_a)  # -> ["pizza", "ramen"]  (SURPRISE!)`
            : `cart_a = ["pizza"]\ncart_b = cart_a.copy()   # Creates independent copy!\ncart_b.append("ramen")\nprint(cart_a)  # -> ["pizza"]  (UNTOUCHED!)`}
        </code>
      </pre>
      <div className="lv-explain" key={mode}>
        {mode === 'alias'
          ? 'Assignment (`=`) in Python never copies a list — it only creates a second label pointing to the exact same object in memory!'
          : '`.copy()` (or `copy.deepcopy()` for nested lists/dicts) allocates a separate object so editing `cart_b` leaves `cart_a` safe.'}
      </div>
    </div>
  );
}

/* 2. LEGB Scope Lookup Ladder */
const LEGB_LEVELS = [
  { key: 'L', name: 'Local', ex: 'Inside the current function', desc: 'Python checks variables created right inside the function first.' },
  { key: 'E', name: 'Enclosing', ex: 'Outer nested function (closure)', desc: 'If not found locally, Python checks any outer function wrapping it.' },
  { key: 'G', name: 'Global', ex: 'Top-level module variable', desc: 'Next, Python looks at module-level constants and variables.' },
  { key: 'B', name: 'Built-in', ex: 'len(), print(), sum(), range()', desc: 'Finally, Python checks built-in names — stop shadowing them (never name a variable `list` or `id`)!' },
];

export function PyLegbVisual() {
  const [idx, setIdx] = useState(0);
  return (
    <div className="lv-card" aria-label="Interactive Python LEGB scope lookup">
      <div className="lv-head">
        <span className="lv-badge">
          <Layers size={13} /> Interactive Ladder · Python LEGB Scope Rule
        </span>
      </div>
      <div className="lv-flow">
        {LEGB_LEVELS.map((l, i) => (
          <div key={l.key} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === i ? 'active' : i < idx ? 'done' : ''}`}
              onClick={() => setIdx(i)}
            >
              <strong>{l.key} · {l.name}</strong>
              <span>{l.ex}</span>
            </button>
            {i < LEGB_LEVELS.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${i < idx ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={idx}>
        <strong>{LEGB_LEVELS[idx].name}:</strong> {LEGB_LEVELS[idx].desc}
      </div>
    </div>
  );
}

/* 3. Concurrency Picker (Asyncio vs Threading vs Multiprocessing) */
export function PyConcurrencyVisual() {
  const [pick, setPick] = useState<'async' | 'thread' | 'proc'>('async');
  const info = {
    async: {
      title: 'asyncio (async / await)',
      best: '1,000+ concurrent network/API/DB calls (I/O-bound)',
      gil: 'Single thread event loop — zero lock bugs!',
      note: 'Pauses during `await` so other requests run immediately.',
    },
    thread: {
      title: 'threading (ThreadPoolExecutor)',
      best: 'Blocking I/O libraries (file reads, older SDKs)',
      gil: 'Shares 1 process; GIL blocks parallel CPU math.',
      note: 'Simple drop-in wrapper for blocking I/O functions.',
    },
    proc: {
      title: 'multiprocessing (ProcessPoolExecutor)',
      best: 'Heavy CPU math, image/video processing, ML loops (CPU-bound)',
      gil: 'Separate OS processes — bypasses GIL completely!',
      note: 'Higher RAM overhead, true multi-core parallelism.',
    },
  }[pick];
  return (
    <div className="lv-card" aria-label="Interactive Python concurrency picker">
      <div className="lv-head">
        <span className="lv-badge">
          <Cpu size={13} /> Interactive Picker · Async vs. Threads vs. Processes
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${pick === 'async' ? 'active' : ''}`} onClick={() => setPick('async')}>asyncio</button>
        <button type="button" className={`pg-step-pill ${pick === 'thread' ? 'active' : ''}`} onClick={() => setPick('thread')}>threading</button>
        <button type="button" className={`pg-step-pill ${pick === 'proc' ? 'active' : ''}`} onClick={() => setPick('proc')}>multiprocessing</button>
      </div>
      <div className="lv-upsert-grid" key={pick}>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">Best For</div>
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{info.best}</span>
        </div>
        <div className="lv-upsert-box warn">
          <div className="pg-data-stage-title">GIL Behavior</div>
          <span style={{ fontSize: '0.84rem' }}>{info.gil}</span>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Key Note</div>
          <span style={{ fontSize: '0.84rem' }}>{info.note}</span>
        </div>
      </div>
    </div>
  );
}
