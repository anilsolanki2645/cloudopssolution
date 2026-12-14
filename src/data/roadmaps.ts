import type { Chapter, TrackId } from '../types/curriculum';
import { allChapters } from './curriculum';

export type RoadmapNodeKind = 'core' | 'optional' | 'group';
export type RoadmapEdgeType = 'prerequisite' | 'optional' | 'related';
export type RoadmapBranchId =
  | 'sql-foundations'
  | 'python-foundations'
  | 'dbms-internals'
  | 'db-alternatives'
  | 'cloud-foundations'
  | 'data-platforms'
  | 'practice-capstone';

export interface RoadmapLessonRef {
  track: TrackId;
  chapterId: string;
  topicId: string;
}

export interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  track: TrackId | 'practice' | 'capstone';
  kind: RoadmapNodeKind;
  branchId: RoadmapBranchId;
  stage: 'foundations' | 'after-foundations';
  lessonRef?: RoadmapLessonRef;
  actionView?: 'practice' | 'capstone' | 'debug-lab';
  parentGroupId?: string;
  comingSoon?: boolean;
  reinforceHint?: string;
}

export interface RoadmapEdge {
  id: string;
  from: string;
  to: string;
  type: RoadmapEdgeType;
  label?: string;
}

export interface RoadmapValidationResult {
  valid: boolean;
  errors: string[];
  nodeCount: number;
  edgeCount: number;
  verifiedLessonCount: number;
}

export const ROADMAP_BRANCHES: {
  id: RoadmapBranchId;
  title: string;
  subtitle: string;
  stage: 'foundations' | 'after-foundations';
  trackGroup: 'sql-db' | 'python' | 'cloud-platforms';
}[] = [
  {
    id: 'sql-foundations',
    title: 'SQL Foundations (PostgreSQL)',
    subtitle: 'Recommended starting point: tables, querying, filtering, joins & analytics',
    stage: 'foundations',
    trackGroup: 'sql-db',
  },
  {
    id: 'python-foundations',
    title: 'Python Foundations',
    subtitle: 'Variables, collections, functions & file I/O for data pipelines',
    stage: 'foundations',
    trackGroup: 'python',
  },
  {
    id: 'dbms-internals',
    title: 'Database Internals',
    subtitle: 'How engines store pages, index B+ trees, optimize plans & keep ACID safe',
    stage: 'foundations',
    trackGroup: 'sql-db',
  },
  {
    id: 'db-alternatives',
    title: 'Relational DB Alternatives',
    subtitle: 'Parallel branches — pick any engine you use at work, no need to learn all 3 first',
    stage: 'after-foundations',
    trackGroup: 'sql-db',
  },
  {
    id: 'cloud-foundations',
    title: 'Cloud Foundations',
    subtitle: 'Parallel branches — choose AWS or Azure core IAM, storage & networking',
    stage: 'after-foundations',
    trackGroup: 'cloud-platforms',
  },
  {
    id: 'data-platforms',
    title: 'Data Platforms & Lakehouses',
    subtitle: 'Parallel branches — Snowflake, Databricks, or Microsoft Fabric on OneLake',
    stage: 'after-foundations',
    trackGroup: 'cloud-platforms',
  },
  {
    id: 'practice-capstone',
    title: 'Practice & Guided Capstone',
    subtitle: 'Accessible at any time — 80 drills + local CSV reconciliation lab',
    stage: 'after-foundations',
    trackGroup: 'sql-db',
  },
];

