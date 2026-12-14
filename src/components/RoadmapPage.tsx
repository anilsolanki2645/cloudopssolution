import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Code2,
  GitBranch,
  Info,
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

// Visual graph edges including the top Start Here fork
interface GraphWire {
  id: string;
  from: string;
  to: string;
  type: RoadmapEdge['type'];
}

const TOP_FORK_WIRES: GraphWire[] = [
  { id: 'w-start-py', from: 'rm-start-hub', to: 'py-variables', type: 'optional' },
  { id: 'w-start-pg', from: 'rm-start-hub', to: 'pg-intro', type: 'prerequisite' },
  { id: 'w-start-dbms', from: 'rm-start-hub', to: 'dbms-why', type: 'optional' },
];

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
  const [legendOpen, setLegendOpen] = useState<boolean>(false);
  const [expandedSqlGroup, setExpandedSqlGroup] = useState<boolean>(initialExpandedSqlGroup);
  const [zoom, setZoom] = useState<number>(1);
  const [search, setSearch] = useState('');
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [capstoneOpen, setCapstoneOpen] = useState(false);
  const [lines, setLines] = useState<MeasuredLine[]>([]);

  const canvasRef = useRef<HTMLDivElement>(null);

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

  const nodeById = useMemo(() => {
    const map = new Map<string, RoadmapNode>();
    for (const n of ROADMAP_NODES) map.set(n.id, n);
    return map;
  }, []);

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
          });
        }
        if (lessonHits.length >= 12) break;
      }
      if (lessonHits.length >= 12) break;
    }

    return { nodeHits, lessonHits };
  }, [search]);

  // Measure node positions to draw real SVG connectors on both mobile and desktop
  useLayoutEffect(() => {
    if (viewMode !== 'map') return;
    const container = canvasRef.current;
    if (!container) return;

    const allWires: GraphWire[] = [
      ...TOP_FORK_WIRES,
      ...ROADMAP_EDGES.map((e) => ({ id: e.id, from: e.from, to: e.to, type: e.type })),
    ];

    const computeLines = () => {
      const containerRect = container.getBoundingClientRect();
      if (containerRect.width === 0) return;
      const scale = zoom || 1;
      const nextLines: MeasuredLine[] = [];

      for (const edge of allWires) {
        const fromEl = container.querySelector<HTMLElement>(`[data-node-id="${edge.from}"]`);
        const toEl = container.querySelector<HTMLElement>(`[data-node-id="${edge.to}"]`);
        if (!fromEl || !toEl) continue;

        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();

        const x1 = (r1.left - containerRect.left + r1.width / 2) / scale;
        const y1 = (r1.top - containerRect.top + r1.height) / scale;
        const x2 = (r2.left - containerRect.left + r2.width / 2) / scale;
        const y2 = (r2.top - containerRect.top) / scale;

        const my = (y1 + y2) / 2;
        const d = `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;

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

  /** Compact Map Node: short title + completion check ONLY (no description inside node) */
  const renderCompactMapNode = (id: string, extraClass = '') => {
    const node = nodeById.get(id);
    if (!node) return null;
    const done = isNodeComplete(node);
    const resolved = node.lessonRef ? resolveRoadmapLesson(node.lessonRef) : { valid: false };
    const isAction =
      node.actionView === 'practice' ||
      node.actionView === 'capstone' ||
      node.actionView === 'debug-lab';
    const isClickable = (node.lessonRef && resolved.valid) || isAction;

    if (node.kind === 'group') {
      const childCount = ROADMAP_NODES.filter((n) => n.parentGroupId === node.id).length;
      return (
        <div
          key={node.id}
          data-node-id={node.id}
          className={`rm-map-pill rm-map-group ${expandedSqlGroup ? 'expanded' : ''} ${extraClass}`}
        >
          <span className="rm-map-pill-title">{node.title}</span>
          <button
            type="button"
            className="rm-expand-btn"
            aria-expanded={expandedSqlGroup}
            aria-controls="rm-sql-group-children"
            onClick={() => setExpandedSqlGroup((prev) => !prev)}
            onFocus={() => setActiveNodeId(node.id)}
            onMouseEnter={() => setActiveNodeId(node.id)}
          >
            {expandedSqlGroup ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            {expandedSqlGroup ? 'Hide' : `Expand (${childCount})`}
          </button>
        </div>
      );
    }

    if (node.comingSoon || (node.lessonRef && !resolved.valid)) {
      return (
        <div key={node.id} data-node-id={node.id} className={`rm-map-pill rm-map-disabled ${extraClass}`}>
          <span className="rm-map-pill-title">{node.title}</span>
          <span className="rm-map-soon">Soon</span>
        </div>
      );
    }

    return (
      <button
        key={node.id}
        type="button"
        data-node-id={node.id}
        className={`rm-map-pill ${node.kind === 'core' ? 'rm-map-core' : 'rm-map-optional'} ${
          done ? 'rm-map-done' : ''
        } ${activeNodeId === node.id ? 'highlighted' : ''} ${extraClass}`}
        onClick={() => handleNodeActivate(node)}
        onMouseEnter={() => setActiveNodeId(node.id)}
        onFocus={() => setActiveNodeId(node.id)}
        disabled={!isClickable}
      >
        <span className="rm-map-pill-icon" aria-label={done ? 'Completed' : 'Not completed'}>
          {done ? (
            <CheckCircle2 size={14} color="var(--success)" aria-hidden="true" />
          ) : (
            <Circle size={13} aria-hidden="true" />
          )}
        </span>
        <span className="rm-map-pill-title">{node.title}</span>
      </button>
    );
  };

  const activeNode = activeNodeId ? nodeById.get(activeNodeId) ?? null : null;

  return (
    <main className="container rm-page">
      {/* Compact Header so Start Here is high on the page */}
      <header className="rm-header">
        <div className="rm-header-top">
          <div>
            <h1 className="rm-title">Learning Roadmaps</h1>
            <p className="rm-instruction">
              Follow the solid main path or take any dashed optional branch. Progress saves locally on this device.
            </p>
          </div>

          <div className="rm-header-actions">
            {lastLesson && (
              <button
                type="button"
                className="btn-primary rm-continue-compact"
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
                <BookOpen size={14} />
                <span>Continue: {lastLesson.title}</span>
              </button>
            )}
            <button
              type="button"
              className="pg-step-pill"
              aria-expanded={legendOpen}
              onClick={() => setLegendOpen((v) => !v)}
            >
              <Info size={13} />
              Legend ({completedNodeCount}/{trackableNodes.length})
              {legendOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            </button>
          </div>
        </div>

        {/* Collapsible Legend */}
        {legendOpen && (
          <div className="rm-legend-bar" role="note" aria-label="Roadmap legend">
            <div className="rm-legend-items">
              <span className="rm-legend-item">
                <span className="rm-line-sample rm-line-solid" aria-hidden="true" />
                <strong>Core</strong> (solid — recommended route)
              </span>
              <span className="rm-legend-item">
                <span className="rm-line-sample rm-line-dashed" aria-hidden="true" />
                <strong>Optional</strong> (dashed — parallel branch)
              </span>
              <span className="rm-legend-item">
                <CheckCircle2 size={14} color="var(--success)" aria-hidden="true" />
                <strong>Complete</strong> (saved locally)
              </span>
            </div>
          </div>
        )}
      </header>

      {/* Controls: Track Filter, Map/List Toggle, Zoom, Search */}
      <div className="rm-controls-bar">
        <div className="rm-filter-pills" role="tablist" aria-label="Filter roadmap by track">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'sql-db', label: 'SQL & DBs' },
              { id: 'python', label: 'Python' },
              { id: 'cloud-platforms', label: 'Cloud' },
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
              >
                <Minus size={14} />
              </button>
              <span className="rm-zoom-label">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
                aria-label="Zoom in"
              >
                <Plus size={14} />
              </button>
              {zoom !== 1 && (
                <button type="button" className="icon-btn" onClick={() => setZoom(1)} aria-label="Reset zoom">
                  <RotateCcw size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Search Results */}
      {searchResults && (
        <section className="rm-search-results" aria-label="Search results">
          {searchResults.nodeHits.length === 0 && searchResults.lessonHits.length === 0 ? (
            <div className="rm-empty-search">
              <p style={{ margin: 0, fontWeight: 600 }}>No matching skills or lessons for &ldquo;{search}&rdquo;.</p>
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

      {capstoneOpen && <CapstoneLab onClose={() => setCapstoneOpen(false)} />}

      {/* MAP VIEW: Connected Skill Graph (Desktop & Mobile) */}
      {viewMode === 'map' && (
        <div className="rm-map-viewport">
          {/* Always-mounted Detail Bar (zero layout shift on hover/focus) */}
          <div className="rm-detail-strip" role="status" aria-live="polite">
            {activeNode ? (
              <>
                <strong>{activeNode.title}:</strong> {activeNode.description}
              </>
            ) : (
              <span>
                Click or tap any skill node to open its lesson. Hover or focus a node to preview its summary.
              </span>
            )}
          </div>

          <div
            ref={canvasRef}
            className="rm-graph-canvas"
            style={zoom !== 1 ? { transform: `scale(${zoom})`, transformOrigin: 'top center' } : undefined}
          >
            {/* SVG Connector Layer (visible on both desktop AND mobile!) */}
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

            {/* Level 0: Centered Start Here Hub */}
            <div className="rm-graph-row rm-row-center">
              <div data-node-id="rm-start-hub" className="rm-start-hub">
                <Sparkles size={13} aria-hidden="true" />
                <span>Start Here</span>
              </div>
            </div>

            {/* Level 1: Clearly Visible Fork Near the Top */}
            {(trackFilter === 'all' || trackFilter === 'sql-db' || trackFilter === 'python') && (
              <>
                <div className="rm-graph-row rm-row-fork-3" id="rm-branch-sql-foundations">
                  {trackFilter !== 'sql-db' ? renderCompactMapNode('py-variables') : <div />}
                  {trackFilter !== 'python' ? renderCompactMapNode('pg-intro', 'rm-main-node') : <div />}
                  {trackFilter !== 'python' ? renderCompactMapNode('dbms-why') : <div />}
                </div>

                {/* Level 2: Parallel Foundations Spine */}
                <div className="rm-graph-row rm-row-fork-3">
                  {trackFilter !== 'sql-db' ? renderCompactMapNode('py-collections') : <div />}
                  {trackFilter !== 'python' ? renderCompactMapNode('pg-query-basics', 'rm-main-node') : <div />}
                  {trackFilter !== 'python' ? renderCompactMapNode('dbms-indexes') : <div />}
                </div>

                {/* Level 3 */}
                <div className="rm-graph-row rm-row-fork-3">
                  {trackFilter !== 'sql-db' ? renderCompactMapNode('py-functions') : <div />}
                  {trackFilter !== 'python' ? renderCompactMapNode('pg-filtering', 'rm-main-node') : <div />}
                  {trackFilter !== 'python' ? renderCompactMapNode('dbms-query-plans') : <div />}
                </div>

                {/* Level 4 */}
                <div className="rm-graph-row rm-row-fork-3">
                  {trackFilter !== 'sql-db' ? renderCompactMapNode('py-files') : <div />}
                  {trackFilter !== 'python' ? renderCompactMapNode('pg-joins', 'rm-main-node') : <div />}
                  {trackFilter !== 'python' ? renderCompactMapNode('dbms-transactions') : <div />}
                </div>

                {/* Level 5: Expandable Intermediate SQL Group */}
                {trackFilter !== 'python' && (
                  <div className="rm-graph-row rm-row-center">
                    {renderCompactMapNode('pg-next-skills-group', 'rm-main-node')}
                  </div>
                )}

                {expandedSqlGroup && trackFilter !== 'python' && (
                  <div id="rm-sql-group-children" className="rm-graph-row rm-row-fork-4">
                    {renderCompactMapNode('pg-grouping')}
                    {renderCompactMapNode('pg-ctes')}
                    {renderCompactMapNode('pg-window-functions')}
                    {renderCompactMapNode('pg-explain-tuning')}
                  </div>
                )}
              </>
            )}

            {/* After Foundations: Parallel Optional Branches */}
            {(trackFilter === 'all' || trackFilter === 'sql-db') && (
              <div className="rm-graph-row rm-row-fork-3" id="rm-branch-db-alternatives">
                {renderCompactMapNode('alt-mysql')}
                {renderCompactMapNode('alt-oracle')}
                {renderCompactMapNode('alt-sqlserver')}
              </div>
            )}

            {(trackFilter === 'all' || trackFilter === 'cloud-platforms') && (
              <>
                <div className="rm-graph-row rm-row-fork-2" id="rm-branch-cloud-foundations">
                  {renderCompactMapNode('cloud-aws')}
                  {renderCompactMapNode('cloud-azure')}
                </div>
                <div className="rm-graph-row rm-row-fork-3" id="rm-branch-data-platforms">
                  {renderCompactMapNode('plat-snowflake')}
                  {renderCompactMapNode('plat-databricks')}
                  {renderCompactMapNode('plat-fabric')}
                </div>
              </>
            )}

            {/* Practice & Labs Strip (Accessible Anytime) */}
            <div className="rm-graph-row rm-row-fork-3" id="rm-branch-practice-capstone">
              {renderCompactMapNode('practice-pack')}
              {renderCompactMapNode('left-join-debug-lab')}
              {renderCompactMapNode('capstone-sales-csv')}
            </div>
          </div>
        </div>
      )}

      {/* LIST VIEW: Full Descriptive Cards */}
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
