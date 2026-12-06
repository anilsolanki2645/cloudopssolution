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
} from 'lucide-react';
import type { TrackId } from '../types/curriculum';

export type ActiveView = 'home' | 'track' | 'labs' | 'legal';

interface NavbarProps {
  activeView: ActiveView;
  activeTrack: TrackId;
  onNavigateHome: () => void;
  onSelectTrack: (track: TrackId) => void;
  onOpenLabs: (tab?: 'sql' | 'python') => void;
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
  onOpenSearch,
  onOpenFlashcards,
  theme,
  onToggleTheme,
  completedCount,
  totalTopics,
  streakDays,
  totalXp,
}: NavbarProps) {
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
            className={`nav-tab ${activeView === 'track' && activeTrack === 'cloud-de' ? 'active' : ''}`}
            onClick={() => onSelectTrack('cloud-de')}
          >
            <Layers size={15} />
            Cloud &amp; Data Eng
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'aws-de' ? 'active' : ''}`}
            onClick={() => onSelectTrack('aws-de')}
          >
            <Database size={15} />
            AWS Data Eng
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'data-stack' ? 'active' : ''}`}
            onClick={() => onSelectTrack('data-stack')}
          >
            <Layers size={15} />
            Spark &amp; dbt
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'sql' ? 'active' : ''}`}
            onClick={() => onSelectTrack('sql')}
          >
            <Database size={15} />
            SQL Mastery
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'python' ? 'active' : ''}`}
            onClick={() => onSelectTrack('python')}
          >
            <Code2 size={15} />
            Python Mastery
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'py-data' ? 'active' : ''}`}
            onClick={() => onSelectTrack('py-data')}
          >
            <Code2 size={15} />
            pandas &amp; boto3
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'linux' ? 'active' : ''}`}
            onClick={() => onSelectTrack('linux')}
          >
            <Terminal size={15} />
            Linux &amp; Bash
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'docker' ? 'active' : ''}`}
            onClick={() => onSelectTrack('docker')}
          >
            <Layers size={15} />
            Docker
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'k8s' ? 'active' : ''}`}
            onClick={() => onSelectTrack('k8s')}
          >
            <Layers size={15} />
            K8s &amp; CI/CD
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'interview-design' ? 'active' : ''}`}
            onClick={() => onSelectTrack('interview-design')}
          >
            <Database size={15} />
            System Design
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'cloud-net-ai' ? 'active' : ''}`}
            onClick={() => onSelectTrack('cloud-net-ai')}
          >
            <Layers size={15} />
            VPC &amp; AI RAG
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'projects-multicloud' ? 'active' : ''}`}
            onClick={() => onSelectTrack('projects-multicloud')}
          >
            <Layers size={15} />
            Projects &amp; Azure/GCP
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'terraform-sre' ? 'active' : ''}`}
            onClick={() => onSelectTrack('terraform-sre')}
          >
            <Layers size={15} />
            Terraform &amp; SRE
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'interview-arena' ? 'active' : ''}`}
            onClick={() => onSelectTrack('interview-arena')}
          >
            <Layers size={15} />
            Interview Arena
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
            className="progress-pill"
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
          className={`nav-tab ${activeView === 'labs' ? 'active' : ''}`}
          onClick={() => onOpenLabs('sql')}
        >
          Labs
        </button>
      </div>
    </header>
  );
}
