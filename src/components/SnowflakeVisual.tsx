import { useState } from 'react';
import { ArrowRight, Cloud, Copy, Zap } from 'lucide-react';

/* 1. Snowflake 3-Layer Decoupled Architecture */
const SF_LAYERS = [
  {
    name: 'Cloud Services Layer',
    sub: 'The "Brain"',
    desc: 'Handles authentication, RBAC security, SQL parsing, query optimization, metadata, and Result Cache — always on, managed by Snowflake.',
  },
  {
    name: 'Virtual Warehouses (Compute)',
    sub: 'The "Muscle"',
    desc: 'Independent MPP compute clusters (XS–6XL). Scale Analytics, ETL, and BI separately with zero contention — auto-suspend to pay $0 when idle!',
  },
  {
    name: 'Centralized Storage Layer',
    sub: 'Micro-Partitions',
    desc: 'Compressed, columnar micro-partitions (50–500 MB uncompressed) stored in cloud object storage (S3/Azure/GCS) — infinitely elastic and durable.',
  },
];

export function SnowflakeArchVisual() {
  const [idx, setIdx] = useState(0);
  return (
    <div className="lv-card" aria-label="Interactive Snowflake 3-layer architecture">
      <div className="lv-head">
        <span className="lv-badge">
          <Cloud size={13} /> Interactive Diagram · Snowflake 3-Layer Architecture
        </span>
      </div>
      <div className="lv-flow">
        {SF_LAYERS.map((l, i) => (
          <div key={l.name} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === i ? 'active' : i < idx ? 'done' : ''}`}
              onClick={() => setIdx(i)}
            >
              <strong>{i + 1}. {l.name}</strong>
              <span>{l.sub}</span>
            </button>
            {i < SF_LAYERS.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${i < idx ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={idx}>
        <strong>{SF_LAYERS[idx].name}:</strong> {SF_LAYERS[idx].desc}
      </div>
    </div>
  );
}

/* 2. Snowflake 3-Layer Cache Switcher */
export function SnowflakeCacheVisual() {
  const [hit, setHit] = useState<'result' | 'ssd' | 'storage'>('result');
  const info = {
    result: {
      title: '1. Result Cache (Cloud Services)',
      cost: '0 Warehouse Credits · ~50 ms',
      desc: 'Exact same query run within 24 hours with unchanged underlying data → served instantly even if the Virtual Warehouse is SUSPENDED!',
    },
    ssd: {
      title: '2. Local Disk / SSD Cache (Warehouse)',
      cost: 'Fast local NVMe read',
      desc: 'Different query reading the same micro-partitions while the warehouse stays running (resets when warehouse suspends!).',
    },
    storage: {
      title: '3. Remote Cloud Storage (Cold Scan)',
      cost: 'Slowest (reads S3/Azure/GCS)',
      desc: 'First time reading micro-partitions or after suspend — pruning skips irrelevant micro-partitions automatically.',
    },
  }[hit];
  return (
    <div className="lv-card" aria-label="Interactive Snowflake 3-layer cache">
      <div className="lv-head">
        <span className="lv-badge">
          <Zap size={13} /> Interactive Cache · Where Does Your Query Read From?
        </span>
        <span className="lv-inline-code">{info.cost}</span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${hit === 'result' ? 'done' : ''}`} onClick={() => setHit('result')}>
          Result Cache (24h)
        </button>
        <button type="button" className={`pg-step-pill ${hit === 'ssd' ? 'active' : ''}`} onClick={() => setHit('ssd')}>
          Local SSD Cache
        </button>
        <button type="button" className={`pg-step-pill ${hit === 'storage' ? 'active' : ''}`} onClick={() => setHit('storage')}>
          Remote Storage
        </button>
      </div>
      <div className="lv-explain" key={hit}>
        <strong>{info.title}:</strong> {info.desc}
      </div>
    </div>
  );
}

/* 3. Zero-Copy Cloning Visualizer */
export function SnowflakeZeroCopyVisual() {
  const [modified, setModified] = useState(false);
  return (
    <div className="lv-card" aria-label="Interactive Snowflake Zero-Copy Cloning">
      <div className="lv-head">
        <span className="lv-badge">
          <Copy size={13} /> Interactive Demo · Zero-Copy Cloning (1 sec · $0 Extra Storage)
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${!modified ? 'active' : ''}`} onClick={() => setModified(false)}>
          Right After CLONE (0 changes)
        </button>
        <button type="button" className={`pg-step-pill ${modified ? 'active' : ''}`} onClick={() => setModified(true)}>
          UPDATE 1 Row in DEV_ORDERS
        </button>
      </div>
      <div className="lv-upsert-grid" key={String(modified)}>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">PROD_ORDERS (1 TB)</div>
          <code style={{ fontSize: '0.8rem' }}>Points to: [MP1, MP2, MP3]</code>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">DEV_ORDERS (Clone)</div>
          <code style={{ fontSize: '0.8rem' }}>
            {modified ? 'Points to: [MP1, MP2, MP3_new]' : 'Points to: [MP1, MP2, MP3]'}
          </code>
        </div>
        <div className={`lv-upsert-box ${modified ? 'warn' : 'ok'}`}>
          <div className="pg-data-stage-title">Extra Storage Billed</div>
          <strong style={{ fontSize: '1.05rem', fontFamily: 'var(--font-mono)' }}>
            {modified ? 'Only MP3_new (~100 MB)!' : '0 Bytes ($0.00)!'}
          </strong>
        </div>
      </div>
    </div>
  );
}
