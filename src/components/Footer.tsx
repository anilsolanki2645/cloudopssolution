import { Database, Code2, Layers, Terminal } from 'lucide-react';
import type { TrackId } from '../types/curriculum';
import type { LegalPageId } from './LegalPages';

interface FooterProps {
  onNavigateHome: () => void;
  onSelectTrack: (track: TrackId) => void;
  onOpenLabs: (tab: 'sql' | 'python') => void;
  onOpenLegal: (page: LegalPageId) => void;
}

export function Footer({ onNavigateHome, onSelectTrack, onOpenLabs, onOpenLegal }: FooterProps) {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        background: 'var(--bg-elevated)',
        padding: '2.2rem 1.25rem',
        marginTop: '3rem',
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1.25rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontWeight: 800 }}>
            <img
              src="/logo.jpg"
              alt="CloudOpsSolution logo"
              style={{ width: 28, height: 28, borderRadius: 7, objectFit: 'cover' }}
            />
            <span>CloudOpsSolution</span>
          </div>
          <p style={{ margin: '0.35rem 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Interactive Cloud, Data Engineering, SQL, Python &amp; Linux Learning Platform.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <button type="button" className="preset-chip" onClick={onNavigateHome}>
            Home
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('cloud-de')}>
            <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Cloud &amp; Data Eng
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('aws-de')}>
            <Database size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            AWS Data Eng
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('data-stack')}>
            <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Spark, Airflow &amp; dbt
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('sql')}>
            <Database size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            SQL Track
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('python')}>
            <Code2 size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Python Track
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('py-data')}>
            <Code2 size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            pandas &amp; boto3
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('linux')}>
            <Terminal size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Linux &amp; Bash
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('docker')}>
            <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Docker
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('k8s')}>
            <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            K8s &amp; CI/CD
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('interview-design')}>
            <Database size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            System Design &amp; Interview
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('cloud-net-ai')}>
            <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            VPC, Observability &amp; AI RAG
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('projects-multicloud')}>
            <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Multi-Cloud &amp; Projects
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('terraform-sre')}>
            <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Terraform &amp; SRE
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('interview-arena')}>
            <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Interview Arena
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('data-quality-finops')}>
            <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Data Quality &amp; FinOps
          </button>
          <button type="button" className="preset-chip" onClick={() => onOpenLabs('sql')}>
            <Terminal size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Live SQL / Python Labs
          </button>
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
    </footer>
  );
}
