import { Cloud, Code2, Cpu, Database, Flame, Globe, HardDrive, Layers, Server, Sparkles, Terminal } from 'lucide-react';
import type { TrackId } from '../types/curriculum';
import type { LegalPageId } from './LegalPages';

interface FooterProps {
  onNavigateHome: () => void;
  onSelectTrack: (track: TrackId) => void;
  onOpenLabs?: (tab: 'sql' | 'python') => void;
  onOpenLegal: (page: LegalPageId) => void;
  onOpenCheatSheets?: () => void;
  onOpenTutorials?: () => void;
  onOpenPractice?: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({ onNavigateHome, onSelectTrack, onOpenLegal, onOpenPractice }: FooterProps) {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        background: 'var(--bg-elevated)',
        padding: '2rem 1.25rem 1.5rem',
        marginTop: '3.5rem',
      }}
    >
      <div
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1.25rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontWeight: 800, fontSize: '1.02rem' }}>
            <img
              src="/logo.png"
              alt="CloudOpsSolution logo"
              style={{ width: 34, height: 34, objectFit: 'contain' }}
            />
            <span>CloudOpsSolution</span>
          </div>
          <p style={{ margin: '0.4rem 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Focused, step-by-step engineering tutorials — SQL, PostgreSQL &amp; DBMS.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          <button type="button" className="preset-chip" onClick={onNavigateHome}>
            Home
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('sql')}>
            <Database size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            PostgreSQL
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('mysql')}>
            <Server size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            MySQL
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('oracle')}>
            <Cpu size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Oracle
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('sqlserver')}>
            <HardDrive size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            SQL Server
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('snowflake')}>
            <Cloud size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Snowflake
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('databricks')}>
            <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Databricks
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('aws')}>
            <Flame size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            AWS
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('azure')}>
            <Globe size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Azure
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('python')}>
            <Terminal size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Python
          </button>
          <button type="button" className="preset-chip" onClick={() => onSelectTrack('dbms')}>
            <Layers size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            DBMS
          </button>
          {onOpenPractice && (
            <button type="button" className="preset-chip" onClick={onOpenPractice}>
              <Code2 size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Practice Pack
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

      <div
        style={{
          maxWidth: 1100,
          margin: '1.4rem auto 0',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.6rem',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
        }}
      >
        <span>
          &copy; {CURRENT_YEAR} <strong>CloudOpsSolution</strong>. All rights reserved.
        </span>
        <span>www.cloudopssolution.site</span>
      </div>
    </footer>
  );
}
