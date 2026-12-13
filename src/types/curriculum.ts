export type TrackId =
  | 'cloud-de'
  | 'aws-de'
  | 'docker'
  | 'k8s'
  | 'data-stack'
  | 'interview-design'
  | 'py-data'
  | 'cloud-net-ai'
  | 'projects-multicloud'
  | 'terraform-sre'
  | 'interview-arena'
  | 'data-quality-finops'
  | 'sql'
  | 'mysql'
  | 'oracle'
  | 'sqlserver'
  | 'snowflake'
  | 'databricks'
  | 'aws'
  | 'azure'
  | 'dbms'
  | 'python'
  | 'linux';

export interface CodeBlock {
  title?: string;
  language: 'sql' | 'python' | 'bash' | 'html' | 'text';
  code: string;
  explanation?: string;
  runnable?: boolean;
  expectedOutput?: string;
}

export interface TablePreview {
  title?: string;
  columns: string[];
  rows: (string | number | null)[][];
  caption?: string;
}

export interface DumbQuestion {
  q: string;
  a: string;
}

export interface PencilQuiz {
  prompt: string;
  codeSnippet?: string;
  options?: string[];
  answer: string;
  explanation: string;
}

export interface TopicSection {
  heading: string;
  body: string[];
  callout?: {
    type: 'brain-tip' | 'watch-out' | 'anatomy' | 'cloud-bridge';
    title: string;
    text: string;
  };
  codeBlocks?: CodeBlock[];
  tablePreview?: TablePreview;
}

export type PostgresVisualId =
  | 'pg-architecture'
  | 'pg-select-pipeline'
  | 'pg-where-filter'
  | 'pg-pagination'
  | 'pg-upsert'
  | 'pg-datatypes'
  | 'pg-constraints'
  | 'pg-groupby'
  | 'pg-joins'
  | 'pg-set-ops'
  | 'pg-cte'
  | 'pg-window'
  | 'pg-jsonb'
  | 'pg-views'
  | 'pg-fts'
  | 'pg-plpgsql'
  | 'pg-triggers'
  | 'pg-explain'
  | 'pg-mvcc'
  | 'pg-vacuum'
  | 'pg-rls'
  | 'pg-replication'
  | 'pg-normalization'
  | 'pg-partitioning'
  | 'dbms-3schema'
  | 'dbms-bplustree'
  | 'dbms-join-algo'
  | 'dbms-precedence'
  | 'dbms-aries'
  | 'dbms-cap'
  | 'dbms-keys-lab'
  | 'mysql-innodb'
  | 'mysql-explain'
  | 'mysql-vs-pg'
  | 'oracle-arch'
  | 'oracle-vs-all'
  | 'oracle-package'
  | 'mssql-apply'
  | 'mssql-temp-vs-var'
  | 'mssql-4way'
  | 'sf-arch'
  | 'sf-cache'
  | 'sf-zero-copy'
  | 'dbx-medallion'
  | 'dbx-delta-log'
  | 'dbx-spark-shuffle'
  | 'py-mutability'
  | 'py-legb'
  | 'py-concurrency'
  | 'aws-lakehouse'
  | 'aws-vpc'
  | 'aws-s3-tier'
  | 'azure-lakehouse'
  | 'azure-vs-aws'
  | 'azure-fabric';

export interface Topic {
  id: string;
  title: string;
  subtitle?: string;
  readTimeMinutes: number;
  pdfPages?: string;
  visualId?: PostgresVisualId;
  storyHook: string;
  sections: TopicSection[];
  dumbQuestions?: DumbQuestion[];
  exercise?: PencilQuiz;
  toolbox: string[];
}

export interface Chapter {
  id: string;
  track: TrackId;
  numberLabel: string;
  title: string;
  tagline: string;
  summary: string;
  topics: Topic[];
}
