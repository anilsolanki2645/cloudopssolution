import { useState } from 'react';
import {
  Cloud,
  Database,
  Code2,
  Workflow,
  Terminal,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  ShieldCheck,
  Sparkles,
  Server,
  HardDrive,
  Layers,
  Flame,
  Trophy,
  Compass,
  Bookmark,
} from 'lucide-react';
import {
  CAREER_PATHS,
  getEarnedBadges,
  getLevelInfo,
  type CareerPathId,
  type GamificationState,
} from '../utils/gamification';
import type { Chapter, TrackId } from '../types/curriculum';

const TRACK_SHORT_LABEL: Record<TrackId, string> = {
  sql: 'SQL',
  python: 'Python',
  linux: 'Linux',
  'cloud-de': 'Cloud & DE',
  'aws-de': 'AWS Data Eng',
  'data-stack': 'Spark / Airflow / dbt',
  'py-data': 'pandas & FastAPI',
  'cloud-net-ai': 'VPC & AI RAG',
  'projects-multicloud': 'Projects & Azure/GCP',
  'terraform-sre': 'Terraform & SRE',
  'data-quality-finops': 'Data Quality & FinOps',
  'interview-arena': 'Interview Arena',
  'interview-design': 'System Design',
  docker: 'Docker',
  k8s: 'Kubernetes',
};

const DAILY_CHALLENGES = [
  {
    title: 'SQL Challenge: Find the 2nd Highest Salary in Live SQL Lab',
    xp: '+10 XP',
    actionType: 'sql' as const,
    cta: 'Open SQL Lab',
  },
  {
    title: 'Build the Pipeline: Sub-Second Fraud Detection on AWS',
    xp: '+25 XP',
    actionType: 'practice' as const,
    cta: 'Open Practice Hub',
  },
  {
    title: 'On-Call War Room: Fix Kubernetes CrashLoopBackOff (Exit Code 137)',
    xp: '+25 XP',
    actionType: 'practice' as const,
    cta: 'Open War Room',
  },
  {
    title: 'Python Challenge: Deduplicate & Sort Event IDs in O(n)',
    xp: '+10 XP',
    actionType: 'python' as const,
    cta: 'Open Python Lab',
  },
  {
    title: 'Snowflake Tutorial: Load & Flatten S3 JSON With Dynamic Tables',
    xp: '+30 XP',
    actionType: 'tutorials' as const,
    cta: 'Open Tutorials',
  },
];

const TODAY_CHALLENGE =
  DAILY_CHALLENGES[Math.floor(Date.now() / 86400000) % DAILY_CHALLENGES.length];

interface HomePageProps {
  chapters: Chapter[];
  completedTopics: Record<string, boolean>;
  bookmarks: Record<string, boolean>;
  onToggleBookmark: (key: string) => void;
  gamification: GamificationState;
  totalXp: number;
  onSelectCareerPath: (id: CareerPathId) => void;
  onOpenFlashcards: () => void;
  onOpenCheatSheets: () => void;
  onOpenTutorials: () => void;
  onOpenPractice: () => void;
  onOpenTopic: (track: TrackId, chapterId: string, topicId: string) => void;
  onOpenTrack: (track: TrackId) => void;
  onOpenLabs: (tab: 'sql' | 'python') => void;
}

