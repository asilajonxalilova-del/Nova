import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_BOOKS,
  INITIAL_DAILY_QUESTIONS,
  INITIAL_GAMES,
  INITIAL_HISTORY_FACTS,
  INITIAL_QUIZZES,
} from '../data/seedContent';
import {
  DailyQuestionItem,
  HistoryBookItem,
  HistoryFactItem,
  HtmlGameItem,
  QuizItem,
  QuizQuestion,
  SubjectId,
  TestAttemptRecord,
  UserPrivateProfile,
  UserPublicProfile,
} from '../types/nova';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export async function fetchPublishedQuizzes(): Promise<QuizItem[]> {
  try {
    const q = query(
      collection(db, 'quizzes'),
      where('isPublished', '==', true),
      limit(200)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return INITIAL_QUIZZES;
    }
    const items: QuizItem[] = [];
    for (const d of snap.docs) {
      const data = d.data();
      items.push({
        id: d.id,
        title: data.title,
        subject: data.subject,
        category: data.category,
        level: data.level,
        description: data.description,
        durationMinutes: data.durationMinutes,
        questionCount: data.questionCount,
        isSample: Boolean(data.isSample),
        isPublished: Boolean(data.isPublished),
      });
    }
    const remoteIds = new Set(items.map((item) => item.id));
    const missingSeeds = INITIAL_QUIZZES.filter((item) => !remoteIds.has(item.id));
    return [...items, ...missingSeeds];
  } catch {
    return INITIAL_QUIZZES;
  }
}

export async function fetchQuizQuestions(quizId: string): Promise<QuizQuestion[]> {
  const localQuiz = INITIAL_QUIZZES.find((q) => q.id === quizId);
  try {
    const q = query(
      collection(db, 'quizzes', quizId, 'questions'),
      where('isPublished', '==', true),
      orderBy('order', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return localQuiz?.questions ?? [];
    }
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        quizId,
        prompt: data.prompt,
        passage: data.passage || '',
        options: data.options || [],
        correctIndex: data.correctIndex ?? 0,
        explanation: data.explanation || '',
        topic: data.topic || '',
        order: data.order ?? 1,
        isPublished: Boolean(data.isPublished),
      };
    });
  } catch {
    return localQuiz?.questions ?? [];
  }
}

export async function fetchDailyQuestions(): Promise<DailyQuestionItem[]> {
  try {
    const q = query(
      collection(db, 'dailyQuestions'),
      where('isPublished', '==', true),
      limit(10)
    );
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_DAILY_QUESTIONS;
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<DailyQuestionItem, 'id'>),
    }));
  } catch {
    return INITIAL_DAILY_QUESTIONS;
  }
}

export async function fetchBooks(): Promise<HistoryBookItem[]> {
  try {
    const q = query(
      collection(db, 'books'),
      where('isPublished', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_BOOKS;
    const remoteMap = new Map<string, HistoryBookItem>();
    const customRemote: HistoryBookItem[] = [];
    for (const d of snap.docs) {
      const data = d.data() as Omit<HistoryBookItem, 'id'>;
      const seedMatch = INITIAL_BOOKS.find((b) => b.id === d.id);
      const merged: HistoryBookItem = {
        id: d.id,
        ...data,
        pdfUrl: data.pdfUrl || seedMatch?.pdfUrl || '',
        pagesCount: data.pdfUrl ? data.pagesCount : seedMatch?.pagesCount ?? data.pagesCount,
        sampleChapters: data.sampleChapters ?? seedMatch?.sampleChapters,
      };
      if (seedMatch) {
        remoteMap.set(d.id, merged);
      } else {
        customRemote.push(merged);
      }
    }
    const orderedSeeds = INITIAL_BOOKS.map((seed) => remoteMap.get(seed.id) ?? seed);
    return [...orderedSeeds, ...customRemote];
  } catch {
    return INITIAL_BOOKS;
  }
}

export async function fetchHistoryFacts(): Promise<HistoryFactItem[]> {
  try {
    const q = query(
      collection(db, 'historyFacts'),
      where('isPublished', '==', true),
      limit(60)
    );
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_HISTORY_FACTS;
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<HistoryFactItem, 'id'>),
    }));
  } catch {
    return INITIAL_HISTORY_FACTS;
  }
}

