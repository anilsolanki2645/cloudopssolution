import type { Chapter, TrackId } from '../types/curriculum';

export type CareerPathId = 'aws-data-eng' | 'cloudops-sre' | 'fullstack-interview';

export interface CareerPath {
  id: CareerPathId;
  title: string;
  tagline: string;
  tracks: TrackId[];
}

export const CAREER_PATHS: CareerPath[] = [
  {
    id: 'aws-data-eng',
    title: 'AWS Data Engineer Path',
    tagline: 'From SQL & Python basics to S3, Kinesis, Glue, Spark, Airflow & Lakehouse Capstones',
    tracks: ['sql', 'python', 'linux', 'cloud-de', 'aws-de', 'data-stack', 'py-data', 'data-quality-finops', 'projects-multicloud'],
  },
  {
    id: 'cloudops-sre',
    title: 'CloudOps, DevOps & SRE Path',
    tagline: 'Linux servers, Docker, Kubernetes, Terraform IaC, Helm/ArgoCD GitOps & Observability',
    tracks: ['linux', 'docker', 'k8s', 'terraform-sre', 'data-quality-finops', 'cloud-net-ai', 'projects-multicloud'],
  },
  {
    id: 'fullstack-interview',
    title: 'Data & Cloud Interview Ready',
    tagline: 'Core coding, PySpark/dbt, System Design & End-to-End Portfolio Projects',
    tracks: ['sql', 'python', 'py-data', 'data-stack', 'interview-design', 'interview-arena', 'projects-multicloud'],
  },
];

export interface GamificationState {
  bonusXp: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  labRuns: number;
  flashcardsReviewed: number;
  selectedCareerPath: CareerPathId;
}

export interface BadgeInfo {
  id: string;
  emoji: string;
  title: string;
  description: string;
  unlocked: boolean;
}

const STORAGE_KEY = 'cloudopssolution_gamification_v1';

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadGamificationState(): GamificationState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        bonusXp: 0,
        streakDays: 0,
        lastActiveDate: '',
        labRuns: 0,
        flashcardsReviewed: 0,
        selectedCareerPath: 'aws-data-eng',
      };
    }
    const parsed = JSON.parse(raw) as Partial<GamificationState>;
    return {
      bonusXp: typeof parsed.bonusXp === 'number' ? parsed.bonusXp : 0,
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : '',
      labRuns: typeof parsed.labRuns === 'number' ? parsed.labRuns : 0,
      flashcardsReviewed: typeof parsed.flashcardsReviewed === 'number' ? parsed.flashcardsReviewed : 0,
      selectedCareerPath:
        parsed.selectedCareerPath === 'cloudops-sre' || parsed.selectedCareerPath === 'fullstack-interview'
          ? parsed.selectedCareerPath
          : 'aws-data-eng',
    };
  } catch {
    return {
      bonusXp: 0,
      streakDays: 0,
      lastActiveDate: '',
      labRuns: 0,
      flashcardsReviewed: 0,
      selectedCareerPath: 'aws-data-eng',
    };
  }
}

export function saveGamificationState(state: GamificationState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function recordLearningActivity(
  prev: GamificationState,
  bonusXpDelta: number,
  kind?: 'lab' | 'flashcard'
): GamificationState {
  const today = todayIso();
  const yesterday = yesterdayIso();
  let nextStreak = prev.streakDays;

  if (prev.lastActiveDate !== today) {
    if (prev.lastActiveDate === yesterday) {
      nextStreak = prev.streakDays + 1;
    } else {
      nextStreak = 1;
    }
  }

  return {
    ...prev,
    bonusXp: Math.max(0, prev.bonusXp + bonusXpDelta),
    streakDays: Math.max(1, nextStreak),
    lastActiveDate: today,
    labRuns: kind === 'lab' ? prev.labRuns + 1 : prev.labRuns,
    flashcardsReviewed: kind === 'flashcard' ? prev.flashcardsReviewed + 1 : prev.flashcardsReviewed,
  };
}

export function calculateTotalXp(completedTopicsCount: number, state: GamificationState): number {
  return completedTopicsCount * 20 + state.bonusXp;
}

export function getLevelInfo(totalXp: number): {
  level: number;
  title: string;
  pct: number;
  nextThreshold: number;
} {
  const tiers = [
    { level: 1, min: 0, max: 100, title: 'Cloud Explorer' },
    { level: 2, min: 100, max: 300, title: 'Pipeline Builder' },
    { level: 3, min: 300, max: 700, title: 'Data & Ops Practitioner' },
    { level: 4, min: 700, max: 1500, title: 'CloudOps Architect' },
    { level: 5, min: 1500, max: 3000, title: 'Principal Engineer' },
  ];
  const current = tiers.find((t) => totalXp < t.max) ?? tiers[tiers.length - 1];
  const span = Math.max(1, current.max - current.min);
  const pct = Math.min(100, Math.round(((totalXp - current.min) / span) * 100));
  return {
    level: current.level,
    title: current.title,
    pct,
    nextThreshold: current.max,
  };
}

function countCompletedInTracks(
  chapters: Chapter[],
  completedTopics: Record<string, boolean>,
  tracks: TrackId[]
): number {
  let count = 0;
  for (const ch of chapters) {
    if (!tracks.includes(ch.track)) continue;
    for (const tp of ch.topics) {
      if (completedTopics[`${ch.id}:${tp.id}`]) count++;
    }
  }
  return count;
}

export function getEarnedBadges(
  chapters: Chapter[],
  completedTopics: Record<string, boolean>,
  state: GamificationState,
  totalXp: number
): BadgeInfo[] {
  const totalDone = Object.values(completedTopics).filter(Boolean).length;
  const sqlDone = countCompletedInTracks(chapters, completedTopics, ['sql']);
  const pyDone = countCompletedInTracks(chapters, completedTopics, ['python', 'py-data']);
  const cloudDone = countCompletedInTracks(chapters, completedTopics, ['cloud-de', 'aws-de', 'data-stack']);
  const opsDone = countCompletedInTracks(chapters, completedTopics, ['linux', 'docker', 'k8s', 'terraform-sre']);

  return [
    {
      id: 'first-step',
      emoji: '🚀',
      title: 'First Launch',
      description: 'Complete your first topic',
      unlocked: totalDone >= 1,
    },
    {
      id: 'sql-ninja',
      emoji: '🗄️',
      title: 'SQL Ninja',
      description: 'Complete 5+ SQL topics',
      unlocked: sqlDone >= 5,
    },
    {
      id: 'python-builder',
      emoji: '🐍',
      title: 'Python Builder',
      description: 'Complete 5+ Python topics',
      unlocked: pyDone >= 5,
    },
    {
      id: 'cloud-architect',
      emoji: '☁️',
      title: 'Cloud Data Architect',
      description: 'Complete 3+ Cloud/AWS/Data Stack topics',
      unlocked: cloudDone >= 3,
    },
    {
      id: 'ops-commander',
      emoji: '🐳',
      title: 'Ops Commander',
      description: 'Complete 3+ Linux/Docker/K8s/Terraform topics',
      unlocked: opsDone >= 3,
    },
    {
      id: 'lab-practitioner',
      emoji: '⚡',
      title: 'Hands-On Practitioner',
      description: 'Run code in Live Labs or review 5+ Flashcards (or 200+ XP)',
      unlocked: state.labRuns >= 1 || state.flashcardsReviewed >= 5 || totalXp >= 200,
    },
  ];
}
