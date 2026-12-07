import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Crown, Globe, RotateCcw, Users, Volume2, VolumeX } from 'lucide-react';
import {
  ChessState,
  Coord,
  createInitialChessState,
  executeChessMove,
  findKing,
  getLegalMovesForSquare,
  PIECE_NAME_UZ,
  PieceType,
} from '../utils/chessEngine';
import { ChessPieceSvg } from './ChessPieceSvg';

interface ChessViewProps {
  onMatchFinished: (
    mode: 'local_2p' | 'online_room',
    winner: 'oq' | 'qora' | 'durang',
    reason: string,
    movesCount: number
  ) => void;
}

function playChessTone(type: 'move' | 'capture' | 'check') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.value = type === 'check' ? 620 : type === 'capture' ? 320 : 440;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch {
    // Ignore audio errors if blocked
  }
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export const ChessView: React.FC<ChessViewProps> = ({ onMatchFinished }) => {
  const [game, setGame] = useState<ChessState>(() => createInitialChessState());
  const [selected, setSelected] = useState<Coord | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Coord; to: Coord } | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const [recordedMatch, setRecordedMatch] = useState(false);

  // Online Room Architecture
  const [mode, setMode] = useState<'local_2p' | 'online_room'>('local_2p');
  const [roomCode, setRoomCode] = useState('');
  const [joinInput, setJoinInput] = useState('');
  const [onlineRole, setOnlineRole] = useState<'w' | 'b' | null>(null);
  const [roomError, setRoomError] = useState('');

  const legalMoves = useMemo(() => {
    if (!selected) return [];
    return getLegalMovesForSquare(game, selected);
  }, [game, selected]);

  const checkKingCoord = useMemo(() => {
    if (game.status === 'check' || game.status === 'checkmate') {
      return findKing(game.board, game.turn);
    }
    return null;
  }, [game]);

  const lastMove = game.history[game.history.length - 1] ?? null;

  useEffect(() => {
    if (
      (game.status === 'checkmate' || game.status === 'stalemate' || game.status === 'draw') &&
      !recordedMatch
    ) {
      setRecordedMatch(true);
      const winnerUz: 'oq' | 'qora' | 'durang' =
        game.winner === 'w' ? 'oq' : game.winner === 'b' ? 'qora' : 'durang';
      const reasonUz =
        game.status === 'checkmate'
          ? 'Mot'
          : game.status === 'stalemate'
            ? 'Pat'
            : 'Durang';
      onMatchFinished(mode, winnerUz, reasonUz, game.history.length);
    }
  }, [game.status, game.winner, game.history.length, mode, recordedMatch, onMatchFinished]);

  // Poll online room state when in online_room mode
  useEffect(() => {
    if (mode !== 'online_room' || !roomCode) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/chess/rooms/${encodeURIComponent(roomCode)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data?.fenState && Array.isArray(data.fenState.history)) {
          if (data.fenState.history.length > game.history.length) {
            setGame(data.fenState as ChessState);
            setSelected(null);
          }
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [mode, roomCode, game.history.length]);

  const syncOnlineRoom = async (nextState: ChessState) => {
    if (mode !== 'online_room' || !roomCode) return;
    try {
      await fetch(`/api/chess/rooms/${encodeURIComponent(roomCode)}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fenState: nextState,
          moves: nextState.history.map((m) => m.notation),
          turn: nextState.turn,
        }),
      });
    } catch {
      // ignore
    }
  };

  const commitMove = (from: Coord, to: Coord, promo: PieceType = 'q') => {
    const next = executeChessMove(game, from, to, promo);
    if (!next) return;
    const latestMove = next.history[next.history.length - 1];
    if (soundOn) {
      if (next.status === 'check' || next.status === 'checkmate') playChessTone('check');
      else if (latestMove?.captured) playChessTone('capture');
      else playChessTone('move');
    }
    setGame(next);
    setSelected(null);
    setPendingPromotion(null);
    syncOnlineRoom(next);
  };

  const handleSquareClick = (r: number, c: number) => {
    if (game.status === 'checkmate' || game.status === 'stalemate' || game.status === 'draw') {
      return;
    }
    if (mode === 'online_room' && onlineRole && game.turn !== onlineRole) {
      return;
    }

    const clickedPiece = game.board[r][c];
    const targetMove = legalMoves.find((m) => m.to.r === r && m.to.c === c);

    if (selected && targetMove) {
      if (targetMove.needsPromotion) {
        setPendingPromotion({ from: selected, to: { r, c } });
        return;
      }
      commitMove(selected, { r, c });
      return;
    }

    if (clickedPiece && clickedPiece.color === game.turn) {
      if (selected && selected.r === r && selected.c === c) {
        setSelected(null);
      } else {
        setSelected({ r, c });
      }
    } else {
      setSelected(null);
    }
  };

  const handleRestart = () => {
    const fresh = createInitialChessState();
    setGame(fresh);
    setSelected(null);
    setPendingPromotion(null);
    setRecordedMatch(false);
    if (mode === 'online_room' && roomCode) {
      syncOnlineRoom(fresh);
    }
  };

  const createOnlineRoom = async () => {
    setRoomError('');
    try {
      const fresh = createInitialChessState();
      const res = await fetch('/api/chess/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: 'Oq tomon', initialState: fresh }),
      });
      const data = await res.json();
      if (data.code) {
        setMode('online_room');
        setRoomCode(data.code);
        setOnlineRole('w');
        setFlipped(false);
        setGame(fresh);
        setRecordedMatch(false);
      }
    } catch {
      setRoomError("Onlayn xona yaratishda xatolik yuz berdi.");
    }
  };

  const joinOnlineRoom = async () => {
    if (!joinInput.trim()) return;
    setRoomError('');
    try {
      const code = joinInput.trim().toUpperCase();
      const res = await fetch(`/api/chess/rooms/${encodeURIComponent(code)}`);
      if (!res.ok) {
        setRoomError("Bunday xona kodi topilmadi.");
        return;
      }
      const data = await res.json();
      setMode('online_room');
      setRoomCode(code);
      setOnlineRole('b');
      setFlipped(true);
      if (data.fenState) setGame(data.fenState as ChessState);
      setRecordedMatch(false);
    } catch {
      setRoomError("Xonaga ulanishda xatolik yuz berdi.");
    }
  };

  const movePairs: { num: number; white: string; black?: string }[] = [];
  for (let i = 0; i < game.history.length; i += 2) {
    movePairs.push({
      num: Math.floor(i / 2) + 1,
      white: game.history[i].notation,
      black: game.history[i + 1]?.notation,
    });
  }

  const displayIndices = [0, 1, 2, 3, 4, 5, 6, 7];
  const rowOrder = flipped ? [...displayIndices].reverse() : displayIndices;
  const colOrder = flipped ? [...displayIndices].reverse() : displayIndices;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-[#0284C7] dark:text-sky-400">
            SHAXMAT AKADEMIYASI
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0A2540] dark:text-white">
            Klassik 8×8 Turnir Shaxmati
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Toʻliq FIDE qoidalari: qonuniy yurishlar, shax, mot, pat, rokirovka, en passant
            va piyodaning farzinga aylanishi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="h-10 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            title="Taxtani aylantirish"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            Aylantirish
          </button>
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            title={soundOn ? "Ovozni o'chirish" : 'Ovozni yoqish'}
            aria-label="Ovoz sozlamasi"
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A2540] dark:bg-sky-600 hover:bg-[#12365a] text-white text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Qayta boshlash
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('local_2p');
              setRoomCode('');
              setOnlineRole(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              mode === 'local_2p'
                ? 'bg-[#0A2540] dark:bg-sky-600 text-white'
                : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Bir qurilmada (2 kishi)
          </button>
          <button
            type="button"
            onClick={createOnlineRoom}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              mode === 'online_room'
                ? 'bg-[#0A2540] dark:bg-sky-600 text-white'
                : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Onlayn xona yaratish
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={joinInput}
            onChange={(e) => setJoinInput(e.target.value)}
            placeholder="Xona kodi (masalan: A1B2C3)"
            className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white uppercase font-mono"
          />
          <button
            type="button"
            onClick={joinOnlineRoom}
            className="h-9 px-3.5 rounded-xl bg-[#0284C7] hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
          >
            Ulanish
          </button>
        </div>
      </div>

      {roomCode && (
        <div className="p-3.5 rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/40 text-xs text-sky-900 dark:text-sky-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            Onlayn xona kodi: <strong className="font-mono text-sm">{roomCode}</strong> · Sizning tomoningiz:{' '}
            <strong>{onlineRole === 'w' ? 'Oq donalar' : 'Qora donalar'}</strong>
          </span>
          <span>Ikkinchi oʻyinchiga ushbu kodni yuboring.</span>
        </div>
      )}
      {roomError && <p className="text-xs text-red-600 dark:text-red-400">{roomError}</p>}

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Chess Board */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-4">
          {/* Top Status */}
          <div className="w-full max-w-[560px] flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface text-xs font-semibold">
            <div className="flex items-center gap-2.5">
              <span
                className={`h-3.5 w-3.5 rounded-full border ${
                  game.turn === 'w'
                    ? 'bg-white border-slate-400 shadow-xs'
                    : 'bg-[#363636] border-slate-900'
                }`}
              />
              <span className="text-slate-900 dark:text-white">
                Navbat: {game.turn === 'w' ? 'Oq donalar' : 'Qora donalar'}
              </span>
            </div>
            <div>
              {game.status === 'checkmate' && (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  MOT! {game.winner === 'w' ? 'Oqlar' : 'Qoralar'} gʻalaba qozondi
                </span>
              )}
              {game.status === 'stalemate' && (
                <span className="text-amber-600 dark:text-amber-400 font-bold">PAT! Durang</span>
              )}
              {game.status === 'draw' && (
                <span className="text-amber-600 dark:text-amber-400 font-bold">DURANG!</span>
              )}
              {game.status === 'check' && (
                <span className="text-red-600 dark:text-red-400 font-bold">SHAX!</span>
              )}
              {game.status === 'playing' && (
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  Yurish #{game.fullMoveNumber}
                </span>
              )}
            </div>
          </div>

          {/* Tournament Green & Cream 8x8 Board */}
          <div className="w-full max-w-[560px] aspect-square rounded-xl overflow-hidden border-[3px] border-[#4A5E35] dark:border-slate-700 shadow-xl grid grid-cols-8 grid-rows-8 select-none">
            {rowOrder.map((r, visualRowIdx) =>
              colOrder.map((c, visualColIdx) => {
                const piece = game.board[r][c];
                const isDark = (r + c) % 2 === 1;
                const isSel = selected?.r === r && selected?.c === c;
                const isLastMove =
                  (lastMove?.from.r === r && lastMove?.from.c === c) ||
                  (lastMove?.to.r === r && lastMove?.to.c === c);
                const legalTarget = legalMoves.find((m) => m.to.r === r && m.to.c === c);
                const isKingChecked = checkKingCoord?.r === r && checkKingCoord?.c === c;

                let squareBg = isDark ? 'bg-[#769656]' : 'bg-[#EEEED2]';
                if (isSel || isLastMove) {
                  squareBg = isDark ? 'bg-[#BACA44]' : 'bg-[#F5F682]';
                }
                if (isKingChecked) {
                  squareBg = 'bg-red-500/90';
                }

                const coordColor = isDark ? 'text-[#EEEED2]' : 'text-[#769656]';

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleSquareClick(r, c)}
                    aria-label={`${FILES[c]}${RANKS[r]} ${piece ? PIECE_NAME_UZ[piece.type] : ''}`}
                    className={`relative flex items-center justify-center transition-colors duration-100 ${squareBg}`}
                  >
                    {/* Left rank coordinates */}
                    {visualColIdx === 0 && (
                      <span
                        className={`absolute top-0.5 left-1 text-[10px] sm:text-[11px] font-bold leading-none ${
                          isKingChecked ? 'text-white' : coordColor
                        }`}
                      >
                        {RANKS[r]}
                      </span>
                    )}

                    {/* Bottom file coordinates */}
                    {visualRowIdx === 7 && (
                      <span
                        className={`absolute bottom-0.5 right-1 text-[10px] sm:text-[11px] font-bold leading-none ${
                          isKingChecked ? 'text-white' : coordColor
                        }`}
                      >
                        {FILES[c]}
                      </span>
                    )}

                    {/* Staunton Vector Chess Piece */}
                    {piece && (
                      <ChessPieceSvg
                        color={piece.color}
                        type={piece.type}
                        className="w-[84%] h-[84%] transition-transform duration-150"
                      />
                    )}

                    {/* Legal move indicator */}
                    {legalTarget && !piece && (
                      <span className="h-[28%] w-[28%] rounded-full bg-black/18 pointer-events-none" />
                    )}
                    {legalTarget && piece && (
                      <span className="absolute inset-[6%] rounded-full border-[4px] border-black/22 pointer-events-none" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Sidebar: Captured Pieces & Move History */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Olingan donalar
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Oq va Qora hisobi
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Oqlar olgan donalar
                </p>
                <div className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#769656]/15 dark:bg-slate-950 border border-[#769656]/25 dark:border-slate-800 flex flex-wrap items-center gap-1">
                  {game.capturedByWhite.length === 0 ? (
                    <span className="text-xs text-slate-400">Hali yoʻq</span>
                  ) : (
                    game.capturedByWhite.map((p, idx) => (
                      <ChessPieceSvg key={idx} color={p.color} type={p.type} className="w-6 h-6" />
                    ))
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Qoralar olgan donalar
                </p>
                <div className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#EEEED2]/60 dark:bg-slate-950 border border-[#769656]/25 dark:border-slate-800 flex flex-wrap items-center gap-1">
                  {game.capturedByBlack.length === 0 ? (
                    <span className="text-xs text-slate-400">Hali yoʻq</span>
                  ) : (
                    game.capturedByBlack.map((p, idx) => (
                      <ChessPieceSvg key={idx} color={p.color} type={p.type} className="w-6 h-6" />
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Move History */}
          <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 nova-surface space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#769656] dark:text-sky-400" />
                Yurishlar tarixi
              </h2>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {game.history.length} yurish
              </span>
            </div>

            <div className="max-h-72 overflow-y-auto border border-slate-100 dark:border-slate-800 rounded-xl p-3 bg-slate-50 dark:bg-slate-950">
              {movePairs.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">
                  Oʻyinni boshlash uchun oq donalardan birini tanlang.
                </p>
              ) : (
                <div className="space-y-1 text-xs font-mono tabular-nums">
                  {movePairs.map((pair) => (
                    <div
                      key={pair.num}
                      className="grid grid-cols-[36px_1fr_1fr] gap-2 py-1.5 border-b border-slate-200/60 dark:border-slate-800/60 last:border-0"
                    >
                      <span className="text-slate-400">{pair.num}.</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {pair.white}
                      </span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {pair.black || ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Pawn Promotion Modal */}
      {pendingPromotion && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Piyodani aylantirish
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Piyoda oxirgi qatorga yetib keldi. Qaysi donani tanlaysiz?
            </p>
            <div className="grid grid-cols-4 gap-2">
              {(['q', 'r', 'b', 'n'] as PieceType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => commitMove(pendingPromotion.from, pendingPromotion.to, type)}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#EEEED2]/50 dark:bg-slate-800 hover:border-[#769656] flex flex-col items-center gap-1.5 transition-colors"
                >
                  <ChessPieceSvg color={game.turn} type={type} className="w-10 h-10" />
                  <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                    {PIECE_NAME_UZ[type]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
