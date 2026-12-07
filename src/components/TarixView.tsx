import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Download,
  Film,
  History,
  Play,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  DailyQuestionItem,
  HistoryBookItem,
  HistoryFactItem,
  QuizItem,
} from '../types/nova';

interface TarixViewProps {
  quizzes: QuizItem[];
  books: HistoryBookItem[];
  facts: HistoryFactItem[];
  dailyQuestion?: DailyQuestionItem;
  answeredDaily: Record<string, number>;
  onAnswerDaily: (dq: DailyQuestionItem, optionIdx: number) => void;
  onStartQuiz: (quiz: QuizItem) => void;
  activeBookModal: HistoryBookItem | null;
  onOpenBook: (book: HistoryBookItem | null) => void;
}

export const TarixView: React.FC<TarixViewProps> = ({
  quizzes,
  books,
  facts,
  dailyQuestion,
  answeredDaily,
  onAnswerDaily,
  onStartQuiz,
  activeBookModal,
  onOpenBook,
}) => {
  const [tab, setTab] = useState<'testlar' | 'malumotlar' | 'kutubxona' | 'jonlantirish'>('testlar');
  const [factKind, setFactKind] = useState<'barchasi' | 'shaxs' | 'sana' | 'voqea'>('barchasi');
  const [bookSearch, setBookSearch] = useState('');
  const [bookCatFilter, setBookCatFilter] = useState<'Hammasi' | "Oʻzbekiston tarixi" | 'Jahon tarixi'>('Hammasi');
  const [bookSort, setBookSort] = useState<'featured' | 'title' | 'pages'>('featured');

  // AI History Insight
  const [insightTopic, setInsightTopic] = useState('');
  const [insightResult, setInsightResult] = useState('');
  const [insightLoading, setInsightLoading] = useState(false);

  // Image-to-Video Studio (gemini-omni-1.2-flash)
  const [imgBase64, setImgBase64] = useState<string>('');
  const [imgMime, setImgMime] = useState<string>('image/png');
  const [videoPrompt, setVideoPrompt] = useState(
    "Tarixiy meʼmorchilik obidasi uzra quyosh nuri ohista harakatlanib, jonli kinematografik muhit yaratadi."
  );
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [videoError, setVideoError] = useState<string>('');

  const [quizCat, setQuizCat] = useState('Hammasi');

  const tarixQuizzes = useMemo(() => {
    const base = quizzes.filter((q) => q.subject === 'tarix');
    if (quizCat === 'Hammasi') return base;
    return base.filter(
      (q) =>
        q.category.toLowerCase().includes(quizCat.toLowerCase()) ||
        q.title.toLowerCase().includes(quizCat.toLowerCase())
    );
  }, [quizzes, quizCat]);

  const totalTarixCount = useMemo(
    () => quizzes.filter((q) => q.subject === 'tarix').length,
    [quizzes]
  );

  const totalTarixQuestions = useMemo(
    () =>
      quizzes
        .filter((q) => q.subject === 'tarix')
        .reduce((sum, q) => sum + (q.questions?.length ?? q.questionCount), 0),
    [quizzes]
  );

  const filteredFacts = useMemo(() => {
    if (factKind === 'barchasi') return facts;
    return facts.filter((f) => f.kind === factKind);
  }, [facts, factKind]);

  const filteredBooks = useMemo(() => {
    const q = bookSearch.trim().toLowerCase();
    const list = books.filter((b) => {
      const catOk =
        bookCatFilter === 'Hammasi' ||
        b.category.toLowerCase().replace("'", 'ʻ') === bookCatFilter.toLowerCase();
      const queryOk =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.gradeOrLevel.toLowerCase().includes(q);
      return catOk && queryOk;
    });
    if (bookSort === 'featured') return list;
    return [...list].sort((a, b) =>
      bookSort === 'title' ? a.title.localeCompare(b.title) : b.pagesCount - a.pagesCount
    );
  }, [books, bookSearch, bookCatFilter, bookSort]);

  const handleAskHistoryInsight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!insightTopic.trim() || insightLoading) return;
    setInsightLoading(true);
    setInsightResult('');
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: 'history_insight',
          payload: { topic: insightTopic.trim() },
        }),
      });
      const data = await res.json();
      setInsightResult(data.result || data.error || "Ma'lumot olinmadi.");
    } catch {
      setInsightResult("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setInsightLoading(false);
    }
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgMime(file.type || 'image/png');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImgBase64(reader.result);
        setVideoUrl('');
        setVideoError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnimateImage = async () => {
    if (!imgBase64 || videoLoading) return;
    setVideoLoading(true);
    setVideoError('');
    setVideoUrl('');
    try {
      const res = await fetch('/api/ai/animate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imgBase64,
          mimeType: imgMime,
          prompt: videoPrompt,
          aspectRatio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVideoError(data.error || "Video yaratishda xatolik yuz berdi.");
      } else {
        setVideoUrl(data.videoUrl);
      }
    } catch {
      setVideoError("Video xizmatiga ulanishda xatolik yuz berdi.");
    } finally {
      setVideoLoading(false);
    }
  };

  const handleDownloadBook = (book: HistoryBookItem) => {
    if (book.pdfUrl) {
      const a = document.createElement('a');
      a.href = book.pdfUrl;
      a.download = `${book.title.replace(/\s+/g, '_')}.pdf`;
      a.click();
      return;
    }
    const textContent = `${book.title}\nMuallif: ${book.author}\nDaraja: ${book.gradeOrLevel}\n\n${book.description}\n\n${
      book.sampleChapters?.map((c) => `${c.title}\n${c.content}`).join('\n\n') ?? ''
    }`;
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const [bookReaderMode, setBookReaderMode] = useState<'pdf' | 'chapters'>('pdf');

  useEffect(() => {
    if (activeBookModal) {
      setBookReaderMode(activeBookModal.pdfUrl ? 'pdf' : 'chapters');
    }
  }, [activeBookModal]);

  const chosenDaily = dailyQuestion ? answeredDaily[dailyQuestion.id] : undefined;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
            TARIX BOʻLIMI · {totalTarixCount} TA TEST · {totalTarixQuestions} TA SAVOL VA {books.length} TA PDF QOʻLLANMA
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0A2540] dark:text-white">
            Oʻzbekiston va Jahon tarixi
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            DTM uslubidagi chuqurlashtirilgan testlar, tarixiy shaxslar va sanalar xronologiyasi,
            PDF kitoblar kutubxonasi hamda tarixiy tasvirlarni jonlantirish studiyasi.
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'testlar', label: 'Tarix testlari' },
          { id: 'malumotlar', label: 'Shaxslar, sanalar va voqealar' },
          { id: 'kutubxona', label: 'PDF Kutubxona' },
          { id: 'jonlantirish', label: 'Tasvirni videoga aylantirish' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              tab === item.id
                ? 'bg-[#0A2540] dark:bg-sky-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-300 dark:hover:border-sky-700 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'testlar' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-1.5">
              {['Hammasi', "O'zbekiston tarixi", 'Jahon tarixi', 'Aralash DTM'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setQuizCat(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    quizCat === cat
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-sky-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {tarixQuizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface nova-card-hover flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {quiz.category} · {quiz.level} · {quiz.isSample ? 'Namunaviy' : 'Asosiy'}
                    </p>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {quiz.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {quiz.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {quiz.durationMinutes} daq · {quiz.questionCount} savol
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartQuiz(quiz)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Boshlash
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Key Eras Chronology Strip */}
            <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Asosiy tarixiy davrlar xronologiyasi (DTM tayanch nuqtalari)
              </h2>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                  <p className="font-bold text-[#0A2540] dark:text-sky-400">Mil. avv. VI–I asrlar</p>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">
                    Ahamoniylar, Iskandar Zulqarnayn yurishi, Qangʻ, Dovon va Kushon podsholigi.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                  <p className="font-bold text-[#0A2540] dark:text-sky-400">IX–XV asrlar</p>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">
                    Somoniylar, Xorazmshohlar (Birinchi Renessans) hamda Temuriylar Renessansi.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                  <p className="font-bold text-[#0A2540] dark:text-sky-400">XVI–XX asr boshlari</p>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">
                    Shayboniylar, uch xonlik davri (Buxoro, Xiva, Qoʻqon) va Jadidchilik harakati.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                  <p className="font-bold text-[#0A2540] dark:text-sky-400">1991-yil — Hozirgi davr</p>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">
                    Davlat mustaqilligi (31-avgust), Konstitutsiya (1992 / 2023) va islohotlar.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">
            {dailyQuestion && (
              <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#0284C7] dark:text-sky-400">
                    Kunlik tarix savoli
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

            {/* AI Historical Insight */}
            <form
              onSubmit={handleAskHistoryInsight}
              className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Sparkles className="w-4 h-4 text-[#0284C7]" />
                Tarixiy mavzuni tahlil qilish
              </div>
              <input
                type="text"
                value={insightTopic}
                onChange={(e) => setInsightTopic(e.target.value)}
                placeholder="Masalan: Xorazmshohlar davlati..."
                className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="submit"
                disabled={insightLoading || !insightTopic.trim()}
                className="w-full py-2.5 rounded-xl bg-[#0A2540] dark:bg-sky-600 hover:bg-[#12365a] text-white text-xs font-semibold disabled:opacity-50 transition-colors"
              >
                {insightLoading ? 'Tahlil qilinmoqda...' : 'Xronologiya va xulosa olish'}
              </button>
              {insightResult && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                  {insightResult}
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {tab === 'malumotlar' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'barchasi', label: 'Barchasi' },
              { id: 'shaxs', label: 'Tarixiy shaxslar' },
              { id: 'sana', label: 'Muhim sanalar' },
              { id: 'voqea', label: 'Tarixiy voqealar' },
            ].map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setFactKind(k.id as typeof factKind)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  factKind === k.id
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-sky-300'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFacts.map((fact) => (
              <div
                key={fact.id}
                className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface nova-card-hover space-y-2.5"
              >
                <p className="text-xs text-[#0284C7] dark:text-sky-400 font-semibold">
                  {fact.kind === 'shaxs'
                    ? 'Tarixiy shaxs'
                    : fact.kind === 'sana'
                      ? 'Tarixiy sana'
                      : 'Tarixiy voqea'}{' '}
                  · {fact.period} · {fact.region}
                </p>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {fact.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {fact.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'kutubxona' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder="Kitob nomi, muallif yoki sinf boʻyicha qidirish..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['Hammasi', "Oʻzbekiston tarixi", 'Jahon tarixi'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBookCatFilter(cat)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    bookCatFilter === cat
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-sky-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <select
                value={bookSort}
                onChange={(e) => setBookSort(e.target.value as 'featured' | 'title' | 'pages')}
                className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="featured">Asosiy qoʻllanmalar avval</option>
                <option value="title">Nomi boʻyicha</option>
                <option value="pages">Sahifalar soni boʻyicha</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book) => (
              <div
                key={book.id}
                className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between nova-surface nova-card-hover group"
              >
                <div>
                  <div className="aspect-[3/4] max-h-64 w-full bg-slate-100 dark:bg-slate-950 overflow-hidden relative">
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0A2540] to-sky-800 text-white">
                        <BookOpen className="w-8 h-8 mb-2 opacity-80" />
                        <span className="text-xs font-semibold">{book.title}</span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/65 to-transparent" />
                    <span className="absolute bottom-2.5 left-3.5 text-[11px] font-semibold text-white/95 tabular-nums">
                      {book.pdfUrl ? 'PDF tayyor' : 'Elektron matn'} · {book.pagesCount} bet
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {book.category} · {book.gradeOrLevel}
                    </p>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{book.author}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {book.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setBookReaderMode(book.pdfUrl ? 'pdf' : 'chapters');
                      onOpenBook(book);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0A2540] dark:bg-sky-600 hover:bg-[#12365a] text-white text-xs font-semibold transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Saytda oʻqish
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadBook(book)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF yuklab olish
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'jonlantirish' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-[#0284C7]" />
                Tarixiy rasmni jonlantirish (Video studiya)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tarixiy yodgorlik yoki darslik rasmini yuklang va harakat ssenariysi asosida video yarating.
              </p>
            </div>

            <label className="block border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 text-center cursor-pointer hover:border-sky-500 transition-colors">
              <Upload className="w-6 h-6 text-[#0284C7] mx-auto mb-2" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {imgBase64 ? "Boshqa rasm tanlash" : "Rasm yuklash (PNG yoki JPG)"}
              </span>
              <input type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
            </label>

            {imgBase64 && (
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-56">
                <img src={imgBase64} alt="Tanlangan tarixiy tasvir" className="w-full h-full object-contain bg-slate-950" />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tomonlar nisbati
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAspectRatio('16:9')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                    aspectRatio === '16:9'
                      ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  16:9 (Keng ekran)
                </button>
                <button
                  type="button"
                  onClick={() => setAspectRatio('9:16')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                    aspectRatio === '9:16'
                      ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  9:16 (Vertikal)
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Harakat tavsifi
              </label>
              <textarea
                rows={3}
                value={videoPrompt}
                onChange={(e) => setVideoPrompt(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <button
              type="button"
              disabled={!imgBase64 || videoLoading}
              onClick={handleAnimateImage}
              className="w-full py-3 px-4 rounded-xl bg-[#0284C7] hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
            >
              {videoLoading ? 'Video yaratilmoqda (biroz kuting)...' : 'Videoni yaratish'}
            </button>

            {videoError && (
              <div className="p-3 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
                {videoError}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface flex flex-col items-center justify-center min-h-[340px]">
            {videoUrl ? (
              <div className="w-full space-y-4">
                <video
                  src={videoUrl}
                  controls
                  autoPlay
                  loop
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-black max-h-[420px]"
                />
                <a
                  href={videoUrl}
                  download="nova_tarix_video.mp4"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
                >
                  <Download className="w-4 h-4" />
                  Videoni yuklab olish
                </a>
              </div>
            ) : (
              <div className="text-center space-y-2 max-w-sm">
                <History className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Yaratilgan video shu yerda koʻrsatiladi
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Chap tomonda rasm yuklab, 16:9 yoki 9:16 formatini tanlang.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Book / PDF Reader Modal */}
      {activeBookModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          onClick={() => onOpenBook(null)}
        >
          <div
            className="w-full max-w-5xl h-[90vh] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                  {activeBookModal.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeBookModal.author} · {activeBookModal.gradeOrLevel} · {activeBookModal.pagesCount} bet
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {activeBookModal.pdfUrl && (activeBookModal.sampleChapters?.length ?? 0) > 0 && (
                  <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setBookReaderMode('pdf')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        bookReaderMode === 'pdf'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      PDF koʻrinishi
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookReaderMode('chapters')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        bookReaderMode === 'chapters'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Qisqa boblar
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleDownloadBook(activeBookModal)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Yuklab olish
                </button>
                <button
                  type="button"
                  onClick={() => onOpenBook(null)}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="Yopish"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-100 dark:bg-slate-950">
              {activeBookModal.pdfUrl && bookReaderMode === 'pdf' ? (
                <iframe
                  src={`${activeBookModal.pdfUrl}#view=FitH`}
                  title={activeBookModal.title}
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="max-w-2xl mx-auto p-6 sm:p-10 space-y-6">
                  <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <p className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
                      Elektron mutolaa rejimi
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeBookModal.description}
                    </p>
                  </div>
                  {(activeBookModal.sampleChapters ?? []).map((ch, idx) => (
                    <article
                      key={idx}
                      className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {ch.title}
                      </h3>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {ch.content}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