export const ROADMAP_NODES: RoadmapNode[] = [
  // 1. SQL Foundations (PostgreSQL)
  {
    id: 'pg-intro',
    title: 'PostgreSQL Intro',
    description: 'Tables, rows, the ByteBite delivery schema & how PostgreSQL runs queries.',
    track: 'sql',
    kind: 'core',
    branchId: 'sql-foundations',
    stage: 'foundations',
    lessonRef: {
      track: 'sql',
      chapterId: 'pg-p1-ch1-intro',
      topicId: 'pg-what-is-postgres',
    },
    reinforceHint: 'Interactive Query Lifecycle visual inside lesson',
  },
  {
    id: 'pg-query-basics',
    title: 'Query Basics (SELECT)',
    description: 'SELECT columns, aliases, expressions, DISTINCT and deterministic sorting.',
    track: 'sql',
    kind: 'core',
    branchId: 'sql-foundations',
    stage: 'foundations',
    lessonRef: {
      track: 'sql',
      chapterId: 'pg-p1-ch2-select',
      topicId: 'pg-select-aliases-expressions',
    },
  },
  {
    id: 'pg-filtering',
    title: 'Filtering (WHERE & NULL)',
    description: 'Boolean predicates, LIKE/ILIKE and three-valued NULL logic.',
    track: 'sql',
    kind: 'core',
    branchId: 'sql-foundations',
    stage: 'foundations',
    lessonRef: {
      track: 'sql',
      chapterId: 'pg-p1-ch3-where',
      topicId: 'pg-where-comparisons',
    },
  },
  {
    id: 'pg-joins',
    title: 'Joins',
    description: 'Combine normalized tables with INNER, LEFT, RIGHT, FULL OUTER & anti-joins.',
    track: 'sql',
    kind: 'core',
    branchId: 'sql-foundations',
    stage: 'foundations',
    lessonRef: {
      track: 'sql',
      chapterId: 'pg-p2-ch9-joins',
      topicId: 'pg-joins-complete',
    },
    reinforceHint: 'Includes Joins Venn Lab diagram',
  },
  {
    id: 'pg-next-skills-group',
    title: 'Intermediate & Analytics SQL',
    description: 'Expand to reveal Grouping, CTEs, Window Functions & Query Tuning.',
    track: 'sql',
    kind: 'group',
    branchId: 'sql-foundations',
    stage: 'foundations',
  },
  {
    id: 'pg-grouping',
    title: 'Grouping & HAVING',
    description: 'Aggregate metrics per restaurant or city with GROUP BY, HAVING & FILTER.',
    track: 'sql',
    kind: 'core',
    branchId: 'sql-foundations',
    stage: 'foundations',
    parentGroupId: 'pg-next-skills-group',
    lessonRef: {
      track: 'sql',
      chapterId: 'pg-p2-ch8-groupby',
      topicId: 'pg-aggregates-having',
    },
  },
  {
    id: 'pg-ctes',
    title: 'Subqueries & CTEs',
    description: 'Break complex multi-step analytics into readable WITH blocks.',
    track: 'sql',
    kind: 'core',
    branchId: 'sql-foundations',
    stage: 'foundations',
    parentGroupId: 'pg-next-skills-group',
    lessonRef: {
      track: 'sql',
      chapterId: 'pg-p2-ch11-ctes',
      topicId: 'pg-subqueries-ctes',
    },
  },
  {
    id: 'pg-window-functions',
    title: 'Window Functions',
    description: 'Rankings (ROW_NUMBER, DENSE_RANK), LAG/LEAD & running totals.',
    track: 'sql',
    kind: 'core',
    branchId: 'sql-foundations',
    stage: 'foundations',
    parentGroupId: 'pg-next-skills-group',
    lessonRef: {
      track: 'sql',
      chapterId: 'pg-p3-ch12-window',
      topicId: 'pg-window-rankings',
    },
  },
  {
    id: 'pg-explain-tuning',
    title: 'EXPLAIN ANALYZE',
    description: 'Read execution plans, buffer hits & index scans before shipping queries.',
    track: 'sql',
    kind: 'optional',
    branchId: 'sql-foundations',
    stage: 'foundations',
    parentGroupId: 'pg-next-skills-group',
    lessonRef: {
      track: 'sql',
      chapterId: 'pg-p4-ch18-indexes',
      topicId: 'pg-explain-analyze',
    },
  },

  // 2. Python Foundations
  {
    id: 'py-variables',
    title: 'Variables & Types',
    description: 'Dynamic typing, object references, Decimal for money & f-strings.',
    track: 'python',
    kind: 'core',
    branchId: 'python-foundations',
    stage: 'foundations',
    lessonRef: {
      track: 'python',
      chapterId: 'py3-ch1-basics',
      topicId: 'py3-variables-types',
    },
  },
  {
    id: 'py-collections',
    title: 'Collections',
    description: 'Lists, mutability, tuples, O(1) sets & dicts for fast lookups.',
    track: 'python',
    kind: 'core',
    branchId: 'python-foundations',
    stage: 'foundations',
    lessonRef: {
      track: 'python',
      chapterId: 'py3-ch3-structures',
      topicId: 'py3-lists-mutability',
    },
  },
  {
    id: 'py-functions',
    title: 'Functions & Scope',
    description: 'Clean def signatures, *args/**kwargs, LEGB scope & type hints.',
    track: 'python',
    kind: 'core',
    branchId: 'python-foundations',
    stage: 'foundations',
    lessonRef: {
      track: 'python',
      chapterId: 'py3-ch4-functions',
      topicId: 'py3-def-args-mutable',
    },
  },
  {
    id: 'py-files',
    title: 'Files & CSV/JSON',
    description: 'pathlib.Path, safe context managers, CSV & JSON serialization.',
    track: 'python',
    kind: 'core',
    branchId: 'python-foundations',
    stage: 'foundations',
    lessonRef: {
      track: 'python',
      chapterId: 'py3-ch6-files-errors',
      topicId: 'py3-files-pathlib-with',
    },
  },

  // 3. Database Internals
  {
    id: 'dbms-why',
    title: 'Why Databases Exist',
    description: 'File system pitfalls vs. DBMS concurrency, integrity & 3-schema isolation.',
    track: 'dbms',
    kind: 'core',
    branchId: 'dbms-internals',
    stage: 'foundations',
    lessonRef: {
      track: 'dbms',
      chapterId: 'dbms-ch1-basics',
      topicId: 'dbms-file-vs-dbms',
    },
  },
  {
    id: 'dbms-indexes',
    title: 'Indexes (B+ Tree)',
    description: 'How B+ trees, dense/sparse & clustered indexes eliminate full scans.',
    track: 'dbms',
    kind: 'core',
    branchId: 'dbms-internals',
    stage: 'foundations',
    lessonRef: {
      track: 'dbms',
      chapterId: 'dbms-ch6-indexing-algos',
      topicId: 'dbms-bplustree-algo',
    },
  },
  {
    id: 'dbms-query-plans',
    title: 'Query Plans & Joins',
    description: 'Cost-based optimization, Nested Loop, Hash Join & Sort-Merge algorithms.',
    track: 'dbms',
    kind: 'core',
    branchId: 'dbms-internals',
    stage: 'foundations',
    lessonRef: {
      track: 'dbms',
      chapterId: 'dbms-ch7-query-opt',
      topicId: 'dbms-cost-based-opt',
    },
  },
  {
    id: 'dbms-transactions',
    title: 'Transactions & ACID',
    description: 'ACID guarantees, serializability, 2PL & crash recovery with WAL.',
    track: 'dbms',
    kind: 'core',
    branchId: 'dbms-internals',
    stage: 'foundations',
    lessonRef: {
      track: 'dbms',
      chapterId: 'dbms-ch8-transactions',
      topicId: 'dbms-acid-states',
    },
  },

  // 4. Relational DB Alternatives (Parallel Optional Branches)
  {
    id: 'alt-mysql',
    title: 'MySQL 8.x',
    description: 'InnoDB clustered PKs, utf8mb4 & MySQL vs. PostgreSQL tradeoffs.',
    track: 'mysql',
    kind: 'optional',
    branchId: 'db-alternatives',
    stage: 'after-foundations',
    lessonRef: {
      track: 'mysql',
      chapterId: 'mysql-ch1-intro',
      topicId: 'mysql-vs-postgres',
    },
  },
  {
    id: 'alt-oracle',
    title: 'Oracle 19c / 23ai',
    description: 'Multitenant CDB/PDB architecture, PL/SQL packages & enterprise tuning.',
    track: 'oracle',
    kind: 'optional',
    branchId: 'db-alternatives',
    stage: 'after-foundations',
    lessonRef: {
      track: 'oracle',
      chapterId: 'oracle-ch1-intro',
      topicId: 'oracle-vs-pg-mysql',
    },
  },
  {
    id: 'alt-sqlserver',
    title: 'SQL Server (T-SQL)',
    description: 'SQLOS, tempdb, CROSS APPLY & T-SQL production patterns.',
    track: 'sqlserver',
    kind: 'optional',
    branchId: 'db-alternatives',
    stage: 'after-foundations',
    lessonRef: {
      track: 'sqlserver',
      chapterId: 'mssql-ch1-intro',
      topicId: 'mssql-vs-big4',
    },
  },

  // 5. Cloud Foundations (Parallel Optional Branches)
  {
    id: 'cloud-aws',
    title: 'AWS Cloud & Data Eng',
    description: 'Regions, IAM least privilege, S3 lakehouses, Glue & Redshift.',
    track: 'aws',
    kind: 'optional',
    branchId: 'cloud-foundations',
    stage: 'after-foundations',
    lessonRef: {
      track: 'aws',
      chapterId: 'aws-ch1-foundations',
      topicId: 'aws-regions-azs-shared',
    },
  },
  {
    id: 'cloud-azure',
    title: 'Azure Cloud & Data Eng',
    description: 'Resource hierarchy, Entra ID RBAC, ADLS Gen2, ADF & Synapse.',
    track: 'azure',
    kind: 'optional',
    branchId: 'cloud-foundations',
    stage: 'after-foundations',
    lessonRef: {
      track: 'azure',
      chapterId: 'az-ch1-foundations',
      topicId: 'az-hierarchy-regions',
    },
  },

  // 6. Data Platforms (Parallel Optional Branches)
  {
    id: 'plat-snowflake',
    title: 'Snowflake',
    description: '3-layer decoupled storage/compute, Virtual Warehouses & Zero-Copy Cloning.',
    track: 'snowflake',
    kind: 'optional',
    branchId: 'data-platforms',
    stage: 'after-foundations',
    lessonRef: {
      track: 'snowflake',
      chapterId: 'sf-ch1-arch',
      topicId: 'sf-3layer-architecture',
    },
  },
  {
    id: 'plat-databricks',
    title: 'Databricks Lakehouse',
    description: 'Delta Lake ACID logs, Medallion architecture & Spark Catalyst.',
    track: 'databricks',
    kind: 'optional',
    branchId: 'data-platforms',
    stage: 'after-foundations',
    lessonRef: {
      track: 'databricks',
      chapterId: 'dbx-ch1-lakehouse',
      topicId: 'dbx-lakehouse-vs-dw',
    },
  },
  {
    id: 'plat-fabric',
    title: 'Microsoft Fabric',
    description: 'Direct link to the first Fabric lesson inside Azure: OneLake & Shortcuts.',
    track: 'azure',
    kind: 'optional',
    branchId: 'data-platforms',
    stage: 'after-foundations',
    lessonRef: {
      track: 'azure',
      chapterId: 'az-ch7-fabric',
      topicId: 'az-fabric-onelake',
    },
  },

  // 7. Practice & Capstone (Accessible Anytime)
  {
    id: 'practice-pack',
    title: 'SQL & DBMS Practice Pack',
    description: '60 Interview Q&As + 20 Hands-On SQL Challenges. Jump in anytime.',
    track: 'practice',
    kind: 'core',
    branchId: 'practice-capstone',
    stage: 'after-foundations',
    actionView: 'practice',
    reinforceHint: '80 self-check drills',
  },
  {
    id: 'left-join-debug-lab',
    title: 'LEFT JOIN Debug Lab',
    description: 'Fix "The Customer Who Disappeared" in a live SQLite practice sandbox.',
    track: 'practice',
    kind: 'core',
    branchId: 'practice-capstone',
    stage: 'after-foundations',
    actionView: 'debug-lab',
    reinforceHint: 'Predict · Run · Explain · Fix',
  },
  {
    id: 'capstone-sales-csv',
    title: 'Guided CSV Reconciliation Lab',
    description: 'Validate headers, isolate duplicates/invalid rows & reconcile $169 locally.',
    track: 'capstone',
    kind: 'optional',
    branchId: 'practice-capstone',
    stage: 'after-foundations',
    actionView: 'capstone',
    reinforceHint: 'Zero cloud account required',
  },
];

