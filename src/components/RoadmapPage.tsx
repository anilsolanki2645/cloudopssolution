import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Code2,
  Compass,
  GitBranch,
  List,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { allChapters } from '../data/curriculum';
import {
  ROADMAP_BRANCHES,
  ROADMAP_EDGES,
  ROADMAP_NODES,
  resolveRoadmapLesson,
  type RoadmapBranchId,
  type RoadmapEdge,
  type RoadmapNode,
} from '../data/roadmaps';
import type { TrackId } from '../types/curriculum';
import { CapstoneLab } from './CapstoneLab';

export interface SavedLessonState {
  track: TrackId;
  chapterId: string;
  topicId: string;
  title: string;
}

interface RoadmapPageProps {
  completedTopics: Record<string, boolean>;
  lastLesson: SavedLessonState | null;
  initialBranch?: RoadmapBranchId | null;
  initialExpandedSqlGroup?: boolean;
  initialScrollY?: number;
  onOpenLesson: (
    track: TrackId,
    chapterId: string,
    topicId: string,
    branchId: RoadmapBranchId,
    expandedSqlGroup: boolean,
    scrollY: number
  ) => void;
  onOpenPractice: () => void;
  onOpenDebugLab?: () => void;
}

type TrackFilter = 'all' | 'sql-db' | 'python' | 'cloud-platforms';

interface MeasuredLine {
  id: string;
  from: string;
  to: string;
  type: RoadmapEdge['type'];
  d: string;
}

