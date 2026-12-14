import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Zap } from 'lucide-react';

type VisualTab = 'pipeline' | 'joins' | 'btree';
type JoinType = 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';

interface PipelineStep {
  id: string;
  clause: string;
  order: number;
  title: string;
  analogy: string;
  sqlLine: string;
  rowsKept: number;
  badge: string;
  detail: string;
}

const PIPELINE_STEPS: PipelineStep[] = [
  {
    id: 'from',
    clause: 'FROM',
    order: 1,
    title: 'Gather the rows',
    analogy: 'Open the filing cabinet drawer first — before filtering anything.',
    sqlLine: 'FROM orders',
    rowsKept: 6,
    badge: '6 raw rows',
    detail: 'PostgreSQL starts with FROM (not SELECT) so it knows which table and columns exist.',
  },
  {
    id: 'where',
    clause: 'WHERE',
    order: 2,
    title: 'Filter individual rows',
    analogy: 'Keep only receipts from paid orders and toss the rest aside.',
    sqlLine: "WHERE status = 'paid'",
    rowsKept: 4,
    badge: '4 paid rows',
    detail: 'Canceled and pending rows are dropped early so later steps do less work.',
  },
  {
    id: 'group',
    clause: 'GROUP BY',
    order: 3,
    title: 'Bundle rows into groups',
    analogy: 'Stack matching receipts into neat piles by city.',
    sqlLine: 'GROUP BY city',
    rowsKept: 2,
    badge: '2 city piles',
    detail: 'Rows sharing the same city are combined so aggregates like SUM() can run per pile.',
  },
  {
    id: 'having',
    clause: 'HAVING',
    order: 4,
    title: 'Filter the grouped piles',
    analogy: 'Keep only the city stacks whose total is over $100.',
    sqlLine: 'HAVING SUM(amount) > 100',
    rowsKept: 2,
    badge: '2 top cities',
    detail: 'WHERE filters rows before grouping; HAVING filters groups after aggregation.',
  },
  {
    id: 'select',
    clause: 'SELECT',
    order: 5,
    title: 'Pick & label the output columns',
    analogy: 'Copy only the final summary numbers onto your report sheet.',
    sqlLine: 'SELECT city, SUM(amount) AS revenue',
    rowsKept: 2,
    badge: '2 columns',
    detail: 'Column aliases created here (like revenue) do not exist yet during WHERE.',
  },
  {
    id: 'order',
    clause: 'ORDER BY',
    order: 6,
    title: 'Sort the final rows',
    analogy: 'Put the highest-earning city at the top of the report.',
    sqlLine: 'ORDER BY revenue DESC',
    rowsKept: 2,
    badge: 'Sorted desc',
    detail: 'Now that revenue is calculated, ORDER BY can sort using the alias.',
  },
  {
    id: 'limit',
    clause: 'LIMIT',
    order: 7,
    title: 'Trim to the top results',
    analogy: 'Tear off just the #1 winner from the top of the list.',
    sqlLine: 'LIMIT 1',
    rowsKept: 1,
    badge: '1 row returned',
    detail: 'PostgreSQL sends only the requested rows back to your app.',
  },
];

const SAMPLE_ORDERS = [
  { id: 101, city: 'Austin', status: 'paid', amount: 80 },
  { id: 102, city: 'Seattle', status: 'paid', amount: 140 },
  { id: 103, city: 'Austin', status: 'canceled', amount: 60 },
  { id: 104, city: 'Austin', status: 'paid', amount: 95 },
  { id: 105, city: 'Denver', status: 'pending', amount: 50 },
  { id: 106, city: 'Seattle', status: 'paid', amount: 75 },
];

const CUSTOMERS = [
  { id: 1, name: 'Maya' },
  { id: 2, name: 'Liam' },
  { id: 3, name: 'Noah' },
];

const ORDERS_JOIN = [
  { orderId: 'O-11', customerId: 1, total: '$45' },
  { orderId: 'O-12', customerId: 2, total: '$90' },
  { orderId: 'O-13', customerId: 9, total: '$30' },
];

