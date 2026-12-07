import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  PauseCircle,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { fetchQuizQuestions } from '../services/firestoreService';
import { ActiveQuizProgress, QuizItem, QuizQuestion } from '../types/nova';

interface TestRunnerModalProps {
  quiz: QuizItem;
  savedProgress?: ActiveQuizProgress | null;
  onPauseSave: (progress: ActiveQuizProgress) => void;
  onClose: () => void;
  onComplete: (result: {
    quiz: QuizItem;
    score: number;
    total: number;
    percent: number;
    xpEarned: number;
    durationSeconds: number;
    masteredTopics: string[];
  }) => void;
}

export const TestRunnerModal: React.FC<TestRunnerModalProps> = ({
  quiz,
  savedProgress,
  onPauseSave,
  onClose,
  onComplete,
}) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>(quiz.questions ?? []);
  const [loading, setLoading] = useState(!quiz.questions?.length);
  const [currentIdx, setCurrentIdx] = useState(savedProgress?.currentIndex ?? 0);
  const [answers, setAnswers] = useState<Record<number, number>>(savedProgress?.answers ?? {});
  const [flagged, setFlagged] = useState<number[]>(savedProgress?.flagged ?? []);
  const [remainingSeconds, setRemainingSeconds] = useState(
    savedProgress?.remainingSeconds ?? quiz.durationMinutes * 60
  );
  const [submitted, setSubmitted] = useState(false);
  const [aiExplanations, setAiExplanations] = useState<Record<string, string>>({});
  const [explainingId, setExplainingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!quiz.questions?.length) {
      setLoading(true);
      fetchQuizQuestions(quiz.id).then((qs) => {
        if (active) {
          setQuestions(qs);
          setLoading(false);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [quiz]);

  useEffect(() => {
    if (submitted || loading || questions.length === 0) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, loading, questions.length]);

  useEffect(() => {
    if (remainingSeconds === 0 && !submitted && questions.length > 0) {
      handleFinish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds]);

  const handleFinish = () => {
    if (submitted || questions.length === 0) return;
    let score = 0;
    const topicStats: Record<string, { ok: number; total: number }> = {};

    questions.forEach((q, idx) => {
      const topic = q.topic || quiz.category;
      if (!topicStats[topic]) topicStats[topic] = { ok: 0, total: 0 };
      topicStats[topic].total += 1;
      if (answers[idx] === q.correctIndex) {
        score += 1;
        topicStats[topic].ok += 1;
      }
    });

    const total = questions.length;
    const percent = Math.round((score / total) * 100);
    const xpEarned = Math.max(10, score * 15 + (percent >= 80 ? 30 : 0));
    const durationSeconds = Math.max(1, quiz.durationMinutes * 60 - remainingSeconds);
    const masteredTopics = Object.entries(topicStats)
      .filter(([, s]) => s.ok === s.total)
      .map(([t]) => t);

    setSubmitted(true);
    onComplete({
      quiz,
      score,
      total,
      percent,
      xpEarned,
      durationSeconds,
      masteredTopics,
    });
  };

  const handleRetake = () => {
    setAnswers({});
    setFlagged([]);
    setCurrentIdx(0);
    setRemainingSeconds(quiz.durationMinutes * 60);
    setSubmitted(false);
    setAiExplanations({});
  };

  const handleSaveAndPause = () => {
    onPauseSave({
      quizId: quiz.id,
      answers,
      flagged,
      currentIndex: currentIdx,
      remainingSeconds,
    });
    onClose();
  };

  const toggleFlag = (idx: number) => {
    setFlagged((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleAiExplain = async (q: QuizQuestion, userAnsIdx: number | undefined) => {
    setExplainingId(q.id);
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: 'explain_mistake',
          payload: {
            question: q.prompt,
            userAnswer: userAnsIdx !== undefined ? q.options[userAnsIdx] : 'Belgilanmagan',
            correctAnswer: q.options[q.correctIndex],
            baseExplanation: q.explanation,
          },
        }),
      });
      const data = await res.json();
      setAiExplanations((prev) => ({
        ...prev,
        [q.id]: data.result || data.error || "Izoh olinmadi.",
      }));
    } catch {
      setAiExplanations((prev) => ({
        ...prev,
        [q.id]: "Tarmoq xatoligi yuz berdi.",
      }));
    } finally {
      setExplainingId(null);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentQ = questions[currentIdx];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[92vh] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {quiz.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {quiz.category} · {quiz.isSample ? 'Namunaviy mashq' : 'Asosiy test'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!submitted && (
              <>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                  <Clock className="w-3.5 h-3.5 text-sky-600" />
                  {formatTime(remainingSeconds)}
                </div>
                <button
                  type="button"
                  onClick={handleSaveAndPause}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <PauseCircle className="w-3.5 h-3.5" />
                  Saqlab chiqish
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Testni yopish"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
              Savollar yuklanmoqda...
            </div>
          ) : questions.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
              Ushbu testga hali savollar qoʻshilmagan.
            </div>
          ) : !submitted && currentQ ? (
            <div className="grid lg:grid-cols-[1fr_220px] gap-6">
              {/* Active question */}
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-sky-700 dark:text-sky-400 tabular-nums">
                    Savol {currentIdx + 1} / {questions.length} · {currentQ.topic}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFlag(currentIdx)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      flagged.includes(currentIdx)
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                        : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    {flagged.includes(currentIdx) ? 'Belgilangan' : 'Belgilash'}
                  </button>
                </div>

                {currentQ.passage && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {currentQ.passage}
                  </div>
                )}

                <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                  {currentQ.prompt}
                </h3>

                <div className="space-y-2.5">
                  {currentQ.options.map((opt, optIdx) => {
                    const selected = answers[currentIdx] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }))
                        }
                        className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors flex items-start gap-3 ${
                          selected
                            ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-slate-900 dark:text-white font-medium'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <span
                          className={`h-6 w-6 rounded-md inline-flex items-center justify-center text-xs font-mono font-semibold shrink-0 ${
                            selected
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="pt-0.5">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Oldingi
                  </button>

                  {currentIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
                    >
                      Keyingi
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFinish}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                    >
                      Testni yakunlash
                    </button>
                  )}
                </div>
              </div>

              {/* Navigation map */}
              <div className="border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-5 space-y-4">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Savollar xaritasi
                </p>
                <div className="grid grid-cols-5 lg:grid-cols-4 gap-2">
                  {questions.map((_, i) => {
                    const isAnswered = answers[i] !== undefined;
                    const isFlag = flagged.includes(i);
                    const isCur = i === currentIdx;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCurrentIdx(i)}
                        className={`h-9 rounded-lg text-xs font-mono font-semibold tabular-nums border transition-colors ${
                          isCur
                            ? 'border-sky-600 bg-sky-600 text-white'
                            : isFlag
                              ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                              : isAnswered
                                ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                  <p>Belgilangan javoblar: {Object.keys(answers).length} / {questions.length}</p>
                </div>

                <button
                  type="button"
                  onClick={handleFinish}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-semibold"
                >
                  Testni yakunlash
                </button>
              </div>
            </div>
          ) : (
            /* Results & Mistake Analysis */
            <div className="space-y-6">
              {(() => {
                const score = questions.reduce(
                  (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
                  0
                );
                const percent = Math.round((score / questions.length) * 100);
                const xp = Math.max(10, score * 15 + (percent >= 80 ? 30 : 0));
                return (
                  <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                        Test natijasi
                      </p>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {score} / {questions.length} toʻgʻri ({percent}%)
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                        Qoʻlga kiritilgan tajriba: +{xp} XP
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleRetake}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Testni qayta ishlash
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 rounded-xl bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
                      >
                        Yopish
                      </button>
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Xatolar tahlili va toʻgʻri javoblar izohi
                </h4>
                {questions.map((q, idx) => {
                  const userAns = answers[idx];
                  const isCorrect = userAns === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {idx + 1}. {q.prompt}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                            isCorrect
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> Toʻgʻri
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" /> Notoʻgʻri
                            </>
                          )}
                        </span>
                      </div>

                      <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                        <p>
                          Sizning javobingiz:{' '}
                          <span className="font-semibold">
                            {userAns !== undefined ? q.options[userAns] : 'Belgilanmagan'}
                          </span>
                        </p>
                        <p>
                          Toʻgʻri javob:{' '}
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {q.options[q.correctIndex]}
                          </span>
                        </p>
                      </div>

                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg">
                        <strong className="text-slate-900 dark:text-white">Izoh:</strong> {q.explanation}
                      </p>

                      {!isCorrect && (
                        <div>
                          <button
                            type="button"
                            disabled={explainingId === q.id}
                            onClick={() => handleAiExplain(q, userAns)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline disabled:opacity-50"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            {explainingId === q.id
                              ? 'AI tushuntirmoqda...'
                              : 'AI Ustozdan batafsil tushuntirish olish'}
                          </button>
                          {aiExplanations[q.id] && (
                            <div className="mt-2 p-3 rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/40 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                              {aiExplanations[q.id]}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
