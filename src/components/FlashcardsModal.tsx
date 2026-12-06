import { useEffect, useMemo, useState } from 'react';
import { X, RotateCw, CheckCircle2, Sparkles, Shuffle, ArrowRight } from 'lucide-react';
import type { Chapter, TrackId } from '../types/curriculum';

interface Flashcard {
  id: string;
  track: TrackId;
  chapterTitle: string;
  topicTitle: string;
  question: string;
  answer: string;
  kind: 'Q&A' | 'Quiz';
}

interface FlashcardsModalProps {
  onClose: () => void;
  chapters: Chapter[];
  completedTopics: Record<string, boolean>;
  onCardMastered: () => void;
}

const TRACK_FILTERS: { id: TrackId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Tracks' },
  { id: 'sql', label: 'SQL' },
  { id: 'python', label: 'Python' },
  { id: 'aws-de', label: 'AWS Data Eng' },
  { id: 'data-stack', label: 'Spark / Airflow / dbt' },
  { id: 'linux', label: 'Linux' },
  { id: 'docker', label: 'Docker' },
  { id: 'k8s', label: 'Kubernetes' },
  { id: 'terraform-sre', label: 'Terraform & SRE' },
  { id: 'data-quality-finops', label: 'Data Quality & FinOps' },
  { id: 'interview-arena', label: 'Interview Arena' },
  { id: 'interview-design', label: 'System Design' },
];

export function FlashcardsModal({
  onClose,
  chapters,
  completedTopics,
  onCardMastered,
}: FlashcardsModalProps) {
  const [trackFilter, setTrackFilter] = useState<TrackId | 'all'>('all');
  const [onlyCompleted, setOnlyCompleted] = useState(false);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const cards = useMemo(() => {
    const list: Flashcard[] = [];
    for (const ch of chapters) {
      if (trackFilter !== 'all' && ch.track !== trackFilter) continue;
      for (const tp of ch.topics) {
        if (onlyCompleted && !completedTopics[`${ch.id}:${tp.id}`]) continue;
        tp.dumbQuestions?.forEach((dq, idx) => {
          list.push({
            id: `${ch.id}:${tp.id}:dq:${idx}`,
            track: ch.track,
            chapterTitle: ch.title,
            topicTitle: tp.title,
            question: dq.q,
            answer: dq.a,
            kind: 'Q&A',
          });
        });
        if (tp.exercise) {
          list.push({
            id: `${ch.id}:${tp.id}:ex`,
            track: ch.track,
            chapterTitle: ch.title,
            topicTitle: tp.title,
            question: tp.exercise.prompt,
            answer: `${tp.exercise.answer} — ${tp.exercise.explanation}`,
            kind: 'Quiz',
          });
        }
      }
    }
    if (shuffleSeed > 0 && list.length > 1) {
      const copy = [...list];
      let s = shuffleSeed;
      for (let i = copy.length - 1; i > 0; i--) {
        s = (s * 1664525 + 1013904223) % 4294967296;
        const j = s % (i + 1);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
    return list;
  }, [chapters, trackFilter, onlyCompleted, completedTopics, shuffleSeed]);

  const safeIndex = cards.length > 0 ? index % cards.length : 0;
  const current = cards[safeIndex];

  const handleNext = (mastered: boolean) => {
    if (mastered) {
      setSessionCount((c) => c + 1);
      onCardMastered();
    }
    setRevealed(false);
    setIndex((i) => (cards.length > 0 ? (i + 1) % cards.length : 0));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ maxWidth: 680 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="modal-search-bar"
          style={{ justifyContent: 'space-between', padding: '0.85rem 1.1rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <Sparkles size={17} style={{ color: 'var(--brand)' }} />
            <span>2-Minute Interview Flashcards</span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '0.15rem 0.5rem',
                borderRadius: 999,
                background: 'var(--brand-soft)',
                color: 'var(--brand)',
              }}
            >
              +{sessionCount * 5} XP this session
            </span>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close flashcards">
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '1rem 1.15rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
            {TRACK_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`preset-chip ${trackFilter === f.id ? 'active' : ''}`}
                style={
                  trackFilter === f.id
                    ? { background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }
                    : undefined
                }
                onClick={() => {
                  setTrackFilter(f.id);
                  setIndex(0);
                  setRevealed(false);
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem',
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
            }}
          >
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={onlyCompleted}
                onChange={(e) => {
                  setOnlyCompleted(e.target.checked);
                  setIndex(0);
                  setRevealed(false);
                }}
              />
              Only completed topics
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <span>
                {cards.length > 0 ? `Card ${safeIndex + 1} of ${cards.length}` : '0 cards'}
              </span>
              <button
                type="button"
                className="preset-chip"
                onClick={() => {
                  setShuffleSeed((s) => s + 1);
                  setIndex(0);
                  setRevealed(false);
                }}
              >
                <Shuffle size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Shuffle
              </button>
            </div>
          </div>

          {current ? (
            <div
              style={{
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                background: 'var(--bg-subtle)',
                minHeight: 200,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1rem',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: 'var(--brand)',
                    marginBottom: '0.45rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  {current.kind} · {current.chapterTitle}
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text)', lineHeight: 1.45 }}>
                  {current.question}
                </div>
              </div>

              {revealed ? (
                <div
                  style={{
                    borderTop: '1px solid var(--border)',
                    paddingTop: '0.9rem',
                    fontSize: '0.95rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.6,
                  }}
                >
                  <strong style={{ color: 'var(--success)', display: 'block', marginBottom: 4 }}>
                    Answer:
                  </strong>
                  {current.answer}
                </div>
              ) : (
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Think of your answer first, then click Reveal Answer.
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', justifyContent: 'flex-end' }}>
                {!revealed ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setRevealed(true)}
                  >
                    <RotateCw size={15} />
                    Reveal Answer
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleNext(false)}
                    >
                      Review Again <ArrowRight size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => handleNext(true)}
                    >
                      <CheckCircle2 size={15} />
                      Got It! (+5 XP)
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No flashcards match this filter yet. Uncheck "Only completed topics" or pick All Tracks!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
