import React, { useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  CheckCircle2,
  Flame,
  LogIn,
  LogOut,
  ShieldCheck,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import {
  QuizItem,
  SubjectId,
  TestAttemptRecord,
  UserPrivateProfile,
  UserPublicProfile,
} from '../types/nova';

interface ProfileViewProps {
  isAuthenticated: boolean;
  userEmail: string | null;
  profile: UserPublicProfile;
  privateProfile: UserPrivateProfile;
  attempts: TestAttemptRecord[];
  leaderboard: UserPublicProfile[];
  quizzes: QuizItem[];
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onUpdateProfile: (next: UserPublicProfile) => Promise<void>;
  onStartQuiz: (quiz: QuizItem) => void;
  onGoToAdmin: () => void;
}

const AVATAR_COLORS = ['#0A2540', '#0284C7', '#059669', '#D97706', '#4F46E5'];

const SUBJECT_NAMES: Record<SubjectId, string> = {
  ona_tili: 'Ona tili',
  tarix: 'Tarix',
  ingliz_tili: 'Ingliz tili',
  sat: 'SAT',
};

export const ProfileView: React.FC<ProfileViewProps> = ({
  isAuthenticated,
  userEmail,
  profile,
  privateProfile,
  attempts,
  leaderboard,
  quizzes,
  onSignInGoogle,
  onSignOut,
  onUpdateProfile,
  onStartQuiz,
  onGoToAdmin,
}) => {
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [colorInput, setColorInput] = useState(profile.avatarColor);
  const [showOnBoard, setShowOnBoard] = useState(profile.showOnLeaderboard);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const accuracy =
    profile.totalQuestions > 0
      ? Math.round((profile.totalCorrect / profile.totalQuestions) * 100)
      : 0;

  const xpForNextLevel = profile.level * 150;
  const xpProgress = Math.min(100, Math.round(((profile.xp % 150) / 150) * 100));

  const subjectStats = useMemo(() => {
    const map: Record<SubjectId, { count: number; avg: number; sum: number }> = {
      ona_tili: { count: 0, avg: 0, sum: 0 },
      tarix: { count: 0, avg: 0, sum: 0 },
      ingliz_tili: { count: 0, avg: 0, sum: 0 },
      sat: { count: 0, avg: 0, sum: 0 },
    };
    attempts.forEach((a) => {
      if (map[a.subject]) {
        map[a.subject].count += 1;
        map[a.subject].sum += a.percent;
      }
    });
    (Object.keys(map) as SubjectId[]).forEach((k) => {
      map[k].avg = map[k].count > 0 ? Math.round(map[k].sum / map[k].count) : 0;
    });
    return map;
  }, [attempts]);

  const weeklyChartPoints = useMemo(() => {
    const days = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
    const recent = attempts.slice(0, 7).reverse();
    return days.map((label, idx) => ({
      label,
      value: recent[idx]?.percent ?? (idx === 6 && attempts[0] ? attempts[0].percent : 0),
    }));
  }, [attempts]);

  const favoriteQuizzes = useMemo(
    () => quizzes.filter((q) => privateProfile.favorites.includes(q.id)),
    [quizzes, privateProfile.favorites]
  );

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    try {
      await onUpdateProfile({
        ...profile,
        displayName: nameInput.trim() || profile.displayName,
        avatarColor: colorInput,
        showOnLeaderboard: showOnBoard,
      });
      setSaveMsg("Profil ma'lumotlari saqlandi.");
    } catch {
      setSaveMsg("Saqlashda xatolik yuz berdi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header card */}
      <div className="p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div
            style={{ backgroundColor: profile.avatarColor }}
            className="h-16 w-16 rounded-2xl flex items-center justify-center text-white font-display text-2xl font-bold shrink-0 shadow-xs"
          >
            {profile.displayName.charAt(0).toUpperCase() || <UserIcon className="w-7 h-7" />}
          </div>
          <div>
            <p className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
              {isAuthenticated ? "Ro'yxatdan o'tgan hisob" : 'Mehmon rejimi (ixtiyoriy kirish)'}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {profile.displayName}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isAuthenticated && userEmail ? userEmail : 'Natijalarni bulutda saqlash uchun Google orqali kiring'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onGoToAdmin}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-[#0284C7]" />
            Admin panel
          </button>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Chiqish
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A2540] dark:bg-sky-600 hover:bg-[#12365a] text-white text-xs font-semibold transition-colors"
            >
              <LogIn className="w-4 h-4" />
              Google orqali kirish
            </button>
          )}
        </div>
      </div>

      {/* XP & Level + Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Daraja va XP</span>
            <span className="font-mono font-semibold tabular-nums text-[#0284C7]">
              {profile.level}-daraja
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {profile.xp} XP
          </p>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#0A2540] to-[#0284C7] dark:from-sky-500 dark:to-sky-400" style={{ width: `${xpProgress}%` }} />
          </div>
          <p className="text-[11px] text-slate-500 tabular-nums">
            Keyingi darajagacha: {xpForNextLevel - profile.xp > 0 ? xpForNextLevel - profile.xp : 150} XP
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface">
          <p className="text-xs text-slate-500 dark:text-slate-400">Ishlangan testlar</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {profile.testsCompleted}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Eng yaxshi natija: {profile.bestScorePercent}%
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface">
          <p className="text-xs text-slate-500 dark:text-slate-400">Toʻgʻri javoblar foizi</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {accuracy}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {profile.totalCorrect} ta toʻgʻri javob
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface">
          <p className="text-xs text-slate-500 dark:text-slate-400">Ketma-ket faollik</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            {profile.streakDays} kun
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Muntazam shugʻullanish bonusi
          </p>
        </div>
      </div>

      {/* Analytics + Subject Breakdown */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Haftalik oʻsish dinamikasi (%)
          </h2>
          <div className="h-44 flex items-end justify-between gap-3 pt-4 border-b border-slate-200 dark:border-slate-800 pb-2">
            {weeklyChartPoints.map((pt, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                  {pt.value}%
                </span>
                <div
                  className="w-full max-w-[36px] rounded-t-lg bg-sky-600/90 dark:bg-sky-500 transition-all"
                  style={{ height: `${Math.max(8, pt.value)}%` }}
                />
                <span className="text-xs text-slate-600 dark:text-slate-400">{pt.label}</span>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {(Object.keys(subjectStats) as SubjectId[]).map((subj) => (
              <div
                key={subj}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              >
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {SUBJECT_NAMES[subj]}
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                  {subjectStats[subj].avg}%
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {subjectStats[subj].count} ta test
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard (Zero PII) */}
        <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              Umumiy reyting
            </h2>
            <span className="text-xs text-slate-500">Top oʻquvchilar</span>
          </div>

          {leaderboard.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
              Reytingga qoʻshilish uchun Google hisobingiz bilan kiring va testlarni ishlang.
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {leaderboard.map((entry, idx) => (
                <div
                  key={entry.userId}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-mono font-bold text-slate-400 w-5 tabular-nums">
                      #{idx + 1}
                    </span>
                    <span
                      style={{ backgroundColor: entry.avatarColor }}
                      className="h-7 w-7 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0"
                    >
                      {entry.displayName.charAt(0).toUpperCase()}
                    </span>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {entry.displayName}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-sky-700 dark:text-sky-400 tabular-nums shrink-0">
                    {entry.xp} XP
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Badges, Favorites, Test History & Profile Edit */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-sky-600" />
              Yutuq nishonlari va oʻzlashtirilgan mavzular
            </h2>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {profile.badges.map((b, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
            {privateProfile.masteredTopics.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  Oʻzlashtirilgan mavzular:
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {privateProfile.masteredTopics.join(' · ')}
                </p>
              </div>
            )}
          </div>

          {/* Test History */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Oxirgi test natijalari
            </h2>
            {attempts.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hali testlar ishlanmagan.
              </p>
            ) : (
              <div className="space-y-2">
                {attempts.slice(0, 8).map((att) => (
                  <div
                    key={att.id}
                    className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">
                        {att.quizTitle}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {SUBJECT_NAMES[att.subject]} · {att.score}/{att.total} toʻgʻri
                      </p>
                    </div>
                    <span className="font-mono font-bold text-sky-700 dark:text-sky-400 tabular-nums shrink-0">
                      {att.percent}% (+{att.xpEarned} XP)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Edit Profile */}
          <form
            onSubmit={handleSaveSettings}
            className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Profil sozlamalari
            </h2>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Ism yoki taxallus
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Profil rangi
              </label>
              <div className="flex items-center gap-2">
                {AVATAR_COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setColorInput(col)}
                    style={{ backgroundColor: col }}
                    className={`h-8 w-8 rounded-lg ${
                      colorInput === col ? 'ring-2 ring-offset-2 ring-sky-500' : ''
                    }`}
                    aria-label="Profil rangini tanlash"
                  />
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showOnBoard}
                onChange={(e) => setShowOnBoard(e.target.checked)}
                className="rounded border-slate-300"
              />
              Umumiy reytingda ishtirok etish (shaxsiy email koʻrsatilmaydi)
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0A2540] dark:bg-sky-600 text-white text-xs font-semibold"
            >
              {saving ? 'Saqlanmoqda...' : 'Oʻzgarishlarni saqlash'}
            </button>
            {saveMsg && <p className="text-xs text-emerald-600 dark:text-emerald-400">{saveMsg}</p>}
          </form>

          {/* Favorites */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-amber-500" />
              Sevimli materiallar
            </h2>
            {favoriteQuizzes.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hali sevimlilar roʻyxati boʻsh. Test kartalaridagi belgini bosing.
              </p>
            ) : (
              <div className="space-y-2">
                {favoriteQuizzes.map((fq) => (
                  <button
                    key={fq.id}
                    type="button"
                    onClick={() => onStartQuiz(fq)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-400 text-xs"
                  >
                    <p className="font-semibold text-slate-900 dark:text-white">{fq.title}</p>
                    <p className="text-slate-500 mt-0.5">{fq.category}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
