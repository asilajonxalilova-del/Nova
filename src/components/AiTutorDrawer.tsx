import React, { useEffect, useRef, useState } from 'react';
import { Send, Trash2, X } from 'lucide-react';
import { AiUstozAvatar, AiUstozBanner } from './BrandLogos';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

interface AiTutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeSubject: string;
}

const SUBJECT_OPTIONS = [
  { id: 'umumiy', label: 'Umumiy bilim' },
  { id: 'ona_tili', label: 'Ona tili' },
  { id: 'tarix', label: 'Tarix' },
  { id: 'ingliz_tili', label: 'Ingliz tili' },
  { id: 'sat', label: 'SAT' },
];

export const AiTutorDrawer: React.FC<AiTutorDrawerProps> = ({
  isOpen,
  onClose,
  activeSubject,
}) => {
  const [subject, setSubject] = useState(activeSubject || 'umumiy');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: "Assalomu alaykum! Men NOVA AI Ustozman. Ona tili qoidalari, Tarix sanalari, IELTS/CEFR ingliz tili yoki Digital SAT mavzularida savollaringiz bo'lsa, bemalol so'rang.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      activeSubject === 'ona_tili' ||
      activeSubject === 'tarix' ||
      activeSubject === 'ingliz_tili' ||
      activeSubject === 'sat'
    ) {
      setSubject(activeSubject);
    }
  }, [activeSubject]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const updated: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(updated);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updated, subject }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Xatolik yuz berdi.");
      } else {
        setMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
      }
    } catch {
      setError("Server bilan aloqa o'rnatilmadi. Qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        role: 'model',
        text: "Suhbat yangilandi. Qaysi mavzu bo'yicha yordam beray?",
      },
    ]);
    setError(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs" onClick={onClose}>
      <aside
        className="w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AiUstozAvatar className="h-10 w-10 rounded-xl" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                NOVA AI Ustoz
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Oʻrgan · Tayyorlan · Yutuq qoʻlga kirit!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={resetChat}
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Suhbatni tozalash"
              aria-label="Suhbatni tozalash"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Yopish"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Subject context selector */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto">
          {SUBJECT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSubject(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                subject === opt.id
                  ? 'bg-[#0A2540] dark:bg-sky-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Scrollable message thread */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          <AiUstozBanner className="w-full h-32" />
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'model' && <AiUstozAvatar className="h-7 w-7 rounded-lg mt-0.5" />}
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#0A2540] dark:bg-sky-600 text-white rounded-br-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl rounded-bl-sm px-4 py-3 text-xs">
                Javob tayyorlanmoqda...
              </div>
            </div>
          )}
          {error && (
            <div className="p-3 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Savolingizni yozing..."
            className="flex-1 h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="h-11 px-4 rounded-xl bg-[#0284C7] hover:bg-sky-700 disabled:opacity-50 text-white inline-flex items-center justify-center transition-colors"
            aria-label="Yuborish"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>
    </div>
  );
};
