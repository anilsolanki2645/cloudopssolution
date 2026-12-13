import { useState } from 'react';
import { ArrowRight, Cloud, GitCompare, Layers } from 'lucide-react';

/* 1. ByteBite Azure Lakehouse Pipeline */
const AZ_NODES = [
  { name: 'Ingestion', sub: 'Event Hubs / ADF', desc: 'Streams real-time ByteBite orders via Event Hubs and orchestrates batch SQL/API extracts via Azure Data Factory.' },
  { name: 'ADLS Gen2 (Bronze)', sub: 'Hierarchical Storage', desc: 'POSIX-ACL enabled data lake storing raw JSON/CSV organized cleanly by folders (`/raw/orders/dt=2026-12-13`).' },
  { name: 'Databricks / Spark', sub: 'Silver → Gold Delta', desc: 'Cleans, deduplicates, enforces Unity Catalog quality checks, and saves optimized Delta tables.' },
  { name: 'Synapse / Fabric', sub: 'Serverless SQL / DW', desc: 'Queries Parquet & Delta directly with T-SQL and Direct Lake semantic models — zero copying!' },
  { name: 'Power BI', sub: 'Executive Dashboards', desc: 'Serves fast live dashboards with row-level security for operations and restaurant partners.' },
];

export function AzureLakehouseVisual() {
  const [idx, setIdx] = useState(0);
  return (
    <div className="lv-card" aria-label="Interactive Azure Lakehouse Pipeline">
      <div className="lv-head">
        <span className="lv-badge">
          <Cloud size={13} /> Interactive Diagram · ByteBite Azure Lakehouse
        </span>
      </div>
      <div className="lv-flow">
        {AZ_NODES.map((n, i) => (
          <div key={n.name} className="lv-flow-item">
            <button
              type="button"
              className={`lv-node ${idx === i ? 'active' : i < idx ? 'done' : ''}`}
              onClick={() => setIdx(i)}
            >
              <strong>{i + 1}. {n.name}</strong>
              <span>{n.sub}</span>
            </button>
            {i < AZ_NODES.length - 1 && (
              <ArrowRight size={16} className={`lv-arrow ${i < idx ? 'lit' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lv-explain" key={idx}>
        <strong>{AZ_NODES[idx].name}:</strong> {AZ_NODES[idx].desc}
      </div>
    </div>
  );
}

/* 2. Azure vs AWS Service Mapping Switcher */
const AZ_VS_AWS = [
  { area: 'Object / Lake Storage', azure: 'ADLS Gen2 / Blob Storage', aws: 'Amazon S3' },
  { area: 'Data Orchestration / ETL', azure: 'Azure Data Factory (ADF)', aws: 'AWS Glue / Step Functions' },
  { area: 'Data Warehouse', azure: 'Synapse Dedicated SQL / Fabric DW', aws: 'Amazon Redshift' },
  { area: 'Real-Time Streaming', azure: 'Azure Event Hubs', aws: 'Amazon Kinesis / MSK' },
  { area: 'Serverless Compute', azure: 'Azure Functions', aws: 'AWS Lambda' },
  { area: 'Identity & Secrets', azure: 'Entra ID + Key Vault', aws: 'AWS IAM + KMS / Secrets Manager' },
  { area: 'Monitoring & Logs', azure: 'Azure Monitor + Log Analytics (KQL)', aws: 'Amazon CloudWatch + Logs Insights' },
];

export function AzureVsAwsVisual() {
  const [idx, setIdx] = useState(0);
  const r = AZ_VS_AWS[idx];
  return (
    <div className="lv-card" aria-label="Interactive Azure vs AWS service mapping">
      <div className="lv-head">
        <span className="lv-badge">
          <GitCompare size={13} /> Cloud Translator · Azure vs. AWS Services
        </span>
      </div>
      <div className="lv-pill-row">
        {AZ_VS_AWS.map((item, i) => (
          <button key={item.area} type="button" className={`pg-step-pill ${idx === i ? 'active' : ''}`} onClick={() => setIdx(i)}>
            {item.area}
          </button>
        ))}
      </div>
      <div className="lv-upsert-grid" key={r.area}>
        <div className="lv-upsert-box ok">
          <div className="pg-data-stage-title">Microsoft Azure</div>
          <code style={{ fontSize: '0.82rem' }}>{r.azure}</code>
        </div>
        <div className="lv-upsert-box warn">
          <div className="pg-data-stage-title">Amazon Web Services</div>
          <code style={{ fontSize: '0.82rem' }}>{r.aws}</code>
        </div>
        <div className="lv-upsert-box">
          <div className="pg-data-stage-title">Category</div>
          <strong style={{ fontSize: '0.86rem' }}>{r.area}</strong>
        </div>
      </div>
    </div>
  );
}

/* 3. Microsoft Fabric OneLake & Shortcuts */
export function AzureFabricVisual() {
  const [engine, setEngine] = useState<'lakehouse' | 'warehouse' | 'pbi'>('lakehouse');
  const info = {
    lakehouse: 'Spark Notebooks & Delta Lake write directly to OneLake in open Delta Parquet format — zero proprietary lock-in!',
    warehouse: 'Full T-SQL Data Warehouse engine reads the exact same Delta tables in OneLake alongside Lakehouse data.',
    pbi: 'Power BI **Direct Lake** loads Delta Parquet straight from OneLake into memory — Import speed with DirectQuery freshness!',
  }[engine];
  return (
    <div className="lv-card" aria-label="Interactive Microsoft Fabric OneLake diagram">
      <div className="lv-head">
        <span className="lv-badge">
          <Layers size={13} /> Interactive Diagram · OneLake ("OneDrive for Data")
        </span>
      </div>
      <div className="lv-pill-row">
        <button type="button" className={`pg-step-pill ${engine === 'lakehouse' ? 'active' : ''}`} onClick={() => setEngine('lakehouse')}>
          Fabric Lakehouse (Spark)
        </button>
        <button type="button" className={`pg-step-pill ${engine === 'warehouse' ? 'active' : ''}`} onClick={() => setEngine('warehouse')}>
          Fabric Warehouse (T-SQL)
        </button>
        <button type="button" className={`pg-step-pill ${engine === 'pbi' ? 'done' : ''}`} onClick={() => setEngine('pbi')}>
          Power BI (Direct Lake)
        </button>
      </div>
      <div className="lv-explain" key={engine}>
        <strong>1 Single Copy in OneLake (Delta Parquet):</strong> {info}
      </div>
    </div>
  );
}
