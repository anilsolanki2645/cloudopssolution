import { Code2, Database, Layers, Server, Sparkles } from 'lucide-react';
import type { Chapter, TrackId } from '../types/curriculum';
import type { CareerPathId, GamificationState } from '../utils/gamification';
import { PostgresVisuals } from './PostgresVisuals';

interface HomePageProps {
  chapters: Chapter[];
  completedTopics: Record<string, boolean>;
  bookmarks: Record<string, boolean>;
  onToggleBookmark: (key: string) => void;
  gamification: GamificationState;
  totalXp: number;
  onSelectCareerPath: (id: CareerPathId) => void;
  onOpenFlashcards: () => void;
  onOpenCheatSheets: () => void;
  onOpenTutorials: () => void;
  onOpenPractice: () => void;
  onOpenTopic: (track: TrackId, chapterId: string, topicId: string) => void;
  onOpenTrack: (track: TrackId) => void;
  onOpenLabs: (tab: 'sql' | 'python') => void;
}

export function HomePage({ onOpenTrack, onOpenPractice }: HomePageProps) {
  return (
    <main className="container">
      <section className="hero" style={{ maxWidth: 920, margin: '2rem auto 0', textAlign: 'center' }}>
        <div className="hero-badge" style={{ margin: '0 auto 1rem' }}>
          <Sparkles size={14} />
          CloudOpsSolution · Rebuilt One Step at a Time
        </div>
        <h1>
          Learn <span className="hero-gradient">PostgreSQL, MySQL &amp; DBMS</span> Step by Step
        </h1>
        <p className="hero-lead" style={{ margin: '1rem auto 1.75rem', maxWidth: 680 }}>
          Welcome to <strong>CloudOpsSolution</strong>. Every lesson pairs plain-language explanations,
          real-world analogies, comparison tables, worked SQL, and interactive HTML/SVG visuals:
          <strong> PostgreSQL (84 Topics)</strong>, <strong>MySQL 8.x (36 Topics)</strong>, and{' '}
          <strong>DBMS Internals (45 Topics)</strong>.
        </p>

        <div className="hero-cta-row" style={{ justifyContent: 'center' }}>
          <button type="button" className="btn-primary" onClick={() => onOpenTrack('sql')}>
            <Database size={17} />
            PostgreSQL (84 Topics)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('mysql')}>
            <Server size={17} />
            MySQL 8.x (36 Topics)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('dbms')}>
            <Layers size={17} />
            DBMS (45 Topics)
          </button>
          <button type="button" className="btn-secondary" onClick={onOpenPractice}>
            <Code2 size={17} />
            Practice (60 Q&amp;As + 20 SQL)
          </button>
        </div>
      </section>

      <PostgresVisuals />
    </main>
  );
}
