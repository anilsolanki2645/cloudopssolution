import {
  ArrowRight,
  BookOpen,
  Cloud,
  Code2,
  Compass,
  Cpu,
  Database,
  Flame,
  FolderKanban,
  Globe,
  HardDrive,
  Layers,
  Server,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { Chapter, TrackId } from '../types/curriculum';
import type { CareerPathId, GamificationState } from '../utils/gamification';
import { PostgresVisuals } from './PostgresVisuals';
import type { SavedLessonState } from './RoadmapPage';

interface HomePageProps {
  chapters: Chapter[];
  completedTopics: Record<string, boolean>;
  bookmarks: Record<string, boolean>;
  onToggleBookmark: (key: string) => void;
  gamification: GamificationState;
  totalXp: number;
  lastLesson: SavedLessonState | null;
  onSelectCareerPath: (id: CareerPathId) => void;
  onOpenFlashcards: () => void;
  onOpenCheatSheets: () => void;
  onOpenTutorials: () => void;
  onOpenPractice: () => void;
  onOpenRoadmaps: () => void;
  onOpenDebugLab?: () => void;
  onResumeLesson: () => void;
  onOpenTopic: (track: TrackId, chapterId: string, topicId: string) => void;
  onOpenTrack: (track: TrackId) => void;
  onOpenLabs: (tab: 'sql' | 'python') => void;
}

export function HomePage({
  lastLesson,
  onOpenRoadmaps,
  onOpenDebugLab,
  onResumeLesson,
  onOpenTrack,
  onOpenPractice,
}: HomePageProps) {
  const scrollToCatalog = () => {
    const el = document.getElementById('home-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="container">
      {/* Hero */}
      <section className="hero hp-hero">
        <div className="hero-badge" style={{ margin: '0 auto 1rem' }}>
          <Sparkles size={14} />
          CloudOpsSolution · Data, Cloud &amp; SQL Academy
        </div>
        <h1>Big things begin with a small dataset.</h1>
        <p className="hero-lead hp-hero-lead">
          Explore SQL, Python, cloud, and data engineering through interactive lessons, worked examples, and hands-on practice.
        </p>

        <div className="hero-cta-row" style={{ justifyContent: 'center' }}>
          <button type="button" className="btn-primary" onClick={onOpenRoadmaps}>
            <Compass size={17} />
            Start Learning
          </button>
          {lastLesson && (
            <button type="button" className="btn-secondary" onClick={onResumeLesson}>
              <BookOpen size={17} />
              Continue Learning: {lastLesson.title}
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={scrollToCatalog}>
            Explore Topics
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Existing Interactive Visuals — preserved intact */}
      <PostgresVisuals onOpenDebugLab={onOpenDebugLab} />

      {/* Three Clear Learning Paths */}
      <section className="hp-paths-section" aria-labelledby="hp-paths-heading">
        <div className="hp-section-head">
          <h2 id="hp-paths-heading">Choose Where to Begin</h2>
          <p>Pick the path that fits your goal today — foundations, hands-on debugging, or an end-to-end project.</p>
        </div>

        <div className="hp-paths-grid">
          <article className="hp-path-card">
            <div className="hp-path-icon">
              <Compass size={20} />
            </div>
            <h3>Learn the Foundations</h3>
            <p>
              Follow the guided roadmap across PostgreSQL, Python 3.12, and Database Internals before branching into cloud platforms.
            </p>
            <button type="button" className="pg-step-pill active" onClick={onOpenRoadmaps}>
              Open Learning Roadmaps <ArrowRight size={13} />
            </button>
          </article>

          <article className="hp-path-card">
            <div className="hp-path-icon">
              <Code2 size={20} />
            </div>
            <h3>Practise Your Skills</h3>
            <p>
              Tackle 80 interview &amp; SQL challenges, debug the missing-customer LEFT JOIN bug in SQLite, or compare PostgreSQL vs. SQL Server syntax.
            </p>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button type="button" className="pg-step-pill active" onClick={onOpenPractice}>
                Open Practice Pack <ArrowRight size={13} />
              </button>
              {onOpenDebugLab && (
                <button type="button" className="pg-step-pill" onClick={onOpenDebugLab}>
                  SQL Debug Lab
                </button>
              )}
            </div>
          </article>

          <article className="hp-path-card">
            <div className="hp-path-icon">
              <FolderKanban size={20} />
            </div>
            <h3>Build a Data Project</h3>
            <p>
              Work through the synthetic sales CSV reconciliation ($169 target) and simulated Raw-to-Curated warehouse pipeline with zero cloud account required.
            </p>
            {onOpenDebugLab ? (
              <button type="button" className="pg-step-pill active" onClick={onOpenDebugLab}>
                Launch CSV &amp; Pipeline Lab <ArrowRight size={13} />
              </button>
            ) : (
              <button type="button" className="pg-step-pill active" onClick={onOpenRoadmaps}>
                Open Guided Lab <ArrowRight size={13} />
              </button>
            )}
          </article>
        </div>
      </section>

      {/* Grouped Course Catalog */}
      <section id="home-catalog" className="hp-catalog-section" aria-labelledby="hp-catalog-heading">
        <div className="hp-section-head">
          <h2 id="hp-catalog-heading">Explore All Topics &amp; Tracks</h2>
          <p>Jump straight into any database engine, cloud data platform, or Python track — your progress saves locally on this device.</p>
        </div>

        <div className="hp-catalog-groups">
          <div className="hp-catalog-group">
            <h3 className="hp-group-label">Databases &amp; Internals</h3>
            <div className="hp-track-row">
              <button type="button" className="btn-secondary" onClick={() => onOpenTrack('sql')}>
                <Database size={16} /> PostgreSQL (84)
              </button>
              <button type="button" className="btn-secondary" onClick={() => onOpenTrack('mysql')}>
                <Server size={16} /> MySQL (36)
              </button>
              <button type="button" className="btn-secondary" onClick={() => onOpenTrack('oracle')}>
                <Cpu size={16} /> Oracle (36)
              </button>
              <button type="button" className="btn-secondary" onClick={() => onOpenTrack('sqlserver')}>
                <HardDrive size={16} /> SQL Server (36)
              </button>
              <button type="button" className="btn-secondary" onClick={() => onOpenTrack('dbms')}>
                <Layers size={16} /> DBMS Internals (45)
              </button>
            </div>
          </div>

          <div className="hp-catalog-group">
            <h3 className="hp-group-label">Cloud &amp; Data Platforms</h3>
            <div className="hp-track-row">
              <button type="button" className="btn-secondary" onClick={() => onOpenTrack('snowflake')}>
                <Cloud size={16} /> Snowflake (36)
              </button>
              <button type="button" className="btn-secondary" onClick={() => onOpenTrack('databricks')}>
                <Sparkles size={16} /> Databricks (36)
              </button>
              <button type="button" className="btn-secondary" onClick={() => onOpenTrack('aws')}>
                <Flame size={16} /> AWS Cloud &amp; DE (36)
              </button>
              <button type="button" className="btn-secondary" onClick={() => onOpenTrack('azure')}>
                <Globe size={16} /> Azure &amp; Fabric (36)
              </button>
            </div>
          </div>

          <div className="hp-catalog-group">
            <h3 className="hp-group-label">Programming &amp; Hands-On Practice</h3>
            <div className="hp-track-row">
              <button type="button" className="btn-secondary" onClick={() => onOpenTrack('python')}>
                <Terminal size={16} /> Python 3.12 (36)
              </button>
              <button type="button" className="btn-secondary" onClick={onOpenPractice}>
                <Code2 size={16} /> Practice Pack (80)
              </button>
              {onOpenDebugLab && (
                <button type="button" className="btn-secondary" onClick={onOpenDebugLab}>
                  <Sparkles size={16} /> LEFT JOIN Debug Lab
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
