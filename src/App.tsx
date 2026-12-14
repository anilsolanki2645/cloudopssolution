import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Navbar, type ActiveView } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { TutorialReader } from './components/TutorialReader';
import { SearchModal } from './components/SearchModal';
import { Footer } from './components/Footer';
import { LegalPages, type LegalPageId } from './components/LegalPages';
import { RoadmapPage, type SavedLessonState } from './components/RoadmapPage';
import { resolveRoadmapLesson, type RoadmapBranchId } from './data/roadmaps';

const LiveLabs = lazy(() => import('./components/LiveLabs').then((m) => ({ default: m.LiveLabs })));
const TutorialsHub = lazy(() => import('./components/TutorialsHub').then((m) => ({ default: m.TutorialsHub })));
const PracticeHub = lazy(() => import('./components/PgDbmsPractice').then((m) => ({ default: m.PgDbmsPractice })));
const FlashcardsModal = lazy(() => import('./components/FlashcardsModal').then((m) => ({ default: m.FlashcardsModal })));
const CheatSheetsModal = lazy(() => import('./components/CheatSheetsModal').then((m) => ({ default: m.CheatSheetsModal })));
const ProgressSyncModal = lazy(() => import('./components/ProgressSyncModal').then((m) => ({ default: m.ProgressSyncModal })));
const SqlDebugLab = lazy(() => import('./components/SqlDebugLab').then((m) => ({ default: m.SqlDebugLab })));
const DialectExplorer = lazy(() => import('./components/DialectExplorer').then((m) => ({ default: m.DialectExplorer })));
import type { ProgressBackupPayload } from './components/ProgressSyncModal';
import { trackPageView } from './utils/analytics';
import { allChapters } from './data/curriculum';
import {
  calculateTotalXp,
  loadGamificationState,
  recordLearningActivity,
  saveGamificationState,
  type CareerPathId,
  type GamificationState,
} from './utils/gamification';
import type { TrackId } from './types/curriculum';

