import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Copy,
  Database,
  Lightbulb,
} from 'lucide-react';
import {
  DIALECT_COMPARISONS,
  DIALECT_META,
  type ActiveDialectId,
  type DialectComparison,
} from '../data/dialectExplorer';
import type { TrackId } from '../types/curriculum';

interface DialectExplorerProps {
  initialComparisonId?: string;
  onSelectComparison?: (comparisonId: string) => void;
  onOpenTopic: (track: TrackId, chapterId: string, topicId: string) => void;
  onBackToPractice: () => void;
  onOpenRoadmaps: () => void;
}

export function DialectExplorer({
  initialComparisonId,
  onSelectComparison,
  onOpenTopic,
  onBackToPractice,
  onOpenRoadmaps,
}: DialectExplorerProps) {
  const [selectedId, setSelectedId] = useState<string>(() => {
    const exists = DIALECT_COMPARISONS.some((c) => c.id === initialComparisonId);
    return exists && initialComparisonId ? initialComparisonId : DIALECT_COMPARISONS[0].id;
  });
  const [mobileDialect, setMobileDialect] = useState<ActiveDialectId>('postgres');
  const [predictions, setPredictions] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeComp: DialectComparison =
    DIALECT_COMPARISONS.find((c) => c.id === selectedId) ?? DIALECT_COMPARISONS[0];

  const handleChooseComparison = (id: string) => {
    setSelectedId(id);
    onSelectComparison?.(id);
  };

  const handleCopy = async (dialect: ActiveDialectId, sql: string) => {
    const key = `${activeComp.id}:${dialect}`;
    try {
      await navigator.clipboard.writeText(sql);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const chosenPrediction = predictions[activeComp.id];
  const renderSnippetCard = (dialect: ActiveDialectId, mobileOnlyClass = '') => {
    const meta = DIALECT_META[dialect];
    const snippet = activeComp.dialects[dialect];
    const copyId = `${activeComp.id}:${dialect}`;

    return (
      <section
        key={dialect}
        className={`de-snippet-card ${mobileOnlyClass}`}
        aria-label={`${meta.name} SQL solution`}
      >
        <div className="de-snippet-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Database size={15} color="var(--brand)" aria-hidden="true" />
            <h3 style={{ margin: 0, fontSize: '1rem' }}>{meta.name}</h3>
            <span className="rm-kind-pill rm-kind-optional">{meta.badge}</span>
          </div>
          <button
            type="button"
            className="pg-step-pill"
            onClick={() => handleCopy(dialect, snippet.fullSql)}
            aria-label={`Copy ${meta.name} SQL`}
          >
            {copiedKey === copyId ? <Check size={13} /> : <Copy size={13} />}
            {copiedKey === copyId ? 'Copied' : 'Copy SQL'}
          </button>
        </div>

        <div className="de-code-lines" role="region" aria-label={`${meta.name} query lines`}>
          {snippet.lines.map((line, idx) => (
            <div
              key={`${dialect}-line-${idx}`}
              className={`de-code-line ${line.changed ? 'de-line-changed' : ''}`}
            >
              <span className="de-line-num" aria-hidden="true">
                {idx + 1}
              </span>
              <code className="de-line-text">{line.text || '\u00A0'}</code>
              {line.changeLabel && (
                <span className={line.changed ? 'de-change-tag' : 'de-shared-tag'}>
                  {line.changeLabel}
                </span>
              )}
            </div>
          ))}
        </div>

        <p className="de-engine-note">{snippet.engineNote}</p>
      </section>
    );
  };

  return (
    <main className="container dl-page">
      {/* Top Bar */}
      <div className="dl-top-nav">
        <div className="dl-back-links">
          <button type="button" className="pg-step-pill" onClick={onBackToPractice}>
            <ArrowLeft size={14} /> Back to Practice Pack
          </button>
          <button type="button" className="pg-step-pill" onClick={onOpenRoadmaps}>
            <Compass size={14} /> Roadmaps
          </button>
        </div>
        <span className="dl-engine-badge">
          PostgreSQL &amp; SQL Server · Verified Reference Fixtures
        </span>
      </div>

      {/* Header */}
      <header className="dl-header">
        <div className="hero-badge" style={{ marginBottom: '0.55rem' }}>
          <Code2 size={14} />
          SQL Dialect Explorer
        </div>
        <h1 className="dl-title">Same Problem, Different Database</h1>
        <p className="dl-brief">
          Compare how PostgreSQL and SQL Server answer the exact same business question — see which syntax changes, what stays identical, and why.
        </p>

        {/* Comparison Switcher */}
        <div className="de-switcher" role="tablist" aria-label="Select SQL dialect comparison">
          {DIALECT_COMPARISONS.map((comp) => (
            <button
              key={comp.id}
              type="button"
              role="tab"
              aria-selected={comp.id === activeComp.id}
              className={`pg-step-pill ${comp.id === activeComp.id ? 'active' : ''}`}
              onClick={() => handleChooseComparison(comp.id)}
            >
              {comp.title}
            </button>
          ))}
        </div>
      </header>

      {/* Shared Question & Input Dataset */}
      <section className="dl-card" aria-labelledby="de-question-heading">
        <div className="dl-step-tag">Business Question &amp; Shared Input</div>
        <h2 id="de-question-heading" className="dl-section-title">
          {activeComp.businessQuestion}
        </h2>
        <p style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Schema: <code>{activeComp.schemaLabel}</code>
        </p>

        <div className="pg-table-scroll">
          <table className="pg-mini-table">
            <thead>
              <tr>
                {activeComp.inputColumns.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeComp.inputRows.map((row, rIdx) => (
                <tr key={`in-${rIdx}`}>
                  {row.map((cell, cIdx) => (
                    <td key={`in-${rIdx}-${cIdx}`}>
                      {cell === null ? <span className="pg-null-badge">NULL</span> : String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Prediction (when defined) */}
      {activeComp.prediction && (
        <section className="dl-card" aria-labelledby="de-predict-heading">
          <div className="dl-step-tag">Quick Prediction</div>
          <h2 id="de-predict-heading" className="dl-section-title">
            {activeComp.prediction.question}
          </h2>
          <div className="dl-predict-options" role="radiogroup" aria-label={activeComp.prediction.question}>
            {activeComp.prediction.options.map((opt) => (
              <label
                key={opt.id}
                className={`dl-predict-opt ${chosenPrediction === opt.id ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name={`de-pred-${activeComp.id}`}
                  value={opt.id}
                  checked={chosenPrediction === opt.id}
                  onChange={() =>
                    setPredictions((prev) => ({ ...prev, [activeComp.id]: opt.id }))
                  }
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          {chosenPrediction && (
            <div className="dl-callout" style={{ marginTop: '0.75rem' }} role="status">
              <strong>
                {activeComp.prediction.options.find((o) => o.id === chosenPrediction)?.correct
                  ? 'Spot on!'
                  : 'Good check — 104 takes the fifth spot.'}
              </strong>{' '}
              {activeComp.prediction.explanation}
            </div>
          )}
        </section>
      )}

      {/* Mobile Dialect Tabs (hidden on desktop) */}
      <div className="de-mobile-tabs" role="tablist" aria-label="Switch database dialect">
        {(['postgres', 'sqlserver'] as const).map((d) => (
          <button
            key={`mob-${d}`}
            type="button"
            role="tab"
            aria-selected={mobileDialect === d}
            className={`pg-step-pill ${mobileDialect === d ? 'active' : ''}`}
            onClick={() => setMobileDialect(d)}
          >
            {DIALECT_META[d].name}
          </button>
        ))}
      </div>

      {/* Desktop Side-by-Side / Mobile Single-Tab Code Comparison */}
      <div className="de-compare-grid">
        {renderSnippetCard('postgres', mobileDialect === 'postgres' ? 'de-mob-show' : 'de-mob-hide')}
        {renderSnippetCard('sqlserver', mobileDialect === 'sqlserver' ? 'de-mob-show' : 'de-mob-hide')}
      </div>

      {/* Shared Expected Result Table */}
      <section className="dl-card" style={{ marginTop: '1.15rem' }} aria-labelledby="de-result-heading">
        <div className="dl-step-tag">Verified Output</div>
        <h2 id="de-result-heading" className="dl-section-title">
          Expected result (both engines)
        </h2>
        <div className="pg-table-scroll">
          <table className="pg-mini-table">
            <thead>
              <tr>
                {activeComp.expectedColumns.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeComp.expectedRows.map((row, rIdx) => (
                <tr key={`out-${rIdx}`}>
                  {row.map((cell, cIdx) => (
                    <td key={`out-${rIdx}-${cIdx}`}>
                      {cell === null ? <span className="pg-null-badge">NULL</span> : String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Key Takeaways & Related Lesson Links */}
      <section className="dl-card" aria-labelledby="de-takeaways-heading">
        <div className="dl-step-tag">Why It Works</div>
        <h2 id="de-takeaways-heading" className="dl-section-title">
          What Changes, What Stays Identical &amp; Why
        </h2>
        <ul className="de-takeaway-list">
          {activeComp.keyTakeaways.map((item, i) => (
            <li key={i}>
              <CheckCircle2 size={15} color="var(--success)" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="de-lesson-links">
          <span className="de-links-label">
            <Lightbulb size={14} aria-hidden="true" /> Deep-dive lessons:
          </span>
          {activeComp.relatedTopics.map((rel) => (
            <button
              key={`${rel.track}-${rel.topicId}`}
              type="button"
              className="pg-step-pill active"
              onClick={() => onOpenTopic(rel.track, rel.chapterId, rel.topicId)}
            >
              <BookOpen size={13} /> {rel.label}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