export const ROADMAP_EDGES: RoadmapEdge[] = [
  // SQL Foundations solid prerequisites
  { id: 'e-sql-1', from: 'pg-intro', to: 'pg-query-basics', type: 'prerequisite', label: 'Core step' },
  { id: 'e-sql-2', from: 'pg-query-basics', to: 'pg-filtering', type: 'prerequisite', label: 'Core step' },
  { id: 'e-sql-3', from: 'pg-filtering', to: 'pg-joins', type: 'prerequisite', label: 'Core step' },
  { id: 'e-sql-4', from: 'pg-joins', to: 'pg-next-skills-group', type: 'prerequisite', label: 'Next SQL skills' },
  { id: 'e-sql-g1', from: 'pg-next-skills-group', to: 'pg-grouping', type: 'prerequisite' },
  { id: 'e-sql-g2', from: 'pg-grouping', to: 'pg-ctes', type: 'prerequisite' },
  { id: 'e-sql-g3', from: 'pg-ctes', to: 'pg-window-functions', type: 'prerequisite' },
  { id: 'e-sql-g4', from: 'pg-window-functions', to: 'pg-explain-tuning', type: 'optional' },

  // Python Foundations solid prerequisites
  { id: 'e-py-1', from: 'py-variables', to: 'py-collections', type: 'prerequisite', label: 'Core step' },
  { id: 'e-py-2', from: 'py-collections', to: 'py-functions', type: 'prerequisite', label: 'Core step' },
  { id: 'e-py-3', from: 'py-functions', to: 'py-files', type: 'prerequisite', label: 'Core step' },

  // Database Internals solid prerequisites
  { id: 'e-dbms-1', from: 'dbms-why', to: 'dbms-indexes', type: 'prerequisite', label: 'Core step' },
  { id: 'e-dbms-2', from: 'dbms-indexes', to: 'dbms-query-plans', type: 'prerequisite', label: 'Core step' },
  { id: 'e-dbms-3', from: 'dbms-query-plans', to: 'dbms-transactions', type: 'prerequisite', label: 'Core step' },

  // Cross-links from Foundations -> After Foundations (Optional/Parallel paths)
  { id: 'e-alt-1', from: 'pg-joins', to: 'alt-mysql', type: 'optional', label: 'Optional engine' },
  { id: 'e-alt-2', from: 'pg-joins', to: 'alt-oracle', type: 'optional', label: 'Optional engine' },
  { id: 'e-alt-3', from: 'pg-joins', to: 'alt-sqlserver', type: 'optional', label: 'Optional engine' },

  { id: 'e-cloud-1', from: 'py-files', to: 'cloud-aws', type: 'optional', label: 'Pick a cloud' },
  { id: 'e-cloud-2', from: 'py-files', to: 'cloud-azure', type: 'optional', label: 'Pick a cloud' },

  { id: 'e-plat-1', from: 'cloud-aws', to: 'plat-snowflake', type: 'optional', label: 'Platform' },
  { id: 'e-plat-2', from: 'cloud-aws', to: 'plat-databricks', type: 'optional', label: 'Platform' },
  { id: 'e-plat-3', from: 'cloud-azure', to: 'plat-fabric', type: 'optional', label: 'Fabric on Azure' },

  // Related links (kept separate from prerequisite DAG)
  { id: 'e-rel-1', from: 'pg-joins', to: 'practice-pack', type: 'related', label: 'Practice anytime' },
  { id: 'e-rel-2', from: 'py-files', to: 'capstone-sales-csv', type: 'related', label: 'Local CSV lab' },
  { id: 'e-rel-3', from: 'dbms-indexes', to: 'pg-explain-tuning', type: 'related', label: 'Applied in PG' },
];

