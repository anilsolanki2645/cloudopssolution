import {
  BookOpen,
  Cloud,
  Code2,
  Compass,
  Cpu,
  Database,
  Flame,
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
  return (
    <main className="container">
      <section className="hero" style={{ maxWidth: 920, margin: '2rem auto 0', textAlign: 'center' }}>
        <div className="hero-badge" style={{ margin: '0 auto 1rem' }}>
          <Sparkles size={14} />
          CloudOpsSolution · Rebuilt One Step at a Time
        </div>
        <h1>
          Learn <span className="hero-gradient">Databases, Data &amp; Python</span> Step by Step
        </h1>
        <p className="hero-lead" style={{ margin: '1rem auto 1.5rem', maxWidth: 680 }}>
          Welcome to <strong>CloudOpsSolution</strong>. Plain-language explanations, real-world analogies,
          worked code, comparison tables, and interactive HTML/SVG visuals across{' '}
          <strong>PostgreSQL (84)</strong>, <strong>MySQL (36)</strong>,{' '}
          <strong>Oracle (36)</strong>, <strong>SQL Server (36)</strong>,{' '}
          <strong>Snowflake (36)</strong>, <strong>Databricks (36)</strong>,{' '}
          <strong>AWS (36)</strong>, <strong>Azure (36)</strong>,{' '}
          <strong>Python 3.12 (36)</strong>, and <strong>DBMS Internals (45)</strong>.
        </p>

        <div className="hero-cta-row" style={{ justifyContent: 'center', marginBottom: '1rem' }}>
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
          <button type="button" className="btn-secondary" onClick={onOpenPractice}>
            <Code2 size={17} />
            Practice (80)
          </button>
        </div>

        <div className="hero-cta-row" style={{ justifyContent: 'center' }}>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('sql')}>
            <Database size={16} />
            PostgreSQL (84)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('mysql')}>
            <Server size={16} />
            MySQL (36)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('oracle')}>
            <Cpu size={16} />
            Oracle (36)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('sqlserver')}>
            <HardDrive size={16} />
            SQL Server (36)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('snowflake')}>
            <Cloud size={16} />
            Snowflake (36)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('databricks')}>
            <Sparkles size={16} />
            Databricks (36)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('aws')}>
            <Flame size={16} />
            AWS (36)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('azure')}>
            <Globe size={16} />
            Azure (36)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('python')}>
            <Terminal size={16} />
            Python (36)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('dbms')}>
            <Layers size={16} />
            DBMS (45)
          </button>
        </div>
      </section>

      <PostgresVisuals onOpenDebugLab={onOpenDebugLab} />
    </main>
  );
}
