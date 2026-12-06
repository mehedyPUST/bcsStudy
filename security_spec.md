# Security Specification: BCS Prep Hub

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document across `users/{userId}` and all nine subcollections (`syllabusProgress`, `questionProgress`, `customQuestions`, `questionBank`, `modelTestResults`, `studyNotes`, `studyTasks`, `studySessions`, `dailyDigests` and its `items`) belongs strictly to `userId` (`== request.auth.uid`). No cross-user read, list, create, update, or delete is allowed.
2. **Master Gate Parent Integrity**: Subcollection `create` operations require the parent `/users/{userId}` profile document to exist (`exists(...)`), preventing orphaned subcollection writes.
3. **Verified Email Requirement**: All mutating operations (`create`, `update`, `delete`) require `request.auth != null && request.auth.token.email_verified == true`.
4. **Temporal Integrity & Immortality**: `createdAt` and `updatedAt` fields must equal `request.time` on creation; `createdAt`, `uid`/`userId`, and identifier fields remain immutable across updates.
5. **Strict Key & Size Enforcement**: Every create enforces `keys().hasAll(...) && keys().hasOnly(...)`; every update uses `affectedKeys().hasOnly(...)` combined with `isValid[Entity](incoming())`. Every string and array is bounded by explicit `.size()` checks.
6. **Secure List Queries**: `allow list` rules explicitly verify `request.auth.uid == userId && resource.data.userId == request.auth.uid` without `get()` or `exists()` calls inside `list`.
7. **Admin-Gated Onboarding & Gmail-Only Sign-Up**: Only `@gmail.com` addresses matching `^[a-z0-9][a-z0-9.+_-]{0,63}@gmail\.com$` may submit `/signupRequests/{requestId}` with `status == 'pending'`. Only verified administrators (`mehedy.pust@gmail.com` or `mehedy.wzpdcl@gmail.com` with `email_verified == true`) can list, approve, decline, or delete requests and manage `/approvedUsers/{emailId}`. Unapproved Google accounts are blocked from creating or accessing `/users/{userId}`.
8. **Once-a-Day Daily Digest Atomicity**: `/dailyDigests/{dateKey}` enforces `YYYY-MM-DD` key formatting, authorized-user-only access, immutable single-create-per-day semantics for standard users (`allow update, delete: if isAdmin()`), and `exists`/`existsAfter` parent guarantees on `/dailyDigests/{dateKey}/items/{itemId}` with strict `https?://` URL validation.
9. **Question Read & Trash Flag Integrity**: Optional boolean flags `isRead`, `trashed`, and `purged` on `/users/{userId}/questionProgress/{questionId}` are strictly type-checked (`is bool`) and permitted only in `keys().hasOnly(...)` / `affectedKeys().hasOnly(...)`.
10. **Personal Date-Based Daily Digest Archive**: `/users/{userId}/dailyDigests/{digestId}` and its `items/{itemId}` subcollection enforce owner-only isolation, `parentUserExists(userId)` on digest creation, `exists`/`existsAfter` parent digest integrity on item creation, strict `dateKey` (`YYYY-MM-DD`) and `focusArea` enum checks, and `https?://` source URL validation.
11. **Subject Blog Progress Integrity**: `/users/{userId}/blogProgress/{postId}` enforces owner-only isolation, `isValidId(postId)`, `isRead`/`bookmarked` boolean type guards, `parentUserExists(userId)`, and server-timestamp enforcement (`updatedAt == request.time`).
12. **Recent Quiz Progress Bounds**: `/users/{userId}/recentQuizProgress/{quizId}` enforces composite `YYYY-MM-DD__focusArea` key validation, strict `focusArea` enum checks, bounded string arrays (`<= 30` entries), and immutable date/focus metadata across updates.
13. **Miscellaneous Info Custom Cards**: `/users/{userId}/miscInfo/{entryId}` enforces owner-only isolation (`isVerifiedOwner(userId)`), `parentUserExists(userId)` on create, strict `categoryId` enum checks, bounded string/array limits (`facts` 1..20 with label/value/optional recallHighlight checks, `extraPoints` <= 10, `keywords` <= 20), and server-timestamped creation/updates.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-User Profile Read (`GET /users/otherUid`)**: Authenticated user attempts to read another user's profile -> `PERMISSION_DENIED`.
2. **Identity Spoofing on Create (`POST /users/{uid}/studyNotes/note1` with `userId: "otherUid"`)**: Authenticated user sets `userId` to someone else -> `PERMISSION_DENIED`.
3. **Shadow Field Injection (`POST /users/{uid}` with `isAdmin: true`)**: Attacker injects an undeclared field -> `PERMISSION_DENIED` (`hasOnly` rejection).
4. **Unverified Email Write**: Authenticated token with `email_verified: false` attempts write -> `PERMISSION_DENIED`.
5. **Client Timestamp Forgery**: Payload supplies a past/future `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
6. **Immutable `createdAt` Tampering on Update**: Update payload modifies `createdAt` or `userId` -> `PERMISSION_DENIED`.
7. **ID Poisoning (`topicId` > 128 chars or containing `../$`)**: Document ID fails `isValidId()` regex -> `PERMISSION_DENIED`.
8. **Payload Size Exhaustion**: `studyNotes.content` exceeds 4000 chars or `displayName` exceeds 100 chars -> `PERMISSION_DENIED`.
9. **Array Poisoning on `customQuestions.options`**: `options` has 3 or 5 items, or an element is a number instead of string -> `PERMISSION_DENIED`.
10. **Invalid Enum Status on `syllabusProgress`**: `status: "hacked_status"` -> `PERMISSION_DENIED`.
11. **Out-of-Bounds Numeric Values**: `dailyGoalMinutes: 5000` or `correctIndex: 9` -> `PERMISSION_DENIED`.
12. **Blanket List Query on Another User's Subcollection**: `LIST /users/otherUid/studyNotes` -> `PERMISSION_DENIED`.
13. **Non-Gmail Sign-Up Request (`email: "user@yahoo.com"`)**: Rejected by `isValidGmail()` regex on `/signupRequests/{requestId}` -> `PERMISSION_DENIED`.
14. **Self-Approval Escalation (`POST /signupRequests/{id}` with `status: "approved"` or `POST /approvedUsers/{id}`)**: Non-admin user attempts self-approval -> `PERMISSION_DENIED`.
15. **Unapproved Google Account Workspace Access (`POST /users/{uid}`)**: Verified Gmail account not present in `/approvedUsers` attempts to create profile -> `PERMISSION_DENIED`.
16. **Unsafe URL Scheme or Non-Admin Overwrite on Daily Digest (`POST /dailyDigests/2026-12-03/items/i1` with `sourceUrl: "javascript:alert(1)"`)**: Rejected by `sourceUrl.matches('^https?://.*')` and `allow update: if isAdmin()` -> `PERMISSION_DENIED`.
17. **Invalid Category Enum or Empty Facts Injection (`POST /users/{uid}/miscInfo/entry1` with `facts: []` or `categoryId: "hacked"`)**: Rejected by `isValidMiscInfoEntry()` -> `PERMISSION_DENIED`.
