import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  Lightbulb,
  AlertTriangle,
  ScanSearch,
  Cloud,
  Copy,
  Check,
  Play,
  HelpCircle,
  Pencil,
  Wrench,
  Menu,
  X,
  Bookmark,
  Share2,
  Table as TableIcon,
} from 'lucide-react';
import type { Chapter, CodeBlock, PencilQuiz, TrackId } from '../types/curriculum';
import { DIALECT_COMPARISONS } from '../data/dialectExplorer';
import { LessonVisual } from './LessonVisual';

interface TutorialReaderProps {
  track: TrackId;
  chapters: Chapter[];
  activeChapterId: string;
  activeTopicId: string;
  completedTopics: Record<string, boolean>;
  bookmarks?: Record<string, boolean>;
  onSelectTopic: (chapterId: string, topicId: string) => void;
  onToggleComplete: (key: string) => void;
  onToggleBookmark?: (key: string) => void;
  onRunInLab: (lang: 'sql' | 'python', code: string) => void;
  showBackToRoadmap?: boolean;
  onBackToRoadmap?: () => void;
  onOpenDialectExplorer?: (comparisonId: string) => void;
}

function renderFormattedText(text: string) {
  // Splits inline **bold** and `code` cleanly without unsafe HTML injection
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return <strong key={i}>{tok.slice(2, -2)}</strong>;
    }
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code key={i} className="inline-code">
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

function CodeBlockCard({
  block,
  onRunInLab,
}: {
  block: CodeBlock;
  onRunInLab: (lang: 'sql' | 'python', code: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="code-card">
      <div className="code-card-head">
        <span>
          <strong>{(block.language || 'code').toUpperCase()}</strong>
          {block.title ? ` · ${block.title}` : ''}
        </span>
        <div className="code-card-actions">
          {block.runnable && (block.language === 'sql' || block.language === 'python') && (
            <button
              type="button"
              className="code-btn run-btn"
              onClick={() => onRunInLab(block.language === 'sql' ? 'sql' : 'python', block.code)}
            >
              <Play size={12} /> Run in Live {block.language === 'sql' ? 'SQL' : 'Python'} Lab
            </button>
          )}
          <button type="button" className="code-btn" onClick={handleCopy}>
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <pre className="code-pre">
        <code>{block.code}</code>
      </pre>
      {block.explanation && <div className="code-explanation">{renderFormattedText(block.explanation)}</div>}
      {block.expectedOutput && (
        <div className="code-output-preview">
          <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '0.2rem' }}>OUTPUT PREVIEW:</div>
          {block.expectedOutput}
        </div>
      )}
    </div>
  );
}

