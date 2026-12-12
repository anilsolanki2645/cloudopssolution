import { Database, Sparkles } from 'lucide-react';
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

export function HomePage({ onOpenTrack }: HomePageProps) {
  return (
    <main className="container">
      <section className="hero" style={{ maxWidth: 920, margin: '2rem auto 0', textAlign: 'center' }}>
        <div className="hero-badge" style={{ margin: '0 auto 1rem' }}>
          <Sparkles size={14} />
          CloudOpsSolution · Rebuilt One Step at a Time
        </div>
        <h1>
          Learn <span className="hero-gradient">SQL &amp; PostgreSQL</span> From Introduction to Advanced
        </h1>
        <p className="hero-lead" style={{ margin: '1rem auto 1.75rem', maxWidth: 680 }}>
          Welcome to <strong>CloudOpsSolution</strong>. Instead of throwing everything at you at once, we are
          building this academy <strong>one technology at a time</strong>—deep, clear, and backed by real-world
          scenarios. We start with <strong>SQL &amp; PostgreSQL</strong>: every concept from basic queries to
          indexing, MVCC, partitioning, and production administration, explained step by step.
        </p>

        <div className="hero-cta-row" style={{ justifyContent: 'center' }}>
          <button type="button" className="btn-primary" onClick={() => onOpenTrack('sql')}>
            <Database size={17} />
            Start PostgreSQL Curriculum
          </button>
        </div>
      </section>

      <PostgresVisuals />
    </main>
  );
}
