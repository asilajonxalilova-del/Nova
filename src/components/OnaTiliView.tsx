import React, { useMemo, useState } from 'react';
import { Bookmark, BookOpen, Clock, Play } from 'lucide-react';
import { DailyQuestionItem, QuizItem } from '../types/nova';
import { AiUstozAvatar } from './BrandLogos';

interface OnaTiliViewProps {
  quizzes: QuizItem[];
  dailyQuestion?: DailyQuestionItem;
  answeredDaily: Record<string, number>;
  onAnswerDaily: (dq: DailyQuestionItem, optionIdx: number) => void;
  onStartQuiz: (quiz: QuizItem) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenAiTutor: () => void;
}

const CATEGORIES = [
  'Hammasi',
  'DTM uslubida',
  'Milliy sertifikat',
  'Grammatika',
  'Imlo',
  'Punktuatsiya',
  'Leksikologiya',
  'Sintaksis',
  'Aralash testlar',
];

const ONA_TILI_GUIDES = [
  {
    id: 'imlo',
    title: 'Fonetika va Imlo meʼyorlari',
    rule: 'Tutuq belgisi (ʼ) unlini choʻzish (maʼno, taʼlim) yoki maʼno farqlash (sheʼr / sher, taʼna / tana) uchun ishlatiladi. Asosga qoʻshimcha qoʻshilganda tovush tushishi (shahar → shahrim, oʻgʻil → oʻgʻlim) va orttirilishi (parvo → parvoyim) yuz beradi.',
  },
  {
    id: 'leksika',
    title: 'Leksikologiya: Sinonim, Omonim va Paronim',
    rule: 'Maʼnodosh soʻzlar (baxt — saodat) bir xil soʻz turkumiga mansub boʻladi. Paronimlar (ahvol / avval, xush / hush, shox / shoh) esa talaffuzi yaqin, lekin yozilishi va maʼnosi farqli soʻzlardir.',
  },
  {
    id: 'morfologiya',
    title: 'Morfologiya va Soʻz turkumlari',
    rule: 'Mustaqil soʻz turkumlari (ot, sifat, son, olmosh, feʼl, ravish) gap boʻlagi boʻlib keladi. Sifatdoshlar otlashganda (izlagan imkon topar) otga xos egalik va kelishik qoʻshimchalarini oladi.',
  },
  {
    id: 'sintaksis',
    title: 'Sintaksis va Punktuatsiya',
    rule: 'Ega ham, kesim ham bosh kelishikdagi ot bilan ifodalanib bogʻlama tushirilsa, orasiga tire (—) qoʻyiladi. Bogʻlovchisiz qoʻshma gap qismlari mazmunga koʻra vergul, nuqtali vergul yoki ikki nuqta bilan ajratiladi.',
  },
];