interface JoinRow {
  customer: string;
  orderId: string;
  total: string;
  kind: 'matched' | 'left-only' | 'right-only';
}

function getJoinRows(type: JoinType): JoinRow[] {
  const rows: JoinRow[] = [];
  const matchedOrderIds = new Set<string>();

  for (const c of CUSTOMERS) {
    const match = ORDERS_JOIN.find((o) => o.customerId === c.id);
    if (match) {
      matchedOrderIds.add(match.orderId);
      rows.push({
        customer: c.name,
        orderId: match.orderId,
        total: match.total,
        kind: 'matched',
      });
    } else if (type === 'LEFT' || type === 'FULL') {
      rows.push({
        customer: c.name,
        orderId: 'NULL',
        total: 'NULL',
        kind: 'left-only',
      });
    }
  }

  if (type === 'RIGHT' || type === 'FULL') {
    for (const o of ORDERS_JOIN) {
      if (!matchedOrderIds.has(o.orderId)) {
        rows.push({
          customer: 'NULL',
          orderId: o.orderId,
          total: o.total,
          kind: 'right-only',
        });
      }
    }
  }

  return rows;
}

const JOIN_META: Record<JoinType, { label: string; desc: string; leftFill: boolean; midFill: boolean; rightFill: boolean }> = {
  INNER: {
    label: 'INNER JOIN',
    desc: 'Returns only rows where the customer ID matches in both tables.',
    leftFill: false,
    midFill: true,
    rightFill: false,
  },
  LEFT: {
    label: 'LEFT JOIN',
    desc: 'Keeps every customer from the left table; unmatched orders show NULL.',
    leftFill: true,
    midFill: true,
    rightFill: false,
  },
  RIGHT: {
    label: 'RIGHT JOIN',
    desc: 'Keeps every order from the right table; unmatched customers show NULL.',
    leftFill: false,
    midFill: true,
    rightFill: true,
  },
  FULL: {
    label: 'FULL OUTER JOIN',
    desc: 'Keeps every row from both tables, filling missing sides with NULL.',
    leftFill: true,
    midFill: true,
    rightFill: true,
  },
};

const SEQ_CELLS = [4, 12, 18, 25, 31, 37, 40, 42, 55, 63, 71, 88];
const TARGET_VAL = 42;
const TARGET_INDEX = 7;

