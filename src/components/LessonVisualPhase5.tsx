import { useState } from 'react';
import { Layers, Split } from 'lucide-react';

/* 23. Database Normalization Stepper (0NF -> 1NF -> 2NF -> 3NF) */
const NORM_STEPS = [
  {
    label: 'Messy Sheet',
    tables: ['orders_flat (order_id, customer, phone, dishes="Pizza,Ramen", city, city_tax)'],
    note: 'Repeating dish lists, duplicated customer phone numbers, and repeated city tax rates — every update risks mistakes.',
  },
  {
    label: '1NF (Atomic)',
    tables: ['orders_1nf (order_id, customer, phone, dish, city, city_tax)'],
    note: 'One value per cell! No comma-separated dish lists like "Pizza,Ramen" inside a single column.',
  },
  {
    label: '2NF (No Partial Deps)',
    tables: [
      'orders (order_id, customer, phone, city, city_tax)',
      'order_items (order_id, item_id, qty)',
    ],
    note: 'Every column depends on the WHOLE primary key — order details stay in orders, line items move to order_items.',
  },
  {
    label: '3NF (Clean!)',
    tables: [
      'customers (customer_id, name, phone)',
      'cities (city_id, city_name, tax_rate)',
      'orders (order_id, customer_id, city_id)',
      'order_items (order_id, item_id, qty)',
    ],
    note: 'Zero transitive dependencies! Changing a phone number or tax rate updates exactly ONE row.',
  },
];

export function NormalizationVisual() {
  const [step, setStep] = useState(0);
  const s = NORM_STEPS[step];
  return (
    <div className="lv-card" aria-label="Interactive normalization stepper">
      <div className="lv-head">
        <span className="lv-badge">
          <Split size={13} /> Interactive Normalization · 1NF → 2NF → 3NF
        </span>
      </div>
      <div className="lv-pill-row">
        {NORM_STEPS.map((item, i) => (
          <button
            key={item.label}
            type="button"
            className={`pg-step-pill ${step === i ? 'active' : i < step ? 'done' : ''}`}
            onClick={() => setStep(i)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="lv-upsert-box ok" key={step} style={{ marginBottom: '0.65rem' }}>
        <div className="pg-data-stage-title">Tables at {s.label}</div>
        {s.tables.map((t) => (
          <div key={t} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', marginBottom: 4 }}>
            • {t}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={`n-${step}`}>{s.note}</div>
    </div>
  );
}

/* 24. Table Partitioning & Pruning */
export function PartitioningVisual() {
  const [month, setMonth] = useState<'2026-10' | '2026-11' | '2026-12'>('2026-12');
  const parts = [
    { key: '2026-09', label: 'orders_2026_09' },
    { key: '2026-10', label: 'orders_2026_10' },
    { key: '2026-11', label: 'orders_2026_11' },
    { key: '2026-12', label: 'orders_2026_12' },
  ];
  return (
    <div className="lv-card" aria-label="Interactive partition pruning diagram">
      <div className="lv-head">
        <span className="lv-badge">
          <Layers size={13} /> Interactive Partition Pruning · Scan Only 1 Month
        </span>
      </div>
      <div className="lv-pill-row">
        {(['2026-10', '2026-11', '2026-12'] as const).map((m) => (
          <button
            key={m}
            type="button"
            className={`pg-step-pill ${month === m ? 'active' : ''}`}
            onClick={() => setMonth(m)}
          >
            WHERE order_month = &apos;{m}&apos;
          </button>
        ))}
      </div>
      <div className="pg-seq-cells" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        {parts.map((p) => {
          const hit = p.key === month;
          return (
            <div key={p.key} className={`pg-cell ${hit ? 'found' : 'visited'}`}>
              <div style={{ fontSize: '0.72rem' }}>{p.label}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700 }}>{hit ? 'SCANNED' : 'PRUNED'}</div>
            </div>
          );
        })}
      </div>
      <div className="lv-explain">
        PostgreSQL completely skips the other 3 partitions — reading 75% less data automatically!
      </div>
    </div>
  );
}
