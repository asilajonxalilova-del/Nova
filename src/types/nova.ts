export type NavSection =
  | 'bosh_sahifa'
  | 'ona_tili'
  | 'tarix'
  | 'ingliz_tili'
  | 'sat'
  | 'shaxmat'
  | 'oyinlar'
  | 'profil'
  | 'admin';

export type SubjectId = 'ona_tili' | 'tarix' | 'ingliz_tili' | 'sat';

export interface QuizQuestion {
  id: string;
  quizId: string;
  prompt: string;
  passage?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
  order: number;
  isPublished: boolean;
}

export interface QuizItem {
  id: string;
  title: string;
  subject: SubjectId;
  category: string;
  level: string;
  description: string;
  durationMinutes: number;
  questionCount: number;
  isSample: boolean;
  isPublished: boolean;
  questions?: QuizQuestion[];
}

export interface DailyQuestionItem {
  id: string;
  subject: 'ona_tili' | 'tarix';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  dateLabel: string;
  isPublished: boolean;
}

export interface HistoryBookItem {
  id: string;
  title: string;
  author: string;
  gradeOrLevel: string;
  category: string;
  description: string;
  coverUrl: string;
  pdfUrl: string;
  pagesCount: number;
  isPublished: boolean;
  sampleChapters?: { title: string; content: string }[];
}

export interface HistoryFactItem {
  id: string;
  kind: 'shaxs' | 'sana' | 'voqea';
  title: string;
  period: string;
  summary: string;
  region: string;
  isPublished: boolean;
}

export interface HtmlGameItem {
  id: string;
  title: string;
  description: string;
  category: string;
  coverUrl: string;
  entryUrl: string;
  playsCount: number;
  isPublished: boolean;
}

export interface TestAttemptRecord {
  id: string;
  userId: string;
  quizId: string;
  quizTitle: string;
  subject: SubjectId;
  score: number;
  total: number;
  percent: number;
  xpEarned: number;
  durationSeconds: number;
  completedAtMs: number;
}

export interface UserPublicProfile {
  userId: string;
  displayName: string;
  avatarColor: string;
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string;
  testsCompleted: number;
  totalQuestions: number;
  totalCorrect: number;
  bestScorePercent: number;
  showOnLeaderboard: boolean;
  badges: string[];
}

export interface UserPrivateProfile {
  userId: string;
  email: string;
  favorites: string[];
  recentIds: string[];
  masteredTopics: string[];
  dailyTasksDone: string[];
  dailyTaskDate: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  read: boolean;
}

export interface ActiveQuizProgress {
  quizId: string;
  answers: Record<number, number>;
  flagged: number[];
  currentIndex: number;
  remainingSeconds: number;
}
