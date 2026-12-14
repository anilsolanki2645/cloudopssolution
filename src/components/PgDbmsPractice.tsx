import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  HelpCircle,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  INTERVIEW_QAS,
  SQL_CHALLENGES,
  type PracticeDifficulty,
  type PracticeTrack,
} from '../data/postgresDbmsPractice';

const QA_STORAGE_KEY = 'cloudopssolution_pgdbms_qa_v1';
const SQL_STORAGE_KEY = 'cloudopssolution_pgdbms_sql_v1';

export function PgDbmsPractice({
  onOpenDebugLab,
  onOpenDialectExplorer,
}: {
  onOpenDebugLab?: () => void;
  onOpenDialectExplorer?: (comparisonId?: string) => void;
}) {
  const [tab, setTab] = useState<'qa' | 'sql'>('qa');
  const [trackFilter, setTrackFilter] = useState<'All' | PracticeTrack>('All');
  const [diffFilter, setDiffFilter] = useState<'All' | PracticeDifficulty>('All');
  const [search, setSearch] = useState('');
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [doneQa, setDoneQa] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(QA_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const [doneSql, setDoneSql] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(SQL_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(QA_STORAGE_KEY, JSON.stringify(doneQa));
    } catch {
      // ignore
    }
  }, [doneQa]);

  useEffect(() => {
    try {
      localStorage.setItem(SQL_STORAGE_KEY, JSON.stringify(doneSql));
    } catch {
      // ignore
    }
  }, [doneSql]);

  const filteredQas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INTERVIEW_QAS.filter((item) => {
      if (trackFilter !== 'All' && item.track !== trackFilter) return false;
      if (diffFilter !== 'All' && item.difficulty !== diffFilter) return false;
      if (q && !`${item.question} ${item.answer} ${item.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [trackFilter, diffFilter, search]);

  const filteredSql = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SQL_CHALLENGES.filter((item) => {
      if (diffFilter !== 'All' && item.difficulty !== diffFilter) return false;
      if (q && !`${item.title} ${item.prompt} ${item.solutionSql}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [diffFilter, search]);

  const qaDoneCount = Object.values(doneQa).filter(Boolean).length;
  const sqlDoneCount = Object.values(doneSql).filter(Boolean).length;
  const totalDone = qaDoneCount + sqlDoneCount;
  const totalItems = INTERVIEW_QAS.length + SQL_CHALLENGES.length;

  const copySql = (id: string, sql: string) => {
    navigator.clipboard?.writeText(sql).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  return (
    <main className="container" style={{ maxWidth: 1020, padding: '2rem 1rem 4rem' }}>
      <header style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <div className="hero-badge" style={{ margin: '0 auto 0.85rem' }}>
          <Sparkles size={14} />
          PostgreSQL &amp; DBMS Practice Pack
        </div>
        <h1 style={{ margin: '0 0 0.6rem', fontSize: 'clamp(1.65rem, 3.5vw, 2.3rem)' }}>
          60 Interview Q&amp;As + 20 Hands-On SQL Challenges
        </h1>
        <p className="hero-lead" style={{ margin: '0 auto 1.25rem', maxWidth: 680 }}>
          Test yourself actively before revealing answers. Progress saves automatically in your browser.
        </p>

        {/* Progress meter */}
        <div style={{ maxWidth: 420, margin: '0 auto 1.3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 6, color: 'var(--text-secondary)' }}>
            <span>Practice Progress</span>
            <strong>{totalDone} / {totalItems} done ({Math.round((totalDone / totalItems) * 100)}%)</strong>
          </div>
          <div className="pg-meter" style={{ marginTop: 0 }}>
            <div className="pg-meter-fill" style={{ width: `${(totalDone / totalItems) * 100}%` }} />
          </div>
        </div>

        {/* Main tabs */}
        <div className="pg-visual-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'qa'}
            className={`pg-visual-tab ${tab === 'qa' ? 'active' : ''}`}
            onClick={() => setTab('qa')}
          >
            <HelpCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Interview Q&amp;As ({qaDoneCount}/{INTERVIEW_QAS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sql'}
            className={`pg-visual-tab ${tab === 'sql' ? 'active' : ''}`}
            onClick={() => setTab('sql')}
          >
            <Code2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            SQL Challenges ({sqlDoneCount}/{SQL_CHALLENGES.length})
          </button>
          {onOpenDebugLab && (
            <button
              type="button"
              className="pg-visual-tab"
              onClick={onOpenDebugLab}
            >
              <Sparkles size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Debug Labs: The Customer Who Disappeared
            </button>
          )}
          {onOpenDialectExplorer && (
            <button
              type="button"
              className="pg-visual-tab"
              onClick={() => onOpenDialectExplorer('top-n-orders')}
            >
              <Code2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              SQL Dialect Explorer
            </button>
          )}
        </div>
      </header>

      {/* Filters & Search */}
      <div className="lv-card" style={{ marginTop: 0, marginBottom: '1.25rem', padding: '0.9rem 1.05rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem', alignItems: 'center' }}>
            {tab === 'qa' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                    Track
                  </span>
                  <div className="lv-pill-row" style={{ marginBottom: 0 }}>
                    {(['All', 'PostgreSQL', 'DBMS'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`pg-step-pill ${trackFilter === t ? 'active' : ''}`}
                        onClick={() => setTrackFilter(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  style={{ width: 1, height: 22, background: 'var(--border-strong)', display: 'inline-block' }}
                />
              </>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                Level
              </span>
              <div className="lv-pill-row" style={{ marginBottom: 0 }}>
                {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`pg-step-pill ${diffFilter === d ? 'done' : ''}`}
                    onClick={() => setDiffFilter(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 300 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter questions, topics, SQL..."
              style={{
                width: '100%',
                padding: '0.45rem 0.7rem 0.45rem 2rem',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle)',
                color: 'var(--text)',
                fontSize: '0.86rem',
              }}
            />
          </div>
        </div>

        {(search.trim() !== '' || diffFilter !== 'All' || (tab === 'qa' && trackFilter !== 'All')) && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.65rem', paddingTop: '0.6rem', borderTop: '1px solid var(--border)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span>
              Showing <strong style={{ color: 'var(--text)' }}>{tab === 'qa' ? filteredQas.length : filteredSql.length}</strong> of{' '}
              {tab === 'qa' ? INTERVIEW_QAS.length : SQL_CHALLENGES.length}
            </span>
            <button
              type="button"
              className="pg-step-pill"
              style={{ padding: '0.22rem 0.6rem', fontSize: '0.74rem' }}
              onClick={() => {
                setTrackFilter('All');
                setDiffFilter('All');
                setSearch('');
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Q&A List */}
      {tab === 'qa' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '0.85rem' }}>
          {filteredQas.map((item) => {
            const isOpen = !!openItems[item.id];
            const isDone = !!doneQa[item.id];
            return (
              <article key={item.id} className="lv-card" style={{ margin: 0, padding: '1rem 1.15rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.45rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                    <span className="pg-stage-badge">{item.track}</span>
                    <span className="pg-row-counter" style={item.difficulty === 'Advanced' ? { background: 'var(--danger-soft)', color: 'var(--danger)' } : item.difficulty === 'Intermediate' ? { background: 'var(--warning-soft)', color: 'var(--warning)' } : undefined}>
                      {item.difficulty}
                    </span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {item.category}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`pg-step-pill ${isDone ? 'done' : ''}`}
                    onClick={() => setDoneQa((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                  >
                    {isDone ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                    {isDone ? 'Practiced' : 'Mark Done'}
                  </button>
                </div>

                <h3 style={{ margin: '0 0 0.6rem', fontSize: '1rem', lineHeight: 1.45 }}>
                  {item.question}
                </h3>

                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '0.38rem 0.8rem', fontSize: '0.82rem' }}
                  onClick={() => setOpenItems((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                >
                  {isOpen ? 'Hide Answer' : 'Show Answer & Interview Tip'}
                </button>

                {isOpen && (
                  <div className="lv-explain" style={{ marginTop: '0.75rem' }}>
                    <p style={{ margin: '0 0 0.45rem', color: 'var(--text)' }}>{item.answer}</p>
                    <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--accent-sql)', fontWeight: 600 }}>
                      <Lightbulb size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                      Interview Tip: {item.tip}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
          {filteredQas.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No questions match your filter.</p>
          )}
        </div>
      )}

      {/* SQL Challenges List */}
      {tab === 'sql' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '0.9rem' }}>
          {filteredSql.map((ch, idx) => {
            const showSol = !!openItems[ch.id];
            const showHint = !!openHints[ch.id];
            const isDone = !!doneSql[ch.id];
            return (
              <article key={ch.id} className="lv-card" style={{ margin: 0, padding: '1rem 1.15rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.45rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                    <span className="pg-stage-badge">Challenge #{idx + 1}</span>
                    <span className="pg-row-counter" style={ch.difficulty === 'Advanced' ? { background: 'var(--danger-soft)', color: 'var(--danger)' } : ch.difficulty === 'Intermediate' ? { background: 'var(--warning-soft)', color: 'var(--warning)' } : undefined}>
                      {ch.difficulty}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`pg-step-pill ${isDone ? 'done' : ''}`}
                    onClick={() => setDoneSql((prev) => ({ ...prev, [ch.id]: !prev[ch.id] }))}
                  >
                    {isDone ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                    {isDone ? 'Solved' : 'Mark Solved'}
                  </button>
                </div>

                <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.05rem' }}>{ch.title}</h3>
                <p style={{ margin: '0 0 0.7rem', fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                  {ch.prompt}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="pg-step-pill"
                    onClick={() => setOpenHints((prev) => ({ ...prev, [ch.id]: !prev[ch.id] }))}
                  >
                    <Lightbulb size={13} /> {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                  <button
                    type="button"
                    className="pg-step-pill active"
                    onClick={() => setOpenItems((prev) => ({ ...prev, [ch.id]: !prev[ch.id] }))}
                  >
                    <Code2 size={13} /> {showSol ? 'Hide Solution SQL' : 'Reveal Solution SQL'}
                  </button>
                </div>

                {showHint && (
                  <div className="lv-explain" style={{ borderLeftColor: 'var(--warning)', marginTop: '0.65rem' }}>
                    <strong>Hint:</strong> {ch.hint}
                  </div>
                )}

                {showSol && (
                  <div style={{ marginTop: '0.7rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
                      <button
                        type="button"
                        className="pg-step-pill"
                        onClick={() => copySql(ch.id, ch.solutionSql)}
                      >
                        {copiedId === ch.id ? <Check size={12} /> : <Copy size={12} />}
                        {copiedId === ch.id ? 'Copied!' : 'Copy SQL'}
                      </button>
                    </div>
                    <pre className="pg-mini-sql">
                      <code>{ch.solutionSql}</code>
                    </pre>
                    <p style={{ margin: '0.45rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      <strong>Why it works:</strong> {ch.explanation}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
          {filteredSql.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No challenges match your filter.</p>
          )}
        </div>
      )}
    </main>
  );
}
