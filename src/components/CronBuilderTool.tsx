import { useMemo, useState } from 'react';
import { Clock, Copy, Check } from 'lucide-react';

const CRON_PRESETS: { label: string; expr: string; note: string }[] = [
  { label: 'Every 5 minutes', expr: '*/5 * * * *', note: 'Great for streaming micro-batch healthchecks' },
  { label: 'Every hour (:00)', expr: '0 * * * *', note: 'Hourly Bronze -> Silver ETL' },
  { label: 'Daily at 02:00 UTC', expr: '0 2 * * *', note: 'Standard nightly warehouse dbt / Airflow build' },
  { label: 'Weekdays at 08:30', expr: '30 8 * * 1-5', note: 'Business-day BI executive report refresh' },
  { label: 'Every Monday at 00:00', expr: '0 0 * * 1', note: 'Weekly FinOps & orphan-volume cleanup' },
  { label: '1st of every month', expr: '0 0 1 * *', note: 'Monthly billing & audit snapshot' },
];

const WEEKDAYS: Record<string, string> = {
  '0': 'Sunday',
  '1': 'Monday',
  '2': 'Tuesday',
  '3': 'Wednesday',
  '4': 'Thursday',
  '5': 'Friday',
  '6': 'Saturday',
  '7': 'Sunday',
};

function describeField(val: string, unit: string): string {
  if (val === '*') return `every ${unit}`;
  if (val.startsWith('*/')) return `every ${val.slice(2)} ${unit}s`;
  if (unit === 'day of week' && val === '1-5') return 'Monday through Friday';
  if (unit === 'day of week' && WEEKDAYS[val]) return `on ${WEEKDAYS[val]}`;
  if (val.includes('-')) return `${unit}s ${val}`;
  if (val.includes(',')) return `${unit}s ${val}`;
  return `at ${unit} ${val}`;
}

export function CronBuilderTool() {
  const [expr, setExpr] = useState('0 2 * * *');
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => {
    const parts = expr.trim().split(/\s+/);
    if (parts.length !== 5) {
      return {
        valid: false,
        summary: 'Standard Cron requires exactly 5 space-separated fields: Minute Hour Day Month Weekday.',
        parts: [] as string[],
      };
    }
    const [min, hr, dom, mon, dow] = parts;
    const summary = `Runs ${describeField(min, 'minute')}, ${describeField(hr, 'hour')}, ${describeField(dom, 'day of month')}, ${describeField(mon, 'month')}, ${describeField(dow, 'day of week')} (UTC).`;
    return { valid: true, summary, parts };
  }, [expr]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(expr.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1.15rem' }}>
      <div className="pipeline-box">
        <span className="pillar-tag" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
          <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Airflow · Linux Cron · GitHub Actions · EventBridge
        </span>
        <h3 style={{ margin: '0.45rem 0 0.35rem', fontSize: '1.25rem' }}>
          Interactive Cron Expression Builder &amp; Explainer
        </h3>
        <p style={{ margin: '0 0 1rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Click a preset or edit any 5-field cron expression to translate it into plain English and copy it into Airflow, Linux `crontab`, or GitHub Actions.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1rem' }}>
          {CRON_PRESETS.map((p) => (
            <button
              key={p.expr}
              type="button"
              className="preset-chip"
              style={
                expr.trim() === p.expr
                  ? { background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }
                  : undefined
              }
              onClick={() => setExpr(p.expr)}
              title={p.note}
            >
              {p.label} (<code>{p.expr}</code>)
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', marginBottom: '0.9rem' }}>
          <input
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            aria-label="Cron Expression"
            style={{
              flex: '1 1 220px',
              minWidth: 0,
              padding: '0.65rem 0.85rem',
              borderRadius: 10,
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-subtle)',
              color: 'var(--text)',
              fontFamily: 'var(--font-mono)',
              fontSize: '1.05rem',
              fontWeight: 700,
            }}
          />
          <button type="button" className="btn-primary" onClick={handleCopy}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied!' : 'Copy Cron'}
          </button>
        </div>

        <div className={`callout ${parsed.valid ? 'callout-anatomy' : 'callout-watch-out'}`} style={{ marginBottom: '0.9rem' }}>
          <div className="callout-title">{parsed.valid ? 'Plain-English Schedule' : 'Invalid Format'}</div>
          <p style={{ margin: 0 }}>{parsed.summary}</p>
        </div>

        {parsed.valid && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(115px, 100%), 1fr))',
              gap: '0.5rem',
            }}
          >
            {['Minute (0-59)', 'Hour (0-23)', 'Day (1-31)', 'Month (1-12)', 'Weekday (0-6)'].map((lbl, idx) => (
              <div
                key={lbl}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '0.55rem',
                  background: 'var(--bg-subtle)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 800, color: 'var(--brand)' }}>
                  {parsed.parts[idx]}
                </div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{lbl}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
