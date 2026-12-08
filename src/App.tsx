import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { AdminView } from './components/AdminView';
import { AiTutorDrawer } from './components/AiTutorDrawer';
import { NovaLogoMark } from './components/BrandLogos';
import { ChessView } from './components/ChessView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GamesView } from './components/GamesView';
import { HomeView } from './components/HomeView';
import { InglizTiliView } from './components/InglizTiliView';
import { Navbar } from './components/Navbar';
import { OnaTiliView } from './components/OnaTiliView';
import { ProfileView } from './components/ProfileView';
import { SATView } from './components/SATView';
import { SearchModal } from './components/SearchModal';
import { TarixView } from './components/TarixView';
import { TestRunnerModal } from './components/TestRunnerModal';
import {
  INITIAL_BOOKS,
  INITIAL_DAILY_QUESTIONS,
  INITIAL_GAMES,
  INITIAL_HISTORY_FACTS,
  INITIAL_QUIZZES,
} from './data/seedContent';
import { ADMIN_PRIMARY_EMAIL, auth, googleProvider, testFirestoreConnection } from './lib/firebase';
import {
  applyTelegramThemeColors,
  getInitialSectionFromUrl,
  getTelegramWebApp,
  initTelegramWebApp,
} from './lib/telegram';
import {
  fetchBooks,
  fetchDailyQuestions,
  fetchGames,
  fetchHistoryFacts,
  fetchLeaderboard,
  fetchPublishedQuizzes,
  fetchUserAttempts,
  recordChessStat,
  saveTestAttempt,
  syncUserOnLogin,
  updateUserPrivatePreferences,
  updateUserPublicProfile,
} from './services/firestoreService';
import {
  ActiveQuizProgress,
  DailyQuestionItem,
  HistoryBookItem,
  HistoryFactItem,
  HtmlGameItem,
  NavSection,
  NotificationItem,
  QuizItem,
  TestAttemptRecord,
  UserPrivateProfile,
  UserPublicProfile,
} from './types/nova';

const GUEST_PUBLIC: UserPublicProfile = {
  userId: 'guest',
  displayName: 'Mehmon oʻquvchi',
  avatarColor: '#0A2540',
  xp: 0,
  level: 1,
  streakDays: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  testsCompleted: 0,
  totalQuestions: 0,
  totalCorrect: 0,
  bestScorePercent: 0,
  showOnLeaderboard: false,
  badges: ['NOVA ishtirokchisi'],
};

const GUEST_PRIVATE: UserPrivateProfile = {
  userId: 'guest',
  email: '',
  favorites: [],
  recentIds: [],
  masteredTopics: [],
  dailyTasksDone: [],
  dailyTaskDate: new Date().toISOString().slice(0, 10),
};

