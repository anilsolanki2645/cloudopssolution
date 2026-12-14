import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Cloud,
  Code2,
  Compass,
  Cpu,
  Database,
  Flame,
  Globe,
  HardDrive,
  Home,
  Layers,
  Moon,
  Server,
  Sparkles,
  Sun,
  Terminal,
} from 'lucide-react';
import type { TrackId } from '../types/curriculum';

export type ActiveView = 'home' | 'roadmaps' | 'debug-lab' | 'dialect-explorer' | 'track' | 'labs' | 'tutorials' | 'practice' | 'legal';

interface TrackMenuItem {
  id: TrackId;
  label: string;
  meta: string;
  icon: typeof Database;
}

const DB_TRACKS: TrackMenuItem[] = [
  { id: 'sql', label: 'PostgreSQL', meta: '28 lessons · 84 topics', icon: Database },
  { id: 'mysql', label: 'MySQL 8.x', meta: '12 lessons · 36 topics', icon: Server },
  { id: 'oracle', label: 'Oracle 19c/23ai', meta: '12 lessons · 36 topics', icon: Cpu },
  { id: 'sqlserver', label: 'SQL Server', meta: '12 lessons · 36 topics', icon: HardDrive },
  { id: 'dbms', label: 'DBMS Internals', meta: '15 lessons · 45 topics', icon: Layers },
];

const CLOUD_TRACKS: TrackMenuItem[] = [
  { id: 'snowflake', label: 'Snowflake', meta: '12 lessons · 36 topics', icon: Cloud },
  { id: 'databricks', label: 'Databricks', meta: '12 lessons · 36 topics', icon: Sparkles },
  { id: 'aws', label: 'AWS Cloud & DE', meta: '12 lessons · 36 topics', icon: Flame },
  { id: 'azure', label: 'Microsoft Azure', meta: '12 lessons · 36 topics', icon: Globe },
];

const ALL_MOBILE_TRACKS: { id: TrackId; label: string }[] = [
  { id: 'sql', label: 'PostgreSQL' },
  { id: 'mysql', label: 'MySQL' },
  { id: 'oracle', label: 'Oracle' },
  { id: 'sqlserver', label: 'SQL Server' },
  { id: 'snowflake', label: 'Snowflake' },
  { id: 'databricks', label: 'Databricks' },
  { id: 'aws', label: 'AWS' },
  { id: 'azure', label: 'Azure' },
  { id: 'python', label: 'Python' },
  { id: 'dbms', label: 'DBMS' },
];

interface NavbarProps {
  activeView: ActiveView;
  activeTrack: TrackId;
  onNavigateHome: () => void;
  onOpenRoadmaps: () => void;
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
  onOpenRoadmaps,
  onSelectTrack,
  onOpenPractice,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<'db' | 'cloud' | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isDbActive = activeView === 'track' && DB_TRACKS.some((t) => t.id === activeTrack);
  const isCloudActive = activeView === 'track' && CLOUD_TRACKS.some((t) => t.id === activeTrack);

  const handleSelectTrack = (id: TrackId) => {
    setOpenMenu(null);
    onSelectTrack(id);
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            setOpenMenu(null);
            onNavigateHome();
          }}
        >
          <span className="brand-icon">
            <img src="/logo.png" alt="CloudOpsSolution logo" className="brand-logo-img" />
          </span>
          <span>
            <span className="brand-name">CloudOpsSolution</span>
            <span className="brand-sub">Data, Cloud &amp; SQL Academy</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation" ref={navRef}>
          <button
            type="button"
            className={`nav-tab ${activeView === 'home' ? 'active' : ''}`}
            onClick={() => {
              setOpenMenu(null);
              onNavigateHome();
            }}
          >
            <Home size={15} />
            Home
          </button>

          <button
            type="button"
            className={`nav-tab ${activeView === 'roadmaps' ? 'active' : ''}`}
            onClick={() => {
              setOpenMenu(null);
              onOpenRoadmaps();
            }}
          >
            <Compass size={15} />
            Roadmaps
          </button>

          <div className="tracks-dropdown-wrap">
            <button
              type="button"
              className={`nav-tab ${isDbActive || openMenu === 'db' ? 'active' : ''}`}
              aria-expanded={openMenu === 'db'}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((prev) => (prev === 'db' ? null : 'db'))}
            >
              <Database size={15} />
              Databases
              <ChevronDown
                size={14}
                style={{
                  transform: openMenu === 'db' ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.16s ease',
                }}
              />
            </button>

            {openMenu === 'db' && (
              <div className="tracks-dropdown-menu" role="menu">
                <div className="tracks-dropdown-header">SQL &amp; Database Engines</div>
                <div className="tracks-dropdown-grid">
                  {DB_TRACKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        className={`tracks-dropdown-item ${activeView === 'track' && activeTrack === item.id ? 'active' : ''}`}
                        onClick={() => handleSelectTrack(item.id)}
                      >
                        <span className="tracks-dropdown-label">
                          <Icon size={14} />
                          {item.label}
                        </span>
                        <span className="tracks-dropdown-group">{item.meta}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="tracks-dropdown-wrap">
            <button
              type="button"
              className={`nav-tab ${isCloudActive || openMenu === 'cloud' ? 'active' : ''}`}
              aria-expanded={openMenu === 'cloud'}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((prev) => (prev === 'cloud' ? null : 'cloud'))}
            >
              <Cloud size={15} />
              Cloud &amp; Data
              <ChevronDown
                size={14}
                style={{
                  transform: openMenu === 'cloud' ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.16s ease',
                }}
              />
            </button>

            {openMenu === 'cloud' && (
              <div className="tracks-dropdown-menu" role="menu">
                <div className="tracks-dropdown-header">Cloud Platforms &amp; Warehouses</div>
                <div className="tracks-dropdown-grid">
                  {CLOUD_TRACKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        className={`tracks-dropdown-item ${activeView === 'track' && activeTrack === item.id ? 'active' : ''}`}
                        onClick={() => handleSelectTrack(item.id)}
                      >
                        <span className="tracks-dropdown-label">
                          <Icon size={14} />
                          {item.label}
                        </span>
                        <span className="tracks-dropdown-group">{item.meta}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === 'python' ? 'active' : ''}`}
            onClick={() => handleSelectTrack('python')}
          >
            <Terminal size={15} />
            Python
          </button>

          <button
            type="button"
            className={`nav-tab ${activeView === 'practice' ? 'active' : ''}`}
            onClick={() => {
              setOpenMenu(null);
              onOpenPractice();
            }}
          >
            <Code2 size={15} />
            Practice
            <span className="nav-count-badge">80</span>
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
          className={`nav-tab ${activeView === 'roadmaps' ? 'active' : ''}`}
          onClick={onOpenRoadmaps}
        >
          Roadmaps
        </button>
        {ALL_MOBILE_TRACKS.map((track) => (
          <button
            key={track.id}
            type="button"
            className={`nav-tab ${activeView === 'track' && activeTrack === track.id ? 'active' : ''}`}
            onClick={() => onSelectTrack(track.id)}
          >
            {track.label}
          </button>
        ))}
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
