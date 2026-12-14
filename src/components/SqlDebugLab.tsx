import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Code2,
  Compass,
  Database,
  FileWarning,
  FolderKanban,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  BROKEN_STARTER_SQL,
  HINTS_3_LEVEL,
  PREDICT_OPTIONS,
  PRIMARY_FIXTURE,
  SECONDARY_FIXTURE,
  TRANSFER_FIXTURE,
  TRANSFER_REFERENCE_SQL,
  TRANSFER_STARTER_SQL,
  gradeLeftJoinOutputs,
  gradeTransferOutput,
  type GradeFeedback,
  type MistakeTag,
  type SqlCell,
} from '../data/sqlDebugLab';
import { executeIsolatedFixtureQuery } from '../utils/sqlEngine';

const DEBUG_LAB_STORAGE_KEY = 'cloudopssolution_debuglab_v1';

interface DebugLabSavedState {
  draftSql: string;
  transferSql: string;
  predictionChoice: string | null;
  predictionSubmitted: boolean;
  predictionSkipped: boolean;
  solvedPrimary: boolean;
  solvedIndependently: boolean;
  solutionRevealed: boolean;
  solvedTransfer: boolean;
  transferRevealed: boolean;
  mistakeTags: MistakeTag[];
}

const DEFAULT_SAVED_STATE: DebugLabSavedState = {
  draftSql: BROKEN_STARTER_SQL,
  transferSql: TRANSFER_STARTER_SQL,
  predictionChoice: null,
  predictionSubmitted: false,
  predictionSkipped: false,
  solvedPrimary: false,
  solvedIndependently: false,
  solutionRevealed: false,
  solvedTransfer: false,
  transferRevealed: false,
  mistakeTags: [],
};

function loadDebugLabState(): DebugLabSavedState {
  try {
    const raw = localStorage.getItem(DEBUG_LAB_STORAGE_KEY);
    if (!raw) return DEFAULT_SAVED_STATE;
    const parsed = JSON.parse(raw) as Partial<DebugLabSavedState>;
    return {
      ...DEFAULT_SAVED_STATE,
      ...parsed,
      mistakeTags: Array.isArray(parsed.mistakeTags) ? parsed.mistakeTags : [],
    };
  } catch {
    return DEFAULT_SAVED_STATE;
  }
}

interface SqlDebugLabProps {
  onBackToLesson: () => void;
  onBackToPractice: () => void;
  onOpenRoadmaps: () => void;
  onOpenAntiJoinLesson: () => void;
}

const MISTAKE_TAG_LABELS: Record<MistakeTag, string> = {
  'unmatched-rows': 'Unmatched Rows Dropped',
  'filter-placement': 'WHERE vs. ON Filter Placement',
  'pending-row-leaked': 'Non-Qualifying Right Row Leaked',
  'collapsed-multi-orders': 'Multiple Paid Orders Collapsed',
  'sort-order': 'Missing or Wrong ORDER BY',
  'wrong-columns': 'Wrong Output Columns',
  'syntax-error': 'SQL Syntax Error',
};

function CellDisplay({ value }: { value: SqlCell }) {
  if (value === null || value === undefined) {
    return <span className="pg-null-badge">NULL</span>;
  }
  return <>{String(value)}</>;
}