export function NovaApp() {
  const [activeSection, setActiveSection] = useState<NavSection>(
    () => getInitialSectionFromUrl() ?? 'bosh_sahifa'
  );
  const [darkMode, setDarkMode] = useState(false);
  const [telegramName, setTelegramName] = useState<string | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserPublicProfile>(GUEST_PUBLIC);
  const [privateProfile, setPrivateProfile] = useState<UserPrivateProfile>(GUEST_PRIVATE);
  const [attempts, setAttempts] = useState<TestAttemptRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<UserPublicProfile[]>([]);

  // Content catalogs
  const [quizzes, setQuizzes] = useState<QuizItem[]>(INITIAL_QUIZZES);
  const [dailyQuestions, setDailyQuestions] = useState<DailyQuestionItem[]>(INITIAL_DAILY_QUESTIONS);
  const [books, setBooks] = useState<HistoryBookItem[]>(INITIAL_BOOKS);
  const [historyFacts, setHistoryFacts] = useState<HistoryFactItem[]>(INITIAL_HISTORY_FACTS);
  const [games, setGames] = useState<HtmlGameItem[]>(INITIAL_GAMES);

  // Interactive states
  const [answeredDaily, setAnsweredDaily] = useState<Record<string, number>>({});
  const [activeQuiz, setActiveQuiz] = useState<QuizItem | null>(null);
  const [pausedQuiz, setPausedQuiz] = useState<ActiveQuizProgress | null>(null);
  const [activeBookModal, setActiveBookModal] = useState<HistoryBookItem | null>(null);
  const [activeGame, setActiveGame] = useState<HtmlGameItem | null>(null);
  const [standaloneGameMode, setStandaloneGameMode] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [aiTutorOpen, setAiTutorOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n1',
      title: "NOVA platformasiga xush kelibsiz!",
      body: "Bugungi Ona tili va Tarix savollarini yechib, ilk tajriba ballaringizni (XP) to'plang.",
      timeLabel: 'Bugun',
      read: false,
    },
    {
      id: 'n2',
      title: 'Har bir fandan 20 ta test toʻplandi',
      body: 'Ona tili, Tarix, Ingliz tili va SAT fanlarining har biridan 20 tadan chuqurlashtirilgan test toʻplami tayyor.',
      timeLabel: 'Yangi',
      read: false,
    },
  ]);

  useEffect(() => {
    const tgInfo = initTelegramWebApp();
    if (tgInfo.isMiniApp) {
      if (tgInfo.userDisplayName) {
        setTelegramName(tgInfo.userDisplayName);
        setProfile((prev) =>
          prev.userId === 'guest'
            ? { ...prev, displayName: tgInfo.userDisplayName as string }
            : prev
        );
      }
      if (tgInfo.prefersDark !== null) {
        setDarkMode(tgInfo.prefersDark);
      }
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    applyTelegramThemeColors(darkMode);
  }, [darkMode]);

  useEffect(() => {
    const tg = getTelegramWebApp();
    if (!tg?.BackButton) return;
    const hasOverlay =
      Boolean(activeQuiz) ||
      Boolean(activeBookModal) ||
      Boolean(activeGame) ||
      searchOpen ||
      aiTutorOpen ||
      activeSection !== 'bosh_sahifa';

    const handleBack = () => {
      if (activeQuiz) {
        setActiveQuiz(null);
      } else if (activeBookModal) {
        setActiveBookModal(null);
      } else if (activeGame) {
        setActiveGame(null);
        setStandaloneGameMode(false);
      } else if (searchOpen) {
        setSearchOpen(false);
      } else if (aiTutorOpen) {
        setAiTutorOpen(false);
      } else if (activeSection !== 'bosh_sahifa') {
        setActiveSection('bosh_sahifa');
      }
    };

    if (hasOverlay) {
      tg.BackButton.show();
      tg.BackButton.onClick(handleBack);
    } else {
      tg.BackButton.hide();
    }
    return () => {
      tg.BackButton?.offClick(handleBack);
    };
  }, [activeQuiz, activeBookModal, activeGame, searchOpen, aiTutorOpen, activeSection]);

  const loadPublicCatalog = useCallback(async () => {
    const [qList, dqList, bList, fList, gList, lbList] = await Promise.all([
      fetchPublishedQuizzes(),
      fetchDailyQuestions(),
      fetchBooks(),
      fetchHistoryFacts(),
      fetchGames(),
      fetchLeaderboard(),
    ]);
    setQuizzes(qList);
    setDailyQuestions(dqList);
    setBooks(bList);
    setHistoryFacts(fList);
    setGames(gList);
    setLeaderboard(lbList);
  }, []);

  useEffect(() => {
    testFirestoreConnection();
    loadPublicCatalog();
  }, [loadPublicCatalog]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const synced = await syncUserOnLogin(
            user.uid,
            user.displayName || "NOVA O'quvchisi",
            user.email || ''
          );
          setProfile(synced.publicProfile);
          setPrivateProfile(synced.privateProfile);
          const [att, lb] = await Promise.all([
            fetchUserAttempts(user.uid),
            fetchLeaderboard(),
          ]);
          setAttempts(att);
          setLeaderboard(lb);
        } catch {
          // Keep current state if offline
        }
      } else {
        setProfile(
          telegramName
            ? { ...GUEST_PUBLIC, displayName: telegramName }
            : GUEST_PUBLIC
        );
        setPrivateProfile(GUEST_PRIVATE);
        setAttempts([]);
      }
    });
    return unsub;
  }, [telegramName]);

  const isAdminUser =
    Boolean(firebaseUser?.emailVerified) &&
    firebaseUser?.email === ADMIN_PRIMARY_EMAIL;

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      // Popup closed by user
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleAnswerDaily = async (dq: DailyQuestionItem, optionIdx: number) => {
    if (answeredDaily[dq.id] !== undefined) return;
    setAnsweredDaily((prev) => ({ ...prev, [dq.id]: optionIdx }));

    const isCorrect = optionIdx === dq.correctIndex;
    const taskId = dq.subject === 'ona_tili' ? 'task_daily_ona' : 'task_daily_tarix';
    const nextTasks = privateProfile.dailyTasksDone.includes(taskId)
      ? privateProfile.dailyTasksDone
      : [...privateProfile.dailyTasksDone, taskId];

    const xpBonus = isCorrect ? 15 : 5;
    const nextXp = profile.xp + xpBonus;
    const nextLevel = Math.max(1, Math.floor(nextXp / 150) + 1);
    const nextProfile: UserPublicProfile = {
      ...profile,
      xp: nextXp,
      level: nextLevel,
    };
    const nextPrivate: UserPrivateProfile = {
      ...privateProfile,
      dailyTasksDone: nextTasks,
    };
    setProfile(nextProfile);
    setPrivateProfile(nextPrivate);

    if (firebaseUser) {
      await Promise.all([
        updateUserPublicProfile(firebaseUser.uid, nextProfile).catch(() => {}),
        updateUserPrivatePreferences(firebaseUser.uid, nextPrivate).catch(() => {}),
      ]);
    }
  };

  const handleTestComplete = async (result: {
    quiz: QuizItem;
    score: number;
    total: number;
    percent: number;
    xpEarned: number;
    durationSeconds: number;
    masteredTopics: string[];
  }) => {
    setPausedQuiz((prev) => (prev?.quizId === result.quiz.id ? null : prev));

    const nextXp = profile.xp + result.xpEarned;
    const nextLevel = Math.max(1, Math.floor(nextXp / 150) + 1);
    const nextBadges = [...profile.badges];
    if (result.percent >= 80 && !nextBadges.includes("A'lo natija (80%+)")) {
      nextBadges.push("A'lo natija (80%+)");
    }
    if (profile.testsCompleted + 1 >= 3 && !nextBadges.includes('Faol izlanuvchi')) {
      nextBadges.push('Faol izlanuvchi');
    }

    const nextProfile: UserPublicProfile = {
      ...profile,
      xp: nextXp,
      level: nextLevel,
      testsCompleted: profile.testsCompleted + 1,
      totalQuestions: profile.totalQuestions + result.total,
      totalCorrect: profile.totalCorrect + result.score,
      bestScorePercent: Math.max(profile.bestScorePercent, result.percent),
      badges: nextBadges,
    };

    const nextTasks = privateProfile.dailyTasksDone.includes('task_complete_test')
      ? privateProfile.dailyTasksDone
      : [...privateProfile.dailyTasksDone, 'task_complete_test'];

    const mergedTopics = Array.from(
      new Set([...privateProfile.masteredTopics, ...result.masteredTopics])
    ).slice(0, 50);

    const nextPrivate: UserPrivateProfile = {
      ...privateProfile,
      dailyTasksDone: nextTasks,
      masteredTopics: mergedTopics,
    };

    setProfile(nextProfile);
    setPrivateProfile(nextPrivate);

    const newAttempt: TestAttemptRecord = {
      id: `local_${Date.now()}`,
      userId: firebaseUser?.uid || 'guest',
      quizId: result.quiz.id,
      quizTitle: result.quiz.title,
      subject: result.quiz.subject,
      score: result.score,
      total: result.total,
      percent: result.percent,
      xpEarned: result.xpEarned,
      durationSeconds: result.durationSeconds,
      completedAtMs: Date.now(),
    };
    setAttempts((prev) => [newAttempt, ...prev]);

    if (firebaseUser) {
      await Promise.all([
        saveTestAttempt(firebaseUser.uid, newAttempt).catch(() => {}),
        updateUserPublicProfile(firebaseUser.uid, nextProfile).catch(() => {}),
        updateUserPrivatePreferences(firebaseUser.uid, nextPrivate).catch(() => {}),
      ]);
      fetchLeaderboard().then(setLeaderboard).catch(() => {});
    }
  };

  const handleToggleFavorite = async (id: string) => {
    const exists = privateProfile.favorites.includes(id);
    const nextFavs = exists
      ? privateProfile.favorites.filter((f) => f !== id)
      : [id, ...privateProfile.favorites].slice(0, 50);
    const nextPrivate = { ...privateProfile, favorites: nextFavs };
    setPrivateProfile(nextPrivate);
    if (firebaseUser) {
      await updateUserPrivatePreferences(firebaseUser.uid, nextPrivate).catch(() => {});
    }
  };

  const handleOpenQuiz = (quiz: QuizItem) => {
    setActiveQuiz(quiz);
  };

  const handleOpenBook = (book: HistoryBookItem | null) => {
    setActiveSection('tarix');
    setActiveBookModal(book);
  };

  const handleChessFinished = async (
    mode: 'local_2p' | 'online_room',
    winner: 'oq' | 'qora' | 'durang',
    reason: string,
    movesCount: number
  ) => {
    if (firebaseUser) {
      await recordChessStat(firebaseUser.uid, mode, winner, reason, movesCount).catch(() => {});
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar
        activeSection={activeSection}
        onNavigate={(sec) => {
          setActiveSection(sec);
          setStandaloneGameMode(false);
        }}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAiTutor={() => setAiTutorOpen(true)}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        userDisplayName={firebaseUser ? profile.displayName : null}
        isAdminUser={isAdminUser}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeSection === 'bosh_sahifa' && (
          <HomeView
            onNavigate={setActiveSection}
            dailyQuestions={dailyQuestions}
            answeredDaily={answeredDaily}
            onAnswerDaily={handleAnswerDaily}
            quizzes={quizzes}
            books={books}
            games={games}
            onStartQuiz={handleOpenQuiz}
            onOpenBook={(b) => handleOpenBook(b)}
            onPlayGame={(g) => {
              setActiveSection('oyinlar');
              setActiveGame(g);
              setStandaloneGameMode(false);
            }}
            profile={profile}
            dailyTasksDone={privateProfile.dailyTasksDone}
            pausedQuiz={pausedQuiz}
            onResumePausedQuiz={() => {
              if (!pausedQuiz) return;
              const q = quizzes.find((item) => item.id === pausedQuiz.quizId);
              if (q) setActiveQuiz(q);
            }}
            onOpenAiTutor={() => setAiTutorOpen(true)}
          />
        )}

        {activeSection === 'ona_tili' && (
          <OnaTiliView
            quizzes={quizzes}
            dailyQuestion={dailyQuestions.find((d) => d.subject === 'ona_tili')}
            answeredDaily={answeredDaily}
            onAnswerDaily={handleAnswerDaily}
            onStartQuiz={handleOpenQuiz}
            favorites={privateProfile.favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenAiTutor={() => setAiTutorOpen(true)}
          />
        )}

        {activeSection === 'tarix' && (
          <TarixView
            quizzes={quizzes}
            books={books}
            facts={historyFacts}
            dailyQuestion={dailyQuestions.find((d) => d.subject === 'tarix')}
            answeredDaily={answeredDaily}
            onAnswerDaily={handleAnswerDaily}
            onStartQuiz={handleOpenQuiz}
            activeBookModal={activeBookModal}
            onOpenBook={setActiveBookModal}
          />
        )}

        {activeSection === 'ingliz_tili' && (
          <InglizTiliView quizzes={quizzes} onStartQuiz={handleOpenQuiz} />
        )}

        {activeSection === 'sat' && (
          <SATView
            quizzes={quizzes}
            onStartQuiz={handleOpenQuiz}
            favorites={privateProfile.favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenAiTutor={() => setAiTutorOpen(true)}
          />
        )}

        {activeSection === 'shaxmat' && (
          <ChessView onMatchFinished={handleChessFinished} />
        )}

        {activeSection === 'oyinlar' && (
          <GamesView
            games={games}
            activeGame={activeGame}
            standaloneMode={standaloneGameMode}
            onPlayModal={(g) => {
              setActiveGame(g);
              setStandaloneGameMode(false);
            }}
            onPlayStandalone={(g) => {
              setActiveGame(g);
              setStandaloneGameMode(true);
            }}
            onClosePlayer={() => {
              setActiveGame(null);
              setStandaloneGameMode(false);
            }}
            onGoToAdmin={() => setActiveSection('admin')}
          />
        )}

        {activeSection === 'profil' && (
          <ProfileView
            isAuthenticated={Boolean(firebaseUser)}
            userEmail={firebaseUser?.email ?? null}
            profile={profile}
            privateProfile={privateProfile}
            attempts={attempts}
            leaderboard={leaderboard}
            quizzes={quizzes}
            onSignInGoogle={handleGoogleSignIn}
            onSignOut={handleSignOut}
            onUpdateProfile={async (next) => {
              setProfile(next);
              if (firebaseUser) {
                await updateUserPublicProfile(firebaseUser.uid, next);
              }
            }}
            onStartQuiz={handleOpenQuiz}
            onGoToAdmin={() => setActiveSection('admin')}
          />
        )}

        {activeSection === 'admin' && (
          <AdminView
            isFirebaseAdmin={isAdminUser}
            firebaseUid={firebaseUser?.uid ?? null}
            onSignInGoogle={handleGoogleSignIn}
            quizzes={quizzes}
            books={books}
            games={games}
            dailyQuestions={dailyQuestions}
            onRefreshData={loadPublicCatalog}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3.5">
            <NovaLogoMark className="h-10 w-[72px]" />
            <div className="space-y-0.5">
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                NOVA — Bilim sari yangi olam! © {new Date().getFullYear()}
              </p>
              <p>Asoschi: Muhammadzokir Maxmutxonov</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => setActiveSection('ona_tili')} className="hover:text-slate-900 dark:hover:text-white">
              Ona tili
            </button>
            <button type="button" onClick={() => setActiveSection('tarix')} className="hover:text-slate-900 dark:hover:text-white">
              Tarix
            </button>
            <button type="button" onClick={() => setActiveSection('ingliz_tili')} className="hover:text-slate-900 dark:hover:text-white">
              Ingliz tili
            </button>
            <button type="button" onClick={() => setActiveSection('sat')} className="hover:text-slate-900 dark:hover:text-white">
              SAT
            </button>
            <button type="button" onClick={() => setActiveSection('shaxmat')} className="hover:text-slate-900 dark:hover:text-white">
              Shaxmat
            </button>
            <button type="button" onClick={() => setActiveSection('oyinlar')} className="hover:text-slate-900 dark:hover:text-white">
              Oʻyinlar
            </button>
            <button type="button" onClick={() => setActiveSection('admin')} className="hover:text-slate-900 dark:hover:text-white">
              Admin
            </button>
          </div>
        </div>
      </footer>

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        quizzes={quizzes}
        books={books}
        facts={historyFacts}
        games={games}
        onSelectQuiz={handleOpenQuiz}
        onSelectBook={(b) => handleOpenBook(b)}
        onSelectGame={(g) => {
          setActiveSection('oyinlar');
          setActiveGame(g);
          setStandaloneGameMode(false);
        }}
        onNavigate={setActiveSection}
      />

      <AiTutorDrawer
        isOpen={aiTutorOpen}
        onClose={() => setAiTutorOpen(false)}
        activeSubject={activeSection}
      />

      {activeQuiz && (
        <TestRunnerModal
          quiz={activeQuiz}
          savedProgress={pausedQuiz?.quizId === activeQuiz.id ? pausedQuiz : null}
          onPauseSave={(prog) => setPausedQuiz(prog)}
          onClose={() => setActiveQuiz(null)}
          onComplete={handleTestComplete}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NovaApp />
    </ErrorBoundary>
  );
}
