import { useEffect, useRef, useState } from 'react';
import {
  Database,
  Code2,
  Terminal,
  Search,
  Sun,
  Moon,
  CheckCircle2,
  Layers,
  Home,
  Sparkles,
  Flame,
  ChevronDown,
} from 'lucide-react';
import type { TrackId } from '../types/curriculum';

const ALL_TRACK_ITEMS: { id: TrackId; label: string; group: string }[] = [
  { id: 'sql', label: 'SQL Mastery', group: 'Core Foundations' },
  { id: 'python', label: 'Python Mastery', group: 'Core Foundations' },
  { id: 'linux', label: 'Linux & Bash', group: 'Core Foundations' },
  { id: 'cloud-de', label: 'Cloud & Data Eng', group: 'Data & Cloud' },
  { id: 'aws-de', label: 'AWS Data Eng', group: 'Data & Cloud' },
  { id: 'data-stack', label: 'Spark, Airflow & dbt', group: 'Data & Cloud' },
  { id: 'py-data', label: 'pandas, boto3 & FastAPI', group: 'Data & Cloud' },
  { id: 'data-quality-finops', label: 'Data Quality & FinOps', group: 'Data & Cloud' },
  { id: 'docker', label: 'Docker & Containers', group: 'DevOps & SRE' },
  { id: 'k8s', label: 'Kubernetes & CI/CD', group: 'DevOps & SRE' },
  { id: 'terraform-sre', label: 'Terraform, GitOps & SRE', group: 'DevOps & SRE' },
  { id: 'cloud-net-ai', label: 'VPC, Observability & AI RAG', group: 'DevOps & SRE' },
  { id: 'interview-design', label: 'System Design & Interview', group: 'Careers & Capstones' },
  { id: 'interview-arena', label: 'Interview & Outage Arena', group: 'Careers & Capstones' },
  { id: 'projects-multicloud', label: 'Projects & Azure/GCP', group: 'Careers & Capstones' },
];

export type ActiveView = 'home' | 'track' | 'labs' | 'tutorials' | 'legal';

interface NavbarProps {
  activeView: ActiveView;
  activeTrack: TrackId;
  onNavigateHome: () => void;
  onSelectTrack: (track: TrackId) => void;
  onOpenLabs: (tab?: 'sql' | 'python') => void;
  onOpenTutorials: () => void;
  onOpenSearch: () => void;
  onOpenFlashcards: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  completedCount: number;
  totalTopics: number;
  streakDays: number;
  totalXp: number;
}

