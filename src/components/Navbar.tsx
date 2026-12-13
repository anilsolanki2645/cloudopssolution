import { Cloud, Code2, Cpu, Database, Flame, Globe, HardDrive, Home, Layers, Moon, Server, Sparkles, Sun, Terminal } from 'lucide-react';
import type { TrackId } from '../types/curriculum';

export type ActiveView = 'home' | 'track' | 'labs' | 'tutorials' | 'practice' | 'legal';

interface NavbarProps {
  activeView: ActiveView;
  activeTrack: TrackId;
  onNavigateHome: () => void;
  onSelectTrack: (track: TrackId) => void;
  onOpenLabs?: (tab?: 'sql' | 'python') => void;
  onOpenTutorials?: () => void;
  onOpenPractice: () => void;
  onOpenSearch?: () => void;
  onOpenFlashcards?: () => void;
  onOpenProgressSync?: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  completedCount?: number;
  totalTopics?: number;
  streakDays?: number;
  totalXp?: number;
}

export function Navbar({
  activeView,
  activeTrack,
  onNavigateHome,
  onSelectTrack,
  onOpenPractice,
  theme,
  onToggleTheme,
}: NavbarProps) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button type="button" className="brand-btn" onClick={onNavigateHome}>
          <span className="brand-icon">
            <img src="/logo.png" alt="CloudOpsSolution logo" className="brand-logo-img" />
          </span>
          <span>
            <span className="brand-name">CloudOpsSolution</span>
            <span className="brand-sub">Data, Cloud &amp; SQL Academy</span>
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
            PostgreSQL
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'mysql' ? 'active' : ''}`}
            onClick={() => onSelectTrack('mysql')}
          >
            <Server size={15} />
            MySQL
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'oracle' ? 'active' : ''}`}
            onClick={() => onSelectTrack('oracle')}
          >
            <Cpu size={15} />
            Oracle
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'sqlserver' ? 'active' : ''}`}
            onClick={() => onSelectTrack('sqlserver')}
          >
            <HardDrive size={15} />
            SQL Server
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'snowflake' ? 'active' : ''}`}
            onClick={() => onSelectTrack('snowflake')}
          >
            <Cloud size={15} />
            Snowflake
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'databricks' ? 'active' : ''}`}
            onClick={() => onSelectTrack('databricks')}
          >
            <Sparkles size={15} />
            Databricks
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'aws' ? 'active' : ''}`}
            onClick={() => onSelectTrack('aws')}
          >
            <Flame size={15} />
            AWS
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'azure' ? 'active' : ''}`}
            onClick={() => onSelectTrack('azure')}
          >
            <Globe size={15} />
            Azure
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'python' ? 'active' : ''}`}
            onClick={() => onSelectTrack('python')}
          >
            <Terminal size={15} />
            Python
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'dbms' ? 'active' : ''}`}
            onClick={() => onSelectTrack('dbms')}
          >
            <Layers size={15} />
            DBMS
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'practice' ? 'active' : ''}`}
            onClick={onOpenPractice}
          >
            <Code2 size={15} />
            Practice
          </button>
        </nav>

        <div className="nav-actions">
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

      {/* Minimal mobile bar */}
      <div className="mobile-nav-strip" aria-label="Mobile navigation">
        <button
          type="button"
          className={`nav-tab ${activeView === 'home' ? 'active' : ''}`}
          onClick={onNavigateHome}
        >
          Home
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'sql' ? 'active' : ''}`}
          onClick={() => onSelectTrack('sql')}
        >
          PostgreSQL
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'mysql' ? 'active' : ''}`}
          onClick={() => onSelectTrack('mysql')}
        >
          MySQL
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'oracle' ? 'active' : ''}`}
          onClick={() => onSelectTrack('oracle')}
        >
          Oracle
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'sqlserver' ? 'active' : ''}`}
          onClick={() => onSelectTrack('sqlserver')}
        >
          SQL Server
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'snowflake' ? 'active' : ''}`}
          onClick={() => onSelectTrack('snowflake')}
        >
          Snowflake
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'databricks' ? 'active' : ''}`}
          onClick={() => onSelectTrack('databricks')}
        >
          Databricks
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'aws' ? 'active' : ''}`}
          onClick={() => onSelectTrack('aws')}
        >
          AWS
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'track' && activeTrack === 'azure' ? 'active' : ''}`}
          onClick={() => onSelectTrack('azure')}
        >
          Azure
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
          className={`nav-tab ${activeView === 'track' && activeTrack === 'dbms' ? 'active' : ''}`}
          onClick={() => onSelectTrack('dbms')}
        >
          DBMS
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'practice' ? 'active' : ''}`}
          onClick={onOpenPractice}
        >
          Practice
        </button>
      </div>
    </header>
  );
}
