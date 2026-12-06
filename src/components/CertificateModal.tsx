import { useEffect, useRef, useState } from 'react';
import { Award, Download, X } from 'lucide-react';
import type { Chapter, TrackId } from '../types/curriculum';

interface CertificateModalProps {
  onClose: () => void;
  chapters: Chapter[];
  completedTopics: Record<string, boolean>;
  totalXp: number;
}

const CERTIFICATE_TRACKS: { id: TrackId; title: string }[] = [
  { id: 'sql', title: 'SQL Mastery' },
  { id: 'python', title: 'Python Mastery' },
  { id: 'aws-de', title: 'AWS Data Engineering' },
  { id: 'data-stack', title: 'Spark, Airflow, dbt & Lakehouse' },
  { id: 'py-data', title: 'Python for Data Engineering (pandas, boto3, FastAPI)' },
  { id: 'linux', title: 'Linux & Bash Automation' },
  { id: 'docker', title: 'Docker & Containers' },
  { id: 'k8s', title: 'Kubernetes & CI/CD' },
  { id: 'terraform-sre', title: 'Terraform, GitOps & SRE Observability' },
  { id: 'data-quality-finops', title: 'Data Quality, CDC, FinOps & DevSecOps' },
  { id: 'interview-arena', title: 'Interview & Troubleshooting Arena' },
  { id: 'projects-multicloud', title: 'Multi-Cloud (Azure/GCP) & Capstone Projects' },
];

export function CertificateModal({
  onClose,
  chapters,
  completedTopics,
  totalXp,
}: CertificateModalProps) {
  const [studentName, setStudentName] = useState('CloudOps Learner');
  const [selectedTrack, setSelectedTrack] = useState<TrackId>('aws-de');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const trackChapters = chapters.filter((c) => c.track === selectedTrack);
  const totalInTrack = trackChapters.reduce((s, c) => s + c.topics.length, 0);
  const doneInTrack = trackChapters.reduce(
    (s, c) => s + c.topics.filter((t) => completedTopics[`${c.id}:${t.id}`]).length,
    0
  );
  const trackLabel = CERTIFICATE_TRACKS.find((t) => t.id === selectedTrack)?.title ?? selectedTrack;
  const pct = totalInTrack > 0 ? Math.round((doneInTrack / totalInTrack) * 100) : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0b1120');
    grad.addColorStop(1, '#111a2e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Outer & inner border
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, w - 80, h - 80);

    // Header brand
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLOUDOPSSOLUTION LEARNING ACADEMY', w / 2, 105);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 46px Inter, system-ui, sans-serif';
    ctx.fillText('Certificate of Achievement', w / 2, 175);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '22px Inter, system-ui, sans-serif';
    ctx.fillText('This certifies that', w / 2, 240);

    // Student Name
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 50px Inter, system-ui, sans-serif';
    ctx.fillText(studentName.trim() || 'CloudOps Learner', w / 2, 315);

    // Divider line
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 240, 340);
    ctx.lineTo(w / 2 + 240, 340);
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '22px Inter, system-ui, sans-serif';
    ctx.fillText('has actively studied and practiced in the track', w / 2, 395);

    // Track Title
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 34px Inter, system-ui, sans-serif';
    ctx.fillText(trackLabel, w / 2, 455);

    // Stats pill text
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 20px Inter, system-ui, sans-serif';
    ctx.fillText(
      `Track Progress: ${doneInTrack}/${totalInTrack} Topics (${pct}%)  ·  Total Academy XP: ${totalXp} XP`,
      w / 2,
      515
    );

    // Footer
    const dateStr = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px Inter, system-ui, sans-serif';
    ctx.fillText(`Issued on ${dateStr}  ·  www.cloudopssolution.site`, w / 2, 600);
  }, [studentName, trackLabel, doneInTrack, totalInTrack, pct, totalXp]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `cloudopssolution-${selectedTrack}-certificate.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 780 }} onClick={(e) => e.stopPropagation()}>
        <div
          className="modal-search-bar"
          style={{ justifyContent: 'space-between', padding: '0.85rem 1.1rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <Award size={18} style={{ color: 'var(--accent-py)' }} />
            <span>Shareable Completion Certificate</span>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close certificate modal">
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '1rem 1.15rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.75rem',
            }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.82rem', fontWeight: 600 }}>
              Your Name on Certificate
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter your full name"
                style={{
                  padding: '0.5rem 0.7rem',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text)',
                  fontSize: '0.9rem',
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.82rem', fontWeight: 600 }}>
              Select Track
              <select
                value={selectedTrack}
                onChange={(e) => setSelectedTrack(e.target.value as TrackId)}
                style={{
                  padding: '0.5rem 0.7rem',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text)',
                  fontSize: '0.9rem',
                }}
              >
                {CERTIFICATE_TRACKS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div
            style={{
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              background: '#0b1120',
            }}
          >
            <canvas
              ref={canvasRef}
              width={1100}
              height={660}
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {pct === 100
                ? 'Track 100% completed — ready to share on LinkedIn!'
                : `Tip: Complete all ${totalInTrack} topics in ${trackLabel} for a 100% badge (${doneInTrack}/${totalInTrack} done).`}
            </span>
            <button type="button" className="btn-primary" onClick={handleDownload}>
              <Download size={15} />
              Download Certificate (PNG)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