export function PostgresVisuals({ onOpenDebugLab }: { onOpenDebugLab?: () => void }) {
  const [tab, setTab] = useState<VisualTab>('pipeline');

  // Pipeline state
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  // Join state
  const [joinType, setJoinType] = useState<JoinType>('INNER');

  // B-Tree race state
  const [racing, setRacing] = useState(false);
  const [seqCursor, setSeqCursor] = useState(-1);
  const [btreeHop, setBtreeHop] = useState(0); // 0=idle, 1=root, 2=branch, 3=leaf/found

  useEffect(() => {
    if (tab !== 'pipeline' || !playing) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % PIPELINE_STEPS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [tab, playing]);

  useEffect(() => {
    if (tab !== 'btree' || !racing) return;
    const seqTimer = window.setInterval(() => {
      setSeqCursor((prev) => {
        if (prev >= TARGET_INDEX) {
          window.clearInterval(seqTimer);
          return TARGET_INDEX;
        }
        return prev + 1;
      });
    }, 320);

    const btreeTimers = [
      window.setTimeout(() => setBtreeHop(1), 220),
      window.setTimeout(() => setBtreeHop(2), 620),
      window.setTimeout(() => setBtreeHop(3), 1020),
    ];

    const doneTimer = window.setTimeout(() => setRacing(false), 320 * (TARGET_INDEX + 2));

    return () => {
      window.clearInterval(seqTimer);
      btreeTimers.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(doneTimer);
    };
  }, [tab, racing]);

  const startRace = () => {
    setSeqCursor(-1);
    setBtreeHop(0);
    setRacing(true);
  };

  const activeStep = PIPELINE_STEPS[stepIdx];
  const joinMeta = JOIN_META[joinType];
  const joinRows = getJoinRows(joinType);

  return (
    <section className="pg-visual-section" aria-label="Interactive PostgreSQL Visuals">
      <div className="pg-visual-header">
        <span className="pg-visual-eyebrow">
          <Zap size={13} />
          Interactive Visual Learning
        </span>
        <h2>See How PostgreSQL Actually Works</h2>
        <p>
          Every lesson pairs plain-language analogies with animated HTML &amp; SVG diagrams you can step
          through at your own pace.
        </p>

        <div className="pg-visual-tabs" role="tablist" aria-label="Visual diagram selector">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pipeline'}
            className={`pg-visual-tab ${tab === 'pipeline' ? 'active' : ''}`}
            onClick={() => setTab('pipeline')}
          >
            1. Query Execution Order
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'joins'}
            className={`pg-visual-tab ${tab === 'joins' ? 'active' : ''}`}
            onClick={() => setTab('joins')}
          >
            2. SQL Joins Venn Lab
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'btree'}
            className={`pg-visual-tab ${tab === 'btree' ? 'active' : ''}`}
            onClick={() => {
              setTab('btree');
              if (btreeHop === 0 && !racing) startRace();
            }}
          >
            3. B-Tree vs. Full Scan
          </button>
        </div>
      </div>

      <div className="pg-visual-card">
        {tab === 'pipeline' && (
          <div className="pg-pipeline">
            <div className="pg-controls-row">
              <div className="pg-step-pills" role="group" aria-label="Execution steps">
                {PIPELINE_STEPS.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`pg-step-pill ${idx === stepIdx ? 'active' : idx < stepIdx ? 'done' : ''}`}
                    onClick={() => {
                      setPlaying(false);
                      setStepIdx(idx);
                    }}
                  >
                    <span className="pg-step-num">{s.order}</span>
                    {s.clause}
                  </button>
                ))}
              </div>
              <div className="pg-playback">
                <button
                  type="button"
                  className="pg-icon-btn"
                  aria-label="Previous step"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((prev) => (prev - 1 + PIPELINE_STEPS.length) % PIPELINE_STEPS.length);
                  }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="pg-icon-btn"
                  aria-label={playing ? 'Pause animation' : 'Play animation'}
                  onClick={() => setPlaying((p) => !p)}
                >
                  {playing ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <button
                  type="button"
                  className="pg-icon-btn"
                  aria-label="Next step"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((prev) => (prev + 1) % PIPELINE_STEPS.length);
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="pg-pipeline-grid">
              <div className="pg-pipeline-explain" key={activeStep.id}>
                <div className="pg-stage-meta">
                  <span className="pg-stage-badge">Step {activeStep.order} of 7</span>
                  <span className="pg-row-counter">{activeStep.badge}</span>
                </div>
                <h3>
                  {activeStep.clause}: {activeStep.title}
                </h3>
                <p className="pg-analogy">
                  <strong>Real-life analogy:</strong> {activeStep.analogy}
                </p>
                <p className="pg-detail">{activeStep.detail}</p>
                <pre className="pg-mini-sql">
                  <code>{activeStep.sqlLine}</code>
                </pre>
              </div>

              <div className="pg-data-stage" aria-live="polite">
                <div className="pg-data-stage-title">Live Data Snapshot</div>
                {stepIdx <= 1 && (
                  <div className="pg-table-scroll">
                    <table className="pg-mini-table">
                      <thead>
                        <tr>
                          <th>order_id</th>
                          <th>city</th>
                          <th>status</th>
                          <th>amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {SAMPLE_ORDERS.map((row) => {
                          const dropped = stepIdx === 1 && row.status !== 'paid';
                          return (
                            <tr key={row.id} className={dropped ? 'pg-row-dropped' : 'pg-row-active'}>
                              <td>{row.id}</td>
                              <td>{row.city}</td>
                              <td>
                                <span className={`pg-status ${row.status}`}>{row.status}</span>
                              </td>
                              <td>${row.amount}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {stepIdx >= 2 && stepIdx <= 4 && (
                  <div className="pg-group-cards">
                    <div className="pg-group-card">
                      <span className="pg-group-city">Seattle</span>
                      <span className="pg-group-val">$215</span>
                      <span className="pg-group-sub">2 paid orders ($140 + $75)</span>
                    </div>
                    <div className="pg-group-card">
                      <span className="pg-group-city">Austin</span>
                      <span className="pg-group-val">$175</span>
                      <span className="pg-group-sub">2 paid orders ($80 + $95)</span>
                    </div>
                  </div>
                )}

                {stepIdx === 5 && (
                  <div className="pg-table-scroll">
                    <table className="pg-mini-table">
                      <thead>
                        <tr>
                          <th>city</th>
                          <th>revenue ↓</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="pg-row-active">
                          <td>Seattle</td>
                          <td>$215</td>
                        </tr>
                        <tr className="pg-row-active">
                          <td>Austin</td>
                          <td>$175</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {stepIdx === 6 && (
                  <div className="pg-table-scroll">
                    <table className="pg-mini-table">
                      <thead>
                        <tr>
                          <th>city</th>
                          <th>revenue</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="pg-row-winner">
                          <td>Seattle</td>
                          <td>$215</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="pg-meter" aria-hidden="true">
              <div
                className="pg-meter-fill"
                style={{ width: `${((stepIdx + 1) / PIPELINE_STEPS.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        {tab === 'joins' && (
          <div className="pg-joins">
            <div className="pg-join-buttons" role="group" aria-label="Join type">
              {(['INNER', 'LEFT', 'RIGHT', 'FULL'] as JoinType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`pg-step-pill ${joinType === type ? 'active' : ''}`}
                  onClick={() => setJoinType(type)}
                >
                  {JOIN_META[type].label}
                </button>
              ))}
            </div>

            <div className="pg-join-grid">
              <div className="pg-venn-wrap">
                <svg
                  viewBox="0 0 320 190"
                  className="pg-venn-svg"
                  role="img"
                  aria-label={`${joinMeta.label} Venn diagram`}
                >
                  <defs>
                    <clipPath id="pg-clip-left">
                      <circle cx="122" cy="95" r="68" />
                    </clipPath>
                  </defs>
                  {/* Base outlines */}
                  <circle
                    cx="122"
                    cy="95"
                    r="68"
                    className={`pg-venn-circle ${joinMeta.leftFill ? 'filled' : ''}`}
                  />
                  <circle
                    cx="198"
                    cy="95"
                    r="68"
                    className={`pg-venn-circle right ${joinMeta.rightFill ? 'filled' : ''}`}
                  />
                  {/* Intersection fill */}
                  {joinMeta.midFill && (
                    <circle
                      cx="198"
                      cy="95"
                      r="68"
                      clipPath="url(#pg-clip-left)"
                      className="pg-venn-intersection"
                    />
                  )}
                  {/* Crisp strokes on top */}
                  <circle cx="122" cy="95" r="68" className="pg-venn-stroke" />
                  <circle cx="198" cy="95" r="68" className="pg-venn-stroke" />

                  <text x="92" y="92" textAnchor="middle" className="pg-venn-label">
                    customers
                  </text>
                  <text x="92" y="109" textAnchor="middle" className="pg-venn-sub">
                    (Left)
                  </text>
                  <text x="228" y="92" textAnchor="middle" className="pg-venn-label">
                    orders
                  </text>
                  <text x="228" y="109" textAnchor="middle" className="pg-venn-sub">
                    (Right)
                  </text>
                </svg>
                <p className="pg-detail" style={{ textAlign: 'center', margin: '0.5rem 0 0' }}>
                  {joinMeta.desc}
                </p>
              </div>

              <div className="pg-data-stage">
                <div className="pg-data-stage-title">
                  Resulting Rows ({joinRows.length} rows)
                </div>
                <div className="pg-table-scroll">
                  <table className="pg-mini-table">
                    <thead>
                      <tr>
                        <th>customer</th>
                        <th>order_id</th>
                        <th>total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {joinRows.map((r, i) => (
                        <tr
                          key={`${joinType}-${r.customer}-${r.orderId}-${i}`}
                          className="pg-row-fade-in"
                          style={{ animationDelay: `${i * 70}ms` }}
                        >
                          <td className={r.customer === 'NULL' ? 'pg-null-cell' : ''}>
                            {r.customer}
                          </td>
                          <td className={r.orderId === 'NULL' ? 'pg-null-cell' : ''}>
                            {r.orderId}
                          </td>
                          <td className={r.total === 'NULL' ? 'pg-null-cell' : ''}>
                            {r.total}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {onOpenDebugLab && (
                  <div style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ padding: '0.45rem 0.9rem', fontSize: '0.83rem' }}
                      onClick={onOpenDebugLab}
                    >
                      Try the LEFT JOIN Debug Lab
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'btree' && (
          <div className="pg-btree">
            <div className="pg-controls-row">
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                  Query: <code>WHERE order_id = {TARGET_VAL}</code>
                </h3>
                <p className="pg-detail" style={{ margin: '0.2rem 0 0' }}>
                  Compare reading rows one by one against jumping down a balanced B-Tree index.
                </p>
              </div>
              <button
                type="button"
                className="btn-primary pg-race-btn"
                onClick={startRace}
                disabled={racing}
              >
                <RotateCcw size={15} />
                {racing ? 'Scanning...' : 'Run Lookup Race'}
              </button>
            </div>

            <div className="pg-race-grid">
              <div className="pg-race-lane">
                <div className="pg-lane-head">
                  <strong>Sequential Scan</strong>
                  <span className="pg-lane-stat">
                    {seqCursor < 0 ? 0 : seqCursor + 1} rows checked
                  </span>
                </div>
                <div className="pg-seq-cells">
                  {SEQ_CELLS.map((val, idx) => {
                    const isFound = seqCursor >= TARGET_INDEX && idx === TARGET_INDEX;
                    const isCurrent = seqCursor === idx && !isFound;
                    const isVisited = seqCursor > idx && idx < TARGET_INDEX;
                    return (
                      <div
                        key={val}
                        className={`pg-cell ${isFound ? 'found' : isCurrent ? 'scanning' : isVisited ? 'visited' : ''}`}
                      >
                        {val}
                      </div>
                    );
                  })}
                </div>
                <p className="pg-lane-note">
                  {seqCursor >= TARGET_INDEX
                    ? `Found ${TARGET_VAL} after checking ${TARGET_INDEX + 1} rows.`
                    : 'Checks every row from the start until it hits a match.'}
                </p>
              </div>

              <div className="pg-race-lane">
                <div className="pg-lane-head">
                  <strong>B-Tree Index Scan</strong>
                  <span className="pg-lane-stat success">
                    {btreeHop} {btreeHop === 1 ? 'hop' : 'hops'}
                  </span>
                </div>
                <div className="pg-tree">
                  <div className="pg-tree-level">
                    <div className={`pg-tree-node ${btreeHop >= 1 ? 'active' : ''}`}>
                      Root: [30 | 60]
                    </div>
                  </div>
                  <div className="pg-tree-connector" aria-hidden="true" />
                  <div className="pg-tree-level">
                    <div className="pg-tree-node dim">4..29</div>
                    <div className={`pg-tree-node ${btreeHop >= 2 ? 'active' : ''}`}>
                      30..59
                    </div>
                    <div className="pg-tree-node dim">60..99</div>
                  </div>
                  <div className="pg-tree-connector" aria-hidden="true" />
                  <div className="pg-tree-level">
                    <div className="pg-tree-node dim">31, 37</div>
                    <div className={`pg-tree-node ${btreeHop >= 3 ? 'found' : ''}`}>
                      40, 42 ✓
                    </div>
                    <div className="pg-tree-node dim">55</div>
                  </div>
                </div>
                <p className="pg-lane-note">
                  {btreeHop >= 3
                    ? `Found ${TARGET_VAL} in just 3 hops — scales to millions of rows!`
                    : 'Splits the search range in half at every level.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