export function HomePage({
  chapters,
  completedTopics,
  bookmarks,
  onToggleBookmark,
  gamification,
  totalXp,
  onSelectCareerPath,
  onOpenFlashcards,
  onOpenCheatSheets,
  onOpenTutorials,
  onOpenPractice,
  onOpenTopic,
  onOpenTrack,
  onOpenLabs,
}: HomePageProps) {
  const [directoryTrack, setDirectoryTrack] = useState<TrackId>('sql');

  const sqlChapters = chapters.filter((c) => c.track === 'sql');
  const pythonChapters = chapters.filter((c) => c.track === 'python');
  const cloudChapters = chapters.filter((c) => c.track === 'cloud-de');
  const awsDeChapters = chapters.filter((c) => c.track === 'aws-de');
  const dataStackChapters = chapters.filter((c) => c.track === 'data-stack');
  const interviewChapters = chapters.filter((c) => c.track === 'interview-design');
  const pyDataChapters = chapters.filter((c) => c.track === 'py-data');
  const cloudNetAiChapters = chapters.filter((c) => c.track === 'cloud-net-ai');
  const projectsChapters = chapters.filter((c) => c.track === 'projects-multicloud');
  const terraformSreChapters = chapters.filter((c) => c.track === 'terraform-sre');
  const interviewArenaChapters = chapters.filter((c) => c.track === 'interview-arena');
  const dataQualityFinopsChapters = chapters.filter((c) => c.track === 'data-quality-finops');
  const dockerChapters = chapters.filter((c) => c.track === 'docker');
  const k8sChapters = chapters.filter((c) => c.track === 'k8s');
  const linuxChapters = chapters.filter((c) => c.track === 'linux');

  const totalTopics = chapters.reduce((acc, c) => acc + c.topics.length, 0);
  const completedCount = Object.values(completedTopics).filter(Boolean).length;

  const savedTopicsList = chapters.flatMap((ch) =>
    ch.topics
      .filter((t) => bookmarks[`${ch.id}:${t.id}`])
      .map((t) => ({ key: `${ch.id}:${t.id}`, track: ch.track, chapterId: ch.id, topicId: t.id, title: t.title }))
  );

  const levelInfo = getLevelInfo(totalXp);
  const badges = getEarnedBadges(chapters, completedTopics, gamification, totalXp);
  const activePath =
    CAREER_PATHS.find((p) => p.id === gamification.selectedCareerPath) ?? CAREER_PATHS[0];

  const pathChapters = activePath.tracks.flatMap((tr) => chapters.filter((c) => c.track === tr));
  const pathTotalTopics = pathChapters.reduce((sum, c) => sum + c.topics.length, 0);
  const pathDoneTopics = pathChapters.reduce(
    (sum, c) => sum + c.topics.filter((t) => completedTopics[`${c.id}:${t.id}`]).length,
    0
  );
  const pathPct = pathTotalTopics > 0 ? Math.round((pathDoneTopics / pathTotalTopics) * 100) : 0;

  let nextTopicTarget: { track: TrackId; chapterId: string; topicId: string; title: string } | null = null;
  for (const ch of pathChapters) {
    for (const tp of ch.topics) {
      if (!completedTopics[`${ch.id}:${tp.id}`]) {
        nextTopicTarget = { track: ch.track, chapterId: ch.id, topicId: tp.id, title: tp.title };
        break;
      }
    }
    if (nextTopicTarget) break;
  }
  if (!nextTopicTarget && pathChapters[0]?.topics[0]) {
    nextTopicTarget = {
      track: pathChapters[0].track,
      chapterId: pathChapters[0].id,
      topicId: pathChapters[0].topics[0].id,
      title: pathChapters[0].topics[0].title,
    };
  }

  const visibleDirectoryChapters =
    directoryTrack === 'sql'
      ? sqlChapters
      : directoryTrack === 'python'
        ? pythonChapters
        : directoryTrack === 'linux'
          ? linuxChapters
          : directoryTrack === 'aws-de'
            ? awsDeChapters
            : directoryTrack === 'data-stack'
              ? dataStackChapters
              : directoryTrack === 'interview-design'
                ? interviewChapters
                : directoryTrack === 'py-data'
                  ? pyDataChapters
                  : directoryTrack === 'cloud-net-ai'
                    ? cloudNetAiChapters
                    : directoryTrack === 'projects-multicloud'
                      ? projectsChapters
                      : directoryTrack === 'terraform-sre'
                        ? terraformSreChapters
                        : directoryTrack === 'interview-arena'
                          ? interviewArenaChapters
                          : directoryTrack === 'data-quality-finops'
                            ? dataQualityFinopsChapters
                            : directoryTrack === 'docker'
                  ? dockerChapters
                  : directoryTrack === 'k8s'
                    ? k8sChapters
                    : cloudChapters;

  return (
    <main className="container">
      {/* Hero Banner */}
      <section className="hero">
        <div className="hero-badge">
          <Sparkles size={14} />
          CloudOpsSolution Learning Academy
        </div>
        <h1>
          Master <span className="hero-gradient">Cloud, Data Engineering, SQL &amp; Python</span>{' '}
          the Brain-Friendly Way
        </h1>
        <p className="hero-lead">
          Welcome to <strong>CloudOpsSolution</strong>—your complete interactive academy uniting modern{' '}
          <strong>Cloud Infrastructure, Data Engineering, SQL, Python &amp; Linux Automation</strong>. Learn every
          concept through real-world scenarios, annotated code, Q&amp;As, and live in-browser SQL &amp; Python
          sandboxes.
        </p>

        <div className="hero-cta-row">
          <button type="button" className="btn-primary" onClick={() => onOpenTrack('sql')}>
            <Database size={17} />
            Start SQL Track ({sqlChapters.length} Chapters)
          </button>
          <button type="button" className="btn-primary" onClick={() => onOpenTrack('python')}>
            <Code2 size={17} />
            Start Python Track ({pythonChapters.length} Chapters)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenTrack('cloud-de')}>
            <Cloud size={17} />
            Explore Cloud &amp; Data Eng
          </button>
          <button type="button" className="btn-secondary" onClick={onOpenTutorials}>
            <Layers size={17} />
            Platform Tutorials (Snowflake, AWS, Azure, GCP, Databricks, dbt)
          </button>
          <button type="button" className="btn-secondary" onClick={() => onOpenLabs('sql')}>
            <Terminal size={17} />
            Open Live SQL / Python Labs
          </button>
        </div>

        <div className="stats-strip">
          <div className="stat-item">
            <strong>{chapters.length} Modules</strong>
            <span>Cloud, Data Eng, SQL &amp; Python</span>
          </div>
          <div className="stat-item">
            <strong>{totalTopics} Topics</strong>
            <span>Detailed book-faithful walkthroughs</span>
          </div>
          <div className="stat-item">
            <strong>2 Live Labs</strong>
            <span>In-browser SQLite WASM &amp; Python 3</span>
          </div>
          <div className="stat-item">
            <strong>
              {completedCount}/{totalTopics}
            </strong>
            <span>Topics completed by you</span>
          </div>
        </div>
      </section>

      {/* Guided Career Roadmaps + Student XP & Badges */}
      <section
        className="pipeline-box"
        style={{
          marginTop: '1.75rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
          gap: '1.25rem',
          alignItems: 'start',
        }}
      >
        {/* Career Roadmap Selector */}
        <div>
          <div className="section-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Compass size={14} /> Guided Career Roadmap
          </div>
          <h2 style={{ fontSize: '1.3rem', margin: '0.25rem 0 0.4rem' }}>
            Choose Your Learning Goal
          </h2>
          <p style={{ margin: '0 0 0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {activePath.tagline}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.85rem' }}>
            {CAREER_PATHS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`track-tab-btn ${activePath.id === p.id ? 'active' : ''}`}
                style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
                onClick={() => onSelectCareerPath(p.id)}
              >
                {p.title}
              </button>
            ))}
          </div>

          {/* Progress Bar */}
          <div style={{ marginBottom: '0.75rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                marginBottom: 4,
              }}
            >
              <span>
                Path Progress: <strong>{pathDoneTopics}/{pathTotalTopics}</strong> topics
              </span>
              <strong>{pathPct}%</strong>
            </div>
            <div
              style={{
                height: 8,
                borderRadius: 999,
                background: 'var(--bg-subtle)',
                overflow: 'hidden',
                border: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  width: `${pathPct}%`,
                  height: '100%',
                  background: 'var(--brand)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>

          {/* Track Steps */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.95rem' }}>
            {activePath.tracks.map((tr, i) => {
              const trChapters = chapters.filter((c) => c.track === tr);
              const trTotal = trChapters.reduce((s, c) => s + c.topics.length, 0);
              const trDone = trChapters.reduce(
                (s, c) => s + c.topics.filter((t) => completedTopics[`${c.id}:${t.id}`]).length,
                0
              );
              const done = trTotal > 0 && trDone === trTotal;
              return (
                <button
                  key={tr}
                  type="button"
                  className="preset-chip"
                  style={
                    done
                      ? { background: 'var(--success-soft)', color: 'var(--success)', borderColor: 'var(--success)' }
                      : undefined
                  }
                  onClick={() => onOpenTrack(tr)}
                  title={`${trDone}/${trTotal} topics completed`}
                >
                  {i + 1}. {TRACK_SHORT_LABEL[tr]} ({trDone}/{trTotal})
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            {nextTopicTarget && (
              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  onOpenTopic(nextTopicTarget.track, nextTopicTarget.chapterId, nextTopicTarget.topicId)
                }
              >
                Continue: {nextTopicTarget.title.slice(0, 34)}
                {nextTopicTarget.title.length > 34 ? '…' : ''} <ArrowRight size={15} />
              </button>
            )}
            <button type="button" className="btn-secondary" onClick={onOpenFlashcards}>
              <Sparkles size={15} />
              2-Min Flashcards
            </button>
            <button type="button" className="btn-secondary" onClick={onOpenCheatSheets}>
              <BookOpen size={15} />
              Cheat Sheets
            </button>
          </div>
        </div>

        {/* Streak, XP & Skill Badges */}
        <div
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem 1.15rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
              <Trophy size={17} style={{ color: 'var(--accent-py)' }} />
              <span>
                Level {levelInfo.level}: {levelInfo.title}
              </span>
            </div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '0.8rem',
                fontWeight: 700,
                padding: '0.2rem 0.55rem',
                borderRadius: 999,
                background: 'var(--accent-py-soft)',
                color: 'var(--accent-py)',
              }}
            >
              <Flame size={13} /> {gamification.streakDays}d Streak · {totalXp} XP
            </span>
          </div>

          <div
            style={{
              height: 7,
              borderRadius: 999,
              background: 'var(--bg-subtle)',
              overflow: 'hidden',
              marginBottom: '0.4rem',
            }}
          >
            <div
              style={{
                width: `${levelInfo.pct}%`,
                height: '100%',
                background: 'var(--accent-py)',
              }}
            />
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
            +20 XP per topic · +10 XP per Live Lab run · +5 XP per Flashcard ({totalXp}/{levelInfo.nextThreshold} XP to next level)
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(125px, 1fr))',
              gap: '0.5rem',
            }}
          >
            {badges.map((b) => (
              <div
                key={b.id}
                title={b.description}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.5rem 0.6rem',
                  opacity: b.unlocked ? 1 : 0.52,
                  background: b.unlocked ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                  fontSize: '0.8rem',
                }}
              >
                <div style={{ fontWeight: 700 }}>
                  {b.emoji} {b.title}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {b.unlocked ? 'Unlocked!' : b.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Today's Daily Challenge */}
      <section
        className="pipeline-box"
        style={{
          marginTop: '1.15rem',
          padding: '1rem 1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.85rem',
          borderColor: 'var(--brand)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', fontWeight: 700, color: 'var(--brand)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            <Sparkles size={13} /> Today&apos;s Daily Challenge · {TODAY_CHALLENGE.xp}
          </div>
          <div style={{ fontSize: '1.02rem', fontWeight: 700, marginTop: 2 }}>
            {TODAY_CHALLENGE.title}
          </div>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            if (TODAY_CHALLENGE.actionType === 'sql' || TODAY_CHALLENGE.actionType === 'python') {
              onOpenLabs(TODAY_CHALLENGE.actionType);
            } else if (TODAY_CHALLENGE.actionType === 'tutorials') {
              onOpenTutorials();
            } else {
              onOpenPractice();
            }
          }}
        >
          {TODAY_CHALLENGE.cta} <ArrowRight size={15} />
        </button>
      </section>

      {savedTopicsList.length > 0 && (
        <section className="pipeline-box" style={{ marginTop: '1.15rem', padding: '1rem 1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 700, color: 'var(--accent-py)', marginBottom: '0.6rem' }}>
            <Bookmark size={14} /> Saved Study List ({savedTopicsList.length})
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {savedTopicsList.map((item) => (
              <div key={item.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <button
                  type="button"
                  className="preset-chip"
                  onClick={() => onOpenTopic(item.track, item.chapterId, item.topicId)}
                >
                  ★ {item.title}
                </button>
                <button
                  type="button"
                  className="preset-chip"
                  aria-label={`Remove ${item.title} from saved list`}
                  onClick={() => onToggleBookmark(item.key)}
                  style={{ padding: '0.2rem 0.45rem', color: 'var(--text-muted)' }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Four Core Pillars */}
      <div className="section-header">
        <div>
          <div className="section-kicker">Core Disciplines</div>
          <h2>Everything Needed for Cloud &amp; Data Engineering</h2>
          <p className="section-sub">
            How Cloud infrastructure, Data Engineering pipelines, Relational SQL, and Python fit together on CloudOpsSolution.
          </p>
        </div>
      </div>

      <section className="pillars-grid">
        {/* Pillar 1: Cloud Computing */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--accent-cloud-soft)', color: 'var(--accent-cloud)' }}
            >
              <Cloud size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--accent-cloud-soft)', color: 'var(--accent-cloud)' }}
            >
              Cloud &amp; CloudOps
            </span>
          </div>
          <h3>Cloud Computing &amp; Infrastructure</h3>
          <p>
            Architect resilient systems on AWS, Azure, and GCP without rack servers. Understand compute models,
            durable object storage, networking, IAM least privilege, and PaaS cloud deployment.
          </p>
          <ul className="pillar-list">
            <li>
              <Server size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-cloud)' }} />
              <span>
                <strong>Compute Models:</strong> IaaS (EC2/VMs), Containers (Docker/EKS), PaaS (PythonAnywhere), Serverless (Lambda)
              </span>
            </li>
            <li>
              <HardDrive size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-cloud)' }} />
              <span>
                <strong>Storage &amp; Managed DBs:</strong> S3/GCS/Blob Object Storage, Block disks, RDS &amp; Cloud SQL
              </span>
            </li>
            <li>
              <ShieldCheck size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-cloud)' }} />
              <span>
                <strong>Security &amp; Resilience:</strong> Multi-AZ failover, VPC subnets, IAM Roles &amp; Secrets Management
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('cloud-de')}>
              Read Cloud Foundations <ArrowRight size={15} />
            </button>
          </div>
        </article>

        {/* Pillar 2: Data Engineering */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--accent-de-soft)', color: 'var(--accent-de)' }}
            >
              <Workflow size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--accent-de-soft)', color: 'var(--accent-de)' }}
            >
              Data Engineering
            </span>
          </div>
          <h3>Data Engineering &amp; Pipelines</h3>
          <p>
            Design reliable data highways that ingest raw events, validate schemas, normalize operational tables,
            and power cloud data warehouses and analytics dashboards.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-de)' }} />
              <span>
                <strong>ETL vs. ELT Pipelines:</strong> Batch orchestration (Airflow/cron) &amp; real-time streaming
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-de)' }} />
              <span>
                <strong>OLTP vs. OLAP:</strong> 3NF relational stores vs. columnar Star Schema Warehouses &amp; Lakehouses
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-de)' }} />
              <span>
                <strong>Data Quality &amp; ACID:</strong> Constraints, idempotent loads, partitioning &amp; query indexing
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button
              type="button"
              className="link-btn"
              onClick={() => onOpenTopic('cloud-de', 'data-engineering-core', 'etl-elt-oltp-olap')}
            >
              Explore Data Pipelines <ArrowRight size={15} />
            </button>
          </div>
        </article>

        {/* Pillar 3: SQL Mastery */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--accent-sql-soft)', color: 'var(--accent-sql)' }}
            >
              <Database size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--accent-sql-soft)', color: 'var(--accent-sql)' }}
            >
              SQL &amp; Databases
            </span>
          </div>
          <h3>SQL Mastery Track</h3>
          <p>
            Complete step-by-step relational SQL curriculum—from{' '}
            <code>CREATE TABLE</code> and <code>SELECT</code> through Normalization, Joins, Subqueries, Views, ACID
            Transactions, and User Security.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-sql)' }} />
              <span>
                <strong>Core DML &amp; Filtering:</strong> <code>my_contacts</code>, <code>easy_drinks</code>, <code>clown_info</code>, <code>LIKE</code>, <code>CASE</code>, <code>GROUP BY</code>
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-sql)' }} />
              <span>
                <strong>Relational Modeling:</strong> 1NF, 2NF, 3NF, Foreign Keys, Junction Tables, Inner/Outer/Self Joins
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-sql)' }} />
              <span>
                <strong>Production Defense:</strong> <code>CHECK</code>, Views, <code>START TRANSACTION</code>/<code>COMMIT</code>, <code>GRANT</code> &amp; Roles
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('sql')}>
              Open SQL Curriculum <ArrowRight size={15} />
            </button>
            <button type="button" className="preset-chip" onClick={() => onOpenLabs('sql')}>
              Try Live SQL
            </button>
          </div>
        </article>

        {/* Pillar 4: Python Mastery */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--accent-py-soft)', color: 'var(--accent-py)' }}
            >
              <Code2 size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--accent-py-soft)', color: 'var(--accent-py)' }}
            >
              Python 3
            </span>
          </div>
          <h3>Python Programming Track</h3>
          <p>
            Complete Python 3 mastery—from lists, dicts, sets, and tuples to Flask webapps, DB-API databases, OOP
            classes, context managers, decorators, exceptions, threading, and generators.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-py)' }} />
              <span>
                <strong>Core Data &amp; Reuse:</strong> Slicing (<code>panic.py</code>), frequency dicts, <code>vsearch.py</code> modules &amp; PyPI
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-py)' }} />
              <span>
                <strong>Web, Files &amp; SQL DB-API:</strong> Flask + Jinja2 templates, <code>with open()</code>, <code>UseDatabase</code> context manager
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-py)' }} />
              <span>
                <strong>Advanced Python:</strong> Decorators, Custom Exceptions, <code>Thread</code>ing, Comprehensions &amp; <code>yield</code> Generators
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('python')}>
              Open Python Curriculum <ArrowRight size={15} />
            </button>
            <button type="button" className="preset-chip" onClick={() => onOpenLabs('python')}>
              Try Live Python
            </button>
          </div>
        </article>

        {/* Pillar 5: Linux, Bash & Automation */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
            >
              <Terminal size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
            >
              Linux &amp; Automation
            </span>
          </div>
          <h3>Linux, Bash &amp; Automation</h3>
          <p>
            Operate cloud servers confidently from the terminal—from filesystem navigation and log triage with{' '}
            <code>grep</code> to permissions, <code>systemd</code> services, Bash scripting, and <code>cron</code>.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Shell &amp; Logs:</strong> <code>/etc</code>, <code>/var/log</code>, <code>tail -f</code>,{' '}
                <code>grep</code>, pipes <code>|</code>
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Security &amp; Services:</strong> <code>chmod</code> (<code>600</code>/<code>755</code>),{' '}
                <code>ss -tulpn</code>, <code>systemctl</code>
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Automation:</strong> <code>set -euo pipefail</code> Bash scripts, <code>cron</code> &amp; SSH keys
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('linux')}>
              Open Linux &amp; Bash ({linuxChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        {/* Pillar 6: AWS Data Engineering */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--accent-de-soft)', color: 'var(--accent-de)' }}
            >
              <Workflow size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--accent-de-soft)', color: 'var(--accent-de)' }}
            >
              AWS Data Engineer
            </span>
          </div>
          <h3>AWS Data Engineering Stack</h3>
          <p>
            Point-wise, plain-language guide to all 30 core AWS Data Engineering services across Streaming, Storage,
            ETL, Analytics, Orchestration, Governance, and Monitoring.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-de)' }} />
              <span>
                <strong>Ingest &amp; Store:</strong> Kinesis, Firehose, MSK, DMS, DataSync, S3, Redshift, RDS, DynamoDB
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-de)' }} />
              <span>
                <strong>ETL &amp; Query:</strong> Glue, EMR Serverless, Lambda, Flink, Athena, Spectrum, QuickSight
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-de)' }} />
              <span>
                <strong>Ops &amp; Governance:</strong> Step Functions, MWAA, EventBridge, Lake Formation, IAM, KMS, Macie, CloudWatch, CloudTrail
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('aws-de')}>
              Open AWS Data Eng ({awsDeChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        {/* Pillar 7: Docker & Containers */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--accent-cloud-soft)', color: 'var(--accent-cloud)' }}
            >
              <Layers size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--accent-cloud-soft)', color: 'var(--accent-cloud)' }}
            >
              Basic to Advanced
            </span>
          </div>
          <h3>Docker &amp; Containers</h3>
          <p>
            Step-by-step from zero to production: containers vs. VMs, Dockerfiles &amp; layer caching, persistent
            volumes, Docker Compose stacks, multi-stage builds, security, and AWS ECR/ECS deployment.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-cloud)' }} />
              <span>
                <strong>Basics &amp; Dockerfiles:</strong> <code>run</code>, <code>exec</code>, <code>FROM</code>,{' '}
                <code>COPY</code> caching, <code>CMD</code> vs <code>ENTRYPOINT</code>
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-cloud)' }} />
              <span>
                <strong>Data &amp; Compose:</strong> Named volumes, bridge DNS, <code>compose.yml</code> +{' '}
                <code>service_healthy</code>
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-cloud)' }} />
              <span>
                <strong>Production:</strong> Multi-stage builds, non-root <code>USER</code>, <code>HEALTHCHECK</code>, AWS ECR
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('docker')}>
              Open Docker Track ({dockerChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        {/* Pillar 8: Kubernetes, CI/CD & Terraform */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
            >
              <Server size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
            >
              Orchestration &amp; IaC
            </span>
          </div>
          <h3>Kubernetes, CI/CD &amp; Terraform</h3>
          <p>
            Scale containers across clusters with zero downtime, automate testing &amp; deployments with GitHub
            Actions, and provision cloud infrastructure reproducibly with Terraform.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>K8s Core:</strong> Control Plane, Pods, Deployments, Rollbacks, Services &amp; Ingress
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Resilience:</strong> Readiness/Liveness probes, HPA autoscaling &amp; StatefulSets
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Automation:</strong> GitHub Actions CI/CD workflows &amp; Terraform <code>plan</code>/<code>apply</code>
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('k8s')}>
              Open K8s &amp; CI/CD ({k8sChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        {/* Pillar 9: Modern Data Stack (Spark, Airflow, dbt, Iceberg & Git) */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--accent-de-soft)', color: 'var(--accent-de)' }}
            >
              <Database size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--accent-de-soft)', color: 'var(--accent-de)' }}
            >
              Modern Data Stack
            </span>
          </div>
          <h3>PySpark, Airflow, dbt &amp; Lakehouse</h3>
          <p>
            Master the tools every senior Data Engineer uses daily—distributed PySpark transformations, Airflow DAGs,
            dbt SQL testing, Snowflake/Iceberg Lakehouses, and Git workflows.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-de)' }} />
              <span>
                <strong>PySpark &amp; Airflow:</strong> Lazy evaluation, Broadcast Joins, Window functions, TaskFlow DAGs
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-de)' }} />
              <span>
                <strong>dbt &amp; Lakehouse:</strong> <code>ref()</code> lineage, <code>schema.yml</code> tests, Snowflake &amp; Apache Iceberg
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-de)' }} />
              <span>
                <strong>Git Collaboration:</strong> Feature branches, PRs, <code>git stash</code> &amp; safe <code>git revert</code>
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('data-stack')}>
              Open Data Stack ({dataStackChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        {/* Pillar 10: Data Modeling, Kafka & System Design */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--accent-sql-soft)', color: 'var(--accent-sql)' }}
            >
              <Workflow size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--accent-sql-soft)', color: 'var(--accent-sql)' }}
            >
              System Design &amp; Prep
            </span>
          </div>
          <h3>Data Modeling, Kafka &amp; System Design</h3>
          <p>
            Level up for senior roles: SQL CTEs &amp; Window Functions, Star Schema &amp; SCD Type 1/2/3, Kafka
            Partitions &amp; DLQs, Data Skew, and rapid-fire interview Q&amp;As.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-sql)' }} />
              <span>
                <strong>Advanced SQL:</strong> <code>WITH</code> CTEs, <code>ROW_NUMBER</code>, <code>DENSE_RANK</code>, <code>LAG</code>/<code>LEAD</code>
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-sql)' }} />
              <span>
                <strong>Warehousing &amp; Kafka:</strong> Star Schema, SCD Type 2, Partitions &amp; Consumer Groups
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-sql)' }} />
              <span>
                <strong>Architecture &amp; Prep:</strong> Small Files, Skew, Redis, CAP Theorem &amp; Interview Cheat Sheet
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('interview-design')}>
              Open System Design ({interviewChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        {/* Pillar 11: Python for Data Engineering & CloudOps */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--accent-py-soft)', color: 'var(--accent-py)' }}
            >
              <Code2 size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--accent-py-soft)', color: 'var(--accent-py)' }}
            >
              pandas · boto3 · APIs
            </span>
          </div>
          <h3>Python for Data Eng &amp; CloudOps</h3>
          <p>
            Real-world Python libraries used on the job: <code>pandas</code> &amp; <code>Polars</code> wrangling,{' '}
            <code>boto3</code> AWS automation, <code>FastAPI</code> + <code>requests</code>, and <code>pytest</code>.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-py)' }} />
              <span>
                <strong>Data &amp; Cloud SDK:</strong> Vectorized <code>pandas</code>, S3 pagination &amp; Secrets Manager via <code>boto3</code>
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-py)' }} />
              <span>
                <strong>APIs &amp; Services:</strong> Defensive <code>requests</code> (timeouts/retries) &amp; typed <code>FastAPI</code> endpoints
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-py)' }} />
              <span>
                <strong>Testing:</strong> Schema checks with <code>Pydantic</code> and unit tests with <code>pytest</code>
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('py-data')}>
              Open pandas &amp; boto3 ({pyDataChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        {/* Pillar 12: Cloud Networking, Observability & GenAI RAG */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--accent-cloud-soft)', color: 'var(--accent-cloud)' }}
            >
              <ShieldCheck size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--accent-cloud-soft)', color: 'var(--accent-cloud)' }}
            >
              VPC · SRE · AI RAG
            </span>
          </div>
          <h3>VPC Networking, SRE &amp; AI RAG Pipelines</h3>
          <p>
            Architect secure private VPC networks, monitor systems with Prometheus &amp; Grafana, and build modern
            GenAI RAG pipelines with vector embeddings.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-cloud)' }} />
              <span>
                <strong>VPC &amp; TLS:</strong> Public/Private Subnets, NAT Gateway, Security Groups, ALB vs. NLB
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-cloud)' }} />
              <span>
                <strong>Observability:</strong> 4 Golden Signals (Latency p99, Traffic, Errors, Saturation) &amp; OTel
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--accent-cloud)' }} />
              <span>
                <strong>GenAI Data Eng:</strong> Document chunking, embeddings, <code>pgvector</code> &amp; RAG search
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('cloud-net-ai')}>
              Open VPC &amp; AI RAG ({cloudNetAiChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        {/* Pillar 13: Multi-Cloud (Azure/GCP) & Capstone Projects */}
        <article className="pillar-card">
          <div className="pillar-top">
            <span
              className="pillar-icon"
              style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
            >
              <Sparkles size={22} />
            </span>
            <span
              className="pillar-tag"
              style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
            >
              Multi-Cloud &amp; Capstones
            </span>
          </div>
          <h3>Azure, GCP &amp; Capstone Projects</h3>
          <p>
            Translate AWS skills directly to Azure and Google Cloud, plus walk through 3 complete end-to-end
            portfolio projects ready for production and interviews.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Multi-Cloud Map:</strong> AWS vs. Azure vs. GCP (S3/ADLS/GCS, Kinesis/PubSub, Redshift/BigQuery)
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Data Capstones:</strong> Medallion Lakehouse (Bronze/Silver/Gold) &amp; Real-Time Fraud Streaming
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>CloudOps Capstone:</strong> FastAPI + PostgreSQL + Multi-Stage Docker + GitHub Actions + K8s
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('projects-multicloud')}>
              Open Projects &amp; Multi-Cloud ({projectsChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        <article className="pillar-card">
          <div className="pillar-icon k8s">
            <Server size={22} />
          </div>
          <h3>Terraform, GitOps &amp; SRE Observability</h3>
          <p>
            Provision cloud infrastructure as code, automate Kubernetes drift healing with Helm &amp; ArgoCD,
            and run production systems with Prometheus, OpenTelemetry, and SLO error budgets.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Terraform IaC:</strong> Remote S3 state locking, reusable modules, <code>for_each</code> &amp; drift checks
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>GitOps:</strong> Parameterized Helm Charts + ArgoCD pull-based auto-sync &amp; self-heal
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Observability &amp; SRE:</strong> PromQL, Grafana, OpenTelemetry, SLIs/SLOs &amp; error budgets
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('terraform-sre')}>
              Open Terraform &amp; SRE ({terraformSreChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        <article className="pillar-card">
          <div className="pillar-icon sql">
            <Trophy size={22} />
          </div>
          <h3>Interview &amp; Troubleshooting Arena</h3>
          <p>
            Practice top SQL &amp; Python coding drills, diagnose real production outages, and turn your
            projects into recruiter-ready resume bullets.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>SQL &amp; Python Drills:</strong> Window functions, <code>LAG()</code>, O(1) dedup &amp; retries
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Outage Playbook:</strong> <code>CrashLoopBackOff</code>, S3 KMS errors, full inodes &amp; Airflow
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Career Playbook:</strong> Google X-Y-Z resume bullets &amp; portfolio README checklist
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('interview-arena')}>
              Open Interview Arena ({interviewArenaChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>

        <article className="pillar-card">
          <div className="pillar-icon de">
            <ShieldCheck size={22} />
          </div>
          <h3>Data Quality, FinOps &amp; DevSecOps</h3>
          <p>
            Stop bad data with Pandera &amp; quarantine tables, stream CDC with Debezium, cut cloud bills by
            40–60%, and deploy keyless OIDC pipelines.
          </p>
          <ul className="pillar-list">
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Data Quality &amp; CDC:</strong> Pandera schemas, Data Contracts, Debezium WAL &amp; Schema Registry
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>Cloud &amp; Data FinOps:</strong> Parquet partitioning, Spot/Graviton &amp; warehouse auto-suspend
              </span>
            </li>
            <li>
              <CheckCircle2 size={15} style={{ marginTop: 3, flexShrink: 0, color: 'var(--brand)' }} />
              <span>
                <strong>DevSecOps:</strong> Keyless GitHub Actions OIDC → AWS IAM &amp; Trivy container CVE scans
              </span>
            </li>
          </ul>
          <div className="pillar-footer">
            <button type="button" className="link-btn" onClick={() => onOpenTrack('data-quality-finops')}>
              Open Data Quality &amp; FinOps ({dataQualityFinopsChapters.length} Modules) <ArrowRight size={15} />
            </button>
          </div>
        </article>
      </section>

      {/* End-to-End Architecture Flow */}
      <section style={{ marginTop: '2.75rem' }} className="pipeline-box">
        <div className="section-kicker">How It All Connects</div>
        <h2 style={{ fontSize: '1.45rem', marginBottom: '0.35rem' }}>
          The CloudOpsSolution Data Engineering Blueprint
        </h2>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
          Every topic in our SQL and Python tracks builds directly toward real-world Cloud &amp; Data Engineering systems:
        </p>

        <div className="pipeline-stages">
          <div className="stage-card">
            <div className="stage-step">STAGE 01 · EXTRACT (PYTHON)</div>
            <h4>Ingest &amp; Stream Data</h4>
            <p>
              Use Python functions, CSV readers, comprehensions, and memory-safe <code>yield</code> generators (Ch. 4, 6, 12)
              wrapped in <code>try/except</code> handlers (Ch. 11).
            </p>
          </div>
          <div className="stage-card">
            <div className="stage-step">STAGE 02 · LAND (CLOUD)</div>
            <h4>Object Storage &amp; IAM</h4>
            <p>
              Land immutable raw logs and datasets into Cloud Object Storage (S3/GCS/Blob) guarded by least-privilege
              IAM Roles and multi-AZ durability.
            </p>
          </div>
          <div className="stage-card">
            <div className="stage-step">STAGE 03 · MODEL (SQL)</div>
            <h4>3NF Tables &amp; DB-API</h4>
            <p>
              Connect Python via Context Managers (Ch. 8–9) and DB-API (Ch. 7) to load normalized 3NF relational tables
              protected by Primary/Foreign Keys and ACID transactions (SQL Ch. 4, 7, 11).
            </p>
          </div>
          <div className="stage-card">
            <div className="stage-step">STAGE 04 · SERVE (CLOUD + SQL)</div>
            <h4>Transform, Views &amp; Apps</h4>
            <p>
              Join, aggregate (<code>GROUP BY</code>), and expose curated <code>VIEW</code>s with RBAC{' '}
              <code>GRANT</code>/<code>ROLE</code> controls (SQL Ch. 6–12) or serve via Flask webapps deployed to the cloud!
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Chapter Directory */}
      <div className="section-header">
        <div>
          <div className="section-kicker">Complete Curriculum Explorer</div>
          <h2>Browse Every Chapter &amp; Topic</h2>
          <p className="section-sub">
            Select any track below and jump straight into any module, chapter, or hands-on topic.
          </p>
        </div>

        <div className="track-tabs">
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'sql' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('sql')}
          >
            SQL ({sqlChapters.length} Chapters)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'python' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('python')}
          >
            Python ({pythonChapters.length} Chapters)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'py-data' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('py-data')}
          >
            pandas &amp; boto3 ({pyDataChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'cloud-de' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('cloud-de')}
          >
            Cloud &amp; Data Eng ({cloudChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'aws-de' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('aws-de')}
          >
            AWS Data Eng ({awsDeChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'data-stack' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('data-stack')}
          >
            Spark &amp; dbt ({dataStackChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'linux' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('linux')}
          >
            Linux &amp; Bash ({linuxChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'docker' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('docker')}
          >
            Docker ({dockerChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'k8s' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('k8s')}
          >
            K8s &amp; CI/CD ({k8sChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'interview-design' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('interview-design')}
          >
            System Design ({interviewChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'cloud-net-ai' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('cloud-net-ai')}
          >
            VPC &amp; AI RAG ({cloudNetAiChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'projects-multicloud' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('projects-multicloud')}
          >
            Projects &amp; Azure/GCP ({projectsChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'terraform-sre' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('terraform-sre')}
          >
            Terraform &amp; SRE ({terraformSreChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'interview-arena' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('interview-arena')}
          >
            Interview Arena ({interviewArenaChapters.length} Modules)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${directoryTrack === 'data-quality-finops' ? 'active' : ''}`}
            onClick={() => setDirectoryTrack('data-quality-finops')}
          >
            Data Quality &amp; FinOps ({dataQualityFinopsChapters.length} Modules)
          </button>
        </div>
      </div>

      <section className="chapters-grid">
        {visibleDirectoryChapters.map((ch) => {
          const doneInChapter = ch.topics.filter((t) => completedTopics[`${ch.id}:${t.id}`]).length;
          return (
            <div key={ch.id} className="chapter-preview-card">
              <div className="chapter-badge-row">
                <span>{ch.numberLabel}</span>
                <span>
                  {doneInChapter}/{ch.topics.length} done
                </span>
              </div>
              <h3 style={{ fontSize: '1.08rem' }}>{ch.title}</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {ch.summary}
              </p>

              <div className="chapter-topic-pills">
                {ch.topics.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="topic-pill"
                    onClick={() => onOpenTopic(ch.track, ch.id, t.id)}
                  >
                    {completedTopics[`${ch.id}:${t.id}`] ? '✓ ' : ''}
                    {t.title}
                  </button>
                ))}
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => onOpenTopic(ch.track, ch.id, ch.topics[0].id)}
                >
                  <BookOpen size={14} /> Start {ch.numberLabel} <ArrowRight size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
