import { useState } from 'react';
import { ArrowRight, Cloud, HardDrive, ShieldCheck } from 'lucide-react';

/* 1. Serverless AWS Data Lakehouse Pipeline */
const PIPELINE_NODES = [
  { name: 'Ingestion', sub: 'Kinesis / Firehose / DMS', desc: 'Streams real-time ByteBite order events and replicates RDS changes continuously with zero server management.' },
  { name: 'S3 Raw Zone', sub: 'Bronze JSON / CSV', desc: 'Durable (11 9s) landing zone storing untouched source files partitioned by date (`dt=2026-12-13`).' },
  { name: 'Glue / EMR', sub: 'PySpark ETL', desc: 'Cleans, deduplicates, enforces schemas, and converts raw JSON into compressed columnar **Parquet**.' },
  { name: 'S3 Curated Zone', sub: 'Silver / Gold Parquet', desc: 'Cataloged in **Glue Data Catalog** and governed by **Lake Formation** row/column permissions.' },
  { name: 'Athena / Redshift', sub: 'SQL & QuickSight BI', desc: 'Instant serverless SQL over S3 via Athena/Spectrum and blazing dashboards in QuickSight!' },
];

export function AwsLakehouseVisual() {
  const [idx, setIdx] = useState(0);
  return (
    <div className="lv-card" aria-label="Interactive AWS Serverless Lakehouse">
      <div className="lv-head">
        <span className="lv-badge">
          <Cloud size={13} /> Interactive Diagram · AWS Serverless Data Lakehouse
        </span>
      </div>
      <div className="lv-flow">
        {PIPELINE_NODES.map((n, i) => (
          <div key={n.name} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === i ? 'active' : i < idx ? 'done' : ''}`}
              onClick={() => setIdx(i)}
            >
              <strong>{i + 1}. {n.name}</strong>
              <span>{n.sub}</span>
            </button>
            {i < PIPELINE_NODES.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${i < idx ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={idx}>
        <strong>{PIPELINE_NODES[idx].name}:</strong> {PIPELINE_NODES[idx].desc}
      </div>
    </div>
  );
}

/* 2. VPC Public vs Private Subnet Flow */
export function AwsVpcVisual() {
  const [mode, setMode] = useState<'inbound' | 'outbound'>('inbound');
  return (
    <div className="lv-card" aria-label="Interactive AWS VPC subnet routing">
      <div className="lv-head">
        <span className="lv-badge">
          <ShieldCheck size={13} /> Interactive Diagram · VPC Public vs. Private Subnet
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${mode === 'inbound' ? 'active' : ''}`} onClick={() => setMode('inbound')}>
          Customer Request (Inbound)
        </button>
        <button type="button" className={`pg-step-pill ${mode === 'outbound' ? 'done' : ''}`} onClick={() => setMode('outbound')}>
          Private EC2 Updates (Outbound)
        </button>
      </div>
      <div className="lv-explain" key={mode}>
        {mode === 'inbound' ? (
          <>
            <strong>Internet → Internet Gateway (IGW) → Public Subnet (ALB) → Private Subnet (EC2 / RDS).</strong>{' '}
            Your database and app servers stay safely hidden with <strong>NO public IP</strong>!
          </>
        ) : (
          <>
            <strong>Private Subnet (EC2) → NAT Gateway (in Public Subnet) → IGW → Internet.</strong>{' '}
            Allows downloading security patches while <strong>blocking all unsolicited inbound traffic</strong>!
          </>
        )}
      </div>
    </div>
  );
}

/* 3. S3 Storage Class Picker */
const S3_TIERS = [
  { key: 'std', name: 'S3 Standard', cost: 'Highest ($)', access: 'Milliseconds', best: 'Active dashboards, hot ETL staging, frequent reads.' },
  { key: 'it', name: 'Intelligent-Tiering', cost: 'Auto-Optimized', access: 'Milliseconds', best: 'Unknown/changing access patterns — zero retrieval fees!' },
  { key: 'ia', name: 'Standard-IA', cost: 'Lower ($$)', access: 'Milliseconds', best: 'Monthly reports, backups read rarely (30-day min).' },
  { key: 'glacier', name: 'Glacier Instant', cost: 'Very Low', access: 'Milliseconds', best: 'Compliance archives accessed once per quarter.' },
  { key: 'deep', name: 'Glacier Deep Archive', cost: 'Cheapest (~$1/TB)', access: '12–48 hours', best: '7-year legal/audit logs read almost never.' },
];

export function AwsS3TierVisual() {
  const [idx, setIdx] = useState(0);
  const t = S3_TIERS[idx];
  return (
    <div className="lv-card" aria-label="Interactive S3 storage class picker">
      <div className="lv-head">
        <span className="lv-badge">
          <HardDrive size={13} /> Interactive Picker · S3 Storage Classes
        </span>
        <span className="lv-inline-code">{t.access}</span>
      </div>
      <div className="lv-pill-row">
        {S3_TIERS.map((tier, i) => (
          <button key={tier.key} type="button" className={`pg-step-pill ${idx === i ? 'active' : ''}`} onClick={() => setIdx(i)}>
            {tier.name}
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid" key={t.key}>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Storage Cost</div>
          <strong>{t.cost}</strong>
        </div>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">Retrieval Time</div>
          <strong>{t.access}</strong>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Best Use Case</div>
          <span style={{ fontSize: '0.84rem' }}>{t.best}</span>
        </div>
      </div>
    </div>
  );
}