function PencilQuizCard({ exercise }: { exercise: PencilQuiz }) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  return (
    <section className="pencil-box">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <Pencil size={18} color="var(--accent-py)" />
        <h3 style={{ fontSize: '1.05rem' }}>Sharpen Your Pencil</h3>
      </div>
      <p style={{ margin: '0 0 0.75rem', fontSize: '0.95rem' }}>
        {renderFormattedText(exercise.prompt)}
      </p>
      {exercise.codeSnippet && (
        <pre className="code-pre" style={{ borderRadius: 10, background: 'var(--bg-code)', marginBottom: '0.85rem' }}>
          <code>{exercise.codeSnippet}</code>
        </pre>
      )}

      {exercise.options && (
        <div className="pencil-options">
          {exercise.options.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`pencil-opt-btn ${selectedOption === opt ? 'selected' : ''}`}
              onClick={() => {
                setSelectedOption(opt);
                setShowSolution(true);
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {!showSolution ? (
        <button type="button" className="btn-secondary" onClick={() => setShowSolution(true)}>
          Reveal Answer &amp; Explanation
        </button>
      ) : (
        <div
          style={{
            marginTop: '0.75rem',
            padding: '0.85rem 1rem',
            borderRadius: 10,
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
          }}
        >
          {selectedOption && (
            <div
              style={{
                fontWeight: 700,
                marginBottom: '0.35rem',
                color: selectedOption === exercise.answer ? 'var(--success)' : 'var(--danger)',
              }}
            >
              {selectedOption === exercise.answer
                ? 'Spot on! Correct answer.'
                : `Not quite — expected: ${exercise.answer}`}
            </div>
          )}
          <div style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}>
            <strong>Answer:</strong> {renderFormattedText(exercise.answer)}
          </div>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            {renderFormattedText(exercise.explanation)}
          </div>
        </div>
      )}
    </section>
  );
}

export function TutorialReader({
  track,
  chapters,
  activeChapterId,
  activeTopicId,
  completedTopics,
  bookmarks = {},
  onSelectTopic,
  onToggleComplete,
  onToggleBookmark,
  onRunInLab,
  showBackToRoadmap = false,
  onBackToRoadmap,
  onOpenDialectExplorer,
}: TutorialReaderProps) {
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeChapterId, activeTopicId]);

  const activeChapter = chapters.find((c) => c.id === activeChapterId) ?? chapters[0];
  const activeTopic =
    activeChapter?.topics.find((t) => t.id === activeTopicId) ?? activeChapter?.topics[0];

  if (!activeChapter || !activeTopic) {
    return (
      <div className="container">
        <p>No curriculum loaded for this track.</p>
      </div>
    );
  }

  // Flatten topics for Previous / Next navigation
  const flatList = chapters.flatMap((ch) =>
    ch.topics.map((t) => ({ chapterId: ch.id, chapterLabel: ch.numberLabel, topic: t }))
  );
  const currentIdx = flatList.findIndex(
    (item) => item.chapterId === activeChapter.id && item.topic.id === activeTopic.id
  );
  const prevItem = currentIdx > 0 ? flatList[currentIdx - 1] : null;
  const nextItem = currentIdx < flatList.length - 1 ? flatList[currentIdx + 1] : null;

  const topicKey = `${activeChapter.id}:${activeTopic.id}`;
  const isDone = Boolean(completedTopics[topicKey]);
  const isSaved = Boolean(bookmarks[topicKey]);

  const handleShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };
  const trackCompletedCount = flatList.filter(
    (item) => completedTopics[`${item.chapterId}:${item.topic.id}`]
  ).length;
  const trackProgressPct =
    flatList.length > 0 ? Math.round((trackCompletedCount / flatList.length) * 100) : 0;

  const trackTitle =
    track === 'sql'
      ? 'PostgreSQL Mastery Track'
      : track === 'mysql'
        ? 'MySQL 8.x Track'
        : track === 'oracle'
          ? 'Oracle 19c / 23ai Track'
          : track === 'sqlserver'
            ? 'SQL Server (T-SQL) Track'
            : track === 'snowflake'
              ? 'Snowflake Data Cloud Track'
              : track === 'databricks'
                ? 'Databricks Lakehouse Track'
                : track === 'aws'
                  ? 'AWS Cloud & Data Engineering'
                  : track === 'azure'
                    ? 'Microsoft Azure & Fabric Track'
                    : track === 'dbms'
                      ? 'DBMS Internals & Algorithms'
                      : track === 'python'
                        ? 'Python 3.12+ Mastery Track'
                        : 'Cloud & Data Engineering';

  const toggleChapter = (id: string) => {
    setExpandedChapters((prev) => {
      const current = prev[id] ?? id === activeChapter.id;
      return { ...prev, [id]: !current };
    });
  };

  const calloutIcon = (type: string) => {
    if (type === 'brain-tip') return <Lightbulb size={16} />;
    if (type === 'watch-out') return <AlertTriangle size={16} />;
    if (type === 'anatomy') return <ScanSearch size={16} />;
    return <Cloud size={16} />;
  };

  return (
    <div className="tutorial-layout">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-track-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>{trackTitle}</h2>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={16} />
            </button>
          </div>
          <p>
            {chapters.length} Chapters · {flatList.length} Topics ({trackCompletedCount} done)
          </p>
          <div
            style={{
              height: 6,
              borderRadius: 999,
              background: 'var(--bg-subtle)',
              marginTop: '0.55rem',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${trackProgressPct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--brand), var(--accent-sql))',
                transition: 'width 0.25s ease',
              }}
            />
          </div>
        </div>

        {chapters.map((ch) => {
          const isCurrentCh = ch.id === activeChapter.id;
          const expanded = expandedChapters[ch.id] ?? isCurrentCh;
          return (
            <div key={ch.id} className="chapter-group">
              <button
                type="button"
                className={`chapter-toggle ${isCurrentCh ? 'active-chapter' : ''}`}
                onClick={() => toggleChapter(ch.id)}
              >
                <div>
                  <span className="chapter-num-label">{ch.numberLabel}</span>
                  <span>{ch.title}</span>
                </div>
                {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
              </button>

              {expanded && (
                <ul className="topic-nav-list">
                  {ch.topics.map((t) => {
                    const key = `${ch.id}:${t.id}`;
                    const done = Boolean(completedTopics[key]);
                    const active = isCurrentCh && t.id === activeTopic.id;
                    return (
                      <li key={t.id}>
                        <button
                          type="button"
                          className={`topic-nav-btn ${active ? 'active' : ''}`}
                          onClick={() => {
                            onSelectTopic(ch.id, t.id);
                            setSidebarOpen(false);
                          }}
                        >
                          <span>{t.title}</span>
                          {done && <CheckCircle2 size={14} color="var(--success)" style={{ flexShrink: 0 }} />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </aside>

      {/* Main Lesson Content */}
      <article className="lesson-main">
        {showBackToRoadmap && onBackToRoadmap && (
          <div className="rm-back-banner">
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text)' }}>
              Opened from Learning Roadmap
            </span>
            <button type="button" className="pg-step-pill active" onClick={onBackToRoadmap}>
              <ArrowLeft size={14} />
              Back to roadmap
            </button>
          </div>
        )}
        {(() => {
          const matchingComparison = onOpenDialectExplorer
            ? DIALECT_COMPARISONS.find((comp) =>
                comp.relatedTopics.some((rt) => rt.track === track && rt.topicId === activeTopic.id)
              )
            : undefined;
          if (!matchingComparison) return null;
          return (
            <div className="rm-back-banner" style={{ marginBottom: '0.85rem' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text)' }}>
                Compare this pattern in PostgreSQL vs. SQL Server: <strong>{matchingComparison.title}</strong>
              </span>
              <button
                type="button"
                className="pg-step-pill active"
                onClick={() => onOpenDialectExplorer?.(matchingComparison.id)}
              >
                Open SQL Dialect Explorer
              </button>
            </div>
          );
        })()}
        <div className="lesson-breadcrumb">
          <button
            type="button"
            className="btn-secondary mobile-menu-btn"
            style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={15} /> Chapters
          </button>
          <span>{trackTitle}</span>
          <span>/</span>
          <span>
            {activeChapter.numberLabel}: {activeChapter.title}
          </span>
        </div>

        <header className="lesson-header">
          <h1>{activeTopic.title}</h1>
          {activeTopic.subtitle && (
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              {activeTopic.subtitle}
            </p>
          )}
          <div className="lesson-meta-row">
            <span className="meta-chip">
              <Clock size={13} /> {activeTopic.readTimeMinutes} min read
            </span>
            <button
              type="button"
              className={`complete-toggle-btn ${isDone ? 'completed' : ''}`}
              onClick={() => onToggleComplete(topicKey)}
            >
              {isDone ? <CheckCircle2 size={15} /> : <Circle size={15} />}
              {isDone ? 'Completed' : 'Mark Complete'}
            </button>
            {onToggleBookmark && (
              <button
                type="button"
                className="preset-chip"
                style={
                  isSaved
                    ? { background: 'var(--accent-py-soft)', color: 'var(--accent-py)', borderColor: 'var(--accent-py)', fontWeight: 700 }
                    : undefined
                }
                onClick={() => onToggleBookmark(topicKey)}
              >
                <Bookmark size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {isSaved ? 'Saved' : 'Save for Review'}
              </button>
            )}
            <button type="button" className="preset-chip" onClick={handleShareLink}>
              {linkCopied ? (
                <>
                  <Check size={14} style={{ verticalAlign: 'middle', marginRight: 4, color: 'var(--success)' }} />
                  Link Copied!
                </>
              ) : (
                <>
                  <Share2 size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Share
                </>
              )}
            </button>
          </div>
        </header>

        {/* Story Hook */}
        <section className="story-hook">
          <div className="story-hook-label">
            <BookOpen size={14} /> The Story &amp; Problem Setup
          </div>
          <p>{renderFormattedText(activeTopic.storyHook)}</p>
        </section>

        {/* Interactive Visual Graphic / Animation */}
        {activeTopic.visualId && <LessonVisual visualId={activeTopic.visualId} />}

        {/* Content Sections */}
        {activeTopic.sections.map((sec, idx) => (
          <section key={idx} className="lesson-section">
            <h2>{sec.heading}</h2>
            {sec.body.map((para, pIdx) => (
              <p key={pIdx}>{renderFormattedText(para)}</p>
            ))}

            {sec.callout && (
              <div className={`callout callout-${sec.callout.type}`}>
                <div className="callout-title">
                  {calloutIcon(sec.callout.type)}
                  {sec.callout.title}
                </div>
                <p>{renderFormattedText(sec.callout.text)}</p>
              </div>
            )}

            {sec.tablePreview && (
              <div className="table-card">
                <div className="table-card-head">
                  <TableIcon size={15} color="var(--brand)" />
                  {sec.tablePreview.title ?? 'Table Preview'}
                </div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        {sec.tablePreview.columns.map((col, cIdx) => (
                          <th key={cIdx}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sec.tablePreview.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx}>
                              {cell === null ? <span className="null-pill">NULL</span> : String(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {sec.tablePreview.caption && (
                  <div className="table-caption">{sec.tablePreview.caption}</div>
                )}
              </div>
            )}

            {sec.codeBlocks?.map((block, bIdx) => (
              <CodeBlockCard key={bIdx} block={block} onRunInLab={onRunInLab} />
            ))}
          </section>
        ))}

        {/* There Are No Dumb Questions */}
        {activeTopic.dumbQuestions && activeTopic.dumbQuestions.length > 0 && (
          <section className="qa-box">
            <h3 className="qa-box-title">
              <HelpCircle size={19} color="var(--brand)" />
              There Are No Dumb Questions
            </h3>
            {activeTopic.dumbQuestions.map((qa, qIdx) => (
              <div key={qIdx} className="qa-item">
                <div className="qa-q">Q: {renderFormattedText(qa.q)}</div>
                <p className="qa-a">
                  <strong>A:</strong> {renderFormattedText(qa.a)}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Sharpen Your Pencil */}
        {activeTopic.exercise && (
          <PencilQuizCard key={topicKey} exercise={activeTopic.exercise} />
        )}

        {/* Your Toolbox */}
        <section className="toolbox-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Wrench size={18} color="var(--accent-sql)" />
            <h3 style={{ fontSize: '1.05rem' }}>Your Toolbox · Bullet Points</h3>
          </div>
          <ul className="toolbox-list">
            {activeTopic.toolbox.map((item, tIdx) => (
              <li key={tIdx}>{renderFormattedText(item)}</li>
            ))}
          </ul>
        </section>

        {/* Next / Prev Navigation */}
        <nav className="lesson-nav-footer" aria-label="Lesson navigation">
          {prevItem ? (
            <button
              type="button"
              className="lesson-nav-card"
              onClick={() => onSelectTopic(prevItem.chapterId, prevItem.topic.id)}
            >
              <span>← Previous ({prevItem.chapterLabel})</span>
              <strong>{prevItem.topic.title}</strong>
            </button>
          ) : (
            <div />
          )}

          {nextItem && (
            <button
              type="button"
              className="lesson-nav-card"
              style={{ textAlign: 'right' }}
              onClick={() => onSelectTopic(nextItem.chapterId, nextItem.topic.id)}
            >
              <span>Next ({nextItem.chapterLabel}) →</span>
              <strong>{nextItem.topic.title}</strong>
            </button>
          )}
        </nav>
      </article>
    </div>
  );
}
