import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Globe2,
  Headphones,
  Mic,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { IELTS_WRITING_PROMPTS, VOCABULARY_CARDS } from '../data/seedContent';
import { QuizItem } from '../types/nova';

interface InglizTiliViewProps {
  quizzes: QuizItem[];
  onStartQuiz: (quiz: QuizItem) => void;
}

const SENTENCE_TASKS = [
  {
    id: 'st1',
    target: 'Although the weather was cold they continued their journey',
    words: ['journey', 'Although', 'continued', 'cold', 'they', 'the', 'weather', 'was', 'their'],
    hintUz: "Garchi ob-havo sovuq bo'lsa-da, ular safarlarini davom ettirishdi.",
  },
  {
    id: 'st2',
    target: 'Consistent daily practice leads to remarkable fluency',
    words: ['remarkable', 'to', 'Consistent', 'fluency', 'practice', 'leads', 'daily'],
    hintUz: "Muntazam kundalik mashq ajoyib ravonlikka olib keladi.",
  },
  {
    id: 'st3',
    target: 'Not only did she finish early but she also checked every detail',
    words: ['checked', 'early', 'she', 'did', 'Not', 'also', 'but', 'finish', 'only', 'every', 'detail', 'she'],
    hintUz: "U nafaqat erta tugatdi, balki har bir detalni ham tekshirdi (Inversiya).",
  },
  {
    id: 'st4',
    target: 'Had we known earlier we would have booked tickets',
    words: ['booked', 'earlier', 'have', 'we', 'Had', 'tickets', 'known', 'would', 'we'],
    hintUz: "Agar ertaroq bilganimizda edi, chiptalarni band qilgan boʻlardik (3-tur shart gap).",
  },
];

const ENGLISH_GRAMMAR_TIPS = [
  {
    title: 'Inversion (C1)',
    rule: 'Hardly/Scarcely + had + S + V3 ... when + Past Simple; Not only + aux + S + V ... but also ...',
  },
  {
    title: 'Conditionals & Subjunctive',
    rule: 'Mixed conditional: If + had + V3, ... would + V1 (now). Rasmiy talablarda (insist/suggest that): bare infinitive.',
  },
  {
    title: 'IELTS Reading True / False / NG',
    rule: 'FALSE = matnga bevosita zid fakt; NOT GIVEN = matnda umuman aytilmagan maʼlumot (taxmin qilmang!).',
  },
];

const LISTENING_SCRIPT =
  'Welcome to the NOVA University Orientation. All new applicants are invited to visit the main digital library on Tuesday morning at nine thirty. Please bring your student identification card to activate your academic reading pass.';