export const OnaTiliView: React.FC<OnaTiliViewProps> = ({
  quizzes,
  dailyQuestion,
  answeredDaily,
  onAnswerDaily,
  onStartQuiz,
  favorites,
  onToggleFavorite,
  onOpenAiTutor,
}) => {
  const [selectedCat, setSelectedCat] = useState('Hammasi');
  const [activeGuideId, setActiveGuideId] = useState<string>('imlo');

  const onaQuizzes = useMemo(() => {
    const base = quizzes.filter((q) => q.subject === 'ona_tili');
    if (selectedCat === 'Hammasi') return base;
    if (selectedCat === 'Aralash testlar') {
      return base.filter(
        (q) =>
          q.title.toLowerCase().includes('aralash') ||
          q.description.toLowerCase().includes('aralash') ||
          q.category.toLowerCase().includes('dtm')
      );
    }
    return base.filter(
      (q) =>
        q.category.toLowerCase().includes(selectedCat.toLowerCase()) ||
        q.title.toLowerCase().includes(selectedCat.toLowerCase()) ||
        q.description.toLowerCase().includes(selectedCat.toLowerCase())
    );
  }, [quizzes, selectedCat]);

  const totalQuestionsCount = useMemo(
    () =>
      quizzes
        .filter((q) => q.subject === 'ona_tili')
        .reduce((sum, q) => sum + (q.questions?.length ?? q.questionCount), 0),
    [quizzes]
  );

  const totalOnaCount = useMemo(
    () => quizzes.filter((q) => q.subject === 'ona_tili').length,
    [quizzes]
  );

  const chosenDaily = dailyQuestion ? answeredDaily[dailyQuestion.id] : undefined;
  const activeGuide = ONA_TILI_GUIDES.find((g) => g.id === activeGuideId) ?? ONA_TILI_GUIDES[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
            ONA TILI BOʻLIMI · {totalOnaCount} TA TEST · {totalQuestionsCount} TA SAVOL
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0A2540] dark:text-white">
            Ona tili va nutq madaniyati
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            DTM va Milliy sertifikat uslubidagi chuqurlashtirilgan testlar, imlo, punktuatsiya,
            leksikologiya va sintaksis mashqlari hamda qoidalar konspekti.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAiTutor}
          className="inline-flex items-center gap-2 pl-2 pr-4 py-2 rounded-xl bg-[#0A2540] dark:bg-sky-600 hover:bg-[#12365a] text-white text-xs font-semibold transition-colors"
        >
          <AiUstozAvatar className="h-6 w-6 rounded-md" />
          Qoida boʻyicha AI Ustoz
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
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
        {/* Quiz grid + Grammar Conspect */}
        <div className="lg:col-span-8 space-y-6">
          {onaQuizzes.length === 0 ? (
            <div className="p-8 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface text-center space-y-2">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                “{selectedCat}” yoʻnalishida test topilmadi
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Boshqa boʻlimlarni koʻrib chiqing yoki Admin panel orqali yangi test qoʻshing.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {onaQuizzes.map((quiz) => {
                const isFav = favorites.includes(quiz.id);
                return (
                  <div
                    key={quiz.id}
                    className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface nova-card-hover flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          {quiz.category} · {quiz.isSample ? 'Namunaviy' : 'Asosiy'}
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
          )}

          {/* Deep Study Conspect */}
          <div className="p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#0284C7]" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Ona tili qoidalari konspekti (Abituriyent maʼlumotnomasi)
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ONA_TILI_GUIDES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGuideId(g.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    activeGuideId === g.id
                      ? 'bg-[#0A2540] dark:bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {g.title}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {activeGuide.title}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeGuide.rule}
              </p>
            </div>
          </div>
        </div>

        {/* Daily Question + Syllabus summary */}
        <div className="lg:col-span-4 space-y-5">
          {dailyQuestion && (
            <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#0284C7] dark:text-sky-400">
                  Kunlik ona tili savoli
                </span>
                <span>{dailyQuestion.dateLabel}</span>
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                {dailyQuestion.prompt}
              </p>
              <div className="space-y-2">
                {dailyQuestion.options.map((opt, idx) => {
                  const answered = chosenDaily !== undefined;
                  const isRight = idx === dailyQuestion.correctIndex;
                  const isPicked = chosenDaily === idx;
                  let cls =
                    'border-slate-200 dark:border-slate-800 hover:border-sky-400 text-slate-700 dark:text-slate-200';
                  let badgeCls =
                    'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
                  if (answered) {
                    if (isRight) {
                      cls =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-medium';
                      badgeCls = 'bg-emerald-600 text-white';
                    } else if (isPicked) {
                      cls = 'border-red-400 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                      badgeCls = 'bg-red-600 text-white';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => onAnswerDaily(dailyQuestion, idx)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs flex items-center gap-2.5 transition-colors ${cls}`}
                    >
                      <span
                        className={`h-6 w-6 rounded-md inline-flex items-center justify-center text-[11px] font-mono font-semibold shrink-0 ${badgeCls}`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              {chosenDaily !== undefined && (
                <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 p-3 rounded-xl leading-relaxed">
                  {dailyQuestion.explanation}
                </p>
              )}
            </div>
          )}

          <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Oʻzlashtirish yoʻnalishlari
            </h3>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>01. Fonetika va oʻzbek tili imlo qoidalari</li>
              <li>02. Leksikologiya: sinonim, omonim, paronimlar</li>
              <li>03. Morfologiya: soʻz turkumlari va shakllari</li>
              <li>04. Sintaksis: soʻz birikmasi va qoʻshma gaplar</li>
              <li>05. Punktuatsiya va matn tahlili (Milliy sertifikat)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
