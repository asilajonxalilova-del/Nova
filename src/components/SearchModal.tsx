import React, { useMemo, useState } from 'react';
import { BookOpen, FileText, Gamepad2, History, Search, X } from 'lucide-react';
import {
  HistoryBookItem,
  HistoryFactItem,
  HtmlGameItem,
  NavSection,
  QuizItem,
} from '../types/nova';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  quizzes: QuizItem[];
  books: HistoryBookItem[];
  facts: HistoryFactItem[];
  games: HtmlGameItem[];
  onSelectQuiz: (quiz: QuizItem) => void;
  onSelectBook: (book: HistoryBookItem) => void;
  onSelectGame: (game: HtmlGameItem) => void;
  onNavigate: (sec: NavSection) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  quizzes,
  books,
  facts,
  games,
  onSelectQuiz,
  onSelectBook,
  onSelectGame,
  onNavigate,
}) => {
  const [queryText, setQueryText] = useState('');

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) {
      return {
        quizzes: quizzes.slice(0, 4),
        books: books.slice(0, 3),
        facts: facts.slice(0, 3),
        games: games.slice(0, 3),
      };
    }
    return {
      quizzes: quizzes.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      ),
      books: books.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q)
      ),
      facts: facts.filter(
        (f) =>
          f.title.toLowerCase().includes(q) ||
          f.summary.toLowerCase().includes(q) ||
          f.period.toLowerCase().includes(q)
      ),
      games: games.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q)
      ),
    };
  }, [queryText, quizzes, books, facts, games]);

  if (!isOpen) return null;

  const totalMatches =
    results.quizzes.length +
    results.books.length +
    results.facts.length +
    results.games.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Testlar, tarixiy shaxslar, kitoblar, mavzular yoki oʻyinlarni qidiring..."
            autoFocus
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Qidiruvni yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-6">
          {totalMatches === 0 && (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              “{queryText}” boʻyicha hech qanday material topilmadi.
            </div>
          )}

          {results.quizzes.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                <FileText className="w-3.5 h-3.5" />
                <span>Testlar va mashqlar</span>
              </div>
              <div className="space-y-1.5">
                {results.quizzes.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      onSelectQuiz(q);
                      onClose();
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {q.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {q.category} · {q.level} · {q.questionCount} savol
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.books.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Tarix kutubxonasi (Kitoblar)</span>
              </div>
              <div className="space-y-1.5">
                {results.books.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onSelectBook(b);
                      onClose();
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {b.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {b.author} · {b.gradeOrLevel}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.facts.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                <History className="w-3.5 h-3.5" />
                <span>Tarixiy shaxslar, sanalar va voqealar</span>
              </div>
              <div className="space-y-1.5">
                {results.facts.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      onNavigate('tarix');
                      onClose();
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {f.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {f.period} · {f.region}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.games.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Interaktiv HTML oʻyinlar</span>
              </div>
              <div className="space-y-1.5">
                {results.games.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      onSelectGame(g);
                      onClose();
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {g.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {g.category}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
