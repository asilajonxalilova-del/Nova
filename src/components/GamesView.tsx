import React from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Gamepad2,
  Maximize2,
  Play,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { HtmlGameItem } from '../types/nova';

interface GamesViewProps {
  games: HtmlGameItem[];
  activeGame: HtmlGameItem | null;
  standaloneMode: boolean;
  onPlayModal: (game: HtmlGameItem) => void;
  onPlayStandalone: (game: HtmlGameItem) => void;
  onClosePlayer: () => void;
  onGoToAdmin: () => void;
}

const PLAYZONE_HIGHLIGHTS = [
  'Penalti Champions 3D',
  'Neon Weaver',
  'Shahar haydovchisi',
  'Samarqand Yuguruvchisi',
  'Kosmik Mudofaa',
  '2048',
  'Tetris',
  'Xotira kartalari',
  'Ilon',
  'Mina maydoni',
  'Tez hisob',
  'Uchar qush',
];

export const GamesView: React.FC<GamesViewProps> = ({
  games,
  activeGame,
  standaloneMode,
  onPlayModal,
  onPlayStandalone,
  onClosePlayer,
  onGoToAdmin,
}) => {
  // Dedicated standalone game page inside the app
  if (activeGame && standaloneMode) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClosePlayer}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Oʻyinlarga qaytish
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                {activeGame.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeGame.category} · Izolyatsiya qilingan xavfsiz muhit
              </p>
            </div>
          </div>
        </div>

        <div className="w-full h-[78vh] min-h-[540px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 shadow-xl">
          <iframe
            src={activeGame.entryUrl}
            title={activeGame.title}
            sandbox="allow-scripts allow-pointer-lock"
            allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      </div>
    );
  }

  const featuredGame = games.find((g) => g.id === 'game_playzone') ?? games[0];
  const otherGames = featuredGame ? games.filter((g) => g.id !== featuredGame.id) : games;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
            INTERAKTIV HTML5 OʻYINLAR
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0A2540] dark:text-white">
            NOVA Oʻyinlar Markazi
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Har bir HTML5 oʻyin alohida xavfsiz iframe muhitida ishga tushiriladi va boshqa
            boʻlimlarga taʼsir koʻrsatmaydi.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToAdmin}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <ShieldCheck className="w-4 h-4 text-[#0284C7]" />
          Yangi HTML oʻyin qoʻshish (Admin)
        </button>
      </div>

      {games.length === 0 ? (
        <div className="p-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3 nova-surface">
          <Gamepad2 className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Hali oʻyinlar yuklanmagan
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Admin panel orqali shaxsiy index.html, CSS, JavaScript va rasm fayllaringizni yuklang.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured Playzone / Hero Game Banner */}
          {featuredGame && (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-[#0A2540] via-[#0F345C] to-[#0369A1] text-white overflow-hidden shadow-lg">
              <div className="grid lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                      <Sparkles className="w-4 h-4" />
                      <span>TAVSIYA ETILGAN TOʻPLAM · {featuredGame.category}</span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                      {featuredGame.title}
                    </h2>
                    <p className="text-sm text-sky-100/90 leading-relaxed max-w-xl">
                      {featuredGame.description}
                    </p>
                  </div>

                  {featuredGame.id === 'game_playzone' && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-sky-200">
                        Ichidagi mashhur oʻyinlar:
                      </p>
                      <p className="text-xs text-sky-100/85 leading-relaxed">
                        {PLAYZONE_HIGHLIGHTS.join(' · ')} va boshqalar
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onPlayModal(featuredGame)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0A2540] hover:bg-sky-50 text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Saytda oʻynash
                    </button>
                    <button
                      type="button"
                      onClick={() => onPlayStandalone(featuredGame)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Maximize2 className="w-4 h-4" />
                      Alohida toʻliq sahifada ochish
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-[300px] bg-slate-950/40">
                  {featuredGame.coverUrl ? (
                    <img
                      src={featuredGame.coverUrl}
                      alt={featuredGame.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-90"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Gamepad2 className="w-16 h-16 text-sky-200/80" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0A2540]/70 via-transparent to-transparent hidden lg:block" />
                </div>
              </div>
            </div>
          )}

          {/* Remaining Games Grid */}
          {otherGames.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0A2540] dark:text-white">
                Qoʻshimcha HTML5 oʻyinlar
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {otherGames.map((game) => (
                  <div
                    key={game.id}
                    className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between nova-surface nova-card-hover group"
                  >
                    <div>
                      <div className="aspect-[16/10] w-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
                        {game.coverUrl ? (
                          <img
                            src={game.coverUrl}
                            alt={game.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0A2540] to-sky-700 text-white p-6">
                            <Gamepad2 className="w-10 h-10 mb-2 opacity-85" />
                            <span className="text-sm font-semibold text-center">{game.title}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-5 space-y-2">
                        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {game.category} · {game.playsCount} marta oʻynalgan
                        </p>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {game.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {game.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPlayModal(game)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Saytda oʻynash
                      </button>
                      <button
                        type="button"
                        onClick={() => onPlayStandalone(game)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        title="Alohida o'yin sahifasida ochish"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        Alohida sahifa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal iframe player */}
      {activeGame && !standaloneMode && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          onClick={onClosePlayer}
        >
          <div
            className="w-full max-w-6xl h-[88vh] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {activeGame.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeGame.category} · Xavfsiz alohida iframe muhiti
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPlayStandalone(activeGame)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Alohida sahifa
                </button>
                <button
                  type="button"
                  onClick={onClosePlayer}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="O'yinni yopish"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-950">
              <iframe
                src={activeGame.entryUrl}
                title={activeGame.title}
                sandbox="allow-scripts allow-pointer-lock"
                allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
