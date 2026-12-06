import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { PLATFORM_TUTORIALS } from '../data/platformTutorials';
import type { Chapter, TrackId } from '../types/curriculum';

interface SearchModalProps {
  onClose: () => void;
  chapters: Chapter[];
  onSelectTopic: (track: TrackId, chapterId: string, topicId: string) => void;
  onSelectTutorial?: (tutorialId: string) => void;
}

export function SearchModal({ onClose, chapters, onSelectTopic, onSelectTutorial }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const results: {
      kind: 'topic' | 'tutorial';
      track?: TrackId;
      chapterId?: string;
      chapterTitle?: string;
      numberLabel?: string;
      topicId: string;
      topicTitle: string;
      platformLabel?: string;
      snippet: string;
    }[] = [];

    for (const ch of chapters) {
      for (const topic of ch.topics) {
        const searchable = [
          ch.numberLabel,
          ch.title,
          topic.title,
          topic.subtitle ?? '',
          topic.storyHook,
          ...topic.sections.map((s) => `${s.heading} ${s.body.join(' ')}`),
          ...topic.toolbox,
        ]
          .join(' ')
          .toLowerCase();

        if (!q || searchable.includes(q)) {
          results.push({
            kind: 'topic',
            track: ch.track,
            chapterId: ch.id,
            chapterTitle: ch.title,
            numberLabel: ch.numberLabel,
            topicId: topic.id,
            topicTitle: topic.title,
            snippet: topic.subtitle || topic.storyHook.slice(0, 110) + '...',
          });
        }
        if (results.length >= 20) break;
      }
      if (results.length >= 20) break;
    }

    for (const tut of PLATFORM_TUTORIALS) {
      const searchable = [
        tut.platform,
        tut.category,
        tut.title,
        tut.summary,
        ...tut.steps.map((s) => `${s.title} ${s.explanation}`),
      ]
        .join(' ')
        .toLowerCase();
      if (q && searchable.includes(q)) {
        results.push({
          kind: 'tutorial',
          topicId: tut.id,
          topicTitle: tut.title,
          platformLabel: `${tut.platform} Tutorial · ${tut.durationMinutes} min`,
          snippet: tut.summary.slice(0, 115) + '...',
        });
      }
      if (results.length >= 35) break;
    }

    return results;
  }, [chapters, query]);

  const trackLabel = (t: TrackId) =>
    t === 'sql'
      ? 'SQL Mastery'
      : t === 'python'
        ? 'Python Mastery'
        : t === 'linux'
          ? 'Linux & Bash'
          : t === 'aws-de'
            ? 'AWS Data Eng'
            : t === 'data-stack'
              ? 'Spark, Airflow & dbt'
              : t === 'interview-design'
                ? 'System Design & Interview'
                : t === 'py-data'
                  ? 'pandas, boto3 & FastAPI'
                  : t === 'cloud-net-ai'
                    ? 'VPC, Observability & AI RAG'
                    : t === 'projects-multicloud'
                      ? 'Multi-Cloud & Projects'
                      : t === 'terraform-sre'
                        ? 'Terraform, GitOps & SRE'
                        : t === 'interview-arena'
                          ? 'Interview & Troubleshooting Arena'
                          : t === 'data-quality-finops'
                            ? 'Data Quality, CDC, FinOps & DevSecOps'
                            : t === 'docker'
                  ? 'Docker & Containers'
                  : t === 'k8s'
                    ? 'Kubernetes & CI/CD'
                    : 'Cloud & Data Eng';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-wrap">
          <Search size={18} color="var(--text-muted)" />
          <input
            ref={inputRef}
            className="search-input"
            placeholder="Search topics, SQL clauses (JOIN, GROUP BY, ACID), Python (decorators, generators), Cloud..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
            <X size={16} />
          </button>
        </div>
        <div className="search-results">
          {matches.length === 0 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No matching topics found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            matches.map((m) => (
              <button
                key={`${m.kind}-${m.chapterId ?? 'tut'}-${m.topicId}`}
                type="button"
                className="search-result-btn"
                onClick={() => {
                  if (m.kind === 'tutorial' && onSelectTutorial) {
                    onSelectTutorial(m.topicId);
                  } else if (m.track && m.chapterId) {
                    onSelectTopic(m.track, m.chapterId, m.topicId);
                  }
                  onClose();
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.73rem', fontWeight: 700, color: m.kind === 'tutorial' ? 'var(--accent-sql)' : 'var(--brand)' }}>
                    {m.kind === 'tutorial'
                      ? m.platformLabel
                      : `${trackLabel(m.track!)} · ${m.numberLabel}: ${m.chapterTitle}`}
                  </span>
                  <ArrowRight size={14} color="var(--text-muted)" />
                </div>
                <strong style={{ fontSize: '0.94rem' }}>{m.topicTitle}</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{m.snippet}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
