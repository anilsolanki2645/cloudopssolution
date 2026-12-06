import { useEffect, useState } from 'react';
import { BarChart3, Check, Copy, Download, RefreshCw, Upload, X } from 'lucide-react';
import type { Chapter, TrackId } from '../types/curriculum';
import type { GamificationState } from '../utils/gamification';

export interface ProgressBackupPayload {
  v: 1;
  completedTopics: Record<string, boolean>;
  bookmarks?: Record<string, boolean>;
  gamification: GamificationState;
  completedTutorials: Record<string, boolean>;
  solvedPractice: Record<string, boolean>;
}

interface ProgressSyncModalProps {
  onClose: () => void;
  chapters: Chapter[];
  completedTopics: Record<string, boolean>;
  bookmarks?: Record<string, boolean>;
  gamification: GamificationState;
  completedTutorials: Record<string, boolean>;
  solvedPractice: Record<string, boolean>;
  totalXp: number;
  onRestoreBackup: (payload: ProgressBackupPayload) => void;
}

const TRACK_LABELS: { id: TrackId; label: string }[] = [
  { id: 'sql', label: 'SQL Mastery' },
  { id: 'python', label: 'Python Mastery' },
  { id: 'linux', label: 'Linux & Bash' },
  { id: 'cloud-de', label: 'Cloud & DE Foundations' },
  { id: 'aws-de', label: 'AWS Data Engineering' },
  { id: 'data-stack', label: 'Spark, Airflow, dbt & Iceberg' },
  { id: 'py-data', label: 'pandas, boto3 & FastAPI' },
  { id: 'docker', label: 'Docker & Containers' },
  { id: 'k8s', label: 'Kubernetes & CI/CD' },
  { id: 'terraform-sre', label: 'Terraform, GitOps & SRE' },
  { id: 'data-quality-finops', label: 'Data Quality, FinOps & DevSecOps' },
  { id: 'cloud-net-ai', label: 'VPC, Observability & AI RAG' },
  { id: 'interview-design', label: 'System Design' },
  { id: 'interview-arena', label: 'Interview Arena' },
  { id: 'projects-multicloud', label: 'Multi-Cloud & Capstones' },
];

export function ProgressSyncModal({
  onClose,
  chapters,
  completedTopics,
  bookmarks = {},
  gamification,
  completedTutorials,
  solvedPractice,
  totalXp,
  onRestoreBackup,
}: ProgressSyncModalProps) {
  const [importText, setImportText] = useState('');
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const makePayload = (): ProgressBackupPayload => ({
    v: 1,
    completedTopics,
    bookmarks,
    gamification,
    completedTutorials,
    solvedPractice,
  });

  const handleCopySyncCode = async () => {
    try {
      const json = JSON.stringify(makePayload());
      const encoded = btoa(unescape(encodeURIComponent(json)));
      await navigator.clipboard.writeText(encoded);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatusMsg('Could not copy to clipboard.');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(makePayload(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cloudopssolution-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestore = () => {
    const raw = importText.trim();
    if (!raw) return;
    try {
      const jsonStr = raw.startsWith('{') ? raw : decodeURIComponent(escape(atob(raw)));
      const parsed = JSON.parse(jsonStr) as Partial<ProgressBackupPayload>;
      if (!parsed || typeof parsed !== 'object' || !parsed.completedTopics) {
        setStatusMsg('Invalid sync code or JSON backup.');
        return;
      }
      onRestoreBackup({
        v: 1,
        completedTopics: parsed.completedTopics ?? {},
        bookmarks: parsed.bookmarks ?? bookmarks,
        gamification: parsed.gamification ?? gamification,
        completedTutorials: parsed.completedTutorials ?? {},
        solvedPractice: parsed.solvedPractice ?? {},
      });
      setStatusMsg('Progress restored successfully across all tracks, XP, and streaks!');
      setImportText('');
    } catch {
      setStatusMsg('Could not parse sync code. Make sure you pasted the full code or JSON.');
    }
  };

  const tutDoneCount = Object.values(completedTutorials).filter(Boolean).length;
  const practiceDoneCount = Object.values(solvedPractice).filter(Boolean).length;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
        <div
          className="modal-search-bar"
          style={{ justifyContent: 'space-between', padding: '0.85rem 1.1rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <BarChart3 size={17} style={{ color: 'var(--brand)' }} />
            <span>Learning Analytics &amp; Cross-Device Progress Sync</span>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close progress modal">
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '1rem 1.15rem', display: 'grid', gap: '1rem', maxHeight: '76vh', overflowY: 'auto' }}>
          {/* Summary Stats */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(130px, 100%), 1fr))',
              gap: '0.6rem',
            }}
          >
            <div style={{ padding: '0.65rem', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-subtle)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL XP</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-py)' }}>{totalXp} XP</div>
            </div>
            <div style={{ padding: '0.65rem', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-subtle)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>STREAK</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--brand)' }}>{gamification.streakDays} Days</div>
            </div>
            <div style={{ padding: '0.65rem', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-subtle)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>TUTORIALS</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--success)' }}>{tutDoneCount}/150</div>
            </div>
            <div style={{ padding: '0.65rem', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-subtle)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>SIMULATORS</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-de)' }}>{practiceDoneCount} Solved</div>
            </div>
          </div>

          {/* Per-Track Breakdown */}
          <div>
            <h4 style={{ margin: '0 0 0.55rem', fontSize: '0.92rem' }}>Track Completion Breakdown</h4>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
                gap: '0.5rem',
              }}
            >
              {TRACK_LABELS.map((tr) => {
                const trChs = chapters.filter((c) => c.track === tr.id);
                const total = trChs.reduce((s, c) => s + c.topics.length, 0);
                const done = trChs.reduce(
                  (s, c) => s + c.topics.filter((t) => completedTopics[`${c.id}:${t.id}`]).length,
                  0
                );
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                return (
                  <div key={tr.id} style={{ fontSize: '0.8rem', padding: '0.45rem 0.6rem', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontWeight: 600 }}>{tr.label}</span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {done}/{total} ({pct}%)
                      </span>
                    </div>
                    <div style={{ height: 5, borderRadius: 999, background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--brand)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cross-Device Export / Import */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem' }}>
            <h4 style={{ margin: '0 0 0.35rem', fontSize: '0.92rem' }}>
              Sync Progress Between Devices (No Account Needed)
            </h4>
            <p style={{ margin: '0 0 0.65rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Copy your Sync Code or download a JSON backup to transfer your XP, streaks, and completed lessons between your phone and laptop.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <button type="button" className="btn-primary" onClick={handleCopySyncCode}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Sync Code Copied!' : 'Copy Sync Code'}
              </button>
              <button type="button" className="btn-secondary" onClick={handleDownloadJson}>
                <Download size={14} />
                Download Backup (.json)
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <input
                type="text"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste Sync Code or JSON backup here..."
                style={{
                  flex: '1 1 220px',
                  minWidth: 0,
                  padding: '0.5rem 0.7rem',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text)',
                  fontSize: '0.84rem',
                }}
              />
              <button type="button" className="btn-secondary" onClick={handleRestore}>
                <Upload size={14} />
                <RefreshCw size={14} style={{ display: 'none' }} />
                Restore Progress
              </button>
            </div>
            {statusMsg && (
              <div style={{ marginTop: 6, fontSize: '0.82rem', color: 'var(--success)', fontWeight: 600 }}>
                {statusMsg}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
