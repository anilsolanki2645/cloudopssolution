import { useState } from 'react';
import { ArrowRight, CheckCircle2, GitBranch, Layers, ShieldAlert, Zap } from 'lucide-react';

/* 1. ANSI-SPARC 3-Schema Architecture */
export function ThreeSchemaVisual() {
  const [layer, setLayer] = useState(0);
  const layers = [
    {
      name: 'External (View) Level',
      who: 'Customers, Drivers, Analysts',
      desc: 'Each user sees only their tailored view (e.g., drivers see delivery address, analysts see anonymized totals).',
    },
    {
      name: 'Conceptual (Logical) Level',
      who: 'Database Designers & Developers',
      desc: 'The full logical schema of all tables, keys, relationships, and constraints — hides how bytes sit on disk.',
    },
    {
      name: 'Internal (Physical) Level',
      who: 'DBMS Storage Engine & DBAs',
      desc: 'Exact 8 KB pages, B+ Trees, compression, and disk files — can change without breaking SQL queries!',
    },
  ];
  return (
    <div className="lv-card" aria-label="Interactive 3-Schema architecture">
      <div className="lv-head">
        <span className="lv-badge">
          <Layers size={13} /> Interactive Diagram · ANSI-SPARC 3-Schema Architecture
        </span>
      </div>
      <div className="lv-flow">
        {layers.map((l, idx) => (
          <div key={l.name} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === layer ? 'active' : idx < layer ? 'done' : ''}`}
              onClick={() => setLayer(idx)}
            >
              <strong>{idx + 1}. {l.name}</strong>
              <span>{l.who}</span>
            </button>
            {idx < layers.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${idx < layer ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={layer}>
        <strong>{layers[layer].name}:</strong> {layers[layer].desc}
      </div>
    </div>
  );
}

/* 2. B+ Tree Search & Leaf Linked List */
export function BPlusTreeVisual() {
  const [target, setTarget] = useState<12 | 42 | 75>(42);
  const path = target === 12 ? ['left', 'leaf1'] : target === 42 ? ['mid', 'leaf2'] : ['right', 'leaf3'];
  return (
    <div className="lv-card" aria-label="Interactive B+ Tree lookup">
      <div className="lv-head">
        <span className="lv-badge">
          <GitBranch size={13} /> Interactive B+ Tree · Keys in Internal, Data Only in Leaves
        </span>
      </div>
      <div className="lv-pill-row">
        {([12, 42, 75] as const).map((k) => (
          <button key={k} type="button" className={`pg-step-pill ${target === k ? 'active' : ''}`} onClick={() => setTarget(k)}>
            Search key = {k}
          </button>
        ))}
      </div>
      <div className="pg-tree">
        <div className="pg-tree-level">
          <div className="pg-tree-node active">Root: [30 | 60]</div>
        </div>
        <div className="pg-tree-connector" aria-hidden="true" />
        <div className="pg-tree-level">
          <div className={`pg-tree-node ${path[0] === 'left' ? 'active' : 'dim'}`}>[10 | 20]</div>
          <div className={`pg-tree-node ${path[0] === 'mid' ? 'active' : 'dim'}`}>[35 | 50]</div>
          <div className={`pg-tree-node ${path[0] === 'right' ? 'active' : 'dim'}`}>[70 | 85]</div>
        </div>
        <div className="pg-tree-connector" aria-hidden="true" />
        <div className="pg-tree-level">
          <div className={`pg-tree-node ${path[1] === 'leaf1' ? 'found' : 'dim'}`}>Leaf: 12, 18 →</div>
          <div className={`pg-tree-node ${path[1] === 'leaf2' ? 'found' : 'dim'}`}>Leaf: 38, 42 →</div>
          <div className={`pg-tree-node ${path[1] === 'leaf3' ? 'found' : 'dim'}`}>Leaf: 75, 88</div>
        </div>
      </div>
      <div className="lv-explain">
        Arrows (`→`) link leaf pages together so range scans (`BETWEEN 12 AND 75`) zip sideways without climbing back up the tree!
      </div>
    </div>
  );
}

/* 3. Join Algorithms Comparison */
export function JoinAlgoVisual() {
  const [algo, setAlgo] = useState<'nl' | 'hash' | 'merge'>('hash');
  const info = {
    nl: {
      title: 'Nested Loop Join',
      cost: 'O(N × M) without index',
      best: 'Tiny tables OR outer table small + indexed inner lookup.',
      analogy: 'Checking every item on your grocery list by walking the entire store aisle-by-aisle each time.',
    },
    hash: {
      title: 'Hash Join',
      cost: 'O(N + M)',
      best: 'Large unsorted tables joined on equality (`=`).',
      analogy: 'Sorting the smaller card deck into labeled buckets first, then dropping matching cards straight in.',
    },
    merge: {
      title: 'Sort-Merge Join',
      cost: 'O(N log N + M log M) — or O(N + M) if pre-sorted',
      best: 'Inputs already sorted (e.g., by B+ Tree index) or huge joins.',
      analogy: 'Zipping two alphabetized class rosters together from A to Z in one single pass.',
    },
  }[algo];

  return (
    <div className="lv-card" aria-label="Interactive join algorithm selector">
      <div className="lv-head">
        <span className="lv-badge">
          <Zap size={13} /> Interactive Algorithm · DBMS Join Strategies
        </span>
        <span className="lv-inline-code">{info.cost}</span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${algo === 'nl' ? 'active' : ''}`} onClick={() => setAlgo('nl')}>Nested Loop</button>
        <button type="button" className={`pg-step-pill ${algo === 'hash' ? 'active' : ''}`} onClick={() => setAlgo('hash')}>Hash Join</button>
        <button type="button" className={`pg-step-pill ${algo === 'merge' ? 'active' : ''}`} onClick={() => setAlgo('merge')}>Sort-Merge</button>
      </div>
      <div className="lv-upsert-grid" key={algo}>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Algorithm</div>
          <strong>{info.title}</strong>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">Best When</div>
          <span style={{ fontSize: '0.84rem' }}>{info.best}</span>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Real-Life Analogy</div>
          <span style={{ fontSize: '0.84rem' }}>{info.analogy}</span>
        </div>
      </div>
    </div>
  );
}

/* 4. Conflict Serializability Precedence Graph */
export function PrecedenceVisual() {
  const [cyclic, setCyclic] = useState(false);
  return (
    <div className="lv-card" aria-label="Interactive precedence graph">
      <div className="lv-head">
        <span className="lv-badge">
          <GitBranch size={13} /> Interactive Algorithm · Precedence Graph Check
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${!cyclic ? 'active' : ''}`} onClick={() => setCyclic(false)}>
          Schedule A (No Cycle)
        </button>
        <button type="button" className={`pg-step-pill ${cyclic ? 'active' : ''}`} onClick={() => setCyclic(true)}>
          Schedule B (Has Cycle)
        </button>
      </div>
      <div className="lv-upsert-grid">
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Conflict Edges</div>
          <code style={{ fontSize: '0.84rem' }}>
            {cyclic ? 'T1 → T2  AND  T2 → T1 (CYCLE!)' : 'T1 → T2 → T3 (Acyclic DAG)'}
          </code>
        </div>
        <div className={`lv-upsert-box ${cyclic ? 'warn' : 'ok'}`}>
          <div className="pg-data-stage-title">Verdict</div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', fontWeight: 700 }}>
            {cyclic ? <ShieldAlert size={15} color="var(--danger)" /> : <CheckCircle2 size={15} color="var(--success)" />}
            {cyclic ? 'NOT Conflict Serializable' : 'Conflict Serializable!'}
          </span>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Equivalent Serial Order</div>
          <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
            {cyclic ? 'None (Unsafe interleaving)' : 'T1, then T2, then T3'}
          </strong>
        </div>
      </div>
    </div>
  );
}

/* 5. ARIES 3-Phase Recovery */
export function AriesVisual() {
  const [phase, setPhase] = useState(0);
  const phases = [
    {
      name: '1. Analysis Phase',
      desc: 'Scans WAL forward from the last checkpoint to find which pages were dirty in RAM and which transactions were still uncommitted at crash time.',
    },
    {
      name: '2. Redo Phase',
      desc: 'Replays ALL logged changes forward (“repeating history”) so the database matches the exact moment right before the crash.',
    },
    {
      name: '3. Undo Phase',
      desc: 'Walks WAL backward rolling back ONLY the uncommitted loser transactions — leaving all committed data 100% intact!',
    },
  ];
  return (
    <div className="lv-card" aria-label="Interactive ARIES 3-phase crash recovery">
      <div className="lv-head">
        <span className="lv-badge">Interactive Algorithm · ARIES Crash Recovery</span>
      </div>
      <div className="lv-flow">
        {phases.map((p, i) => (
          <div key={p.name} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${i === phase ? 'active' : i < phase ? 'done' : ''}`}
              onClick={() => setPhase(i)}
            >
              <strong>{p.name}</strong>
              <span>Step {i + 1} of 3</span>
            </button>
            {i < phases.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${i < phase ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={phase}>
        <strong>{phases[phase].name}:</strong> {phases[phase].desc}
      </div>
    </div>
  );
}

/* 6. CAP Theorem Picker */
export function CapVisual() {
  const [pair, setPair] = useState<'CP' | 'AP' | 'CA'>('CP');
  const map = {
    CP: {
      title: 'CP (Consistency + Partition Tolerance)',
      dbs: 'PostgreSQL (sync), MongoDB (default), ZooKeeper, etcd',
      tradeoff: 'During a network split, refuses stale writes/reads to keep data 100% consistent.',
    },
    AP: {
      title: 'AP (Availability + Partition Tolerance)',
      dbs: 'Apache Cassandra, DynamoDB, CouchDB',
      tradeoff: 'Always responds even during network splits — data becomes eventually consistent later.',
    },
    CA: {
      title: 'CA (Consistency + Availability — No Partition)',
      dbs: 'Single-node PostgreSQL / MySQL',
      tradeoff: 'Works only on one node/non-partitioned network; distributed networks always face partitions (P).',
    },
  }[pair];
  return (
    <div className="lv-card" aria-label="Interactive CAP theorem selector">
      <div className="lv-head">
        <span className="lv-badge">Interactive Theorem · CAP Tradeoffs</span>
      </div>
      <div className="lv-pill-row">
        {(['CP', 'AP', 'CA'] as const).map((p) => (
          <button key={p} type="button" className={`pg-step-pill ${pair === p ? 'active' : ''}`} onClick={() => setPair(p)}>
            {p}
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid" key={pair}>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">Choice</div>
          <strong style={{ fontSize: '0.86rem' }}>{map.title}</strong>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Real Databases</div>
          <span style={{ fontSize: '0.84rem' }}>{map.dbs}</span>
        </div>
        <div className="lv-upsert-box warn">
          <div className="pg-data-stage-title">Tradeoff</div>
          <span style={{ fontSize: '0.84rem' }}>{map.tradeoff}</span>
        </div>
      </div>
    </div>
  );
}