export async function fetchGames(): Promise<HtmlGameItem[]> {
  try {
    const q = query(
      collection(db, 'games'),
      where('isPublished', '==', true),
      limit(40)
    );
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_GAMES;
    const remote = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<HtmlGameItem, 'id'>),
    }));
    const remoteIds = new Set(remote.map((g) => g.id));
    const missingSeeds = INITIAL_GAMES.filter((g) => !remoteIds.has(g.id));
    return [...missingSeeds, ...remote];
  } catch {
    return INITIAL_GAMES;
  }
}

export async function fetchLeaderboard(): Promise<UserPublicProfile[]> {
  try {
    const q = query(
      collection(db, 'usersPublic'),
      where('showOnLeaderboard', '==', true),
      orderBy('xp', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserPublicProfile);
  } catch {
    return [];
  }
}

export async function syncUserOnLogin(
  uid: string,
  displayName: string,
  email: string
): Promise<{ publicProfile: UserPublicProfile; privateProfile: UserPrivateProfile }> {
  const pubRef = doc(db, 'usersPublic', uid);
  const privRef = doc(db, 'usersPrivate', uid);

  let publicProfile: UserPublicProfile;
  let privateProfile: UserPrivateProfile;

  try {
    const [pubSnap, privSnap] = await Promise.all([getDoc(pubRef), getDoc(privRef)]);
    if (pubSnap.exists()) {
      publicProfile = pubSnap.data() as UserPublicProfile;
    } else {
      publicProfile = {
        userId: uid,
        displayName: displayName.slice(0, 80) || "NOVA O'quvchisi",
        avatarColor: '#0284c7',
        xp: 0,
        level: 1,
        streakDays: 1,
        lastActiveDate: new Date().toISOString().slice(0, 10),
        testsCompleted: 0,
        totalQuestions: 0,
        totalCorrect: 0,
        bestScorePercent: 0,
        showOnLeaderboard: true,
        badges: ['Ilk qadam'],
      };
      await setDoc(pubRef, {
        ...publicProfile,
        updatedAt: serverTimestamp(),
      });
    }

    if (privSnap.exists()) {
      privateProfile = privSnap.data() as UserPrivateProfile;
    } else {
      privateProfile = {
        userId: uid,
        email: email.slice(0, 150),
        favorites: [],
        recentIds: [],
        masteredTopics: [],
        dailyTasksDone: [],
        dailyTaskDate: new Date().toISOString().slice(0, 10),
      };
      await setDoc(privRef, {
        ...privateProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return { publicProfile, privateProfile };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `usersPublic/${uid}`);
  }
}

export async function updateUserPublicProfile(
  uid: string,
  profile: UserPublicProfile
): Promise<void> {
  const ref = doc(db, 'usersPublic', uid);
  try {
    await updateDoc(ref, {
      displayName: profile.displayName.slice(0, 80),
      avatarColor: profile.avatarColor,
      xp: Math.max(0, Math.round(profile.xp)),
      level: Math.max(1, Math.round(profile.level)),
      streakDays: Math.max(0, Math.round(profile.streakDays)),
      lastActiveDate: profile.lastActiveDate,
      testsCompleted: Math.max(0, Math.round(profile.testsCompleted)),
      totalQuestions: Math.max(0, Math.round(profile.totalQuestions)),
      totalCorrect: Math.max(0, Math.round(profile.totalCorrect)),
      bestScorePercent: Math.min(100, Math.max(0, Math.round(profile.bestScorePercent))),
      showOnLeaderboard: Boolean(profile.showOnLeaderboard),
      badges: profile.badges.slice(0, 20),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `usersPublic/${uid}`);
  }
}

export async function updateUserPrivatePreferences(
  uid: string,
  priv: UserPrivateProfile
): Promise<void> {
  const ref = doc(db, 'usersPrivate', uid);
  try {
    await updateDoc(ref, {
      favorites: priv.favorites.slice(0, 50),
      recentIds: priv.recentIds.slice(0, 30),
      masteredTopics: priv.masteredTopics.slice(0, 50),
      dailyTasksDone: priv.dailyTasksDone.slice(0, 20),
      dailyTaskDate: priv.dailyTaskDate,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `usersPrivate/${uid}`);
  }
}

export async function saveTestAttempt(
  uid: string,
  attempt: Omit<TestAttemptRecord, 'id' | 'userId' | 'completedAtMs'>
): Promise<string> {
  const id = `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const ref = doc(db, 'testAttempts', id);
  try {
    await setDoc(ref, {
      userId: uid,
      quizId: attempt.quizId,
      quizTitle: attempt.quizTitle.slice(0, 160),
      subject: attempt.subject,
      score: Math.round(attempt.score),
      total: Math.round(attempt.total),
      percent: Math.round(attempt.percent),
      xpEarned: Math.round(attempt.xpEarned),
      durationSeconds: Math.round(attempt.durationSeconds),
      completedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `testAttempts/${id}`);
  }
}

export async function fetchUserAttempts(uid: string): Promise<TestAttemptRecord[]> {
  try {
    const q = query(
      collection(db, 'testAttempts'),
      where('userId', '==', uid),
      orderBy('completedAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: data.userId,
        quizId: data.quizId,
        quizTitle: data.quizTitle,
        subject: data.subject as SubjectId,
        score: data.score,
        total: data.total,
        percent: data.percent,
        xpEarned: data.xpEarned,
        durationSeconds: data.durationSeconds,
        completedAtMs: data.completedAt?.toMillis?.() ?? Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'testAttempts');
  }
}

export async function recordChessStat(
  uid: string,
  mode: 'local_2p' | 'online_room',
  winner: 'oq' | 'qora' | 'durang',
  reason: string,
  movesCount: number
): Promise<void> {
  const id = `chs_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'chessStats', id), {
      mode,
      winner,
      reason: reason.slice(0, 80),
      movesCount,
      userId: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `chessStats/${id}`);
  }
}

// --- Admin Firestore Operations ---
export async function adminSeedAllContent(adminUid: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const dq of INITIAL_DAILY_QUESTIONS) {
      batch.set(doc(db, 'dailyQuestions', dq.id), {
        subject: dq.subject,
        prompt: dq.prompt,
        options: dq.options,
        correctIndex: dq.correctIndex,
        explanation: dq.explanation,
        dateLabel: dq.dateLabel,
        isPublished: true,
        updatedAt: serverTimestamp(),
      });
    }
    for (const book of INITIAL_BOOKS) {
      batch.set(doc(db, 'books', book.id), {
        title: book.title,
        author: book.author,
        gradeOrLevel: book.gradeOrLevel,
        category: book.category,
        description: book.description,
        coverUrl: book.coverUrl,
        pdfUrl: book.pdfUrl,
        pagesCount: book.pagesCount,
        isPublished: true,
        createdAt: serverTimestamp(),
      });
    }
    for (const fact of INITIAL_HISTORY_FACTS) {
      batch.set(doc(db, 'historyFacts', fact.id), {
        kind: fact.kind,
        title: fact.title,
        period: fact.period,
        summary: fact.summary,
        region: fact.region,
        isPublished: true,
        createdAt: serverTimestamp(),
      });
    }
    for (const game of INITIAL_GAMES) {
      batch.set(doc(db, 'games', game.id), {
        title: game.title,
        description: game.description,
        category: game.category,
        coverUrl: game.coverUrl,
        entryUrl: game.entryUrl,
        playsCount: game.playsCount,
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const quiz of INITIAL_QUIZZES) {
      batch.set(doc(db, 'quizzes', quiz.id), {
        title: quiz.title,
        subject: quiz.subject,
        category: quiz.category,
        level: quiz.level,
        description: quiz.description,
        durationMinutes: quiz.durationMinutes,
        questionCount: quiz.questions?.length ?? quiz.questionCount,
        isSample: quiz.isSample,
        isPublished: true,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();

    for (const quiz of INITIAL_QUIZZES) {
      if (!quiz.questions?.length) continue;
      const qBatch = writeBatch(db);
      for (const question of quiz.questions) {
        qBatch.set(doc(db, 'quizzes', quiz.id, 'questions', question.id), {
          quizId: quiz.id,
          prompt: question.prompt,
          passage: question.passage || '',
          options: question.options,
          correctIndex: question.correctIndex,
          explanation: question.explanation,
          topic: question.topic,
          order: question.order,
          isPublished: true,
          createdAt: serverTimestamp(),
        });
      }
      await qBatch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'adminSeedAllContent');
  }
}

export async function adminCreateQuiz(
  adminUid: string,
  quiz: Omit<QuizItem, 'id' | 'questions'>
): Promise<string> {
  const id = `quiz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'quizzes', id), {
      title: quiz.title.slice(0, 160),
      subject: quiz.subject,
      category: quiz.category.slice(0, 80),
      level: quiz.level.slice(0, 40),
      description: quiz.description.slice(0, 500),
      durationMinutes: Math.max(1, Math.round(quiz.durationMinutes)),
      questionCount: Math.max(0, Math.round(quiz.questionCount)),
      isSample: quiz.isSample,
      isPublished: quiz.isPublished,
      createdBy: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `quizzes/${id}`);
  }
}

export async function adminAddQuestionToQuiz(
  quizId: string,
  question: Omit<QuizQuestion, 'id' | 'quizId'>
): Promise<string> {
  const id = `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'quizzes', quizId, 'questions', id), {
      quizId,
      prompt: question.prompt.slice(0, 1500),
      passage: (question.passage || '').slice(0, 4000),
      options: question.options.slice(0, 6),
      correctIndex: question.correctIndex,
      explanation: question.explanation.slice(0, 1500),
      topic: question.topic.slice(0, 80),
      order: question.order,
      isPublished: true,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `quizzes/${quizId}/questions/${id}`);
  }
}

export async function adminUpdateDailyQuestion(dq: DailyQuestionItem): Promise<void> {
  try {
    await setDoc(doc(db, 'dailyQuestions', dq.id), {
      subject: dq.subject,
      prompt: dq.prompt.slice(0, 1000),
      options: dq.options.slice(0, 6),
      correctIndex: dq.correctIndex,
      explanation: dq.explanation.slice(0, 1200),
      dateLabel: dq.dateLabel.slice(0, 30),
      isPublished: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `dailyQuestions/${dq.id}`);
  }
}

export async function adminCreateBook(book: Omit<HistoryBookItem, 'id'>): Promise<string> {
  const id = `book_${Date.now()}`;
  try {
    await setDoc(doc(db, 'books', id), {
      title: book.title.slice(0, 160),
      author: book.author.slice(0, 120),
      gradeOrLevel: book.gradeOrLevel.slice(0, 60),
      category: book.category.slice(0, 60),
      description: book.description.slice(0, 600),
      coverUrl: book.coverUrl.slice(0, 500),
      pdfUrl: book.pdfUrl.slice(0, 500),
      pagesCount: Math.max(1, Math.round(book.pagesCount)),
      isPublished: true,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `books/${id}`);
  }
}

export async function adminCreateHistoryFact(fact: Omit<HistoryFactItem, 'id'>): Promise<string> {
  const id = `fact_${Date.now()}`;
  try {
    await setDoc(doc(db, 'historyFacts', id), {
      kind: fact.kind,
      title: fact.title.slice(0, 160),
      period: fact.period.slice(0, 80),
      summary: fact.summary.slice(0, 1500),
      region: fact.region.slice(0, 80),
      isPublished: true,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `historyFacts/${id}`);
  }
}

export async function adminSaveGame(game: Omit<HtmlGameItem, 'id'> & { id?: string }): Promise<string> {
  const id = game.id || `game_${Date.now()}`;
  try {
    const ref = doc(db, 'games', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        title: game.title.slice(0, 120),
        description: game.description.slice(0, 600),
        category: game.category.slice(0, 60),
        coverUrl: game.coverUrl.slice(0, 500),
        entryUrl: game.entryUrl.slice(0, 500),
        playsCount: game.playsCount,
        isPublished: game.isPublished,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        title: game.title.slice(0, 120),
        description: game.description.slice(0, 600),
        category: game.category.slice(0, 60),
        coverUrl: game.coverUrl.slice(0, 500),
        entryUrl: game.entryUrl.slice(0, 500),
        playsCount: 0,
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `games/${id}`);
  }
}

export async function adminDeleteGame(gameId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'games', gameId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `games/${gameId}`);
  }
}

export async function adminFetchAllUsers(): Promise<UserPublicProfile[]> {
  try {
    const q = query(collection(db, 'usersPublic'), orderBy('xp', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserPublicProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'usersPublic');
  }
}

export interface ChessStatRecord {
  id: string;
  mode: 'local_2p' | 'online_room';
  winner: 'oq' | 'qora' | 'durang';
  reason: string;
  movesCount: number;
  userId: string;
  createdAtMs: number;
}

export async function adminFetchChessStats(): Promise<ChessStatRecord[]> {
  try {
    const q = query(collection(db, 'chessStats'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        mode: data.mode,
        winner: data.winner,
        reason: data.reason,
        movesCount: data.movesCount ?? 0,
        userId: data.userId,
        createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'chessStats');
  }
}