export function Navbar({
  activeView,
  activeTrack,
  onNavigateHome,
  onSelectTrack,
  onOpenLabs,
  onOpenTutorials,
  onOpenSearch,
  onOpenFlashcards,
  theme,
  onToggleTheme,
  completedCount,
  totalTopics,
  streakDays,
  totalXp,
}: NavbarProps) {
  const [tracksOpen, setTracksOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setTracksOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTracksOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button type="button" className="brand-btn" onClick={onNavigateHome}>
          <span className="brand-icon">
            <img src="/logo.jpg" alt="CloudOpsSolution logo" className="brand-logo-img" />
          </span>
          <span>
            <span className="brand-name">CloudOpsSolution</span>
            <span className="brand-sub">Cloud · Data Engineering · SQL · Python</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-tab ${activeView === 'home' ? 'active' : ''}`}
            onClick={onNavigateHome}
          >
            <Home size={15} />
            Home
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'sql' ? 'active' : ''}`}
            onClick={() => onSelectTrack('sql')}
          >
            <Database size={15} />
            SQL
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'python' ? 'active' : ''}`}
            onClick={() => onSelectTrack('python')}
          >
            <Code2 size={15} />
            Python
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'aws-de' ? 'active' : ''}`}
            onClick={() => onSelectTrack('aws-de')}
          >
            <Layers size={15} />
            AWS DE
          </button>

          <div className="tracks-dropdown-wrap" ref={dropdownRef}>
            <button
              type="button"
              className={`nav-tab ${activeView === 'track' && !['sql', 'python', 'aws-de'].includes(activeTrack) ? 'active' : ''}`}
              onClick={() => setTracksOpen((prev) => !prev)}
              aria-expanded={tracksOpen}
            >
              <Layers size={15} />
              All Tracks ({ALL_TRACK_ITEMS.length})
              <ChevronDown
                size={14}
                style={{ transform: tracksOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}
              />
            </button>

            {tracksOpen && (
              <div className="tracks-dropdown-menu" role="menu">
                <div className="tracks-dropdown-grid">
                  {ALL_TRACK_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`tracks-dropdown-item ${activeView === 'track' && activeTrack === item.id ? 'active' : ''}`}
                      onClick={() => {
                        onSelectTrack(item.id);
                        setTracksOpen(false);
                      }}
                    >
                      <span className="tracks-dropdown-group">{item.group}</span>
                      <span className="tracks-dropdown-label">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`nav-tab ${activeView === 'tutorials' ? 'active' : ''}`}
            onClick={onOpenTutorials}
          >
            <Layers size={15} />
            Tutorials
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'labs' ? 'active' : ''}`}
            onClick={() => onOpenLabs('sql')}
          >
            <Terminal size={15} />
            Live Labs
          </button>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="search-trigger"
            onClick={onOpenSearch}
            title="Search all chapters & topics (Ctrl+K)"
            aria-label="Search all chapters and topics"
          >
            <Search size={15} />
            <span className="search-label">Search</span>
            <span className="kbd-hint">Ctrl K</span>
          </button>

          <button
            type="button"
            className="search-trigger"
            onClick={onOpenFlashcards}
            title="2-Minute Interview Flashcards"
            aria-label="Open interview flashcards"
          >
            <Sparkles size={15} />
            <span className="search-label">Revise</span>
          </button>

          <span
            className="progress-pill nav-xp-pill"
            title="Daily learning streak & XP"
            style={{ background: 'var(--accent-py-soft)', color: 'var(--accent-py)' }}
          >
            <Flame size={14} />
            {streakDays}d · {totalXp} XP
          </span>

          <span className="progress-pill" title="Completed topics">
            <CheckCircle2 size={14} />
            {completedCount}/{totalTopics}
          </span>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label="Toggle dark/light theme"
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile secondary bar */}
      <div className="mobile-nav-strip" aria-label="Mobile track navigation">
        <button
          type="button"
          className={`nav-tab ${activeView === 'home' ? 'active' : ''}`}
          onClick={onNavigateHome}
        >
          Home
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'cloud-de' ? 'active' : ''}`}
          onClick={() => onSelectTrack('cloud-de')}
        >
          Cloud &amp; DE
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'aws-de' ? 'active' : ''}`}
          onClick={() => onSelectTrack('aws-de')}
        >
          AWS DE
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'data-stack' ? 'active' : ''}`}
          onClick={() => onSelectTrack('data-stack')}
        >
          Spark &amp; dbt
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'sql' ? 'active' : ''}`}
          onClick={() => onSelectTrack('sql')}
        >
          SQL
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'python' ? 'active' : ''}`}
          onClick={() => onSelectTrack('python')}
        >
          Python
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'py-data' ? 'active' : ''}`}
          onClick={() => onSelectTrack('py-data')}
        >
          pandas &amp; boto3
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'linux' ? 'active' : ''}`}
          onClick={() => onSelectTrack('linux')}
        >
          Linux
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'docker' ? 'active' : ''}`}
          onClick={() => onSelectTrack('docker')}
        >
          Docker
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'k8s' ? 'active' : ''}`}
          onClick={() => onSelectTrack('k8s')}
        >
          K8s &amp; CI/CD
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'interview-design' ? 'active' : ''}`}
          onClick={() => onSelectTrack('interview-design')}
        >
          System Design
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'cloud-net-ai' ? 'active' : ''}`}
          onClick={() => onSelectTrack('cloud-net-ai')}
        >
          VPC &amp; AI
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'projects-multicloud' ? 'active' : ''}`}
          onClick={() => onSelectTrack('projects-multicloud')}
        >
          Projects
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'terraform-sre' ? 'active' : ''}`}
          onClick={() => onSelectTrack('terraform-sre')}
        >
          Terraform &amp; SRE
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'interview-arena' ? 'active' : ''}`}
          onClick={() => onSelectTrack('interview-arena')}
        >
          Interview Arena
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'data-quality-finops' ? 'active' : ''}`}
          onClick={() => onSelectTrack('data-quality-finops')}
        >
          Data Quality &amp; FinOps
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'tutorials' ? 'active' : ''}`}
          onClick={onOpenTutorials}
        >
          Tutorials
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'labs' ? 'active' : ''}`}
          onClick={() => onOpenLabs('sql')}
        >
          Labs
        </button>
      </div>
    </header>
  );
}