export function RoadmapPage({
  completedTopics,
  lastLesson,
  initialBranch,
  initialExpandedSqlGroup = false,
  initialScrollY = 0,
  onOpenLesson,
  onOpenPractice,
  onOpenDebugLab,
}: RoadmapPageProps) {
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [expandedSqlGroup, setExpandedSqlGroup] = useState<boolean>(initialExpandedSqlGroup);
  const [zoom, setZoom] = useState<number>(1);
  const [search, setSearch] = useState('');
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [capstoneOpen, setCapstoneOpen] = useState(false);
  const [lines, setLines] = useState<MeasuredLine[]>([]);

  const canvasRef = useRef<HTMLDivElement>(null);

  // Restore scroll position / branch highlight when returning from a lesson
  useEffect(() => {
    if (initialScrollY > 0) {
      const timer = window.setTimeout(() => {
        window.scrollTo({ top: initialScrollY, behavior: 'auto' });
      }, 30);
      return () => window.clearTimeout(timer);
    }
  }, [initialScrollY]);

  useEffect(() => {
    if (initialBranch) {
      const el = document.getElementById(`rm-branch-${initialBranch}`);
      if (el && initialScrollY === 0) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [initialBranch, initialScrollY]);

  const isNodeComplete = (node: RoadmapNode): boolean => {
    if (!node.lessonRef) return false;
    return Boolean(completedTopics[`${node.lessonRef.chapterId}:${node.lessonRef.topicId}`]);
  };

  const trackableNodes = useMemo(
    () => ROADMAP_NODES.filter((n) => Boolean(n.lessonRef)),
    []
  );
  const completedNodeCount = useMemo(
    () => trackableNodes.filter((n) => isNodeComplete(n)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [completedTopics, trackableNodes]
  );

  const visibleBranches = useMemo(() => {
    if (trackFilter === 'all') return ROADMAP_BRANCHES;
    return ROADMAP_BRANCHES.filter((b) => b.trackGroup === trackFilter);
  }, [trackFilter]);

  const visibleBranchIds = useMemo(
    () => new Set(visibleBranches.map((b) => b.id)),
    [visibleBranches]
  );

  const isNodeVisible = (node: RoadmapNode): boolean => {
    if (!visibleBranchIds.has(node.branchId)) return false;
    if (node.parentGroupId === 'pg-next-skills-group' && !expandedSqlGroup) return false;
    return true;
  };

  // Search across roadmap nodes AND all curriculum lessons
  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;

    const nodeHits: RoadmapNode[] = ROADMAP_NODES.filter((n) =>
      `${n.title} ${n.description} ${n.track}`.toLowerCase().includes(q)
    );

    const lessonHits: {
      track: TrackId;
      chapterId: string;
      chapterTitle: string;
      topicId: string;
      topicTitle: string;
      subtitle?: string;
    }[] = [];

    for (const ch of allChapters) {
      for (const tp of ch.topics) {
        const text = `${ch.title} ${tp.title} ${tp.subtitle ?? ''} ${tp.toolbox.join(' ')}`.toLowerCase();
        if (text.includes(q)) {
          lessonHits.push({
            track: ch.track,
            chapterId: ch.id,
            chapterTitle: ch.title,
            topicId: tp.id,
            topicTitle: tp.title,
            subtitle: tp.subtitle,
          });
        }
        if (lessonHits.length >= 12) break;
      }
      if (lessonHits.length >= 12) break;
    }

    return { nodeHits, lessonHits };
  }, [search]);

  // Measure node positions to draw exact SVG connectors
  useLayoutEffect(() => {
    if (viewMode !== 'map') return;
    const container = canvasRef.current;
    if (!container) return;

    const computeLines = () => {
      const containerRect = container.getBoundingClientRect();
      if (containerRect.width === 0) return;
      const scale = zoom || 1;
      const nextLines: MeasuredLine[] = [];

      for (const edge of ROADMAP_EDGES) {
        const fromEl = container.querySelector<HTMLElement>(`[data-node-id="${edge.from}"]`);
        const toEl = container.querySelector<HTMLElement>(`[data-node-id="${edge.to}"]`);
        if (!fromEl || !toEl) continue;

        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();

        const x1 = (r1.left - containerRect.left + r1.width / 2) / scale;
        const y1 = (r1.top - containerRect.top + r1.height) / scale;
        const x2 = (r2.left - containerRect.left + r2.width / 2) / scale;
        const y2 = (r2.top - containerRect.top) / scale;

        // If target is roughly beside source (same row), connect horizontally
        const sameBand = Math.abs(r1.top - r2.top) < 36;
        let d: string;
        if (sameBand) {
          const sx = r1.left < r2.left
            ? (r1.right - containerRect.left) / scale
            : (r1.left - containerRect.left) / scale;
          const sy = (r1.top - containerRect.top + r1.height / 2) / scale;
          const tx = r1.left < r2.left
            ? (r2.left - containerRect.left) / scale
            : (r2.right - containerRect.left) / scale;
          const ty = (r2.top - containerRect.top + r2.height / 2) / scale;
          const mx = (sx + tx) / 2;
          d = `M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ty}, ${tx} ${ty}`;
        } else {
          const my = (y1 + y2) / 2;
          d = `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
        }

        nextLines.push({
          id: edge.id,
          from: edge.from,
          to: edge.to,
          type: edge.type,
          d,
        });
      }
      setLines(nextLines);
    };

    computeLines();
    const ro = new ResizeObserver(computeLines);
    ro.observe(container);
    window.addEventListener('resize', computeLines);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeLines);
    };
  }, [viewMode, trackFilter, expandedSqlGroup, zoom]);

  const handleNodeActivate = (node: RoadmapNode) => {
    if (node.kind === 'group') {
      setExpandedSqlGroup((prev) => !prev);
      return;
    }
    if (node.actionView === 'practice') {
      onOpenPractice();
      return;
    }
    if (node.actionView === 'debug-lab' && onOpenDebugLab) {
      onOpenDebugLab();
      return;
    }
    if (node.actionView === 'capstone') {
      setCapstoneOpen(true);
      return;
    }
    if (node.lessonRef) {
      const resolved = resolveRoadmapLesson(node.lessonRef);
      if (resolved.valid) {
        onOpenLesson(
          node.lessonRef.track,
          node.lessonRef.chapterId,
          node.lessonRef.topicId,
          node.branchId,
          expandedSqlGroup,
          window.scrollY
        );
      }
    }
  };

  const renderNodeCard = (node: RoadmapNode) => {
    const done = isNodeComplete(node);
    const resolved = node.lessonRef ? resolveRoadmapLesson(node.lessonRef) : { valid: false };
  const isClickable = (node.lessonRef && resolved.valid) || node.actionView === 'practice' || node.actionView === 'capstone' || node.actionView === 'debug-lab';
    const isRelatedHighlighted =
      activeNodeId !== null &&
      (activeNodeId === node.id ||
        ROADMAP_EDGES.some(
          (e) => (e.from === activeNodeId && e.to === node.id) || (e.to === activeNodeId && e.from === node.id)
        ));

    if (node.kind === 'group') {
      const childCount = ROADMAP_NODES.filter((n) => n.parentGroupId === node.id).length;
      return (
        <div
          key={node.id}
          data-node-id={node.id}
          className={`rm-node rm-node-group ${expandedSqlGroup ? 'expanded' : ''} ${
            isRelatedHighlighted ? 'highlighted' : ''
          }`}
          onMouseEnter={() => setActiveNodeId(node.id)}
          onMouseLeave={() => setActiveNodeId(null)}
        >
          <div className="rm-node-top">
            <span className="rm-kind-pill rm-kind-core">Group</span>
            <span className="rm-node-track">{childCount} skills</span>
          </div>
          <h3 className="rm-node-title">{node.title}</h3>
          <p className="rm-node-desc">{node.description}</p>
          <button
            type="button"
            className="rm-expand-btn"
            aria-expanded={expandedSqlGroup}
            aria-controls="rm-sql-group-children"
            onClick={() => setExpandedSqlGroup((prev) => !prev)}
            onFocus={() => setActiveNodeId(node.id)}
            onBlur={() => setActiveNodeId(null)}
          >
            {expandedSqlGroup ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            {expandedSqlGroup ? `Collapse ${childCount} SQL skills` : `Expand ${childCount} SQL skills`}
          </button>
        </div>
      );
    }

    if (node.comingSoon || (node.lessonRef && !resolved.valid)) {
      return (
        <div key={node.id} data-node-id={node.id} className="rm-node rm-node-disabled">
          <div className="rm-node-top">
            <span className="rm-kind-pill rm-kind-optional">Coming soon</span>
          </div>
          <h3 className="rm-node-title">{node.title}</h3>
          <p className="rm-node-desc">{node.description}</p>
        </div>
      );
    }

    return (
      <button
        key={node.id}
        type="button"
        data-node-id={node.id}
        className={`rm-node ${node.kind === 'core' ? 'rm-node-core' : 'rm-node-optional'} ${
          done ? 'rm-node-done' : ''
        } ${isRelatedHighlighted ? 'highlighted' : ''}`}
        onClick={() => handleNodeActivate(node)}
        onMouseEnter={() => setActiveNodeId(node.id)}
        onMouseLeave={() => setActiveNodeId(null)}
        onFocus={() => setActiveNodeId(node.id)}
        onBlur={() => setActiveNodeId(null)}
        disabled={!isClickable}
      >
        <div className="rm-node-top">
          <span className={`rm-kind-pill ${node.kind === 'core' ? 'rm-kind-core' : 'rm-kind-optional'}`}>
            {node.kind === 'core' ? 'Core' : 'Optional'}
          </span>
          <span className="rm-status-indicator" aria-label={done ? 'Completed' : 'Not completed'}>
            {done ? (
              <>
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>Done</span>
              </>
            ) : (
              <Circle size={14} aria-hidden="true" />
            )}
          </span>
        </div>

        <h3 className="rm-node-title">{node.title}</h3>
        <p className="rm-node-desc">{node.description}</p>

        <div className="rm-node-foot">
          <span className="rm-node-cta">
            {node.actionView === 'practice'
              ? 'Open Practice Pack'
              : node.actionView === 'debug-lab'
                ? 'Try Debug Lab'
                : node.actionView === 'capstone'
                  ? 'Launch Local Lab'
                  : 'Open Lesson'}
            <ArrowRight size={13} aria-hidden="true" />
          </span>
          {node.reinforceHint && <span className="rm-node-hint">{node.reinforceHint}</span>}
        </div>
      </button>
    );
  };

  const renderBranchColumn = (branchId: RoadmapBranchId, extraClass = '') => {
    const branch = ROADMAP_BRANCHES.find((b) => b.id === branchId);
    if (!branch || !visibleBranchIds.has(branchId)) return null;
    const nodes = ROADMAP_NODES.filter((n) => n.branchId === branchId && isNodeVisible(n));
    const topNodes = nodes.filter((n) => !n.parentGroupId);
    const groupChildren = nodes.filter((n) => n.parentGroupId === 'pg-next-skills-group');

    return (
      <section
        key={branch.id}
        id={`rm-branch-${branch.id}`}
        className={`rm-branch-card ${initialBranch === branch.id ? 'rm-branch-focused' : ''} ${extraClass}`}
        aria-labelledby={`branch-title-${branch.id}`}
      >
        <header className="rm-branch-head">
          <h2 id={`branch-title-${branch.id}`} className="rm-branch-title">
            {branch.title}
          </h2>
          <p className="rm-branch-sub">{branch.subtitle}</p>
        </header>

        <div className="rm-branch-nodes">
          {topNodes.map((n) => renderNodeCard(n))}
          {groupChildren.length > 0 && (
            <div id="rm-sql-group-children" className="rm-group-children">
              {groupChildren.map((child) => renderNodeCard(child))}
            </div>
          )}
        </div>
      </section>
    );
  };

  return (
    <main className="container rm-page">
      {/* Compact Header & Legend */}
      <header className="rm-header">
        <div className="rm-header-top">
          <div>
            <div className="hero-badge" style={{ marginBottom: '0.55rem' }}>
              <Compass size={14} />
              Interactive Curriculum Map
            </div>
            <h1 className="rm-title">Learning Roadmaps</h1>
            <p className="rm-instruction">
              Follow the recommended core route from SQL, Python &amp; DBMS foundations into parallel cloud and data platform tracks — or jump straight to any skill you need.
            </p>
          </div>

          {lastLesson && (
            <button
              type="button"
              className="btn-primary rm-continue-btn"
              onClick={() =>
                onOpenLesson(
                  lastLesson.track,
                  lastLesson.chapterId,
                  lastLesson.topicId,
                  'sql-foundations',
                  expandedSqlGroup,
                  window.scrollY
                )
              }
            >
              <BookOpen size={16} />
              <span>Continue: {lastLesson.title}</span>
            </button>
          )}
        </div>

        {/* Compact Legend + Device-Local Progress */}
        <div className="rm-legend-bar">
          <div className="rm-legend-items" role="note" aria-label="Roadmap legend">
            <span className="rm-legend-item">
              <span className="rm-line-sample rm-line-solid" aria-hidden="true" />
              <strong>Core</strong> (recommended prerequisite)
            </span>
            <span className="rm-legend-item">
              <span className="rm-line-sample rm-line-dashed" aria-hidden="true" />
              <strong>Optional</strong> (parallel alternative or related)
            </span>
            <span className="rm-legend-item">
              <CheckCircle2 size={15} color="var(--success)" aria-hidden="true" />
              <strong>Complete</strong> (saved on this device)
            </span>
          </div>

          <div className="rm-progress-pill" aria-live="polite">
            <span>
              <strong>{completedNodeCount}</strong> / {trackableNodes.length} roadmap skills done
            </span>
            <span className="rm-local-note">· Saved locally</span>
          </div>
        </div>
      </header>

      {/* Controls: Track Filter, View Toggle, Zoom, Search */}
      <div className="rm-controls-bar">
        <div className="rm-filter-pills" role="tablist" aria-label="Filter roadmap by track">
          {(
            [
              { id: 'all', label: 'Recommended Path' },
              { id: 'sql-db', label: 'SQL & Databases' },
              { id: 'python', label: 'Python' },
              { id: 'cloud-platforms', label: 'Cloud & Platforms' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={trackFilter === tab.id}
              className={`pg-step-pill ${trackFilter === tab.id ? 'active' : ''}`}
              onClick={() => setTrackFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rm-right-controls">
          <div className="rm-search-wrap">
            <Search size={14} className="rm-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills or lessons..."
              aria-label="Search roadmap skills and lessons"
              className="rm-search-input"
            />
          </div>

          <div className="rm-view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`pg-step-pill ${viewMode === 'map' ? 'active' : ''}`}
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
            >
              <GitBranch size={14} /> Map
            </button>
            <button
              type="button"
              className={`pg-step-pill ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
            >
              <List size={14} /> List
            </button>
          </div>

          {viewMode === 'map' && (
            <div className="rm-zoom-controls" role="group" aria-label="Map zoom controls">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(2))))}
                aria-label="Zoom out"
                title="Zoom out"
              >
                <Minus size={14} />
              </button>
              <span className="rm-zoom-label">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
                aria-label="Zoom in"
                title="Zoom in"
              >
                <Plus size={14} />
              </button>
              {zoom !== 1 && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom"
                  title="Reset zoom"
                >
                  <RotateCcw size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Phase B: Search Results Panel */}
      {searchResults && (
        <section className="rm-search-results" aria-label="Search results">
          {searchResults.nodeHits.length === 0 && searchResults.lessonHits.length === 0 ? (
            <div className="rm-empty-search">
              <p style={{ margin: 0, fontWeight: 600 }}>No matching roadmap skills or lessons found for &ldquo;{search}&rdquo;.</p>
              <button type="button" className="pg-step-pill" onClick={() => setSearch('')}>
                Clear search
              </button>
            </div>
          ) : (
            <div className="rm-search-grid">
              {searchResults.nodeHits.length > 0 && (
                <div>
                  <h3 className="rm-search-group-title">Roadmap Skills ({searchResults.nodeHits.length})</h3>
                  <div className="rm-search-list">
                    {searchResults.nodeHits.map((node) => (
                      <button
                        key={`s-node-${node.id}`}
                        type="button"
                        className="rm-search-hit"
                        onClick={() => handleNodeActivate(node)}
                      >
                        <strong>{node.title}</strong>
                        <span>{node.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.lessonHits.length > 0 && (
                <div>
                  <h3 className="rm-search-group-title">Direct Lessons ({searchResults.lessonHits.length})</h3>
                  <div className="rm-search-list">
                    {searchResults.lessonHits.map((hit) => (
                      <button
                        key={`s-les-${hit.chapterId}-${hit.topicId}`}
                        type="button"
                        className="rm-search-hit"
                        onClick={() =>
                          onOpenLesson(hit.track, hit.chapterId, hit.topicId, 'sql-foundations', expandedSqlGroup, window.scrollY)
                        }
                      >
                        <strong>{hit.topicTitle}</strong>
                        <span>{hit.track.toUpperCase()} · {hit.chapterTitle}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Phase C: Guided Capstone Drawer */}
      {capstoneOpen && <CapstoneLab onClose={() => setCapstoneOpen(false)} />}

      {/* MAP VIEW */}
      {viewMode === 'map' && (
        <div className="rm-map-viewport">
          <div
            ref={canvasRef}
            className="rm-graph-stage"
            style={zoom !== 1 ? { transform: `scale(${zoom})`, transformOrigin: 'top center' } : undefined}
          >
            {/* SVG Connector Layer */}
            <svg className="rm-svg-connectors" aria-hidden="true">
              {lines.map((line) => {
                const isHighlighted =
                  activeNodeId !== null && (line.from === activeNodeId || line.to === activeNodeId);
                return (
                  <path
                    key={line.id}
                    d={line.d}
                    className={`rm-edge rm-edge-${line.type} ${isHighlighted ? 'rm-edge-active' : ''}`}
                  />
                );
              })}
            </svg>

            {/* Stage 1: START HERE */}
            {(trackFilter === 'all' || trackFilter === 'sql-db' || trackFilter === 'python') && (
              <div className="rm-stage-block">
                <div className="rm-stage-banner">
                  <Sparkles size={14} aria-hidden="true" />
                  <span>START HERE — Core Foundations</span>
                </div>

                <div className="rm-foundations-grid">
                  {renderBranchColumn('python-foundations')}
                  {renderBranchColumn('sql-foundations', 'rm-branch-primary')}
                  {renderBranchColumn('dbms-internals')}
                </div>
              </div>
            )}

            {/* Stage 2: AFTER THE FOUNDATIONS */}
            <div className="rm-stage-block">
              <div className="rm-stage-banner rm-stage-banner-alt">
                <GitBranch size={14} aria-hidden="true" />
                <span>AFTER THE FOUNDATIONS — Parallel Branches (Pick Any)</span>
              </div>

              <div className="rm-after-grid">
                {renderBranchColumn('db-alternatives')}
                {renderBranchColumn('cloud-foundations')}
                {renderBranchColumn('data-platforms')}
              </div>

              <div className="rm-practice-strip">
                {renderBranchColumn('practice-capstone', 'rm-branch-wide')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACCESSIBLE LIST VIEW */}
      {viewMode === 'list' && (
        <div className="rm-list-view">
          {visibleBranches.map((branch) => {
            const nodes = ROADMAP_NODES.filter((n) => n.branchId === branch.id);
            return (
              <section key={branch.id} className="rm-list-section" aria-labelledby={`list-${branch.id}`}>
                <h2 id={`list-${branch.id}`} className="rm-branch-title">
                  {branch.title}
                </h2>
                <p className="rm-branch-sub" style={{ marginBottom: '0.85rem' }}>{branch.subtitle}</p>
                <div className="rm-list-items">
                  {nodes
                    .filter((n) => n.kind !== 'group')
                    .map((node) => {
                      const done = isNodeComplete(node);
                      return (
                        <button
                          key={`list-node-${node.id}`}
                          type="button"
                          className={`rm-list-row ${done ? 'done' : ''}`}
                          onClick={() => handleNodeActivate(node)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                            {done ? (
                              <CheckCircle2 size={16} color="var(--success)" aria-hidden="true" />
                            ) : (
                              <Circle size={16} color="var(--text-muted)" aria-hidden="true" />
                            )}
                            <div style={{ textAlign: 'left' }}>
                              <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text)' }}>
                                {node.title}
                              </div>
                              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                {node.description}
                              </div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                            <span className={`rm-kind-pill ${node.kind === 'core' ? 'rm-kind-core' : 'rm-kind-optional'}`}>
                              {node.kind === 'core' ? 'Core' : 'Optional'}
                            </span>
                            <Code2 size={14} color="var(--brand)" aria-hidden="true" />
                          </div>
                        </button>
                      );
                    })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