export function resolveRoadmapLesson(
  ref: RoadmapLessonRef | undefined,
  chapters: Chapter[] = allChapters
): { valid: boolean; chapterTitle?: string; topicTitle?: string } {
  if (!ref) return { valid: false };
  const chapter = chapters.find((c) => c.track === ref.track && c.id === ref.chapterId);
  if (!chapter) return { valid: false };
  const topic = chapter.topics.find((t) => t.id === ref.topicId);
  if (!topic) return { valid: false };
  return { valid: true, chapterTitle: chapter.title, topicTitle: topic.title };
}

export function validateRoadmapGraph(chapters: Chapter[] = allChapters): RoadmapValidationResult {
  const errors: string[] = [];
  const nodeIds = new Set<string>();
  let verifiedLessonCount = 0;

  for (const node of ROADMAP_NODES) {
    if (nodeIds.has(node.id)) {
      errors.push(`Duplicate node ID: ${node.id}`);
    }
    nodeIds.add(node.id);

    if (node.lessonRef) {
      const resolved = resolveRoadmapLesson(node.lessonRef, chapters);
      if (!resolved.valid) {
        errors.push(
          `Invalid lessonRef on node "${node.id}": ${node.lessonRef.track}/${node.lessonRef.chapterId}/${node.lessonRef.topicId}`
        );
      } else {
        verifiedLessonCount += 1;
      }
    }
  }

  for (const edge of ROADMAP_EDGES) {
    if (!nodeIds.has(edge.from)) {
      errors.push(`Edge "${edge.id}" references missing source node "${edge.from}"`);
    }
    if (!nodeIds.has(edge.to)) {
      errors.push(`Edge "${edge.id}" references missing target node "${edge.to}"`);
    }
  }

  // Cycle check on prerequisite edges only
  const adj = new Map<string, string[]>();
  for (const id of nodeIds) adj.set(id, []);
  for (const edge of ROADMAP_EDGES) {
    if (edge.type === 'prerequisite' && nodeIds.has(edge.from) && nodeIds.has(edge.to)) {
      adj.get(edge.from)!.push(edge.to);
    }
  }

  const state = new Map<string, 0 | 1 | 2>();
  const hasCycle = (id: string): boolean => {
    state.set(id, 1);
    for (const next of adj.get(id) ?? []) {
      const s = state.get(next) ?? 0;
      if (s === 1) return true;
      if (s === 0 && hasCycle(next)) return true;
    }
    state.set(id, 2);
    return false;
  };

  for (const id of nodeIds) {
    if ((state.get(id) ?? 0) === 0 && hasCycle(id)) {
      errors.push(`Cycle detected in prerequisite edges involving "${id}"`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    nodeCount: ROADMAP_NODES.length,
    edgeCount: ROADMAP_EDGES.length,
    verifiedLessonCount,
  };
}
