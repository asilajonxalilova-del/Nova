export type PieceColor = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface ChessPiece {
  color: PieceColor;
  type: PieceType;
}

export type BoardGrid = (ChessPiece | null)[][];

export interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}

export interface Coord {
  r: number;
  c: number;
}

export interface ChessMove {
  from: Coord;
  to: Coord;
  piece: ChessPiece;
  captured?: ChessPiece | null;
  promotion?: PieceType;
  isEnPassant?: boolean;
  isCastling?: 'K' | 'Q';
  notation: string;
}

export interface ChessState {
  board: BoardGrid;
  turn: PieceColor;
  castling: CastlingRights;
  enPassantTarget: Coord | null;
  halfMoveClock: number;
  fullMoveNumber: number;
  history: ChessMove[];
  capturedByWhite: ChessPiece[];
  capturedByBlack: ChessPiece[];
  status: 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw';
  winner: PieceColor | 'draw' | null;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export function createInitialChessState(): ChessState {
  const emptyRow = (): (ChessPiece | null)[] => Array(8).fill(null);
  const board: BoardGrid = Array.from({ length: 8 }, emptyRow);

  const backRank: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  for (let c = 0; c < 8; c++) {
    board[0][c] = { color: 'b', type: backRank[c] };
    board[1][c] = { color: 'b', type: 'p' };
    board[6][c] = { color: 'w', type: 'p' };
    board[7][c] = { color: 'w', type: backRank[c] };
  }

  return {
    board,
    turn: 'w',
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    history: [],
    capturedByWhite: [],
    capturedByBlack: [],
    status: 'playing',
    winner: null,
  };
}

function cloneBoard(board: BoardGrid): BoardGrid {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function inside(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function findKing(board: BoardGrid, color: PieceColor): Coord | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') {
        return { r, c };
      }
    }
  }
  return null;
}

