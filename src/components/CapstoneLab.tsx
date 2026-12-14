import { useState } from 'react';
import { CheckCircle2, Play, RotateCcw, X } from 'lucide-react';

const SAMPLE_CSV = `order_id,customer,amount,status
101,Asha,84.50,paid
101,Asha,84.50,paid
102,Rohan,-12.00,invalid
103,Meera,84.50,paid`;

const EXPECTED_HEADER = 'order_id,customer,amount,status';

interface ReconcileReport {
  headerValid: boolean;
  rawRowCount: number;
  validOrders: { orderId: string; customer: string; amount: number }[];
  duplicateRows: string[];
  invalidRows: string[];
  totalAmount: number;
}

function reconcileSalesCsv(csvText: string): ReconcileReport {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {
      headerValid: false,
      rawRowCount: 0,
      validOrders: [],
      duplicateRows: [],
      invalidRows: [],
      totalAmount: 0,
    };
  }

  const headerValid = lines[0] === EXPECTED_HEADER;
  const dataLines = lines.slice(1);
  const seenIds = new Set<string>();
  const validOrders: { orderId: string; customer: string; amount: number }[] = [];
  const duplicateRows: string[] = [];
  const invalidRows: string[] = [];

  for (const line of dataLines) {
    const parts = line.split(',').map((p) => p.trim());
    if (parts.length !== 4) {
      invalidRows.push(`${line} (wrong column count)`);
      continue;
    }
    const [orderId, customer, rawAmt, status] = parts;
    const amount = Number(rawAmt);
    if (!orderId || !customer || Number.isNaN(amount) || amount <= 0 || status !== 'paid') {
      invalidRows.push(`${line} (amount <= 0 or status != paid)`);
      continue;
    }
    if (seenIds.has(orderId)) {
      duplicateRows.push(`${line} (duplicate order_id ${orderId})`);
      continue;
    }
    seenIds.add(orderId);
    validOrders.push({ orderId, customer, amount });
  }

  const totalAmount = validOrders.reduce((sum, o) => sum + o.amount, 0);

  return {
    headerValid,
    rawRowCount: dataLines.length,
    validOrders,
    duplicateRows,
    invalidRows,
    totalAmount,
  };
}

interface CapstoneLabProps {
  onClose?: () => void;
}

export function CapstoneLab({ onClose }: CapstoneLabProps) {
  const [csvInput, setCsvInput] = useState(SAMPLE_CSV);
  const [report, setReport] = useState<ReconcileReport | null>(() => reconcileSalesCsv(SAMPLE_CSV));

  const handleRun = () => {
    setReport(reconcileSalesCsv(csvInput));
  };

  const handleReset = () => {
    setCsvInput(SAMPLE_CSV);
    setReport(reconcileSalesCsv(SAMPLE_CSV));
  };

  return (
    <section
      className="rm-capstone-card"
      aria-labelledby="capstone-heading"
    >
      <div className="rm-capstone-head">
        <div>
          <span className="rm-badge-optional">Guided Local Capstone · Zero Cloud Account Required</span>
          <h2 id="capstone-heading" style={{ marginTop: '0.35rem', fontSize: '1.25rem' }}>
            Synthetic Sales CSV Reconciliation ($169 Target)
          </h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Validate the CSV header, quarantine 1 duplicate + 1 invalid row, and reconcile 4 raw rows into 2 valid paid orders totalling <strong>$169.00</strong>.
          </p>
        </div>
        {onClose && (
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close guided capstone">
            <X size={16} />
          </button>
        )}
      </div>

      <div className="rm-capstone-grid">
        <div>
          <label htmlFor="capstone-csv-input" className="rm-field-label">
            1. Synthetic Input (<code>orders_raw.csv</code>)
          </label>
          <textarea
            id="capstone-csv-input"
            className="rm-csv-textarea"
            rows={6}
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            spellCheck={false}
          />
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.55rem' }}>
            <button type="button" className="btn-primary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.84rem' }} onClick={handleRun}>
              <Play size={14} /> Run Local Reconciliation
            </button>
            <button type="button" className="btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.84rem' }} onClick={handleReset}>
              <RotateCcw size={14} /> Reset Sample CSV
            </button>
          </div>
          <p style={{ margin: '0.6rem 0 0', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            <em>Simulated Cloud Step:</em> In production, valid rows land in a Silver table (e.g. Snowflake/ADLS) while quarantined rows go to a dead-letter folder. Everything here runs 100% locally in your browser.
          </p>
        </div>

        <div>
          <div className="rm-field-label">2. Reconciliation Output &amp; Audit</div>
          {report && (
            <div className="rm-capstone-output">
              <div className="rm-reconcile-row">
                <span>Header Check (<code>{EXPECTED_HEADER}</code>)</span>
                <strong style={{ color: report.headerValid ? 'var(--success)' : 'var(--danger)' }}>
                  {report.headerValid ? 'PASS' : 'FAIL'}
                </strong>
              </div>
              <div className="rm-reconcile-row">
                <span>Raw Data Rows Read</span>
                <strong>{report.rawRowCount}</strong>
              </div>
              <div className="rm-reconcile-row">
                <span>Quarantined Duplicates</span>
                <strong>{report.duplicateRows.length}</strong>
              </div>
              <div className="rm-reconcile-row">
                <span>Quarantined Invalid Rows</span>
                <strong>{report.invalidRows.length}</strong>
              </div>
              <div className="rm-reconcile-row rm-reconcile-total">
                <span>Valid Orders Reconciled ({report.validOrders.length})</span>
                <strong style={{ color: 'var(--success)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <CheckCircle2 size={15} />
                  ${report.totalAmount.toFixed(2)}
                </strong>
              </div>

              {(report.duplicateRows.length > 0 || report.invalidRows.length > 0) && (
                <div style={{ marginTop: '0.6rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {report.duplicateRows.map((d, i) => (
                    <div key={`dup-${i}`}>Duplicate: <code>{d}</code></div>
                  ))}
                  {report.invalidRows.map((inv, i) => (
                    <div key={`inv-${i}`}>Invalid: <code>{inv}</code></div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