export const InglizTiliView: React.FC<InglizTiliViewProps> = ({
  quizzes,
  onStartQuiz,
}) => {
  const [tab, setTab] = useState<'ielts' | 'cefr' | 'lugat' | 'gap_tuzish'>('ielts');
  const [cefrFilter, setCefrFilter] = useState('Hammasi');

  // Listening player
  const [showTranscript, setShowTranscript] = useState(false);
  const [listeningAns, setListeningAns] = useState<number | null>(null);

  // Writing evaluator
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const [essayText, setEssayText] = useState('');
  const [essayFeedback, setEssayFeedback] = useState('');
  const [essayLoading, setEssayLoading] = useState(false);

  // Speaking practice
  const [speakingText, setSpeakingText] = useState('');
  const [speakingFeedback, setSpeakingFeedback] = useState('');
  const [speakingLoading, setSpeakingLoading] = useState(false);

  // Flashcards
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Sentence builder
  const [sentIdx, setSentIdx] = useState(0);
  const [pickedWords, setPickedWords] = useState<string[]>([]);

  const englishQuizzes = useMemo(
    () => quizzes.filter((q) => q.subject === 'ingliz_tili'),
    [quizzes]
  );

  const speakListening = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(LISTENING_SCRIPT);
    utter.lang = 'en-US';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  const evaluateWriting = async () => {
    if (!essayText.trim() || essayLoading) return;
    setEssayLoading(true);
    setEssayFeedback('');
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: 'writing_eval',
          payload: {
            prompt: IELTS_WRITING_PROMPTS[selectedPromptIdx].prompt,
            essay: essayText.trim(),
          },
        }),
      });
      const data = await res.json();
      setEssayFeedback(data.result || data.error || "Tahlil olinmadi.");
    } catch {
      setEssayFeedback("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setEssayLoading(false);
    }
  };

  const evaluateSpeaking = async () => {
    if (!speakingText.trim() || speakingLoading) return;
    setSpeakingLoading(true);
    setSpeakingFeedback('');
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: 'speaking_feedback',
          payload: {
            prompt: 'Describe a book or subject that greatly influenced your thinking.',
            responseText: speakingText.trim(),
          },
        }),
      });
      const data = await res.json();
      setSpeakingFeedback(data.result || data.error || "Natija olinmadi.");
    } catch {
      setSpeakingFeedback("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setSpeakingLoading(false);
    }
  };

  const currentCard = VOCABULARY_CARDS[cardIdx];
  const currentSent = SENTENCE_TASKS[sentIdx];
  const remainingWords = currentSent.words.filter((w) => {
    const totalOccurrences = currentSent.words.filter((x) => x === w).length;
    const pickedOccurrences = pickedWords.filter((x) => x === w).length;
    return pickedOccurrences < totalOccurrences;
  });
  const isSentenceCorrect = pickedWords.join(' ') === currentSent.target;

  const totalEnglishQuestions = useMemo(
    () => englishQuizzes.reduce((sum, q) => sum + (q.questions?.length ?? q.questionCount), 0),
    [englishQuizzes]
  );

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-2">
        <p className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
          INGLIZ TILI · {englishQuizzes.length} TA TEST · {totalEnglishQuestions} TA SAVOL
        </p>
        <h1 className="font-display text-3xl font-bold text-[#0A2540] dark:text-white">
          Ingliz tili: IELTS va CEFR tayyorgarlik
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          Reading, Listening, Writing, Speaking mashqlari, A1–C1 chuqurlashtirilgan testlari,
          akademik lugʻat kartochkalari va gap tuzish amaliyoti.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'ielts', label: 'IELTS (4 koʻnikma)' },
          { id: 'cefr', label: 'CEFR (A1–C1) va Testlar' },
          { id: 'lugat', label: 'Lugʻat va Soʻz yodlash' },
          { id: 'gap_tuzish', label: 'Gap tuzish mashqi' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-[#0A2540] dark:bg-sky-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-300 dark:hover:border-sky-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'ielts' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Reading Card */}
          <div className="p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Globe2 className="w-5 h-5 text-[#0284C7]" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  IELTS Reading & Barcha testlar ({englishQuizzes.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setTab('cefr')}
                className="text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:underline whitespace-nowrap"
              >
                Daraja boʻyicha koʻrish
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Academic matnlarni tahlil qilish, True/False/Not Given va CEFR A1–C1 testlari toʻplami.
            </p>
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {englishQuizzes.map((q) => (
                <div
                  key={q.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {q.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {q.category} · {q.level} · {q.questionCount} savol
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartQuiz(q)}
                    className="px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-semibold shrink-0 transition-colors"
                  >
                    Boshlash
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Listening Card */}
          <div className="p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Headphones className="w-5 h-5 text-sky-600" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  IELTS Listening mashqi
                </h2>
              </div>
              <button
                type="button"
                onClick={speakListening}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
              >
                <Volume2 className="w-4 h-4" />
                Audioni tinglash
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Audioni tinglang va savolga javob bering: “When does the digital library orientation take place?”
            </p>
            <div className="space-y-2">
              {[
                'Monday morning at 10:00',
                'Tuesday morning at 9:30',
                'Wednesday afternoon at 2:30',
              ].map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setListeningAns(i)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs ${
                    listeningAns === null
                      ? 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                      : i === 1
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold'
                        : listeningAns === i
                          ? 'border-red-400 bg-red-50 dark:bg-red-950/40 text-red-800'
                          : 'border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
            >
              {showTranscript ? 'Matnni yashirish' : 'Audio matnini koʻrsatish'}
            </button>
            {showTranscript && (
              <p className="text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 leading-relaxed">
                {LISTENING_SCRIPT}
              </p>
            )}
          </div>

          {/* Writing AI Evaluator */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="flex items-center gap-2.5">
              <PenTool className="w-5 h-5 text-sky-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                IELTS Writing tekshiruvi (AI)
              </h2>
            </div>
            <select
              value={selectedPromptIdx}
              onChange={(e) => setSelectedPromptIdx(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            >
              {IELTS_WRITING_PROMPTS.map((p, idx) => (
                <option key={p.id} value={idx}>
                  {p.title}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl">
              {IELTS_WRITING_PROMPTS[selectedPromptIdx].prompt}
            </p>
            <textarea
              rows={5}
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              placeholder="Write your IELTS essay paragraph here..."
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              disabled={!essayText.trim() || essayLoading}
              onClick={evaluateWriting}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {essayLoading ? 'Baholanmoqda...' : 'Inshoni tahlil qilish'}
            </button>
            {essayFeedback && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                {essayFeedback}
              </div>
            )}
          </div>

          {/* Speaking Practice */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="flex items-center gap-2.5">
              <Mic className="w-5 h-5 text-sky-600" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                IELTS Speaking Part 2 mashqi
              </h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl">
              Topic: “Describe a book or subject that greatly influenced your thinking.”
            </p>
            <textarea
              rows={4}
              value={speakingText}
              onChange={(e) => setSpeakingText(e.target.value)}
              placeholder="Javobingizni yozib mashq qiling va C1 darajali tavsiyalar oling..."
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              disabled={!speakingText.trim() || speakingLoading}
              onClick={evaluateSpeaking}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A2540] dark:bg-sky-600 disabled:opacity-50 text-white text-xs font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {speakingLoading ? 'Tekshirilmoqda...' : 'Speaking tahlilini olish'}
            </button>
            {speakingFeedback && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                {speakingFeedback}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'cefr' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {['Hammasi', 'A1', 'A2', 'B1', 'B2', 'C1'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setCefrFilter(lvl)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  cefrFilter === lvl
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-sky-300'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {englishQuizzes
              .filter(
                (q) =>
                  cefrFilter === 'Hammasi' ||
                  q.level.includes(cefrFilter) ||
                  q.level.includes('A1–C1')
              )
              .map((q) => (
                <div
                  key={q.id}
                  className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface nova-card-hover flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {q.category} · {q.level} · {q.questionCount} savol
                    </p>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {q.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {q.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartQuiz(q)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Testni boshlash
                  </button>
                </div>
              ))}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {ENGLISH_GRAMMAR_TIPS.map((tip) => (
              <div
                key={tip.title}
                className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-1.5"
              >
                <p className="text-xs font-bold text-[#0A2540] dark:text-sky-400">{tip.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {tip.rule}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'lugat' && (
        <div className="max-w-xl mx-auto space-y-5">
          <div
            onClick={() => setFlipped((f) => !f)}
            className="cursor-pointer min-h-[240px] p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-center space-y-3 select-none"
          >
            <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              {currentCard.level} · {flipped ? "O'zbekcha tarjimasi" : 'Inglizcha soʻz (bosib aylantiring)'}
            </span>
            <h3 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
              {flipped ? currentCard.uz : currentCard.word}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
              “{currentCard.example}”
            </p>
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => (i - 1 + VOCABULARY_CARDS.length) % VOCABULARY_CARDS.length);
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Oldingi soʻz
            </button>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {cardIdx + 1} / {VOCABULARY_CARDS.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => (i + 1) % VOCABULARY_CARDS.length);
              }}
              className="px-4 py-2 rounded-xl bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
            >
              Keyingi soʻz
            </button>
          </div>
        </div>
      )}

      {tab === 'gap_tuzish' && (
        <div className="max-w-2xl mx-auto p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
          <div>
            <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              Gap tuzish mashqi ({sentIdx + 1}/{SENTENCE_TASKS.length})
            </p>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
              {currentSent.hintUz}
            </h3>
          </div>

          <div className="min-h-[64px] p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex flex-wrap gap-2">
            {pickedWords.length === 0 ? (
              <span className="text-xs text-slate-400">
                Pastdagi soʻzlarni toʻgʻri tartibda bosing...
              </span>
            ) : (
              pickedWords.map((w, i) => (
                <button
                  key={`${w}-${i}`}
                  type="button"
                  onClick={() => setPickedWords((prev) => prev.filter((_, idx) => idx !== i))}
                  className="px-3 py-1.5 rounded-lg bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-medium"
                >
                  {w}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {remainingWords.map((w, i) => (
              <button
                key={`${w}-${i}`}
                type="button"
                onClick={() => setPickedWords((prev) => [...prev, w])}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-sky-500"
              >
                {w}
              </button>
            ))}
          </div>

          {isSentenceCorrect && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Barakalla! Gap grammatik jihatdan toʻgʻri tuzildi.
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setPickedWords([])}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Tozalash
            </button>
            <button
              type="button"
              onClick={() => {
                setPickedWords([]);
                setSentIdx((i) => (i + 1) % SENTENCE_TASKS.length);
              }}
              className="px-4 py-2 rounded-xl bg-[#0284C7] text-white text-xs font-semibold"
            >
              Keyingi mashq
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
