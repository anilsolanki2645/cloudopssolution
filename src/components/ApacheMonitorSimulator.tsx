import { useState } from 'react';
import { Activity, BookOpen, CheckCircle2, Play, RefreshCw } from 'lucide-react';

type ServiceState = 'ACTIVE' | 'STOPPED' | 'MISSING';
type AlarmState = 'OK' | 'ALARM';

interface ApacheMonitorSimulatorProps {
  onSolved: (id: string) => void;
  solvedIds: Record<string, boolean>;
  onOpenCaseStudy?: () => void;
}

export function ApacheMonitorSimulator({
  onSolved,
  solvedIds,
  onOpenCaseStudy,
}: ApacheMonitorSimulatorProps) {
  const [service, setService] = useState<ServiceState>('ACTIVE');
  const [alarm, setAlarm] = useState<AlarmState>('OK');
  const [history, setHistory] = useState<(number | null)[]>([1, 1, 1, 1, 1, 1]);
  const [notice, setNotice] = useState(
    'Apache2 is running. Click "Stop Apache2" or "Lose Telemetry", then advance 2 minutes to see the 2-of-2 CloudWatch Alarm trigger!'
  );
  const [sawAlarm, setSawAlarm] = useState(false);

  const handleTick = () => {
    const sample = service === 'ACTIVE' ? 1 : service === 'STOPPED' ? 0 : null;
    const nextHistory = [...history, sample].slice(-10);
    const nextAlarm: AlarmState = nextHistory.slice(-2).every((v) => v !== 1) ? 'ALARM' : 'OK';

    setHistory(nextHistory);
    setAlarm(nextAlarm);

    if (nextAlarm === 'ALARM') {
      setSawAlarm(true);
    }
    if (sawAlarm && alarm === 'ALARM' && nextAlarm === 'OK') {
      onSolved('ep001-apache2-cloudwatch');
      setNotice('SNS Notification: ALARM -> OK (Recovered! +25 XP earned)');
      return;
    }

    if (nextAlarm !== alarm) {
      setNotice(`Simulated SNS Email Triggered: ${alarm} -> ${nextAlarm}`);
    } else {
      setNotice('1-minute CloudWatch sample recorded. No alarm state transition yet.');
    }
  };

  const handleReset = () => {
    setService('ACTIVE');
    setAlarm('OK');
    setHistory([1, 1, 1, 1, 1, 1]);
    setNotice('Simulation reset to healthy baseline (ServiceUp=1, Alarm=OK).');
  };

  const latestVal = history[history.length - 1];
  const done = Boolean(solvedIds['ep001-apache2-cloudwatch']);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1.15rem' }}>
      <div className="pipeline-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <span className="pillar-tag" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
            <Activity size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Real-World Case Study · Episode 001
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {done && (
              <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.84rem' }}>
                ✓ Outage &amp; Recovery Verified (+25 XP)
              </span>
            )}
            {onOpenCaseStudy && (
              <button type="button" className="preset-chip" onClick={onOpenCaseStudy}>
                <BookOpen size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Read Full Ep. 001 Guide
              </button>
            )}
          </div>
        </div>

        <h3 style={{ margin: '0.25rem 0 0.35rem', fontSize: '1.25rem' }}>
          Automated Apache2 Monitoring: CloudWatch 2-of-2 &amp; SNS Simulator
        </h3>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Simulate stopping Apache2 or losing cron telemetry on EC2, advance 1-minute periods, and watch CloudWatch{' '}
          <code>ServiceUp</code> (`1`/`0`/`Missing`) trigger SNS <code>ALARM</code> and <code>OK</code> emails.
        </p>
      </div>

      {/* Live State Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))',
          gap: '0.8rem',
        }}
      >
        <div className="pipeline-box" style={{ padding: '0.9rem 1rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
            APACHE2 SERVICE
          </div>
          <div
            style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              marginTop: 4,
              color: service === 'ACTIVE' ? 'var(--success)' : 'var(--warning)',
            }}
          >
            {service === 'MISSING' ? 'UNKNOWN' : service}
          </div>
        </div>

        <div className="pipeline-box" style={{ padding: '0.9rem 1rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
            CLOUDWATCH METRIC (ServiceUp)
          </div>
          <div
            style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              marginTop: 4,
              color: latestVal === 1 ? 'var(--success)' : 'var(--warning)',
            }}
          >
            {latestVal === null ? '— (Missing)' : latestVal}
          </div>
        </div>

        <div className="pipeline-box" style={{ padding: '0.9rem 1rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
            CLOUDWATCH ALARM (2 of 2)
          </div>
          <div
            style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              marginTop: 4,
              color: alarm === 'OK' ? 'var(--success)' : 'var(--danger)',
            }}
          >
            {alarm}
          </div>
        </div>
      </div>

      {/* Step Chart + Controls */}
      <div className="pipeline-box">
        <div style={{ width: '100%', overflow: 'hidden', borderRadius: 12, background: '#07101d', padding: '0.5rem' }}>
          <svg viewBox="0 0 800 170" style={{ width: '100%', height: 'auto', display: 'block' }} aria-label="Simulated CloudWatch ServiceUp metric graph">
            <line x1="50" x2="770" y1="35" y2="35" stroke="#40556c" strokeDasharray="6 6" />
            <line x1="50" x2="770" y1="130" y2="130" stroke="#40556c" strokeDasharray="6 6" />
            <text x="22" y="42" fill="#a8bfd6" fontSize="18">1</text>
            <text x="22" y="137" fill="#a8bfd6" fontSize="18">0</text>
            {history.map((v, i) => {
              const x = 60 + (i * 700) / Math.max(1, history.length - 1);
              const prev = i > 0 ? history[i - 1] : null;
              const y = v === 1 ? 35 : 130;
              const prevX = 60 + ((i - 1) * 700) / Math.max(1, history.length - 1);
              const prevY = prev === 1 ? 35 : 130;
              if (v === null) {
                return (
                  <text key={i} x={x} y="87" textAnchor="middle" fill="#ffb963" fontSize="22">
                    ×
                  </text>
                );
              }
              return (
                <g key={i}>
                  {i > 0 && prev !== null && (
                    <path d={`M${prevX} ${prevY} H${x} V${y}`} fill="none" stroke="#5dd9ee" strokeWidth="3" />
                  )}
                  <circle cx={x} cy={y} r="7" fill={v === 1 ? '#7ce7b2' : '#ff8585'} />
                </g>
              );
            })}
          </svg>
        </div>

        <div className="callout callout-brain-tip" style={{ marginTop: '0.9rem', marginBottom: '0.9rem' }}>
          <div className="callout-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={15} />
            Live Evaluation Status
          </div>
          <p style={{ margin: 0 }}>{notice}</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setService('STOPPED');
              setNotice('Apache2 stopped. Advance 2 minutes ("Next Minute") to trigger ALARM.');
            }}
          >
            Stop Apache2
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setService('ACTIVE');
              setNotice('Apache2 started. Advance minutes to recover back to OK.');
            }}
          >
            Start Apache2
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setService('MISSING');
              setNotice('Cron/network failed (telemetry missing). Missing data counts as breaching!');
            }}
          >
            Lose Telemetry
          </button>
          <button type="button" className="btn-primary" onClick={handleTick}>
            <Play size={14} />
            Next Minute →
          </button>
          <button type="button" className="btn-secondary" onClick={handleReset}>
            <RefreshCw size={14} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