export function isSquareAttacked(
  board: BoardGrid,
  targetR: number,
  targetC: number,
  byColor: PieceColor
): boolean {
  // Pawn attacks
  const pawnDir = byColor === 'w' ? 1 : -1; // white pawns attack upwards (r - 1), so check targetR + 1
  for (const dc of [-1, 1]) {
    const pr = targetR + pawnDir;
    const pc = targetC + dc;
    if (inside(pr, pc)) {
      const p = board[pr][pc];
      if (p && p.color === byColor && p.type === 'p') return true;
    }
  }

  // Knight attacks
  const knightOffsets = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const nr = targetR + dr;
    const nc = targetC + dc;
    if (inside(nr, nc)) {
      const p = board[nr][nc];
      if (p && p.color === byColor && p.type === 'n') return true;
    }
  }

  // King attacks
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const kr = targetR + dr;
      const kc = targetC + dc;
      if (inside(kr, kc)) {
        const p = board[kr][kc];
        if (p && p.color === byColor && p.type === 'k') return true;
      }
    }
  }

  // Orthogonal rays (rook / queen)
  const ortho = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of ortho) {
    let r = targetR + dr;
    let c = targetC + dc;
    while (inside(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Diagonal rays (bishop / queen)
  const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diag) {
    let r = targetR + dr;
    let c = targetC + dc;
    while (inside(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return false;
}

export function isInCheck(board: BoardGrid, color: PieceColor): boolean {
  const king = findKing(board, color);
  if (!king) return false;
  const opp: PieceColor = color === 'w' ? 'b' : 'w';
  return isSquareAttacked(board, king.r, king.c, opp);
}

interface PseudoMove {
  to: Coord;
  isEnPassant?: boolean;
  isCastling?: 'K' | 'Q';
  needsPromotion?: boolean;
}

function getPseudoMovesForPiece(state: ChessState, from: Coord): PseudoMove[] {
  const piece = state.board[from.r][from.c];
  if (!piece) return [];
  const moves: PseudoMove[] = [];
  const opp: PieceColor = piece.color === 'w' ? 'b' : 'w';

  if (piece.type === 'p') {
    const dir = piece.color === 'w' ? -1 : 1;
    const startRow = piece.color === 'w' ? 6 : 1;
    const promoRow = piece.color === 'w' ? 0 : 7;

    const r1 = from.r + dir;
    if (inside(r1, from.c) && !state.board[r1][from.c]) {
      moves.push({ to: { r: r1, c: from.c }, needsPromotion: r1 === promoRow });
      const r2 = from.r + 2 * dir;
      if (from.r === startRow && inside(r2, from.c) && !state.board[r2][from.c]) {
        moves.push({ to: { r: r2, c: from.c } });
      }
    }

    for (const dc of [-1, 1]) {
      const cr = from.r + dir;
      const cc = from.c + dc;
      if (!inside(cr, cc)) continue;
      const target = state.board[cr][cc];
      if (target && target.color === opp) {
        moves.push({ to: { r: cr, c: cc }, needsPromotion: cr === promoRow });
      } else if (
        state.enPassantTarget &&
        state.enPassantTarget.r === cr &&
        state.enPassantTarget.c === cc
      ) {
        moves.push({ to: { r: cr, c: cc }, isEnPassant: true });
      }
    }
    return moves;
  }

  if (piece.type === 'n') {
    const offsets = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of offsets) {
      const nr = from.r + dr;
      const nc = from.c + dc;
      if (!inside(nr, nc)) continue;
      const t = state.board[nr][nc];
      if (!t || t.color !== piece.color) moves.push({ to: { r: nr, c: nc } });
    }
    return moves;
  }

  if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
    const dirs: number[][] = [];
    if (piece.type === 'r' || piece.type === 'q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    if (piece.type === 'b' || piece.type === 'q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    for (const [dr, dc] of dirs) {
      let nr = from.r + dr;
      let nc = from.c + dc;
      while (inside(nr, nc)) {
        const t = state.board[nr][nc];
        if (!t) {
          moves.push({ to: { r: nr, c: nc } });
        } else {
          if (t.color !== piece.color) moves.push({ to: { r: nr, c: nc } });
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
    return moves;
  }

  if (piece.type === 'k') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = from.r + dr;
        const nc = from.c + dc;
        if (!inside(nr, nc)) continue;
        const t = state.board[nr][nc];
        if (!t || t.color !== piece.color) moves.push({ to: { r: nr, c: nc } });
      }
    }

    // Castling
    const homeRow = piece.color === 'w' ? 7 : 0;
    if (from.r === homeRow && from.c === 4 && !isInCheck(state.board, piece.color)) {
      const canK = piece.color === 'w' ? state.castling.wK : state.castling.bK;
      const canQ = piece.color === 'w' ? state.castling.wQ : state.castling.bQ;

      if (
        canK &&
        !state.board[homeRow][5] &&
        !state.board[homeRow][6] &&
        state.board[homeRow][7]?.type === 'r' &&
        state.board[homeRow][7]?.color === piece.color &&
        !isSquareAttacked(state.board, homeRow, 5, opp) &&
        !isSquareAttacked(state.board, homeRow, 6, opp)
      ) {
        moves.push({ to: { r: homeRow, c: 6 }, isCastling: 'K' });
      }

      if (
        canQ &&
        !state.board[homeRow][3] &&
        !state.board[homeRow][2] &&
        !state.board[homeRow][1] &&
        state.board[homeRow][0]?.type === 'r' &&
        state.board[homeRow][0]?.color === piece.color &&
        !isSquareAttacked(state.board, homeRow, 3, opp) &&
        !isSquareAttacked(state.board, homeRow, 2, opp)
      ) {
        moves.push({ to: { r: homeRow, c: 2 }, isCastling: 'Q' });
      }
    }
  }

  return moves;
}

function applyMoveOnBoard(
  board: BoardGrid,
  from: Coord,
  to: Coord,
  isEnPassant?: boolean,
  isCastling?: 'K' | 'Q',
  promotion?: PieceType
): { nextBoard: BoardGrid; captured: ChessPiece | null } {
  const nextBoard = cloneBoard(board);
  const moving = nextBoard[from.r][from.c]!;
  let captured = nextBoard[to.r][to.c];

  nextBoard[from.r][from.c] = null;
  if (isEnPassant) {
    const capRow = moving.color === 'w' ? to.r + 1 : to.r - 1;
    captured = nextBoard[capRow][to.c];
    nextBoard[capRow][to.c] = null;
  }

  if (isCastling === 'K') {
    nextBoard[to.r][5] = nextBoard[to.r][7];
    nextBoard[to.r][7] = null;
  } else if (isCastling === 'Q') {
    nextBoard[to.r][3] = nextBoard[to.r][0];
    nextBoard[to.r][0] = null;
  }

  nextBoard[to.r][to.c] = promotion
    ? { color: moving.color, type: promotion }
    : { ...moving };

  return { nextBoard, captured };
}

export function getLegalMovesForSquare(state: ChessState, from: Coord): PseudoMove[] {
  const piece = state.board[from.r][from.c];
  if (!piece || piece.color !== state.turn) return [];
  const pseudo = getPseudoMovesForPiece(state, from);
  return pseudo.filter((pm) => {
    const { nextBoard } = applyMoveOnBoard(
      state.board,
      from,
      pm.to,
      pm.isEnPassant,
      pm.isCastling,
      pm.needsPromotion ? 'q' : undefined
    );
    return !isInCheck(nextBoard, piece.color);
  });
}

function hasAnyLegalMoves(state: ChessState, color: PieceColor): boolean {
  const tempState = { ...state, turn: color };
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = tempState.board[r][c];
      if (p && p.color === color) {
        if (getLegalMovesForSquare(tempState, { r, c }).length > 0) {
          return true;
        }
      }
    }
  }
  return false;
}

function buildNotation(
  piece: ChessPiece,
  from: Coord,
  to: Coord,
  captured: ChessPiece | null,
  isCastling?: 'K' | 'Q',
  promotion?: PieceType,
  givesCheck?: boolean,
  givesMate?: boolean
): string {
  const suffix = givesMate ? '#' : givesCheck ? '+' : '';
  if (isCastling === 'K') return `O-O${suffix}`;
  if (isCastling === 'Q') return `O-O-O${suffix}`;
  const pieceLetter = piece.type === 'p' ? '' : piece.type.toUpperCase();
  const dest = `${FILES[to.c]}${RANKS[to.r]}`;
  const capMark = captured ? (piece.type === 'p' ? `${FILES[from.c]}x` : 'x') : '';
  const promoMark = promotion ? `=${promotion.toUpperCase()}` : '';
  return `${pieceLetter}${capMark}${dest}${promoMark}${suffix}`;
}

export function executeChessMove(
  state: ChessState,
  from: Coord,
  to: Coord,
  promotionType: PieceType = 'q'
): ChessState | null {
  if (state.status === 'checkmate' || state.status === 'stalemate' || state.status === 'draw') {
    return null;
  }
  const legal = getLegalMovesForSquare(state, from);
  const chosen = legal.find((m) => m.to.r === to.r && m.to.c === to.c);
  if (!chosen) return null;

  const moving = state.board[from.r][from.c]!;
  const promo = chosen.needsPromotion ? promotionType : undefined;
  const { nextBoard, captured } = applyMoveOnBoard(
    state.board,
    from,
    to,
    chosen.isEnPassant,
    chosen.isCastling,
    promo
  );

  // Update castling rights
  const castling = { ...state.castling };
  if (moving.type === 'k') {
    if (moving.color === 'w') {
      castling.wK = false;
      castling.wQ = false;
    } else {
      castling.bK = false;
      castling.bQ = false;
    }
  }
  if (moving.type === 'r') {
    if (from.r === 7 && from.c === 0) castling.wQ = false;
    if (from.r === 7 && from.c === 7) castling.wK = false;
    if (from.r === 0 && from.c === 0) castling.bQ = false;
    if (from.r === 0 && from.c === 7) castling.bK = false;
  }
  if (captured?.type === 'r') {
    if (to.r === 7 && to.c === 0) castling.wQ = false;
    if (to.r === 7 && to.c === 7) castling.wK = false;
    if (to.r === 0 && to.c === 0) castling.bQ = false;
    if (to.r === 0 && to.c === 7) castling.bK = false;
  }

  let enPassantTarget: Coord | null = null;
  if (moving.type === 'p' && Math.abs(to.r - from.r) === 2) {
    enPassantTarget = { r: (from.r + to.r) / 2, c: from.c };
  }

  const nextTurn: PieceColor = state.turn === 'w' ? 'b' : 'w';
  const nextHalfMove = moving.type === 'p' || captured ? 0 : state.halfMoveClock + 1;
  const nextFullMove = state.turn === 'b' ? state.fullMoveNumber + 1 : state.fullMoveNumber;

  const capturedByWhite = [...state.capturedByWhite];
  const capturedByBlack = [...state.capturedByBlack];
  if (captured) {
    if (moving.color === 'w') capturedByWhite.push(captured);
    else capturedByBlack.push(captured);
  }

  const intermediateState: ChessState = {
    board: nextBoard,
    turn: nextTurn,
    castling,
    enPassantTarget,
    halfMoveClock: nextHalfMove,
    fullMoveNumber: nextFullMove,
    history: state.history,
    capturedByWhite,
    capturedByBlack,
    status: 'playing',
    winner: null,
  };

  const oppInCheck = isInCheck(nextBoard, nextTurn);
  const oppHasMoves = hasAnyLegalMoves(intermediateState, nextTurn);

  let status: ChessState['status'] = 'playing';
  let winner: ChessState['winner'] = null;
  if (!oppHasMoves) {
    if (oppInCheck) {
      status = 'checkmate';
      winner = state.turn;
    } else {
      status = 'stalemate';
      winner = 'draw';
    }
  } else if (nextHalfMove >= 100) {
    status = 'draw';
    winner = 'draw';
  } else if (oppInCheck) {
    status = 'check';
  }

  const notation = buildNotation(
    moving,
    from,
    to,
    captured,
    chosen.isCastling,
    promo,
    oppInCheck,
    status === 'checkmate'
  );

  const moveRecord: ChessMove = {
    from,
    to,
    piece: moving,
    captured,
    promotion: promo,
    isEnPassant: chosen.isEnPassant,
    isCastling: chosen.isCastling,
    notation,
  };

  return {
    ...intermediateState,
    history: [...state.history, moveRecord],
    status,
    winner,
  };
}

export const PIECE_UNICODE: Record<PieceColor, Record<PieceType, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

export const PIECE_NAME_UZ: Record<PieceType, string> = {
  k: 'Shoh',
  q: 'Farzin',
  r: 'Ruh',
  b: 'Fil',
  n: 'Ot',
  p: 'Piyoda',
};
