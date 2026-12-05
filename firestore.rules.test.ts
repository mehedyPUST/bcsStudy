/**
 * Security Rule Verification Matrix for BCS Prep Hub
 * Documents the 12 adversarial payloads from security_spec.md and expected PERMISSION_DENIED outcomes.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedOutcome: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Cross-user profile read',
    targetPath: '/users/other_uid',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) requires request.auth.uid == userId',
  },
  {
    id: 2,
    name: 'Identity spoofing on subcollection create',
    targetPath: '/users/my_uid/studyNotes/note_1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidStudyNote enforces data.userId == request.auth.uid',
  },
  {
    id: 3,
    name: 'Shadow field injection (isAdmin)',
    targetPath: '/users/my_uid',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidUserProfile enforces keys().hasOnly([...])',
  },
  {
    id: 4,
    name: 'Unverified email mutation',
    targetPath: '/users/my_uid/studyTasks/task_1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isVerifiedOwner requires request.auth.token.email_verified == true',
  },
  {
    id: 5,
    name: 'Client timestamp forgery on create',
    targetPath: '/users/my_uid/studyNotes/note_1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 6,
    name: 'Immutable field tampering on update',
    targetPath: '/users/my_uid/studyNotes/note_1',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == existing().createdAt && affectedKeys().hasOnly([...])',
  },
  {
    id: 7,
    name: 'Document ID poisoning with invalid characters',
    targetPath: '/users/my_uid/syllabusProgress/bad$id..',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId enforces ^[a-zA-Z0-9_\\-]+$ and length <= 128',
  },
  {
    id: 8,
    name: 'Oversized note content payload',
    targetPath: '/users/my_uid/studyNotes/note_1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidStudyNote enforces data.content.size() <= 12000',
  },
  {
    id: 9,
    name: 'Array length or element type poisoning on custom question options',
    targetPath: '/users/my_uid/customQuestions/q_1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidCustomQuestion enforces options.size() == 4 and string bounds on [0..3]',
  },
  {
    id: 10,
    name: 'Invalid status enum on syllabus progress',
    targetPath: '/users/my_uid/syllabusProgress/bn_1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidSyllabusProgress enforces status in [not_started, in_progress, revised, mastered]',
  },
  {
    id: 11,
    name: 'Out-of-bounds dailyGoalMinutes or correctIndex',
    targetPath: '/users/my_uid',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidUserProfile enforces 15 <= dailyGoalMinutes <= 960',
  },
  {
    id: 12,
    name: 'Cross-user subcollection list query',
    targetPath: '/users/other_uid/studyNotes',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'allow list enforces isOwner(userId) && resource.data.userId == request.auth.uid',
  },
  {
    id: 13,
    name: 'Invalid batchGroup enum or immutable questionId tamper on questionBank',
    targetPath: '/users/my_uid/questionBank/q_bn_10_01',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidBankQuestion enforces batchGroup enum and immutable questionId/createdAt',
  },
  {
    id: 14,
    name: 'Non-Gmail email sign-up request rejected',
    targetPath: '/signupRequests/user__at__yahoo__dot__com',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidGmail requires ^[a-z0-9][a-z0-9.+_-]{0,63}@gmail\\.com$',
  },
  {
    id: 15,
    name: 'Non-admin self-approval on signupRequests or approvedUsers',
    targetPath: '/approvedUsers/attacker__at__gmail__dot__com',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'allow create on approvedUsers requires isAdmin()',
  },
  {
    id: 16,
    name: 'Unapproved Gmail account attempting workspace profile creation',
    targetPath: '/users/unapproved_uid',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isVerifiedOwner requires isAuthorizedUser() (isAdmin() || isApprovedUser())',
  },
  {
    id: 17,
    name: 'Unsafe javascript: URL injection in daily digest item',
    targetPath: '/dailyDigests/2026-12-03/items/item_1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: "isValidDailyDigestItem requires sourceUrl == '' || sourceUrl.matches('^https?://.*')",
  },
  {
    id: 18,
    name: 'Non-admin overwriting an already-collected daily digest',
    targetPath: '/dailyDigests/2026-12-03',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'allow update on dailyDigests requires isAdmin()',
  },
  {
    id: 19,
    name: 'Non-boolean or undeclared read/trash flag injection on questionProgress',
    targetPath: '/users/my_uid/questionProgress/q_bn_10_01',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidQuestionProgress restricts isRead/trashed/purged to booleans via affectedKeys().hasOnly(...)',
  },
  {
    id: 20,
    name: 'Cross-user personal daily digest read or spoofing',
    targetPath: '/users/other_uid/dailyDigests/2026-12-05__mixed',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) requires request.auth.uid == userId on /users/{userId}/dailyDigests',
  },
  {
    id: 21,
    name: 'Invalid focusArea enum on user daily digest create',
    targetPath: '/users/my_uid/dailyDigests/2026-12-05__hacked',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidUserDailyDigest enforces focusArea in [mixed, bangladesh_economy, international_diplomacy, science_environment]',
  },
];