export function SqlDebugLab({
  onBackToLesson,
  onBackToPractice,
  onOpenRoadmaps,
  onOpenAntiJoinLesson,
}: SqlDebugLabProps) {
  const [state, setState] = useState<DebugLabSavedState>(() => loadDebugLabState());
  const [explainStep, setExplainStep] = useState<'join' | 'where'>('join');
  const [hintLevel, setHintLevel] = useState<number>(0);

  // Live query execution state (Primary)
  const [running, setRunning] = useState(false);
  const [runColumns, setRunColumns] = useState<string[]>([]);
  const [runRows, setRunRows] = useState<SqlCell[][]>([]);
  const [runError, setRunError] = useState<string | null>(null);
  const [hasRunOnce, setHasRunOnce] = useState(false);
  const [gradeFeedback, setGradeFeedback] = useState<GradeFeedback | null>(null);

  // Transfer execution state
  const [transferRunning, setTransferRunning] = useState(false);
  const [transferCols, setTransferCols] = useState<string[]>([]);
  const [transferRows, setTransferRows] = useState<SqlCell[][]>([]);
  const [transferError, setTransferError] = useState<string | null>(null);
  const [transferFeedback, setTransferFeedback] = useState<GradeFeedback | null>(null);

  // Follow-on tabs (Section 6)
  const [followTab, setFollowTab] = useState<'mistakes' | 'pipeline' | 'portfolio'>('mistakes');
  const [freshAnswerShown, setFreshAnswerShown] = useState(false);
  const [pipelineScenario, setPipelineScenario] = useState<'normal' | 'duplicate-file' | 'changed-header'>('normal');
  const [pipelineStage, setPipelineStage] = useState<1 | 2 | 3>(3);

  useEffect(() => {
    try {
      localStorage.setItem(DEBUG_LAB_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const handleRunPrimary = async () => {
    setRunning(true);
    setRunError(null);
    setGradeFeedback(null);
    const res = await executeIsolatedFixtureQuery(PRIMARY_FIXTURE.seedSql, state.draftSql);
    setRunning(false);
    setHasRunOnce(true);
    if (res.error) {
      setRunError(res.error);
      setRunColumns([]);
      setRunRows([]);
      setState((prev) => ({
        ...prev,
        mistakeTags: Array.from(new Set([...prev.mistakeTags, 'syntax-error'])),
      }));
      return;
    }
    const first = res.results[0];
    setRunColumns(first?.columns ?? []);
    setRunRows(first?.values ?? []);
  };

  const handleCheckPrimary = async () => {
    setRunning(true);
    setRunError(null);
    const [res1, res2] = await Promise.all([
      executeIsolatedFixtureQuery(PRIMARY_FIXTURE.seedSql, state.draftSql),
      executeIsolatedFixtureQuery(SECONDARY_FIXTURE.seedSql, state.draftSql),
    ]);
    setRunning(false);
    setHasRunOnce(true);

    if (res1.error) {
      setRunError(res1.error);
      setGradeFeedback({
        passed: false,
        message: `SQL syntax/runtime error: ${res1.error}`,
        details: ['Your query was preserved — fix the syntax issue and try again.'],
        mistakeTags: ['syntax-error'],
      });
      setState((prev) => ({
        ...prev,
        mistakeTags: Array.from(new Set([...prev.mistakeTags, 'syntax-error'])),
      }));
      return;
    }

    const f1 = res1.results[0] ?? { columns: [], values: [] };
    setRunColumns(f1.columns);
    setRunRows(f1.values);

    if (res2.error) {
      setGradeFeedback({
        passed: false,
        message: `Error on second verification fixture: ${res2.error}`,
        details: [],
        mistakeTags: ['syntax-error'],
      });
      return;
    }

    const f2 = res2.results[0] ?? { columns: [], values: [] };
    const feedback = gradeLeftJoinOutputs(f1.columns, f1.values, f2.columns, f2.values);
    setGradeFeedback(feedback);

    setState((prev) => ({
      ...prev,
      solvedPrimary: prev.solvedPrimary || feedback.passed,
      solvedIndependently: prev.solvedIndependently || (feedback.passed && !prev.solutionRevealed),
      mistakeTags: Array.from(new Set([...prev.mistakeTags, ...feedback.mistakeTags])),
    }));
  };

  const handleRunTransfer = async () => {
    setTransferRunning(true);
    setTransferError(null);
    setTransferFeedback(null);
    const res = await executeIsolatedFixtureQuery(TRANSFER_FIXTURE.seedSql, state.transferSql);
    setTransferRunning(false);
    if (res.error) {
      setTransferError(res.error);
      setTransferCols([]);
      setTransferRows([]);
      return;
    }
    const first = res.results[0] ?? { columns: [], values: [] };
    setTransferCols(first.columns);
    setTransferRows(first.values);
    const fb = gradeTransferOutput(first.columns, first.values);
    setTransferFeedback(fb);
    if (fb.passed) {
      setState((prev) => ({ ...prev, solvedTransfer: true }));
    }
  };

  const handleResetLab = () => {
    setState(DEFAULT_SAVED_STATE);
    setHintLevel(0);
    setRunColumns([]);
    setRunRows([]);
    setRunError(null);
    setHasRunOnce(false);
    setGradeFeedback(null);
    setTransferCols([]);
    setTransferRows([]);
    setTransferError(null);
    setTransferFeedback(null);
  };

  const handleRevealHint = (level: number) => {
    setHintLevel(level);
    if (level === 3) {
      setState((prev) => ({ ...prev, solutionRevealed: true }));
    }
  };

  const predictRevealed = state.predictionSubmitted || state.predictionSkipped;

  return (
    <main className="container dl-page">
      {/* Top Return Bar */}
      <div className="dl-top-nav">
        <div className="dl-back-links">
          <button type="button" className="pg-step-pill" onClick={onBackToLesson}>
            <ArrowLeft size={14} /> Back to lesson
          </button>
          <button type="button" className="pg-step-pill" onClick={onBackToPractice}>
            <Code2 size={14} /> Back to practice
          </button>
          <button type="button" className="pg-step-pill" onClick={onOpenRoadmaps}>
            <Compass size={14} /> Roadmaps
          </button>
        </div>

        <div className="dl-top-meta">
          <span className="dl-engine-badge">
            <Database size={13} /> SQLite practice sandbox (browser-local)
          </span>
          <button type="button" className="pg-step-pill" onClick={handleResetLab}>
            <RotateCcw size={13} /> Reset Lab
          </button>
        </div>
      </div>

      {/* Header & Student Brief */}
      <header className="dl-header">
        <div className="hero-badge" style={{ marginBottom: '0.55rem' }}>
          <Sparkles size={14} />
          SQL Debug Lab · Predict · Run · Explain · Fix · Transfer
        </div>
        <h1 className="dl-title">The Customer Who Disappeared</h1>
        <p className="dl-brief">
          <strong>Brief:</strong> Show every customer and their paid order ID, if they have one. If they have no paid order, show <code>NULL</code>. Return one row per qualifying paid order, or one <code>NULL</code> row per customer with no paid orders. Sort by <code>customer_id</code>, then <code>order_id</code>.
        </p>

        <div className="dl-status-strip">
          <span className={`dl-status-chip ${state.solvedPrimary ? 'done' : ''}`}>
            {state.solvedPrimary ? <CheckCircle2 size={14} /> : null}
            Primary Fix:{' '}
            {state.solvedIndependently
              ? 'Solved independently'
              : state.solvedPrimary
                ? 'Completed (solution revealed)'
                : 'In progress'}
          </span>
          <span className={`dl-status-chip ${state.solvedTransfer ? 'done' : ''}`}>
            {state.solvedTransfer ? <CheckCircle2 size={14} /> : null}
            Transfer Challenge: {state.solvedTransfer ? 'Solved' : 'Locked until Primary Fix'}
          </span>
        </div>
      </header>

      {/* Sample Input Tables */}
      <section className="dl-card" aria-labelledby="dl-tables-heading">
        <h2 id="dl-tables-heading" className="dl-section-title">
          Synthetic Input Tables (Fixture 1)
        </h2>
        <div className="dl-tables-grid">
          <div className="dl-table-box">
            <div className="dl-table-name">customers(customer_id, name)</div>
            <div className="pg-table-scroll">
              <table className="pg-mini-table">
                <thead>
                  <tr>
                    <th>customer_id</th>
                    <th>name</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>101</td><td>Asha</td></tr>
                  <tr><td>102</td><td>Ravi</td></tr>
                  <tr><td>103</td><td>Mira</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="dl-table-box">
            <div className="dl-table-name">orders(order_id, customer_id, status)</div>
            <div className="pg-table-scroll">
              <table className="pg-mini-table">
                <thead>
                  <tr>
                    <th>order_id</th>
                    <th>customer_id</th>
                    <th>status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>501</td><td>101</td><td>paid</td></tr>
                  <tr><td>502</td><td>103</td><td>pending</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* A. PREDICT */}
      <section className="dl-card" aria-labelledby="dl-predict-heading">
        <div className="dl-step-tag">Step A · Predict</div>
        <h2 id="dl-predict-heading" className="dl-section-title">
          Which customer IDs will this broken query return?
        </h2>
        <pre className="code-pre" style={{ borderRadius: 10, marginBottom: '0.85rem' }}>
          <code>{BROKEN_STARTER_SQL}</code>
        </pre>

        <div className="dl-predict-options" role="radiogroup" aria-label="Prediction choices">
          {PREDICT_OPTIONS.map((opt) => (
            <label
              key={opt.id}
              className={`dl-predict-opt ${state.predictionChoice === opt.id ? 'selected' : ''}`}
            >
              <input
                type="radio"
                name="predict-choice"
                value={opt.id}
                checked={state.predictionChoice === opt.id}
                onChange={() => setState((prev) => ({ ...prev, predictionChoice: opt.id }))}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
          <button
            type="button"
            className="btn-primary"
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.84rem' }}
            disabled={!state.predictionChoice}
            onClick={() => setState((prev) => ({ ...prev, predictionSubmitted: true }))}
          >
            Submit Prediction
          </button>
          {!predictRevealed && (
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.84rem' }}
              onClick={() => setState((prev) => ({ ...prev, predictionSkipped: true }))}
            >
              Skip Prediction
            </button>
          )}
        </div>

        {predictRevealed && (
          <div className="dl-callout" style={{ marginTop: '0.8rem' }}>
            <strong>
              {state.predictionChoice === '101-only'
                ? 'Correct prediction!'
                : 'Actual broken output: only customer 101 (1 row).'}
            </strong>{' '}
            Run the query below to observe Ravi (102) and Mira (103) disappearing, then step through the explanation.
          </div>
        )}
      </section>

      {/* B. RUN & D. FIX */}
      <section className="dl-card" aria-labelledby="dl-editor-heading">
        <div className="dl-step-tag">Steps B &amp; D · Run &amp; Fix</div>
        <h2 id="dl-editor-heading" className="dl-section-title">
          SQLite Practice Sandbox Editor
        </h2>
        <p style={{ margin: '0 0 0.75rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Runs in an isolated browser-local SQLite sandbox (behaviour shared with PostgreSQL for <code>LEFT JOIN</code>, <code>ON</code>, and <code>WHERE</code>). Press <strong>Run query</strong> to inspect output freely, or <strong>Check answer</strong> to verify against both Fixture 1 and hidden Fixture 2.
        </p>

        <div className="dl-editor-grid">
          <div>
            <label htmlFor="dl-sql-editor" className="rm-field-label">
              Your SQL Query
            </label>
            <textarea
              id="dl-sql-editor"
              className="dl-sql-textarea"
              rows={8}
              value={state.draftSql}
              onChange={(e) => setState((prev) => ({ ...prev, draftSql: e.target.value }))}
              spellCheck={false}
            />
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.65rem' }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '0.48rem 0.9rem', fontSize: '0.85rem' }}
                onClick={handleRunPrimary}
                disabled={running}
              >
                <Play size={14} /> {running ? 'Running...' : 'Run query'}
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '0.48rem 0.95rem', fontSize: '0.85rem' }}
                onClick={handleCheckPrimary}
                disabled={running}
              >
                <CheckCircle2 size={14} /> Check answer
              </button>
            </div>
          </div>

          <div className="dl-results-pane">
            <div className="rm-field-label">Actual Query Output (Fixture 1)</div>
            {runError && (
              <div className="dl-error-box" role="alert">
                <AlertTriangle size={15} />
                <span>{runError}</span>
              </div>
            )}

            {!runError && !hasRunOnce && (
              <div className="dl-empty-output">
                Click <strong>Run query</strong> to execute the starter SQL and see which rows return.
              </div>
            )}

            {!runError && hasRunOnce && (
              <div className="pg-table-scroll">
                <table className="pg-mini-table">
                  <thead>
                    <tr>
                      {runColumns.map((col, idx) => (
                        <th key={`${col}-${idx}`}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {runRows.length === 0 ? (
                      <tr>
                        <td colSpan={Math.max(1, runColumns.length)} style={{ color: 'var(--text-muted)' }}>
                          0 rows returned
                        </td>
                      </tr>
                    ) : (
                      runRows.map((row, rIdx) => (
                        <tr key={`row-${rIdx}`}>
                          {row.map((cell, cIdx) => (
                            <td key={`cell-${rIdx}-${cIdx}`}>
                              <CellDisplay value={cell} />
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {gradeFeedback && (
              <div
                className={`dl-feedback ${gradeFeedback.passed ? 'pass' : 'fail'}`}
                role="status"
                aria-live="polite"
              >
                <strong>{gradeFeedback.passed ? 'All checks passed!' : 'Not quite yet:'}</strong>{' '}
                {gradeFeedback.message}
                {gradeFeedback.details.length > 1 && (
                  <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.1rem' }}>
                    {gradeFeedback.details.slice(1).map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 3-Level Progressive Hints */}
        <div className="dl-hints-bar">
          <span className="rm-field-label" style={{ margin: 0 }}>
            Need a hint?
          </span>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {HINTS_3_LEVEL.map((h) => (
              <button
                key={h.level}
                type="button"
                className={`pg-step-pill ${hintLevel === h.level ? 'active' : ''}`}
                onClick={() => handleRevealHint(h.level)}
              >
                <HelpCircle size={13} /> Hint {h.level}
              </button>
            ))}
          </div>
        </div>

        {hintLevel > 0 && (
          <div className="dl-callout" style={{ marginTop: '0.7rem' }}>
            {(() => {
              const h = HINTS_3_LEVEL.find((x) => x.level === hintLevel)!;
              return (
                <>
                  <strong>{h.title}:</strong>{' '}
                  {'isSql' in h && h.isSql ? (
                    <pre className="code-pre" style={{ borderRadius: 8, marginTop: '0.45rem' }}>
                      <code>{h.body}</code>
                    </pre>
                  ) : (
                    <span>{h.body}</span>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </section>

      {/* C. EXPLAIN */}
      <section className="dl-card" aria-labelledby="dl-explain-heading">
        <div className="dl-step-tag">Step C · Explain</div>
        <h2 id="dl-explain-heading" className="dl-section-title">
          Why Ravi (102) and Mira (103) Disappeared
        </h2>
        <p style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Logical evaluation order for this example (not the database engine&apos;s physical execution plan).
        </p>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
          <button
            type="button"
            className={`pg-step-pill ${explainStep === 'join' ? 'active' : ''}`}
            onClick={() => setExplainStep('join')}
          >
            1. Rows after LEFT JOIN
          </button>
          <button
            type="button"
            className={`pg-step-pill ${explainStep === 'where' ? 'active' : ''}`}
            onClick={() => setExplainStep('where')}
          >
            2. Rows after WHERE o.status = &apos;paid&apos;
          </button>
        </div>

        <div className="pg-table-scroll">
          <table className="pg-mini-table">
            <thead>
              <tr>
                <th>customer_id</th>
                <th>name</th>
                <th>order_id</th>
                <th>o.status</th>
                <th>What happens?</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>101</td>
                <td>Asha</td>
                <td>501</td>
                <td>paid</td>
                <td>Kept in both steps (`paid` = `paid` is TRUE)</td>
              </tr>
              <tr className={explainStep === 'where' ? 'dl-row-dropped' : ''}>
                <td>102</td>
                <td>Ravi</td>
                <td><CellDisplay value={null} /></td>
                <td><CellDisplay value={null} /></td>
                <td>
                  {explainStep === 'join'
                    ? 'Kept by LEFT JOIN with NULL on the right'
                    : 'DROPPED by WHERE: NULL = \'paid\' evaluates to UNKNOWN (not TRUE)'}
                </td>
              </tr>
              <tr className={explainStep === 'where' ? 'dl-row-dropped' : ''}>
                <td>103</td>
                <td>Mira</td>
                <td>502</td>
                <td>pending</td>
                <td>
                  {explainStep === 'join'
                    ? 'Matched her pending order (502) during LEFT JOIN'
                    : 'DROPPED by WHERE: \'pending\' = \'paid\' is FALSE — whole row removed'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="dl-explain-notes">
          <p>
            <strong>Why Ravi (102) disappeared:</strong> Ravi had no order. After <code>LEFT JOIN</code>, his order status is <code>NULL</code>. <code>WHERE</code> keeps only rows where the condition is <code>TRUE</code>, and <code>NULL = &apos;paid&apos;</code> is not true.
          </p>
          <p>
            <strong>Why Mira (103) disappeared:</strong> Mira had an order, but it was <code>pending</code>. Filtering in <code>WHERE</code> deletes her row completely. Filtering inside <code>ON</code> (<code>AND o.status = &apos;paid&apos;</code>) means her pending order never matches, so <code>LEFT JOIN</code> keeps Mira with <code>NULL</code> on the right.
          </p>
          <p className="dl-warning-note">
            <Lightbulb size={15} />
            <span>
              <strong>Important rule:</strong> Do not assume moving every <code>WHERE</code> condition into <code>ON</code> is correct. It works here because <code>&apos;paid&apos;</code> describes which <em>right-side</em> orders qualify to match, while all <em>left-side</em> customers must remain.
            </span>
          </p>
        </div>
      </section>

      {/* E. TRANSFER */}
      <section className="dl-card" aria-labelledby="dl-transfer-heading">
        <div className="dl-step-tag">Step E · Transfer</div>
        <h2 id="dl-transfer-heading" className="dl-section-title">
          Transfer Challenge: Accounts &amp; Settled Invoices
        </h2>
        {!state.solvedPrimary ? (
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Solve the primary customer query above first to unlock this transfer challenge with new tables and statuses.
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Tables: <code>accounts(account_id, company)</code> (301, 302, 303) and <code>invoices(invoice_id, account_id, state)</code> with <code>(701, 301, &apos;settled&apos;)</code>, <code>(702, 301, &apos;settled&apos;)</code>, <code>(703, 302, &apos;void&apos;)</code>. Return every account and its settled invoice IDs (or <code>NULL</code>), ordered by <code>account_id, invoice_id</code>.
            </p>
            <textarea
              aria-label="Transfer challenge SQL editor"
              className="dl-sql-textarea"
              rows={6}
              value={state.transferSql}
              onChange={(e) => setState((prev) => ({ ...prev, transferSql: e.target.value }))}
              spellCheck={false}
            />
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.6rem' }}>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.84rem' }}
                onClick={handleRunTransfer}
                disabled={transferRunning}
              >
                <Play size={14} /> {transferRunning ? 'Checking...' : 'Run & Check Transfer'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.84rem' }}
                onClick={() => setState((prev) => ({ ...prev, transferRevealed: true }))}
              >
                Reveal Transfer Solution
              </button>
            </div>

            {transferError && (
              <div className="dl-error-box" style={{ marginTop: '0.7rem' }}>
                <AlertTriangle size={15} />
                <span>{transferError}</span>
              </div>
            )}

            {transferCols.length > 0 && !transferError && (
              <div className="pg-table-scroll" style={{ marginTop: '0.75rem' }}>
                <table className="pg-mini-table">
                  <thead>
                    <tr>
                      {transferCols.map((c, i) => <th key={i}>{c}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {transferRows.map((r, ri) => (
                      <tr key={ri}>
                        {r.map((cell, ci) => (
                          <td key={ci}><CellDisplay value={cell} /></td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {transferFeedback && (
              <div className={`dl-feedback ${transferFeedback.passed ? 'pass' : 'fail'}`}>
                <strong>{transferFeedback.passed ? 'Great transfer!' : 'Check again:'}</strong> {transferFeedback.message}
              </div>
            )}

            {state.transferRevealed && (
              <pre className="code-pre" style={{ borderRadius: 10, marginTop: '0.75rem' }}>
                <code>{TRANSFER_REFERENCE_SQL}</code>
              </pre>
            )}
          </>
        )}
      </section>

      {/* 6. FOLLOW-ON FEATURES */}
      <section className="dl-card" aria-labelledby="dl-followon-heading">
        <div className="dl-step-tag">Follow-On Practice</div>
        <h2 id="dl-followon-heading" className="dl-section-title">
          Mistake Review, Pipeline Incident Lab &amp; Portfolio Starter
        </h2>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <button
            type="button"
            className={`pg-step-pill ${followTab === 'mistakes' ? 'active' : ''}`}
            onClick={() => setFollowTab('mistakes')}
          >
            <BookOpen size={13} /> A. Review My Mistakes ({state.mistakeTags.length})
          </button>
          <button
            type="button"
            className={`pg-step-pill ${followTab === 'pipeline' ? 'active' : ''}`}
            onClick={() => setFollowTab('pipeline')}
          >
            <ShieldAlert size={13} /> B. Pipeline Incident Lab
          </button>
          <button
            type="button"
            className={`pg-step-pill ${followTab === 'portfolio' ? 'active' : ''}`}
            onClick={() => setFollowTab('portfolio')}
          >
            <FolderKanban size={13} /> C. Portfolio Starter Pack
          </button>
        </div>

        {followTab === 'mistakes' && (
          <div className="dl-follow-box">
            <div style={{ marginBottom: '0.85rem' }}>
              <strong>Recorded Mistake Tags:</strong>{' '}
              {state.mistakeTags.length === 0 ? (
                <span style={{ color: 'var(--text-muted)' }}>None recorded yet — run the broken query or test edge cases to see skill tags.</span>
              ) : (
                <span style={{ display: 'inline-flex', gap: '0.4rem', flexWrap: 'wrap', marginLeft: '0.35rem' }}>
                  {state.mistakeTags.map((tag) => (
                    <span key={tag} className="rm-kind-pill rm-kind-core">
                      {MISTAKE_TAG_LABELS[tag]}
                    </span>
                  ))}
                </span>
              )}
            </div>

            <div style={{ marginBottom: '0.9rem' }}>
              <button type="button" className="pg-step-pill active" onClick={onOpenAntiJoinLesson}>
                <ChevronRight size={14} /> Open Lesson: Anti-Joins &amp; The ON vs. WHERE Trap
              </button>
            </div>

            <div className="dl-callout">
              <strong>Fresh Question:</strong> Given <code>drivers(driver_id, city)</code> and{' '}
              <code>deliveries(delivery_id, driver_id, status)</code>, you want all drivers and any{' '}
              <code>&apos;delivered&apos;</code> trip IDs (<code>NULL</code> if none). Why does{' '}
              <code>WHERE d.status = &apos;delivered&apos;</code> fail, and where should that predicate go?
              <div style={{ marginTop: '0.55rem' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                  onClick={() => setFreshAnswerShown((v) => !v)}
                >
                  {freshAnswerShown ? 'Hide Answer' : 'Check Answer'}
                </button>
              </div>
              {freshAnswerShown && (
                <p style={{ margin: '0.55rem 0 0', fontSize: '0.84rem' }}>
                  Put <code>AND d.status = &apos;delivered&apos;</code> inside the <code>LEFT JOIN ... ON</code> clause so drivers with zero trips or only cancelled trips stay in the result with <code>NULL</code>.
                </p>
              )}
            </div>
          </div>
        )}

        {followTab === 'pipeline' && (
          <div className="dl-follow-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <span className="rm-badge-optional">Cloud Pipeline Simulation · Sales-Only Contract</span>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`pg-step-pill ${pipelineScenario === 'normal' ? 'active' : ''}`}
                  onClick={() => { setPipelineScenario('normal'); setPipelineStage(3); }}
                >
                  Normal Feed
                </button>
                <button
                  type="button"
                  className={`pg-step-pill ${pipelineScenario === 'duplicate-file' ? 'active' : ''}`}
                  onClick={() => { setPipelineScenario('duplicate-file'); setPipelineStage(3); }}
                >
                  Duplicate file
                </button>
                <button
                  type="button"
                  className={`pg-step-pill ${pipelineScenario === 'changed-header' ? 'active' : ''}`}
                  onClick={() => { setPipelineScenario('changed-header'); setPipelineStage(1); }}
                >
                  Changed header
                </button>
              </div>
            </div>

            <p style={{ margin: '0 0 0.75rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Synthetic feed (4 parsed rows): <code>O101 $120</code>, <code>O102 $49</code>, repeat <code>O102 $49</code>, and <code>O103 -$25</code> (rejected under this sales-only example contract).
            </p>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              {[1, 2, 3].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`pg-step-pill ${pipelineStage === st ? 'active' : ''}`}
                  onClick={() => setPipelineStage(st as 1 | 2 | 3)}
                >
                  {st === 1 ? '1. RAW File' : st === 2 ? '2. Row Checks & Dedup' : '3. Curated Result'}
                </button>
              ))}
            </div>

            {pipelineScenario === 'changed-header' ? (
              <div className="dl-error-box">
                <FileWarning size={16} />
                <div>
                  <strong>File-level schema validation failed before loading:</strong> Expected header{' '}
                  <code>order_id,amount</code> but received <code>id,gross_usd</code>. Previous good curated snapshot (<strong>2 orders · $169</strong>) is preserved untouched.
                </div>
              </div>
            ) : (
              <div className="rm-capstone-output">
                <div className="rm-reconcile-row"><span>Raw Rows Parsed</span><strong>4</strong></div>
                <div className="rm-reconcile-row"><span>Duplicate Dropped (O102 $49)</span><strong>1</strong></div>
                <div className="rm-reconcile-row"><span>Negative Row Rejected (O103 -$25)</span><strong>1</strong></div>
                <div className="rm-reconcile-row rm-reconcile-total">
                  <span>Curated Result ({pipelineScenario === 'duplicate-file' ? 'Idempotent Replay' : 'Published'})</span>
                  <strong style={{ color: 'var(--success)' }}>2 accepted orders · $169</strong>
                </div>
              </div>
            )}

            <p style={{ margin: '0.7rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <strong>Why file-level vs. row-level rejection differ:</strong> A changed header breaks the file contract so the entire batch fails before touching Silver/Gold tables, whereas a bad row inside a valid file is quarantined to a dead-letter table while valid orders still publish.
            </p>
          </div>
        )}

        {followTab === 'portfolio' && (
          <div className="dl-follow-box">
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              End-to-end local order project (no paid cloud account required) reusing the same order domain across SQL, Python, and warehousing:
            </p>
            <div className="dl-portfolio-grid">
              <div>
                <div className="rm-field-label">1. Synthetic CSV (orders.csv)</div>
                <pre className="code-pre" style={{ borderRadius: 8 }}>
                  <code>{`order_id,customer_id,amount,status
O101,101,120.00,paid
O102,103,49.00,paid
O102,103,49.00,paid
O103,102,-25.00,invalid`}</code>
                </pre>
              </div>
              <div>
                <div className="rm-field-label">2. Starter SQL &amp; Expected Output</div>
                <pre className="code-pre" style={{ borderRadius: 8 }}>
                  <code>{`SELECT COUNT(DISTINCT order_id) AS orders,
       SUM(amount) AS revenue
FROM curated_orders
WHERE amount > 0 AND status = 'paid';
-- Expected: 2 orders | $169.00`}</code>
                </pre>
              </div>
            </div>
            <div style={{ marginTop: '0.75rem', fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
              <strong>README &amp; Test Checklist:</strong> (1) Verify CSV header schema, (2) Deduplicate on <code>order_id</code>, (3) Quarantine <code>amount &lt;= 0</code>, (4) Reconcile curated total = <code>$169.00</code>, (5) Re-run same file to confirm idempotency.
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