const STORAGE_PROGRESS_KEY = 'cloudopssolution_progress_v1';
const STORAGE_BOOKMARKS_KEY = 'cloudopssolution_bookmarks_v1';
const STORAGE_THEME_KEY = 'cloudopssolution_theme_v1';
const STORAGE_LAST_LESSON_KEY = 'cloudopssolution_last_lesson_v1';

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [completedTopics, setCompletedTopics] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [activeTrack, setActiveTrack] = useState<TrackId>('sql');
  const [activeChapterId, setActiveChapterId] = useState<string>('pg-p1-ch1-intro');
  const [activeTopicId, setActiveTopicId] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [flashcardsOpen, setFlashcardsOpen] = useState(false);
  const [cheatSheetsOpen, setCheatSheetsOpen] = useState(false);
  const [progressSyncOpen, setProgressSyncOpen] = useState(false);
  const [tutorialId, setTutorialId] = useState<string | undefined>(undefined);
  const [dialectCompId, setDialectCompId] = useState<string | undefined>(undefined);
  const [completedTutorials, setCompletedTutorials] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('cloudopssolution_tutorials_v1');
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [solvedPractice, setSolvedPractice] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('cloudopssolution_practice_v1');
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [gamification, setGamification] = useState<GamificationState>(() => loadGamificationState());

  const [labTab, setLabTab] = useState<'sql' | 'python'>('sql');
  const [labSqlCode, setLabSqlCode] = useState('');
  const [labPythonCode, setLabPythonCode] = useState('');
  const [labKey, setLabKey] = useState(0);
  const [legalPage, setLegalPage] = useState<LegalPageId>('about');
  const [lastLesson, setLastLesson] = useState<SavedLessonState | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_LAST_LESSON_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SavedLessonState;
      const check = resolveRoadmapLesson(parsed, allChapters);
      return check.valid ? parsed : null;
    } catch {
      return null;
    }
  });
  const [roadmapOrigin, setRoadmapOrigin] = useState<{
    branchId: RoadmapBranchId;
    expandedSqlGroup: boolean;
    scrollY: number;
  } | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(completedTopics));
    } catch {
      // ignore storage errors
    }
  }, [completedTopics]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  useEffect(() => {
    saveGamificationState(gamification);
  }, [gamification]);

  useEffect(() => {
    trackPageView(`/${activeView}/${activeTrack}/${activeTopicId}`);
  }, [activeView, activeTrack, activeTopicId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync from URL hash on initial load and hashchange
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash || hash === 'home') {
        setActiveView('home');
        return;
      }
      if (hash === 'about' || hash === 'privacy-policy' || hash === 'terms' || hash === 'contact') {
        setLegalPage(hash);
        setActiveView('legal');
        return;
      }
      if (hash === 'tutorials' || hash.startsWith('tutorials/')) {
        const parts = hash.split('/');
        setTutorialId(parts[1] || undefined);
        setActiveView('tutorials');
        return;
      }
      if (hash === 'practice') {
        setActiveView('practice');
        return;
      }
      if (hash === 'debug-lab') {
        setActiveView('debug-lab');
        return;
      }
      if (hash === 'dialect-explorer' || hash.startsWith('dialect-explorer/')) {
        const parts = hash.split('/');
        setDialectCompId(parts[1] || undefined);
        setActiveView('dialect-explorer');
        return;
      }
      if (hash === 'roadmaps' || hash.startsWith('roadmaps/')) {
        const parts = hash.split('/');
        if (parts[1]) {
          setRoadmapOrigin((prev) => ({
            branchId: parts[1] as RoadmapBranchId,
            expandedSqlGroup: prev?.expandedSqlGroup ?? false,
            scrollY: prev?.scrollY ?? 0,
          }));
        }
        setActiveView('roadmaps');
        return;
      }
      const parts = hash.split('/');
      if (parts[0] === 'labs') {
        setActiveView('labs');
        setLabTab(parts[1] === 'python' ? 'python' : 'sql');
        return;
      }
      if (parts[0] === 'track' && parts[1]) {
        const track = parts[1] as TrackId;
        const trackChapters = allChapters.filter((c) => c.track === track);
        const ch = trackChapters.find((c) => c.id === parts[2]) ?? trackChapters[0];
        if (ch) {
          const tp = ch.topics.find((t) => t.id === parts[3]) ?? ch.topics[0];
          setActiveTrack(track);
          setActiveChapterId(ch.id);
          setActiveTopicId(tp?.id ?? '');
          setActiveView('track');
        }
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const totalTopics = useMemo(
    () => allChapters.reduce((sum, ch) => sum + ch.topics.length, 0),
    []
  );
  const completedCount = useMemo(
    () => Object.values(completedTopics).filter(Boolean).length,
    [completedTopics]
  );
  const totalXp = useMemo(
    () => calculateTotalXp(completedCount, gamification),
    [completedCount, gamification]
  );

  const trackChapters = useMemo(
    () => allChapters.filter((ch) => ch.track === activeTrack),
    [activeTrack]
  );

  const navigateHome = () => {
    window.location.hash = 'home';
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveLastLesson = (track: TrackId, chapterId: string, topicId: string) => {
    const resolved = resolveRoadmapLesson({ track, chapterId, topicId }, allChapters);
    if (!resolved.valid || !resolved.topicTitle) return;
    const next: SavedLessonState = {
      track,
      chapterId,
      topicId,
      title: resolved.topicTitle,
    };
    setLastLesson(next);
    try {
      localStorage.setItem(STORAGE_LAST_LESSON_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const openRoadmaps = () => {
    window.location.hash = 'roadmaps';
    setActiveView('roadmaps');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDebugLab = () => {
    window.location.hash = 'debug-lab';
    setActiveView('debug-lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDialectExplorer = (comparisonId?: string) => {
    window.location.hash = comparisonId ? `dialect-explorer/${comparisonId}` : 'dialect-explorer';
    setDialectCompId(comparisonId);
    setActiveView('dialect-explorer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTrack = (track: TrackId) => {
    const list = allChapters.filter((c) => c.track === track);
    const firstCh = list[0];
    const firstTopic = firstCh?.topics[0];
    if (firstCh && firstTopic) {
      setRoadmapOrigin(null);
      saveLastLesson(track, firstCh.id, firstTopic.id);
      window.location.hash = `track/${track}/${firstCh.id}/${firstTopic.id}`;
      setActiveTrack(track);
      setActiveChapterId(firstCh.id);
      setActiveTopicId(firstTopic.id);
      setActiveView('track');
    }
  };

  const openTopic = (track: TrackId, chapterId: string, topicId: string) => {
    setRoadmapOrigin(null);
    saveLastLesson(track, chapterId, topicId);
    window.location.hash = `track/${track}/${chapterId}/${topicId}`;
    setActiveTrack(track);
    setActiveChapterId(chapterId);
    setActiveTopicId(topicId);
    setActiveView('track');
  };

  const openTopicFromRoadmap = (
    track: TrackId,
    chapterId: string,
    topicId: string,
    branchId: RoadmapBranchId,
    expandedSqlGroup: boolean,
    scrollY: number
  ) => {
    setRoadmapOrigin({ branchId, expandedSqlGroup, scrollY });
    saveLastLesson(track, chapterId, topicId);
    window.location.hash = `track/${track}/${chapterId}/${topicId}`;
    setActiveTrack(track);
    setActiveChapterId(chapterId);
    setActiveTopicId(topicId);
    setActiveView('track');
  };

  const backToRoadmap = () => {
    const branch = roadmapOrigin?.branchId;
    window.location.hash = branch ? `roadmaps/${branch}` : 'roadmaps';
    setActiveView('roadmaps');
  };

  const openLabs = (tab: 'sql' | 'python' = 'sql') => {
    window.location.hash = `labs/${tab}`;
    setLabTab(tab);
    setLabKey((k) => k + 1);
    setActiveView('labs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTutorials = (id?: string) => {
    window.location.hash = id ? `tutorials/${id}` : 'tutorials';
    setTutorialId(id);
    setActiveView('tutorials');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPractice = () => {
    window.location.hash = 'practice';
    setActiveView('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTutorialComplete = (id: string) => {
    setCompletedTutorials((prev) => {
      if (prev[id]) return prev;
      const next = { ...prev, [id]: true };
      try {
        localStorage.setItem('cloudopssolution_tutorials_v1', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      setGamification((g) => recordLearningActivity(g, 30));
      return next;
    });
  };

  const openLegal = (page: LegalPageId) => {
    window.location.hash = page;
    setLegalPage(page);
    setActiveView('legal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunInLab = (lang: 'sql' | 'python', code: string) => {
    if (lang === 'sql') {
      setLabSqlCode(code);
    } else {
      setLabPythonCode(code);
    }
    openLabs(lang);
  };

  const toggleTopicComplete = (key: string) => {
    setCompletedTopics((prev) => {
      const nextDone = !prev[key];
      if (nextDone) {
        setGamification((g) => recordLearningActivity(g, 0));
      }
      return {
        ...prev,
        [key]: nextDone,
      };
    });
  };

  const toggleBookmark = (key: string) => {
    setBookmarks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelectCareerPath = (pathId: CareerPathId) => {
    setGamification((g) => ({ ...g, selectedCareerPath: pathId }));
  };

  const handleLabRun = () => {
    setGamification((g) => recordLearningActivity(g, 10, 'lab'));
  };

  const handleFlashcardMastered = () => {
    setGamification((g) => recordLearningActivity(g, 5, 'flashcard'));
  };

  const handleRestoreBackup = (payload: ProgressBackupPayload) => {
    setCompletedTopics(payload.completedTopics);
    if (payload.bookmarks) setBookmarks(payload.bookmarks);
    setGamification(payload.gamification);
    setCompletedTutorials(payload.completedTutorials);
    setSolvedPractice(payload.solvedPractice);
    try {
      localStorage.setItem('cloudopssolution_tutorials_v1', JSON.stringify(payload.completedTutorials));
      localStorage.setItem('cloudopssolution_practice_v1', JSON.stringify(payload.solvedPractice));
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeView={activeView}
        activeTrack={activeTrack}
        onNavigateHome={navigateHome}
        onOpenRoadmaps={openRoadmaps}
        onSelectTrack={openTrack}
        onOpenLabs={openLabs}
        onOpenTutorials={() => openTutorials()}
        onOpenPractice={openPractice}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenFlashcards={() => setFlashcardsOpen(true)}
        onOpenProgressSync={() => setProgressSyncOpen(true)}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        completedCount={completedCount}
        totalTopics={totalTopics}
        streakDays={gamification.streakDays}
        totalXp={totalXp}
      />

      <div style={{ flex: 1 }}>
        {activeView === 'home' && (
          <HomePage
            chapters={allChapters}
            completedTopics={completedTopics}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            gamification={gamification}
            totalXp={totalXp}
            lastLesson={lastLesson}
            onSelectCareerPath={handleSelectCareerPath}
            onOpenFlashcards={() => setFlashcardsOpen(true)}
            onOpenCheatSheets={() => setCheatSheetsOpen(true)}
            onOpenTutorials={() => openTutorials()}
            onOpenPractice={openPractice}
            onOpenRoadmaps={openRoadmaps}
            onOpenDebugLab={openDebugLab}
            onResumeLesson={() =>
              lastLesson && openTopic(lastLesson.track, lastLesson.chapterId, lastLesson.topicId)
            }
            onOpenTopic={openTopic}
            onOpenTrack={openTrack}
            onOpenLabs={openLabs}
          />
        )}

        {activeView === 'roadmaps' && (
          <RoadmapPage
            completedTopics={completedTopics}
            lastLesson={lastLesson}
            initialBranch={roadmapOrigin?.branchId ?? null}
            initialExpandedSqlGroup={roadmapOrigin?.expandedSqlGroup ?? false}
            initialScrollY={roadmapOrigin?.scrollY ?? 0}
            onOpenLesson={openTopicFromRoadmap}
            onOpenPractice={openPractice}
            onOpenDebugLab={openDebugLab}
          />
        )}

        {activeView === 'debug-lab' && (
          <Suspense fallback={<div className="container">Loading SQL Debug Lab...</div>}>
            <SqlDebugLab
              onBackToLesson={() => openTopic('sql', 'pg-p2-ch9-joins', 'pg-joins-complete')}
              onBackToPractice={openPractice}
              onOpenRoadmaps={openRoadmaps}
              onOpenAntiJoinLesson={() => openTopic('sql', 'pg-p2-ch9-joins', 'pg-joins-antijoin-traps')}
            />
          </Suspense>
        )}

        {activeView === 'dialect-explorer' && (
          <Suspense fallback={<div className="container">Loading SQL Dialect Explorer...</div>}>
            <DialectExplorer
              key={dialectCompId ?? 'default'}
              initialComparisonId={dialectCompId}
              onSelectComparison={(id) => {
                window.location.hash = `dialect-explorer/${id}`;
                setDialectCompId(id);
              }}
              onOpenTopic={openTopic}
              onBackToPractice={openPractice}
              onOpenRoadmaps={openRoadmaps}
            />
          </Suspense>
        )}

        {activeView === 'track' && (
          <TutorialReader
            track={activeTrack}
            chapters={trackChapters}
            activeChapterId={activeChapterId}
            activeTopicId={activeTopicId}
            completedTopics={completedTopics}
            bookmarks={bookmarks}
            onSelectTopic={(chId, tpId) => openTopic(activeTrack, chId, tpId)}
            onToggleComplete={toggleTopicComplete}
            onToggleBookmark={toggleBookmark}
            onRunInLab={handleRunInLab}
            showBackToRoadmap={Boolean(roadmapOrigin)}
            onBackToRoadmap={backToRoadmap}
            onOpenDialectExplorer={openDialectExplorer}
          />
        )}

        {activeView === 'labs' && (
          <Suspense fallback={<div className="container">Loading Live Labs...</div>}>
            <LiveLabs
              key={`${labTab}-${labKey}`}
              initialTab={labTab}
              initialSql={labSqlCode}
              initialPython={labPythonCode}
              onLabRun={handleLabRun}
            />
          </Suspense>
        )}

        {activeView === 'tutorials' && (
          <Suspense fallback={<div className="container">Loading Tutorials...</div>}>
            <TutorialsHub
              initialTutorialId={tutorialId}
              completedTutorials={completedTutorials}
              onTutorialComplete={handleTutorialComplete}
            />
          </Suspense>
        )}

        {activeView === 'practice' && (
          <Suspense fallback={<div className="container">Loading Practice Pack...</div>}>
            <PracticeHub
              onOpenDebugLab={openDebugLab}
              onOpenDialectExplorer={openDialectExplorer}
            />
          </Suspense>
        )}

        {activeView === 'legal' && (
          <LegalPages
            page={legalPage}
            onNavigatePage={openLegal}
            onNavigateHome={navigateHome}
          />
        )}
      </div>

      <Footer
        onNavigateHome={navigateHome}
        onSelectTrack={openTrack}
        onOpenLabs={openLabs}
        onOpenLegal={openLegal}
        onOpenCheatSheets={() => setCheatSheetsOpen(true)}
        onOpenTutorials={() => openTutorials()}
        onOpenPractice={openPractice}
      />

      {searchOpen && (
        <SearchModal
          onClose={() => setSearchOpen(false)}
          chapters={allChapters}
          onSelectTopic={openTopic}
          onSelectTutorial={(id) => openTutorials(id)}
        />
      )}

      {flashcardsOpen && (
        <Suspense fallback={null}>
          <FlashcardsModal
            onClose={() => setFlashcardsOpen(false)}
            chapters={allChapters}
            completedTopics={completedTopics}
            onCardMastered={handleFlashcardMastered}
          />
        </Suspense>
      )}

      {cheatSheetsOpen && (
        <Suspense fallback={null}>
          <CheatSheetsModal onClose={() => setCheatSheetsOpen(false)} />
        </Suspense>
      )}

      {progressSyncOpen && (
        <Suspense fallback={null}>
          <ProgressSyncModal
            onClose={() => setProgressSyncOpen(false)}
            chapters={allChapters}
            completedTopics={completedTopics}
            bookmarks={bookmarks}
            gamification={gamification}
            completedTutorials={completedTutorials}
            solvedPractice={solvedPractice}
            totalXp={totalXp}
            onRestoreBackup={handleRestoreBackup}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
