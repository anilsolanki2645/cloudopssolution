import { Database, Code2, Layers, Terminal } from 'lucide-react';
import type { TrackId } from '../types/curriculum';
import type { LegalPageId } from './LegalPages';

interface FooterProps {
  onNavigateHome: () => void;
  onSelectTrack: (track: TrackId) => void;
  onOpenLabs: (tab: 'sql' | 'python') => void;
  onOpenLegal: (page: LegalPageId) => void;
  onOpenCheatSheets?: () => void;
  onOpenTutorials?: () => void;
  onOpenPractice?: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({
  onNavigateHome,
  onSelectTrack,
  onOpenLabs,
  onOpenLegal,
  onOpenCheatSheets,
  onOpenTutorials,
  onOpenPractice,
}: FooterProps) {
  const year = CURRENT_YEAR;

  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        background: 'var(--bg-elevated)',
        padding: '2.5rem 1.25rem 1.5rem',
        marginTop: '3.5rem',
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
          gap: '2rem',
        }}
      >
        {/* Brand Column */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 800, fontSize: '1.05rem' }}>
            <img
              src="/logo.jpg"
              alt="CloudOpsSolution logo"
              style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'cover' }}
            />
            <span>CloudOpsSolution</span>
          </div>
          <p style={{ margin: '0.6rem 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Free, brain-friendly interactive academy for Cloud Infrastructure, AWS Data Engineering,
            SQL, Python, Linux, Docker, Kubernetes, Terraform &amp; SRE.
          </p>
        </div>

        {/* Popular Tracks */}
        <div>
          <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
            Learning Tracks
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('sql')}>
              <Database size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              SQL
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('python')}>
              <Code2 size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Python
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('cloud-de')}>
              <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Cloud &amp; DE
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('aws-de')}>
              <Database size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              AWS Data Eng
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('data-stack')}>
              <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Spark &amp; dbt
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('py-data')}>
              <Code2 size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              pandas &amp; boto3
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('linux')}>
              <Terminal size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Linux
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('docker')}>
              <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Docker
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('k8s')}>
              <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Kubernetes
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('terraform-sre')}>
              <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Terraform &amp; SRE
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('data-quality-finops')}>
              <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Data Quality &amp; FinOps
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('interview-design')}>
              <Database size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              System Design
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('interview-arena')}>
              <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Interview Arena
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('cloud-net-ai')}>
              <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              VPC &amp; AI RAG
            </button>
            <button type="button" className="preset-chip" onClick={() => onSelectTrack('projects-multicloud')}>
              <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Projects &amp; Azure/GCP
            </button>
          </div>
        </div>

        {/* Practice & Legal */}
        <div>
          <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
            Practice &amp; Legal
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <button type="button" className="preset-chip" onClick={onNavigateHome}>
              Home
            </button>
            <button type="button" className="preset-chip" onClick={() => onOpenLabs('sql')}>
              <Terminal size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Live SQL Lab
            </button>
            <button type="button" className="preset-chip" onClick={() => onOpenLabs('python')}>
              <Code2 size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Live Python Lab
            </button>
            {onOpenTutorials && (
              <button type="button" className="preset-chip" onClick={onOpenTutorials}>
                Platform Tutorials
              </button>
            )}
            {onOpenPractice && (
              <button type="button" className="preset-chip" onClick={onOpenPractice}>
                Practice Simulators
              </button>
            )}
            {onOpenCheatSheets && (
              <button type="button" className="preset-chip" onClick={onOpenCheatSheets}>
                Cheat Sheets
              </button>
            )}
            <button type="button" className="preset-chip" onClick={() => onOpenLegal('about')}>
              About
            </button>
            <button type="button" className="preset-chip" onClick={() => onOpenLegal('privacy-policy')}>
              Privacy Policy
            </button>
            <button type="button" className="preset-chip" onClick={() => onOpenLegal('terms')}>
              Terms of Use
            </button>
            <button type="button" className="preset-chip" onClick={() => onOpenLegal('contact')}>
              Contact
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div
        style={{
          maxWidth: 1320,
          margin: '1.75rem auto 0',
          paddingTop: '1.15rem',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
        }}
      >
        <span>
          &copy; {year} <strong>CloudOpsSolution</strong>. All rights reserved.
        </span>
        <span>
          www.cloudopssolution.site · Cloud, Data Engineering, SQL, Python &amp; DevOps Academy
        </span>
      </div>
    </footer>
  );
}
