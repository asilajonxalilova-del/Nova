# NOVA Firestore Security Specification

## 1. Data Invariants
1. Public profile records (`usersPublic/{userId}`) must never contain PII (`email`, phone, address). Private PII lives exclusively in `usersPrivate/{userId}` and is readable/writable only by the owning UID or verified Admin.
2. Only verified Admins (`asilajonxalilova@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`) may create, update, or delete learning content (`quizzes`, `questions`, `dailyQuestions`, `books`, `historyFacts`, `games`) or admin records.
3. Users can never self-assign admin status or mutate another user's `usersPublic`, `usersPrivate`, `testAttempts`, or `chessStats`.
4. All `create` and `update` writes validate strict key allowlists (`hasAll` + `hasOnly` / `affectedKeys().hasOnly`), explicit type and string length bounds, and server-verified timestamps (`request.time`).
5. Subcollection `quizzes/{quizId}/questions/{questionId}` enforces parent existence (`exists`) on creation and parent publication state (`get`) on reads.
6. Every `allow list` rule evaluates `resource.data` directly (`isPublished == true`, `showOnLeaderboard == true`, or `userId == request.auth.uid`) rather than delegating filtering to the client.

## 2. Adversarial Payloads Tested ("Dirty Dozen")
1. Unverified email admin spoof (`email: 'asilajonxalilova@gmail.com'`, `email_verified: false`) attempting `quizzes` create -> DENIED.
2. Non-admin authenticated user creating a document in `/admins/{uid}` -> DENIED.
3. User creating `usersPublic/{otherUid}` with mismatched `userId` -> DENIED.
4. User updating `usersPublic/{ownUid}` with shadow field `isAdmin: true` -> DENIED.
5. User reading `usersPrivate/{otherUid}` containing PII `email` -> DENIED.
6. User creating `testAttempts/{id}` with forged `userId: otherUid` -> DENIED.
7. User creating `testAttempts/{id}` with forged backdated `completedAt` (`!= request.time`) -> DENIED.
8. User injecting a 2KB oversized document ID (`isValidId` fail) -> DENIED.
9. User updating `usersPublic/{ownUid}` with negative `xp: -500` or string `xp` -> DENIED.
10. Unauthenticated client querying `testAttempts` without owner match -> DENIED.
11. Unauthenticated client reading unpublished quiz (`isPublished: false`) -> DENIED.
12. Creating a question under a non-existent `quizId` parent -> DENIED.
