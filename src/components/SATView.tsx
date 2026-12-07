import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Calculator,
  Clock,
  Play,
} from 'lucide-react';
import { SAT_FORMULA_CARDS } from '../data/satContent';
import { QuizItem } from '../types/nova';
import { AiUstozAvatar } from './BrandLogos';

interface SATViewProps {
  quizzes: QuizItem[];
  onStartQuiz: (quiz: QuizItem) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenAiTutor: () => void;
}

const SAT_CATEGORIES = [
  'Hammasi',
  'Reading & Writing',
  'SAT Grammar',
  'Math: Algebra',
  'Math: Advanced & Geometry',
  'Toʻliq simulyatsiya',
];

function estimateScaledScore(correct: number, maxQuestions: number): number {
  const ratio = Math.max(0, Math.min(1, correct / maxQuestions));
  // Realistic Digital SAT curved scaling approximation (200 to 800)
  const raw = 200 + Math.round((Math.pow(ratio, 0.92) * 600) / 10) * 10;
  return Math.min(800, Math.max(200, raw));
}

export const SATView: React.FC<SATViewProps> = ({
  quizzes,
  onStartQuiz,
  favorites,
  onToggleFavorite,
  onOpenAiTutor,
}) => {
  const [selectedCat, setSelectedCat] = useState('Hammasi');
  const [formulaFilter, setFormulaFilter] = useState<'Barchasi' | 'Math' | 'Reading & Writing'>(
    'Barchasi'
  );

  // Digital SAT Score Simulator
  const [rwCorrect, setRwCorrect] = useState(44);
  const [mathCorrect, setMathCorrect] = useState(38);

  const satQuizzes = useMemo(() => {
    const base = quizzes.filter((q) => q.subject === 'sat');
    if (selectedCat === 'Hammasi') return base;
    return base.filter((q) => q.category.toLowerCase() === selectedCat.toLowerCase());
  }, [quizzes, selectedCat]);

  const totalSatCount = useMemo(
    () => quizzes.filter((q) => q.subject === 'sat').length,
    [quizzes]
  );

  const totalSatQuestions = useMemo(
    () =>
      quizzes
        .filter((q) => q.subject === 'sat')
        .reduce((acc, q) => acc + (q.questions?.length ?? q.questionCount), 0),
    [quizzes]
  );

  const filteredFormulas = useMemo(() => {
    if (formulaFilter === 'Barchasi') return SAT_FORMULA_CARDS;
    return SAT_FORMULA_CARDS.filter((f) => f.section === formulaFilter);
  }, [formulaFilter]);

  const rwScaled = estimateScaledScore(rwCorrect, 54);
  const mathScaled = estimateScaledScore(mathCorrect, 44);
  const totalSatScore = rwScaled + mathScaled;

  const scoreAssessment =
    totalSatScore >= 1500
      ? 'Ivy League va Top-20 universitetlar darajasi'
      : totalSatScore >= 1350
        ? 'Xalqaro grantlar uchun juda yuqori natija'
        : totalSatScore >= 1150
          ? 'Yaxshi baza — murakkab savollarga urgʻu bering'
          : 'Boshlangʻich bosqich — formulalar va Reading mashqlarini koʻpaytiring';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
            DIGITAL SAT TAYYORGARLIK MARKAZI · {totalSatCount} TA TEST
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0A2540] dark:text-white">
            SAT: Reading, Writing & Math
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Xalqaro Digital SAT imtihoni formatidagi akademik testlar ({totalSatQuestions} ta savol),
            asosiy matematik formulalar, grammatik qoidalar va 1600 ballik kalkulyator.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAiTutor}
          className="inline-flex items-center gap-2 pl-2 pr-4 py-2 rounded-xl bg-[#0A2540] dark:bg-sky-600 hover:bg-[#12365a] text-white text-xs font-semibold transition-colors"
        >
          <AiUstozAvatar className="h-6 w-6 rounded-md" />
          SAT boʻyicha AI Ustoz
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {SAT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selectedCat === cat
                ? 'bg-[#0A2540] dark:bg-sky-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-sky-300 dark:hover:border-sky-700 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* SAT Quizzes Grid */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            {satQuizzes.map((quiz) => {
              const isFav = favorites.includes(quiz.id);
              return (
                <div
                  key={quiz.id}
                  className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface nova-card-hover flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        {quiz.category} · {quiz.level}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(quiz.id)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          isFav
                            ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40'
                            : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                        aria-label="Sevimlilarga qoʻshish"
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {quiz.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {quiz.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {quiz.durationMinutes} daq · {quiz.questionCount} savol
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartQuiz(quiz)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Testni boshlash
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Digital SAT Formulas & Conventions Reference */}
          <div className="p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#0284C7]" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Digital SAT formulalar va qoidalar maʼlumotnomasi
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                {(['Barchasi', 'Math', 'Reading & Writing'] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setFormulaFilter(sec)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      formulaFilter === sec
                        ? 'bg-[#0A2540] dark:bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {filteredFormulas.map((card) => (
                <div
                  key={card.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2"
                >
                  <p className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-400">
                    {card.section}
                  </p>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {card.title}
                  </h3>
                  <p className="font-mono text-xs font-semibold text-[#0A2540] dark:text-sky-300 bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200/80 dark:border-slate-800">
                    {card.formula}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {card.explanationUz}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Digital SAT 1600 Score Calculator & Exam Structure */}
        <div className="lg:col-span-4 space-y-5">
          <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#0284C7]" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Digital SAT Ball Kalkulyatori
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">400–1600</span>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-[#0A2540] to-[#0284C7] text-white text-center space-y-1">
              <p className="text-xs text-sky-100">Taxminiy umumiy natija</p>
              <p className="font-display text-4xl font-bold tabular-nums">{totalSatScore}</p>
              <p className="text-[11px] text-sky-100 leading-snug pt-1">{scoreAssessment}</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Reading & Writing ({rwCorrect}/54)
                  </span>
                  <span className="font-mono font-bold text-[#0284C7] dark:text-sky-400 tabular-nums">
                    {rwScaled}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={54}
                  value={rwCorrect}
                  onChange={(e) => setRwCorrect(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Math ({mathCorrect}/44)
                  </span>
                  <span className="font-mono font-bold text-[#0284C7] dark:text-sky-400 tabular-nums">
                    {mathScaled}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={44}
                  value={mathCorrect}
                  onChange={(e) => setMathCorrect(Number(e.target.value))}
                  className="w-full accent-[#0284C7]"
                />
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Digital SAT imtihon tuzilmasi
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>01. Reading & Writing: 2 ta adaptiv modul, 54 savol (64 daqiqa)</li>
              <li>02. Math: 2 ta adaptiv modul, 44 savol (70 daqiqa)</li>
              <li>03. Umumiy davomiyligi: 2 soat 14 daqiqa · 400–1600 ball</li>
              <li>04. Notoʻgʻri javoblar uchun jarima balli olib tashlanmaydi</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
