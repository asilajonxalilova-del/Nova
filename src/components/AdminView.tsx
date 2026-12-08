import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Crown,
  Database,
  Gamepad2,
  Lock,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  adminAddQuestionToQuiz,
  adminCreateBook,
  adminCreateHistoryFact,
  adminCreateQuiz,
  adminDeleteGame,
  adminFetchAllUsers,
  adminFetchChessStats,
  adminSaveGame,
  adminSeedAllContent,
  adminUpdateDailyQuestion,
  ChessStatRecord,
} from '../services/firestoreService';
import {
  DailyQuestionItem,
  HistoryBookItem,
  HtmlGameItem,
  QuizItem,
  SubjectId,
  UserPublicProfile,
} from '../types/nova';

interface AdminViewProps {
  isFirebaseAdmin: boolean;
  firebaseUid: string | null;
  onSignInGoogle: () => void;
  quizzes: QuizItem[];
  books: HistoryBookItem[];
  games: HtmlGameItem[];
  dailyQuestions: DailyQuestionItem[];
  onRefreshData: () => Promise<void>;
}

export const AdminView: React.FC<AdminViewProps> = ({
  isFirebaseAdmin,
  firebaseUid,
  onSignInGoogle,
  quizzes,
  books,
  games,
  dailyQuestions,
  onRefreshData,
}) => {
  // Server-side admin bearer token stored strictly in React memory
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [needsBootstrap, setNeedsBootstrap] = useState<boolean>(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<'umumiy' | 'testlar' | 'tarix' | 'oyinlar'>('umumiy');
  const [statusMsg, setStatusMsg] = useState('');
  const [usersList, setUsersList] = useState<UserPublicProfile[]>([]);
  const [chessStats, setChessStats] = useState<ChessStatRecord[]>([]);
  const [tgStatus, setTgStatus] = useState<{
    configured: boolean;
    botUsername?: string | null;
    webhookUrl?: string | null;
    webAppUrl?: string | null;
  } | null>(null);
  const [tgSyncing, setTgSyncing] = useState(false);

  // Quiz & Question state
  const [qTitle, setQTitle] = useState('');
  const [qSubject, setQSubject] = useState<SubjectId>('ona_tili');
  const [qCategory, setQCategory] = useState('DTM uslubida');
  const [qLevel, setQLevel] = useState('Abituriyent');
  const [qDesc, setQDesc] = useState('');
  const [qDuration, setQDuration] = useState(15);

  const [targetQuizId, setTargetQuizId] = useState(quizzes[0]?.id ?? '');
  const [promptText, setPromptText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [topic, setTopic] = useState('Grammatika');

  // Daily question edit
  const [dqSubject, setDqSubject] = useState<'ona_tili' | 'tarix'>('ona_tili');
  const [dqPrompt, setDqPrompt] = useState('');
  const [dqOptionsRaw, setDqOptionsRaw] = useState('');
  const [dqCorrect, setDqCorrect] = useState(0);
  const [dqExplain, setDqExplain] = useState('');

  // Book upload
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookGrade, setBookGrade] = useState('9-sinf');
  const [bookCategory, setBookCategory] = useState("O'zbekiston tarixi");
  const [bookCoverUrl, setBookCoverUrl] = useState('');
  const [bookDesc, setBookDesc] = useState('');
  const [bookPages, setBookPages] = useState(120);
  const [bookPdfFile, setBookPdfFile] = useState<File | null>(null);

  // History Fact
  const [factKind, setFactKind] = useState<'shaxs' | 'sana' | 'voqea'>('shaxs');
  const [factTitle, setFactTitle] = useState('');
  const [factPeriod, setFactPeriod] = useState('');
  const [factRegion, setFactRegion] = useState("O'zbekiston");
  const [factSummary, setFactSummary] = useState('');

  // HTML5 Game upload / edit
  const [editingGameId, setEditingGameId] = useState<string | null>(null);
  const [gameTitle, setGameTitle] = useState('');
  const [gameCategory, setGameCategory] = useState('Taʼlimiy oʻyin');
  const [gameCoverUrl, setGameCoverUrl] = useState('');
  const [gameDesc, setGameDesc] = useState('');
  const [gameFiles, setGameFiles] = useState<FileList | null>(null);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => {
        setNeedsBootstrap(Boolean(d.needsBootstrap));
      })
      .catch(() => {})
      .finally(() => setStatusLoading(false));
  }, []);

  useEffect(() => {
    if (isFirebaseAdmin && adminToken) {
      adminFetchAllUsers()
        .then(setUsersList)
        .catch(() => {});
      adminFetchChessStats()
        .then(setChessStats)
        .catch(() => {});
      fetch('/api/telegram/status')
        .then((r) => r.json())
        .then(setTgStatus)
        .catch(() => {});
    }
  }, [isFirebaseAdmin, adminToken]);

  const handleServerPasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = needsBootstrap ? '/api/admin/bootstrap' : '/api/admin/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Kirish rad etildi.");
        return;
      }
      setAdminToken(data.token);
      setNeedsBootstrap(false);
      setPasscodeInput('');
    } catch {
      setAuthError("Server bilan bog'lanishda xatolik yuz berdi.");
    }
  };

  if (!isFirebaseAdmin) {
    return (
      <div className="max-w-lg mx-auto p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-4">
        <Lock className="w-10 h-10 text-sky-600 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Himoyalangan Administrator Boʻlimi
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Admin panelga faqat tasdiqlangan administrator Google hisobi bilan kirish mumkin.
          Oddiy foydalanuvchilar administrator huquqlarini oʻzgartira olmaydi.
        </p>
        <button
          type="button"
          onClick={onSignInGoogle}
          className="px-5 py-2.5 rounded-xl bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
        >
          Administrator hisobi bilan kirish
        </button>
      </div>
    );
  }

  if (statusLoading) {
    return <div className="py-16 text-center text-sm text-slate-500">Tekshirilmoqda...</div>;
  }

  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-sky-600" />
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">
            {needsBootstrap
              ? "Administrator parolini o'rnatish"
              : 'Server administrator tasdiqlashi'}
          </h1>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {needsBootstrap
            ? "Serverda hali admin paroli o'rnatilmagan. Fayl yuklash va boshqaruv amallari uchun kamida 8 belgili maxsus parol o'rnating."
            : "Barcha administrator amallari server tomonidan tekshiriladi. Davom etish uchun admin parolini kiriting."}
        </p>
        <form onSubmit={handleServerPasscodeSubmit} className="space-y-3">
          <input
            type="password"
            value={passcodeInput}
            onChange={(e) => setPasscodeInput(e.target.value)}
            placeholder="Kamida 8 ta belgi..."
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          />
          {authError && <p className="text-xs text-red-600 dark:text-red-400">{authError}</p>}
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
          >
            {needsBootstrap ? "Parolni saqlash va kirish" : 'Tasdiqlash'}
          </button>
        </form>
      </div>
    );
  }

  const handleSeedDatabase = async () => {
    if (!firebaseUid) return;
    setStatusMsg("Namunaviy ma'lumotlar bazaga yozilmoqda...");
    try {
      await adminSeedAllContent(firebaseUid);
      await onRefreshData();
      setStatusMsg("Barcha namunaviy testlar, kitoblar, faktlar va o'yinlar Firestore'ga yuklandi.");
    } catch {
      setStatusMsg("Ma'lumotlarni yuklashda xatolik yuz berdi.");
    }
  };

  const handleSyncTelegramBot = async () => {
    if (!adminToken || tgSyncing) return;
    setTgSyncing(true);
    setStatusMsg('Telegram Bot webhook va Mini App menyusi sozlanmoqda...');
    try {
      const res = await fetch('/api/telegram/sync-webhook', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || 'Telegram webhookni ulashda xatolik.');
      } else {
        setTgStatus({
          configured: true,
          botUsername: data.botUsername,
          webhookUrl: data.webhookUrl,
          webAppUrl: data.webAppUrl,
        });
        setStatusMsg(
          `Telegram Bot (${data.botUsername || 'NOVA'}) muvaffaqiyatli ulandi va Mini App menyusi faollashtirildi.`
        );
      }
    } catch {
      setStatusMsg("Telegram serveri bilan bog'lanishda xatolik.");
    } finally {
      setTgSyncing(false);
    }
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUid || !qTitle.trim()) return;
    try {
      const id = await adminCreateQuiz(firebaseUid, {
        title: qTitle.trim(),
        subject: qSubject,
        category: qCategory.trim(),
        level: qLevel.trim(),
        description: qDesc.trim() || qTitle.trim(),
        durationMinutes: qDuration,
        questionCount: 0,
        isSample: false,
        isPublished: true,
      });
      setTargetQuizId(id);
      setQTitle('');
      setQDesc('');
      await onRefreshData();
      setStatusMsg("Yangi test yaratildi. Endi unga savollar qo'shishingiz mumkin.");
    } catch {
      setStatusMsg("Test yaratishda xatolik yuz berdi.");
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetQuizId || !promptText.trim()) return;
    try {
      await adminAddQuestionToQuiz(targetQuizId, {
        prompt: promptText.trim(),
        passage: '',
        options: [optA, optB, optC, optD].filter((x) => x.trim().length > 0),
        correctIndex: correctIdx,
        explanation: explanation.trim() || "To'g'ri javob izohi.",
        topic: topic.trim() || 'Umumiy',
        order: Date.now() % 1000,
        isPublished: true,
      });
      setPromptText('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setExplanation('');
      await onRefreshData();
      setStatusMsg("Savol muvaffaqiyatli qo'shildi.");
    } catch {
      setStatusMsg("Savol qo'shishda xatolik yuz berdi.");
    }
  };

  const handleSaveDaily = async (e: React.FormEvent) => {
    e.preventDefault();
    const opts = dqOptionsRaw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!dqPrompt.trim() || opts.length < 2) {
      setStatusMsg("Savol va kamida 2 ta javob variantini kiriting.");
      return;
    }
    try {
      await adminUpdateDailyQuestion({
        id: dqSubject === 'ona_tili' ? 'daily_ona_tili' : 'daily_tarix',
        subject: dqSubject,
        prompt: dqPrompt.trim(),
        options: opts,
        correctIndex: Math.min(dqCorrect, opts.length - 1),
        explanation: dqExplain.trim() || "Izoh.",
        dateLabel: 'Yangilangan savol',
        isPublished: true,
      });
      setDqPrompt('');
      setDqOptionsRaw('');
      setDqExplain('');
      await onRefreshData();
      setStatusMsg("Kunlik savol yangilandi.");
    } catch {
      setStatusMsg("Kunlik savolni yangilashda xatolik.");
    }
  };

  const handleUploadBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim() || !bookAuthor.trim()) return;
    let pdfUrl = '';
    try {
      if (bookPdfFile) {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result));
          r.onerror = reject;
          r.readAsDataURL(bookPdfFile);
        });
        const upRes = await fetch('/api/upload/pdf', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ fileName: bookPdfFile.name, base64Data }),
        });
        const upData = await upRes.json();
        if (!upRes.ok) {
          setStatusMsg(upData.error || 'PDF yuklashda xatolik.');
          return;
        }
        pdfUrl = upData.pdfUrl;
      }

      await adminCreateBook({
        title: bookTitle.trim(),
        author: bookAuthor.trim(),
        gradeOrLevel: bookGrade.trim(),
        category: bookCategory.trim(),
        description: bookDesc.trim() || bookTitle.trim(),
        coverUrl: bookCoverUrl.trim(),
        pdfUrl,
        pagesCount: bookPages,
        isPublished: true,
      });
      setBookTitle('');
      setBookAuthor('');
      setBookCoverUrl('');
      setBookDesc('');
      setBookPdfFile(null);
      await onRefreshData();
      setStatusMsg("PDF kitob kutubxonaga qo'shildi.");
    } catch {
      setStatusMsg("Kitobni saqlashda xatolik yuz berdi.");
    }
  };

  const handleAddHistoryFact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factTitle.trim() || !factSummary.trim()) return;
    try {
      await adminCreateHistoryFact({
        kind: factKind,
        title: factTitle.trim(),
        period: factPeriod.trim() || 'Tarixiy davr',
        region: factRegion.trim(),
        summary: factSummary.trim(),
        isPublished: true,
      });
      setFactTitle('');
      setFactPeriod('');
      setFactSummary('');
      await onRefreshData();
      setStatusMsg("Tarixiy ma'lumot qo'shildi.");
    } catch {
      setStatusMsg("Tarixiy ma'lumotni qo'shishda xatolik.");
    }
  };

  const handleSaveHtmlGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameTitle.trim()) return;
    try {
      let entryUrl = '';
      if (editingGameId) {
        const existing = games.find((g) => g.id === editingGameId);
        entryUrl = existing?.entryUrl ?? '';
      }

      if (gameFiles && gameFiles.length > 0) {
        const encodedFiles: { name: string; content: string; encoding: 'utf8' | 'base64' }[] = [];
        for (const f of Array.from(gameFiles)) {
          const isText = /\.(html|htm|css|js|json|svg|txt)$/i.test(f.name);
          if (isText) {
            encodedFiles.push({
              name: f.name,
              content: await f.text(),
              encoding: 'utf8',
            });
          } else {
            const b64 = await new Promise<string>((resolve, reject) => {
              const r = new FileReader();
              r.onload = () => resolve(String(r.result));
              r.onerror = reject;
              r.readAsDataURL(f);
            });
            encodedFiles.push({ name: f.name, content: b64, encoding: 'base64' });
          }
        }
        const upRes = await fetch('/api/upload/game', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            slug: gameTitle.trim().toLowerCase().replace(/\s+/g, '_'),
            files: encodedFiles,
          }),
        });
        const upData = await upRes.json();
        if (!upRes.ok) {
          setStatusMsg(upData.error || "O'yin fayllarini yuklashda xatolik.");
          return;
        }
        entryUrl = upData.entryUrl;
      }

      if (!entryUrl) {
        setStatusMsg("Iltimos, tarkibida index.html bo'lgan fayllarni tanlang.");
        return;
      }

      await adminSaveGame({
        id: editingGameId ?? undefined,
        title: gameTitle.trim(),
        description: gameDesc.trim() || gameTitle.trim(),
        category: gameCategory.trim(),
        coverUrl: gameCoverUrl.trim(),
        entryUrl,
        playsCount: 0,
        isPublished: true,
      });

      setEditingGameId(null);
      setGameTitle('');
      setGameCoverUrl('');
      setGameDesc('');
      setGameFiles(null);
      await onRefreshData();
      setStatusMsg("HTML5 o'yin saqlandi va e'lon qilindi.");
    } catch {
      setStatusMsg("O'yinni saqlashda xatolik.");
    }
  };

  const handleDeleteGame = async (g: HtmlGameItem) => {
    try {
      const match = g.entryUrl.match(/\/play-game\/([^/]+)\//);
      if (match?.[1]) {
        await fetch(`/api/admin/games/${encodeURIComponent(match[1])}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      }
      await adminDeleteGame(g.id);
      await onRefreshData();
      setStatusMsg("O'yin o'chirildi.");
    } catch {
      setStatusMsg("O'yinni o'chirishda xatolik.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            BOSHQARUV MARKAZI
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0A2540] dark:text-white">
            NOVA Admin Panel
          </h1>
        </div>
        <button
          type="button"
          onClick={handleSeedDatabase}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
        >
          <Database className="w-4 h-4" />
          Namunaviy bazani sinxronlash
        </button>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 text-xs font-medium text-sky-900 dark:text-sky-200">
          {statusMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'umumiy', label: 'Sayt statistikasi va Foydalanuvchilar' },
          { id: 'testlar', label: 'Ona tili, Tarix, Ingliz tili va SAT testlari' },
          { id: 'tarix', label: 'Tarix: Kunlik savol va PDF Kutubxona' },
          { id: 'oyinlar', label: "HTML5 O'yinlar boshqaruvi" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              tab === t.id
                ? 'bg-[#0A2540] dark:bg-sky-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'umumiy' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <p className="text-xs text-slate-500">Jami testlar</p>
              <p className="text-2xl font-bold mt-1 tabular-nums">{quizzes.length}</p>
            </div>
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <p className="text-xs text-slate-500">PDF Kitoblar</p>
              <p className="text-2xl font-bold mt-1 tabular-nums">{books.length}</p>
            </div>
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <p className="text-xs text-slate-500">HTML5 Oʻyinlar</p>
              <p className="text-2xl font-bold mt-1 tabular-nums">{games.length}</p>
            </div>
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <p className="text-xs text-slate-500">Faol foydalanuvchilar</p>
              <p className="text-2xl font-bold mt-1 tabular-nums">{usersList.length}</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-sky-200/80 dark:border-sky-900/60 bg-white dark:bg-slate-900 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Send className="w-4 h-4 text-[#0284C7]" />
                  Telegram Bot va Mini App integratsiyasi
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tgStatus?.configured
                    ? `Bot ulangan: ${tgStatus.botUsername || 'NOVA Bot'}${tgStatus.webhookUrl ? ` · Webhook faol` : ' · Webhook hali ulanmagan'}`
                    : "Server muhitida TELEGRAM_BOT_TOKEN kiritilgach, bir bosish bilan webhook va Mini App menyusini ulang."}
                </p>
              </div>
              <button
                type="button"
                disabled={tgSyncing}
                onClick={handleSyncTelegramBot}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                {tgSyncing ? 'Ulanmoqda...' : 'Webhook va Mini Appni ulash'}
              </button>
            </div>
            <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-decimal list-inside leading-relaxed">
              <li>Telegram’da <b>@BotFather</b> orqali <code>/newbot</code> buyrugʻi bilan bot yarating va bot tokenini oling.</li>
              <li>Tokenni server muhiti (AI Studio Secrets yoki Vercel Environment Variables) boʻlimiga <code>TELEGRAM_BOT_TOKEN</code> nomi bilan saqlang.</li>
              <li>Yuqoridagi tugmani bosing — bot buyruqlari, <b>NOVA</b> Mini App menyu tugmasi va AI Ustoz avtomatik faollashadi.</li>
            </ol>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-600" />
              Foydalanuvchilar roʻyxati
            </h2>
            {usersList.length === 0 ? (
              <p className="text-xs text-slate-500">Roʻyxatdan oʻtgan foydalanuvchilar hali yoʻq.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-2 pr-4">Ism</th>
                      <th className="py-2 pr-4">Daraja</th>
                      <th className="py-2 pr-4">XP</th>
                      <th className="py-2 pr-4">Testlar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.userId} className="border-b border-slate-100 dark:border-slate-800/60">
                        <td className="py-2.5 pr-4 font-semibold">{u.displayName}</td>
                        <td className="py-2.5 pr-4 tabular-nums">{u.level}</td>
                        <td className="py-2.5 pr-4 tabular-nums font-mono">{u.xp}</td>
                        <td className="py-2.5 pr-4 tabular-nums">{u.testsCompleted}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Crown className="w-4 h-4 text-sky-600" />
                Shaxmat oʻyinlari statistikasi
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                Jami partiyalar: {chessStats.length}
              </span>
            </div>
            {chessStats.length === 0 ? (
              <p className="text-xs text-slate-500">
                Hali yakunlangan shaxmat partiyalari qayd etilmagan.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500">Oqlar gʻalabasi</p>
                    <p className="text-lg font-bold tabular-nums mt-0.5">
                      {chessStats.filter((c) => c.winner === 'oq').length}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500">Qoralar gʻalabasi</p>
                    <p className="text-lg font-bold tabular-nums mt-0.5">
                      {chessStats.filter((c) => c.winner === 'qora').length}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500">Durang</p>
                    <p className="text-lg font-bold tabular-nums mt-0.5">
                      {chessStats.filter((c) => c.winner === 'durang').length}
                    </p>
                  </div>
                </div>
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {chessStats.slice(0, 10).map((cs) => (
                    <div
                      key={cs.id}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {cs.mode === 'online_room' ? 'Onlayn xona' : 'Bir qurilmada'} ·{' '}
                        {cs.winner === 'oq'
                          ? 'Oqlar gʻalabasi'
                          : cs.winner === 'qora'
                            ? 'Qoralar gʻalabasi'
                            : 'Durang'}{' '}
                        ({cs.reason})
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {cs.movesCount} yurish
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'testlar' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleCreateQuiz}
            className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-sky-600" />
              Yangi test toʻplami yaratish
            </h2>
            <select
              value={qSubject}
              onChange={(e) => setQSubject(e.target.value as SubjectId)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            >
              <option value="ona_tili">Ona tili</option>
              <option value="tarix">Tarix</option>
              <option value="ingliz_tili">Ingliz tili (IELTS / CEFR)</option>
              <option value="sat">SAT (Reading, Writing & Math)</option>
            </select>
            <input
              type="text"
              value={qTitle}
              onChange={(e) => setQTitle(e.target.value)}
              placeholder="Test sarlavhasi..."
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={qCategory}
                onChange={(e) => setQCategory(e.target.value)}
                placeholder="Bo'lim (masalan: Imlo, IELTS, CEFR)"
                className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={qLevel}
                onChange={(e) => setQLevel(e.target.value)}
                placeholder="Daraja (B2 / Abituriyent)"
                className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <input
              type="number"
              min={1}
              max={180}
              value={qDuration}
              onChange={(e) => setQDuration(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <textarea
              rows={2}
              value={qDesc}
              onChange={(e) => setQDesc(e.target.value)}
              placeholder="Qisqa tavsif..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-semibold"
            >
              Testni yaratish va eʼlon qilish
            </button>
          </form>

          <form
            onSubmit={handleAddQuestion}
            className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Testga savol qoʻshish
            </h2>
            <select
              value={targetQuizId}
              onChange={(e) => setTargetQuizId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            >
              {quizzes.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.title}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Savol matni..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={optA}
                onChange={(e) => setOptA(e.target.value)}
                placeholder="A variant"
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={optB}
                onChange={(e) => setOptB(e.target.value)}
                placeholder="B variant"
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={optC}
                onChange={(e) => setOptC(e.target.value)}
                placeholder="C variant"
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={optD}
                onChange={(e) => setOptD(e.target.value)}
                placeholder="D variant"
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={correctIdx}
                onChange={(e) => setCorrectIdx(Number(e.target.value))}
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              >
                <option value={0}>Toʻgʻri javob: A</option>
                <option value={1}>Toʻgʻri javob: B</option>
                <option value={2}>Toʻgʻri javob: C</option>
                <option value={3}>Toʻgʻri javob: D</option>
              </select>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Mavzu nomi"
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="To'g'ri javob izohi..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
            >
              Savolni saqlash
            </button>
          </form>
        </div>
      )}

      {tab === 'tarix' && (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Daily question updater */}
          <form
            onSubmit={handleSaveDaily}
            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Kunlik savolni almashtirish ({dailyQuestions.length} ta)
            </h2>
            <select
              value={dqSubject}
              onChange={(e) => setDqSubject(e.target.value as 'ona_tili' | 'tarix')}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            >
              <option value="ona_tili">Ona tili kunlik savoli</option>
              <option value="tarix">Tarix kunlik savoli</option>
            </select>
            <textarea
              rows={2}
              value={dqPrompt}
              onChange={(e) => setDqPrompt(e.target.value)}
              placeholder="Yangi kunlik savol..."
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <textarea
              rows={4}
              value={dqOptionsRaw}
              onChange={(e) => setDqOptionsRaw(e.target.value)}
              placeholder="Har bir variantni yangi qatordan yozing..."
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="number"
              min={0}
              max={3}
              value={dqCorrect}
              onChange={(e) => setDqCorrect(Number(e.target.value))}
              placeholder="To'g'ri variant indeksi (0 dan)"
              className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <textarea
              rows={2}
              value={dqExplain}
              onChange={(e) => setDqExplain(e.target.value)}
              placeholder="Javob izohi..."
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-semibold"
            >
              Kunlik savolni yangilash
            </button>
          </form>

          {/* PDF Book Upload */}
          <form
            onSubmit={handleUploadBook}
            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-600" />
              PDF kitob yuklash
            </h2>
            <input
              type="text"
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="Kitob nomi"
              className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={bookAuthor}
              onChange={(e) => setBookAuthor(e.target.value)}
              placeholder="Muallif"
              className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={bookGrade}
                onChange={(e) => setBookGrade(e.target.value)}
                placeholder="Sinf / daraja"
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="number"
                value={bookPages}
                onChange={(e) => setBookPages(Number(e.target.value))}
                placeholder="Sahifalar"
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <input
              type="text"
              value={bookCategory}
              onChange={(e) => setBookCategory(e.target.value)}
              placeholder="Kategoriya"
              className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={bookCoverUrl}
              onChange={(e) => setBookCoverUrl(e.target.value)}
              placeholder="Muqova rasmi havolasi (ixtiyoriy)"
              className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <textarea
              rows={2}
              value={bookDesc}
              onChange={(e) => setBookDesc(e.target.value)}
              placeholder="Kitob tavsifi"
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <label className="block border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-3 text-center text-xs cursor-pointer text-slate-700 dark:text-slate-300">
              <Upload className="w-4 h-4 mx-auto mb-1 text-sky-600" />
              {bookPdfFile ? bookPdfFile.name : 'PDF faylni tanlash (.pdf)'}
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setBookPdfFile(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
            >
              Kutubxonaga qoʻshish
            </button>
          </form>

          {/* Add History Fact */}
          <form
            onSubmit={handleAddHistoryFact}
            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Tarixiy maʼlumot qoʻshish
            </h2>
            <select
              value={factKind}
              onChange={(e) => setFactKind(e.target.value as 'shaxs' | 'sana' | 'voqea')}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            >
              <option value="shaxs">Tarixiy shaxs</option>
              <option value="sana">Tarixiy sana</option>
              <option value="voqea">Tarixiy voqea</option>
            </select>
            <input
              type="text"
              value={factTitle}
              onChange={(e) => setFactTitle(e.target.value)}
              placeholder="Sarlavha / Ism"
              className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={factPeriod}
                onChange={(e) => setFactPeriod(e.target.value)}
                placeholder="Davr / Yil"
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={factRegion}
                onChange={(e) => setFactRegion(e.target.value)}
                placeholder="Hudud"
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <textarea
              rows={4}
              value={factSummary}
              onChange={(e) => setFactSummary(e.target.value)}
              placeholder="Batafsil ma'lumot..."
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-semibold"
            >
              Tarixiy maʼlumotni saqlash
            </button>
          </form>
        </div>
      )}

      {tab === 'oyinlar' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveHtmlGame}
            className="lg:col-span-5 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-sky-600" />
              {editingGameId ? "O'yinni tahrirlash" : "Yangi HTML o'yin yuklash"}
            </h2>
            <input
              type="text"
              value={gameTitle}
              onChange={(e) => setGameTitle(e.target.value)}
              placeholder="O'yin nomi"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={gameCategory}
              onChange={(e) => setGameCategory(e.target.value)}
              placeholder="Kategoriya"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={gameCoverUrl}
              onChange={(e) => setGameCoverUrl(e.target.value)}
              placeholder="O'yin rasmi havolasi (ixtiyoriy)"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <textarea
              rows={3}
              value={gameDesc}
              onChange={(e) => setGameDesc(e.target.value)}
              placeholder="O'yin tavsifi"
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
            <label className="block border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 text-center text-xs cursor-pointer text-slate-700 dark:text-slate-300">
              <Upload className="w-5 h-5 mx-auto mb-1 text-sky-600" />
              {gameFiles && gameFiles.length > 0
                ? `${gameFiles.length} ta fayl tanlandi`
                : 'index.html va CSS/JS/rasm fayllarini tanlang'}
              <input
                type="file"
                multiple
                onChange={(e) => setGameFiles(e.target.files)}
                className="hidden"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-semibold"
              >
                {editingGameId ? 'Saqlash' : "Yuklash va e'lon qilish"}
              </button>
              {editingGameId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingGameId(null);
                    setGameTitle('');
                    setGameCoverUrl('');
                    setGameDesc('');
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Bekor qilish
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Mavjud HTML5 oʻyinlar
            </h2>
            <div className="space-y-3">
              {games.map((g) => (
                <div
                  key={g.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {g.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">{g.entryUrl}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGameId(g.id);
                        setGameTitle(g.title);
                        setGameCategory(g.category);
                        setGameCoverUrl(g.coverUrl);
                        setGameDesc(g.description);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Tahrirlash
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGame(g)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      aria-label="O'yinni o'chirish"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
