import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  PLATFORM_TUTORIALS,
  type PlatformTutorial,
  type TutorialPlatform,
} from '../data/platformTutorials';

interface TutorialsHubProps {
  initialTutorialId?: string;
  onTutorialComplete: (tutorialId: string) => void;
  completedTutorials: Record<string, boolean>;
}

const PLATFORMS: (TutorialPlatform | 'All')[] = [
  'All',
  'Snowflake',
  'AWS',
  'Azure',
  'GCP',
  'Databricks',
  'dbt',
];

const STEPS_STORAGE_KEY = 'cloudopssolution_tutorial_steps_v1';

export function TutorialsHub({
  initialTutorialId,
  onTutorialComplete,
  completedTutorials,
}: TutorialsHubProps) {
  const [platformFilter, setPlatformFilter] = useState<TutorialPlatform | 'All'>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(initialTutorialId ?? null);
  const [prevInitialId, setPrevInitialId] = useState(initialTutorialId);
  if (initialTutorialId !== prevInitialId) {
    setPrevInitialId(initialTutorialId);
    setActiveId(initialTutorialId ?? null);
  }
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [doneSteps, setDoneSteps] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STEPS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STEPS_STORAGE_KEY, JSON.stringify(doneSteps));
    } catch {
      // ignore storage errors
    }
  }, [doneSteps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLATFORM_TUTORIALS.filter((t) => {
      if (platformFilter !== 'All' && t.platform !== platformFilter) return false;
      if (difficultyFilter !== 'All' && t.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.platform.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [platformFilter, difficultyFilter, query]);

  const activeTutorial: PlatformTutorial | null =
    PLATFORM_TUTORIALS.find((t) => t.id === activeId) ?? null;

  const toggleStep = (tutId: string, stepNumber: number) => {
    const key = `${tutId}:step-${stepNumber}`;
    setDoneSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCopy = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  if (activeTutorial) {
    const stepsCompleted = activeTutorial.steps.filter(
      (s) => doneSteps[`${activeTutorial.id}:step-${s.stepNumber}`]
    ).length;
    const isFinished = Boolean(completedTutorials[activeTutorial.id]);

    return (
      <main className="container" style={{ maxWidth: 980 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <button
            type="button"
            className="preset-chip"
            onClick={() => {
              setActiveId(null);
              window.location.hash = 'tutorials';
            }}
          >
            <ArrowLeft size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Back to All Tutorials
          </button>

          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Step Progress: <strong>{stepsCompleted}/{activeTutorial.steps.length}</strong>
          </span>
        </div>

        <article className="pipeline-box" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span
              className="pillar-tag"
              style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
            >
              {activeTutorial.platform}
            </span>
            <span className="preset-chip">{activeTutorial.category}</span>
            <span className="preset-chip">{activeTutorial.difficulty}</span>
            <span className="preset-chip">
              <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {activeTutorial.durationMinutes} min
            </span>
          </div>

          <h1 style={{ fontSize: '1.75rem', margin: '0.25rem 0 0.55rem' }}>{activeTutorial.title}</h1>
          <p style={{ margin: '0 0 1rem', color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
            {activeTutorial.summary}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
              gap: '0.85rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border)',
              fontSize: '0.86rem',
            }}
          >
            <div>
              <strong style={{ display: 'block', marginBottom: 4 }}>Prerequisites</strong>
              <ul style={{ margin: 0, paddingLeft: '1.1rem', color: 'var(--text-secondary)' }}>
                {activeTutorial.prerequisites.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div>
              <strong style={{ display: 'block', marginBottom: 4 }}>What You Will Build</strong>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{activeTutorial.outcome}</p>
            </div>
          </div>
        </article>

        {/* Numbered Hands-On Steps */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1.15rem' }}>
          {activeTutorial.steps.map((step) => {
            const stepKey = `${activeTutorial.id}:step-${step.stepNumber}`;
            const checked = Boolean(doneSteps[stepKey]);
            return (
              <section
                key={step.stepNumber}
                className="pipeline-box"
                style={{
                  borderColor: checked ? 'var(--success)' : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 999,
                        display: 'grid',
                        placeItems: 'center',
                        fontWeight: 800,
                        fontSize: '0.82rem',
                        background: checked ? 'var(--success)' : 'var(--brand)',
                        color: '#fff',
                        flexShrink: 0,
                      }}
                    >
                      {step.stepNumber}
                    </span>
                    <h2 style={{ fontSize: '1.15rem', margin: 0 }}>{step.title}</h2>
                  </div>

                  <button
                    type="button"
                    className="preset-chip"
                    style={
                      checked
                        ? { background: 'var(--success-soft)', color: 'var(--success)', borderColor: 'var(--success)' }
                        : undefined
                    }
                    onClick={() => toggleStep(activeTutorial.id, step.stepNumber)}
                  >
                    <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {checked ? 'Step Done' : 'Mark Step Done'}
                  </button>
                </div>

                <p style={{ margin: '0 0 0.85rem', color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                  {step.explanation}
                </p>

                <div className="code-card">
                  <div className="code-card-head">
                    <span>
                      <strong>{step.language.toUpperCase()}</strong>
                    </span>
                    <button
                      type="button"
                      className="preset-chip"
                      onClick={() => handleCopy(stepKey, step.code)}
                    >
                      {copiedKey === stepKey ? (
                        <>
                          <Check size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                          Copy Code
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="code-pre">
                    <code>{step.code}</code>
                  </pre>
                </div>

                {step.tip && (
                  <div className="callout callout-brain-tip" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                    <div className="callout-title">Pro Tip</div>
                    <p style={{ margin: 0 }}>{step.tip}</p>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setActiveId(null);
              window.location.hash = 'tutorials';
            }}
          >
            <ArrowLeft size={15} />
            All Platform Tutorials
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={() => onTutorialComplete(activeTutorial.id)}
          >
            <CheckCircle2 size={16} />
            {isFinished ? 'Tutorial Completed!' : 'Mark Tutorial Complete (+30 XP)'}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="section-header" style={{ marginTop: 0 }}>
        <div>
          <div className="section-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={14} /> Hands-On Step-by-Step Labs
          </div>
          <h1 style={{ fontSize: '2rem', margin: '0.25rem 0 0.4rem' }}>
            Data Engineering &amp; Cloud Platform Tutorials
          </h1>
          <p className="section-sub">
            Official-style, step-by-step hands-on guides for <strong>Snowflake, AWS, Azure, GCP, Databricks &amp; dbt</strong>—with
            exact SQL, PySpark, and CLI commands you can follow start to finish.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.85rem',
          marginBottom: '1.5rem',
        }}
      >
        <div className="track-tabs" style={{ margin: 0, flexWrap: 'wrap' }}>
          {PLATFORMS.map((p) => {
            const cnt = p === 'All'
              ? PLATFORM_TUTORIALS.length
              : PLATFORM_TUTORIALS.filter((t) => t.platform === p).length;
            return (
              <button
                key={p}
                type="button"
                className={`track-tab-btn ${platformFilter === p ? 'active' : ''}`}
                onClick={() => setPlatformFilter(p)}
              >
                {p} ({cnt})
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <select
            value={difficultyFilter}
            onChange={(e) =>
              setDifficultyFilter(e.target.value as 'All' | 'Beginner' | 'Intermediate' | 'Advanced')
            }
            aria-label="Filter by difficulty"
            style={{
              padding: '0.45rem 0.7rem',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--bg-elevated)',
              color: 'var(--text)',
              fontSize: '0.84rem',
            }}
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.45rem 0.75rem',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--bg-elevated)',
              flex: '1 1 220px',
              minWidth: 0,
              maxWidth: '100%',
            }}
          >
            <Search size={15} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter tutorials (e.g. JSON, Delta, Glue)..."
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: 'var(--text)',
                width: '100%',
                fontSize: '0.86rem',
              }}
            />
          </div>
        </div>
      </div>

      {/* Tutorials Grid */}
      <section className="chapters-grid">
        {filtered.map((tut) => {
          const stepsDone = tut.steps.filter((s) => doneSteps[`${tut.id}:step-${s.stepNumber}`]).length;
          const isFinished = Boolean(completedTutorials[tut.id]);
          return (
            <article key={tut.id} className="chapter-preview-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div className="chapter-badge-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Layers size={12} /> {tut.platform}
                  </span>
                  <span>
                    {tut.difficulty} · {tut.durationMinutes} min
                  </span>
                </div>
                <h3 style={{ margin: '0.55rem 0 0.4rem', fontSize: '1.1rem' }}>{tut.title}</h3>
                <p style={{ margin: '0 0 0.85rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {tut.summary}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.78rem', color: isFinished ? 'var(--success)' : 'var(--text-muted)', fontWeight: 600 }}>
                  {isFinished ? '✓ Completed' : `${stepsDone}/${tut.steps.length} steps done`}
                </span>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    setActiveId(tut.id);
                    window.location.hash = `tutorials/${tut.id}`;
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Start Tutorial <ArrowRight size={14} />
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
