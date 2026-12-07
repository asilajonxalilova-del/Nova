import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Crown,
  Flame,
  Gamepad2,
  Globe2,
  History,
  Play,
  Target,
  TrendingUp,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/seedContent';
import { AiUstozAvatar, NovaLogoMark } from './BrandLogos';
import {
  ActiveQuizProgress,
  DailyQuestionItem,
  HistoryBookItem,
  HtmlGameItem,
  NavSection,
  QuizItem,
  UserPublicProfile,
} from '../types/nova';

interface HomeViewProps {
  onNavigate: (sec: NavSection) => void;
  dailyQuestions: DailyQuestionItem[];
  answeredDaily: Record<string, number>;
  onAnswerDaily: (dq: DailyQuestionItem, optionIdx: number) => void;
  quizzes: QuizItem[];
  books: HistoryBookItem[];
  games: HtmlGameItem[];
  onStartQuiz: (quiz: QuizItem) => void;
  onOpenBook: (book: HistoryBookItem) => void;
  onPlayGame: (game: HtmlGameItem) => void;
  profile: UserPublicProfile;
  dailyTasksDone: string[];
  pausedQuiz: ActiveQuizProgress | null;
  onResumePausedQuiz: () => void;
  onOpenAiTutor: () => void;
}

const DAILY_TASKS = [
  { id: 'task_daily_ona', label: 'Kunlik ona tili savoliga javob berish', xp: '+15 XP' },
  { id: 'task_daily_tarix', label: 'Kunlik tarix savolini yechish', xp: '+15 XP' },
  { id: 'task_complete_test', label: 'Kamida bitta testni yakunlash', xp: '+30 XP' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  dailyQuestions,
  answeredDaily,
  onAnswerDaily,
  quizzes,
  books,
  games,
  onStartQuiz,
  onOpenBook,
  onPlayGame,
  profile,
  dailyTasksDone,
  pausedQuiz,
  onResumePausedQuiz,
  onOpenAiTutor,
}) => {
  const [heroError, setHeroError] = useState(false);

  const accuracy =
    profile.totalQuestions > 0
      ? Math.round((profile.totalCorrect / profile.totalQuestions) * 100)
      : 0;

  const xpProgress = Math.min(100, Math.round(((profile.xp % 150) / 150) * 100));

  const pausedQuizObj = pausedQuiz
    ? quizzes.find((q) => q.id === pausedQuiz.quizId)
    : null;

  const sectionCards: {
    id: NavSection;
    title: string;
    subtitle: string;
    meta: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'ona_tili',
      title: 'Ona tili',
      subtitle: 'DTM, Milliy sertifikat, imlo, punktuatsiya, leksika va sintaksis testlari.',
      meta: `${quizzes.filter((q) => q.subject === 'ona_tili').length} ta test`,
      icon: <BookOpen className="w-5 h-5 text-[#0284C7] dark:text-sky-400" />,
    },
    {
      id: 'tarix',
      title: 'Tarix',
      subtitle: "Oʻzbekiston va jahon tarixi, sanalar, shaxslar va PDF kutubxona.",
      meta: `${quizzes.filter((q) => q.subject === 'tarix').length} ta test · ${books.length} kitob`,
      icon: <History className="w-5 h-5 text-[#0284C7] dark:text-sky-400" />,
    },
    {
      id: 'ingliz_tili',
      title: 'Ingliz tili',
      subtitle: 'IELTS Reading, Listening, Writing, Speaking va CEFR A1–C1.',
      meta: `${quizzes.filter((q) => q.subject === 'ingliz_tili').length} ta test · IELTS/CEFR`,
      icon: <Globe2 className="w-5 h-5 text-[#0284C7] dark:text-sky-400" />,
    },
    {
      id: 'sat',
      title: 'SAT',
      subtitle: 'Digital SAT Reading & Writing, Algebra, Geometriya va 1600 ball kalkulyatori.',
      meta: `${quizzes.filter((q) => q.subject === 'sat').length} ta test · 1600 ball`,
      icon: <Calculator className="w-5 h-5 text-[#0284C7] dark:text-sky-400" />,
    },
    {
      id: 'shaxmat',
      title: 'Shaxmat',
      subtitle: 'Turnir taxtasi, shax-mot, rokirovka, en passant va yurishlar tarixi.',
      meta: '2 kishilik oʻyin',
      icon: <Crown className="w-5 h-5 text-[#0284C7] dark:text-sky-400" />,
    },
    {
      id: 'oyinlar',
      title: "Oʻyinlar",
      subtitle: 'PLAYZONE 20 ta oʻyin toʻplami hamda shaxsiy HTML5 taʼlim oʻyinlari.',
      meta: `${games.length} ta markaz`,
      icon: <Gamepad2 className="w-5 h-5 text-[#0284C7] dark:text-sky-400" />,
    },
  ];

  const recommendedQuizzes = ['ona_tili', 'tarix', 'ingliz_tili', 'sat']
    .map((subj) => quizzes.find((q) => q.subject === subj))
    .filter((q): q is QuizItem => Boolean(q));

  const totalQuestionBank = quizzes.reduce(
    (sum, q) => sum + (q.questions?.length ?? q.questionCount),
    0
  );

  const completedTasksCount = DAILY_TASKS.filter((t) => dailyTasksDone.includes(t.id)).length;

  return (
    <div className="space-y-12">
      {/* Paused test resume banner */}
      {pausedQuizObj && (
        <div className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/90 dark:bg-sky-950/40 px-5 py-4 flex flex-wrap items-center justify-between gap-4 nova-surface">
          <div>
            <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
              Tugallanmagan test mavjud
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
              {pausedQuizObj.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onResumePausedQuiz}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            Testni davom ettirish
          </button>
        </div>
      )}

      {/* Hero Section */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900 p-6 sm:p-8 lg:p-10 nova-surface">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="flex flex-wrap items-center gap-3.5">
              <NovaLogoMark className="h-12 w-[84px] sm:h-14 sm:w-[98px]" />
              <div className="space-y-0.5">
                <p className="text-xs font-bold tracking-wide text-[#0284C7] dark:text-sky-400">
                  NOVA RAQAMLI BILIM MARKAZI
                </p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Bilim sari yangi olam!
                </p>
              </div>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-[#0A2540] dark:text-white leading-[1.12] text-balance">
              Bilim olish, tahlil va amaliyotning yagona zamonaviy makoni
            </h1>
            <p className="text-base sm:text-[17px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Ona tili, Tarix, Ingliz tili va SAT fanlarining har biridan 20 tadan (jami {quizzes.length} ta)
              chuqurlashtirilgan test toʻplami ({totalQuestionBank} dan ortiq savol), PDF kutubxona,
              AI ustoz, turnir shaxmati hamda oʻyinlar bitta tartibli platformada.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('ona_tili')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A2540] dark:bg-sky-600 hover:bg-[#12365a] dark:hover:bg-sky-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Testlarni boshlash
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sat')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 hover:bg-sky-100/80 text-[#0A2540] dark:text-sky-300 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Calculator className="w-4 h-4 text-[#0284C7] dark:text-sky-400" />
                SAT markazi
              </button>
              <button
                type="button"
                onClick={onOpenAiTutor}
                className="inline-flex items-center gap-2.5 pl-2.5 pr-5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <AiUstozAvatar className="h-7 w-7 rounded-lg" />
                AI Ustozdan soʻrash
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[260px] lg:min-h-[320px] rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
              {!heroError ? (
                <>
                  <img
                    src={HERO_IMAGE_URL}
                    alt="NOVA zamonaviy bilim markazi kutubxonasi"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroError(true)}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A2540]/92 via-[#0A2540]/50 to-transparent p-5">
                    <p className="text-xs font-medium text-sky-200">
                      Abituriyentlar, SAT va IELTS nomzodlari uchun
                    </p>
                    <p className="text-sm font-bold text-white mt-0.5 tabular-nums">
                      Har bir fandan 20 ta test · {books.length} PDF kitob · 20+ oʻyin
                    </p>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0A2540] to-[#0284C7] text-white gap-3">
                  <NovaLogoMark className="h-20 w-36" />
                  <span className="text-sm text-sky-100">Bilim sari yangi olam!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Learner Stats Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Tajriba ballari</span>
            <TrendingUp className="w-4 h-4 text-[#0284C7] dark:text-sky-400" />
          </div>
          <p className="text-2xl font-bold text-[#0A2540] dark:text-white tabular-nums">
            {profile.xp} XP
          </p>
          <div className="space-y-1.5">
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0A2540] to-[#0284C7] dark:from-sky-500 dark:to-sky-400 transition-all duration-300"
                style={{ width: `${Math.max(8, xpProgress)}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {profile.level}-daraja
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Ishlangan testlar</span>
            <Target className="w-4 h-4 text-[#0284C7] dark:text-sky-400" />
          </div>
          <p className="text-2xl font-bold text-[#0A2540] dark:text-white tabular-nums">
            {profile.testsCompleted}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Eng yaxshi natija: {profile.bestScorePercent}%
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Toʻgʻri javoblar foizi</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-[#0A2540] dark:text-white tabular-nums">
            {accuracy}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {profile.totalCorrect} / {profile.totalQuestions} savol
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Faollik va yutuqlar</span>
            <Award className="w-4 h-4 text-[#0284C7] dark:text-sky-400" />
          </div>
          <p className="text-2xl font-bold text-[#0A2540] dark:text-white tabular-nums flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            {profile.streakDays} kun
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {profile.badges.length} ta nishon qoʻlga kiritilgan
          </p>
        </div>
      </section>

      {/* Five Core Sections */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0A2540] dark:text-white">
              Asosiy boʻlimlar
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Fanlar, mantiqiy oʻyinlar va raqamli kutubxona boʻylab sayohat
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sectionCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="text-left p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400 dark:hover:border-sky-600 nova-surface nova-card-hover flex flex-col justify-between gap-5 group"
            >
              <div className="space-y-3.5">
                <div className="h-11 w-11 rounded-xl bg-sky-50 dark:bg-sky-950/70 border border-sky-100 dark:border-sky-900/60 flex items-center justify-center group-hover:scale-105 transition-transform">
                  {card.icon}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-sky-400 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {card.subtitle}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
                <span>{card.meta}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0284C7] dark:text-sky-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Daily Questions + Daily Tasks */}
      <section className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 grid md:grid-cols-2 gap-5">
          {dailyQuestions.map((dq) => {
            const chosen = answeredDaily[dq.id];
            const isAnswered = chosen !== undefined;
            return (
              <div
                key={dq.id}
                className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#0284C7] dark:text-sky-400">
                      {dq.subject === 'ona_tili' ? 'Kunlik ona tili savoli' : 'Kunlik tarix savoli'}
                    </span>
                    <span>{dq.dateLabel}</span>
                  </div>
                  <h3 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white leading-snug">
                    {dq.prompt}
                  </h3>
                  <div className="space-y-2">
                    {dq.options.map((opt, idx) => {
                      const isPicked = chosen === idx;
                      const isRight = idx === dq.correctIndex;
                      let cls =
                        'border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-200';
                      let badgeCls =
                        'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
                      if (isAnswered) {
                        if (isRight) {
                          cls =
                            'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-medium';
                          badgeCls = 'bg-emerald-600 text-white';
                        } else if (isPicked) {
                          cls =
                            'border-red-400 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                          badgeCls = 'bg-red-600 text-white';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => onAnswerDaily(dq, idx)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition-colors flex items-center justify-between gap-2.5 ${cls}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`h-6 w-6 rounded-md inline-flex items-center justify-center text-[11px] font-mono font-semibold shrink-0 ${badgeCls}`}
                            >
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span className="leading-snug">{opt}</span>
                          </div>
                          {isAnswered && isRight && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                          {isAnswered && isPicked && !isRight && (
                            <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {isAnswered && (
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-3 rounded-xl">
                    <strong className="text-slate-900 dark:text-white">Izoh: </strong>
                    {dq.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Daily Tasks */}
        <div className="lg:col-span-4 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Kunlik topshiriqlar
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Haqiqiy bajarilgan amallar asosida XP beriladi
                </p>
              </div>
              <span className="text-xs font-mono font-semibold tabular-nums text-[#0284C7] dark:text-sky-400">
                {completedTasksCount}/{DAILY_TASKS.length}
              </span>
            </div>
            <div className="space-y-2.5">
              {DAILY_TASKS.map((t) => {
                const done = dailyTasksDone.includes(t.id);
                return (
                  <div
                    key={t.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs transition-colors ${
                      done
                        ? 'border-emerald-300 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          done ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                      <span className={done ? 'font-medium' : ''}>{t.label}</span>
                    </div>
                    <span className="font-mono font-semibold tabular-nums shrink-0 text-[#0284C7] dark:text-sky-400">
                      {t.xp}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('profil')}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Umumiy reyting va yutuqlarni koʻrish
          </button>
        </div>
      </section>

      {/* Recommended Tests & Latest Materials */}
      <section className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#0A2540] dark:text-white">
              Tavsiya etilgan testlar
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('ona_tili')}
              className="text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              Barchasini koʻrish
            </button>
          </div>
          <div className="space-y-3">
            {(recommendedQuizzes.length > 0 ? recommendedQuizzes : quizzes.slice(0, 4)).map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-300 dark:hover:border-sky-700 nova-surface transition-colors flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-md">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {q.category} · {q.level} · {q.isSample ? 'Namunaviy mashq' : 'Asosiy test'}
                  </p>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {q.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                    {q.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onStartQuiz(q)}
                  className="px-4 py-2 rounded-xl bg-[#0A2540] dark:bg-sky-600 hover:bg-[#12365a] dark:hover:bg-sky-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  Boshlash
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#0A2540] dark:text-white">
              Soʻnggi qoʻshilgan materiallar
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tarix')}
              className="text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              Kutubxona
            </button>
          </div>
          <div className="space-y-3">
            {books.slice(0, 2).map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-300 dark:hover:border-sky-700 nova-surface transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    PDF Kitob · {b.gradeOrLevel} · {b.pagesCount} bet
                  </p>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                    {b.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBook(b)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 transition-colors"
                >
                  Oʻqish
                </button>
              </div>
            ))}
            {games.slice(0, 2).map((g) => (
              <div
                key={g.id}
                className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-300 dark:hover:border-sky-700 nova-surface transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    HTML5 Oʻyin · {g.category}
                  </p>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                    {g.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onPlayGame(g)}
                  className="px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-semibold shrink-0 transition-colors"
                >
                  Oʻynash
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Founder Section */}
      <section className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 nova-surface flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4 max-w-2xl">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#0A2540] to-[#0284C7] text-white flex items-center justify-center shrink-0 shadow-xs">
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
              PLATFORMA ASOSCHISI
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-white">
              Asoschi: Muhammadzokir Maxmutxonov
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              NOVA taʼlim ekotizimi — oʻzbekistonlik yoshlar uchun Ona tili, Tarix, Ingliz tili
              hamda xalqaro SAT imtihonlariga tizimli tayyorlanish va intellektual rivojlanish makoni.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs text-slate-600 dark:text-slate-300 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 pt-4 sm:pt-0 sm:pl-6 w-full sm:w-auto justify-between sm:justify-start">
          <div>
            <p className="text-slate-400">Fanlar</p>
            <p className="text-base font-bold text-[#0A2540] dark:text-white tabular-nums mt-0.5">
              4 ta asosiy fan
            </p>
          </div>
          <div>
            <p className="text-slate-400">Savollar bazasi</p>
            <p className="text-base font-bold text-[#0A2540] dark:text-white tabular-nums mt-0.5">
              {totalQuestionBank}+ savol
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
