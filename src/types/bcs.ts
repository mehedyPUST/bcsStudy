import type { Timestamp } from 'firebase/firestore';

export type SubjectId =
  | 'bangla'
  | 'english'
  | 'bangladesh'
  | 'international'
  | 'geography'
  | 'science'
  | 'ict'
  | 'math'
  | 'mental'
  | 'ethics';

export interface BcsSubject {
  id: SubjectId;
  nameEn: string;
  nameBn: string;
  marks: number;
  shortCode: string;
  focusSummary: string;
}

export interface SyllabusTopic {
  id: string;
  subjectId: SubjectId;
  title: string;
  subtopics: string;
  weightHint: string;
}

export type SyllabusStatus = 'not_started' | 'in_progress' | 'revised' | 'mastered';

export interface SyllabusProgressRecord {
  userId: string;
  topicId: string;
  subjectId: SubjectId;
  status: SyllabusStatus;
  confidence: number;
  updatedAt?: Timestamp | null;
}

export type BcsBatchGroup =
  | '10th-34th'
  | '35th-44th'
  | '45th-50th'
  | 'psc-non-cadre'
  | 'other-exams'
  | 'live-mcq'
  | 'recent-affairs'
  | 'custom';

export interface McqQuestion {
  id: string;
  subjectId: SubjectId;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  source: string;
  bcsBatch?: string;
  batchGroup?: BcsBatchGroup;
  updatedNote?: string;
  isCustom?: boolean;
  inDatabase?: boolean;
}

export interface QuestionProgressRecord {
  userId: string;
  questionId: string;
  subjectId: SubjectId;
  attempts: number;
  correctCount: number;
  lastWrong: boolean;
  bookmarked: boolean;
  isRead?: boolean;
  readAt?: Timestamp | null;
  trashed?: boolean;
  purged?: boolean;
  updatedAt?: Timestamp | null;
}

export interface CustomQuestionRecord {
  id: string;
  userId: string;
  subjectId: SubjectId;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  source: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface BankQuestionRecord {
  id: string;
  userId: string;
  questionId: string;
  subjectId: SubjectId;
  bcsBatch: string;
  batchGroup: BcsBatchGroup;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  source: string;
  updatedNote: string;
  isCustom: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type ModelTestMode = 'full_mock' | 'subject_test' | 'mistake_drill';

export interface ModelTestResultRecord {
  id: string;
  userId: string;
  title: string;
  mode: ModelTestMode;
  subjectFilter: string;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  score: number;
  durationSeconds: number;
  createdAt?: Timestamp | null;
}

export interface StudyNoteRecord {
  id: string;
  userId: string;
  subjectId: SubjectId;
  title: string;
  content: string;
  pinned: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface StudyTaskRecord {
  id: string;
  userId: string;
  subjectId: SubjectId;
  title: string;
  completed: boolean;
  dueDate: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface StudySessionRecord {
  id: string;
  userId: string;
  subjectId: SubjectId;
  minutes: number;
  note: string;
  createdAt?: Timestamp | null;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  targetBcs: string;
  dailyGoalMinutes: number;
  examDate: string;
  theme?: 'light' | 'dark';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type SignupRequestStatus = 'pending' | 'approved' | 'declined';

export interface SignupRequestRecord {
  id: string;
  email: string;
  displayName: string;
  targetBcs: string;
  note: string;
  status: SignupRequestStatus;
  reviewedBy: string;
  reviewNote: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ApprovedUserRecord {
  id: string;
  email: string;
  displayName: string;
  targetBcs: string;
  status: 'approved';
  approvedBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type AdminAuditAction =
  | 'approve_user'
  | 'decline_user'
  | 'pre_approve_user'
  | 'revoke_user'
  | 'delete_request';

export interface AdminAuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: AdminAuditAction;
  targetEmail: string;
  targetId: string;
  summary: string;
  createdAt?: Timestamp | null;
}

export type RecentFocusArea =
  | 'mixed'
  | 'bangladesh_economy'
  | 'international_diplomacy'
  | 'science_environment';

export interface DailyDigestRecord {
  id: string;
  dateKey: string;
  focusArea?: RecentFocusArea;
  title: string;
  summary: string;
  itemCount: number;
  collectedByUid: string;
  modelUsed: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface DailyDigestItemRecord {
  id: string;
  digestDate: string;
  subjectId: SubjectId;
  topicTag: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  sourceTitle: string;
  sourceUrl: string;
  collectedByUid: string;
  createdAt?: Timestamp | null;
}

export interface UserDailyDigestRecord {
  id: string;
  userId: string;
  digestId: string;
  dateKey: string;
  focusArea: RecentFocusArea;
  title: string;
  summary: string;
  itemCount: number;
  modelUsed: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface UserDailyDigestItemRecord {
  id: string;
  userId: string;
  digestId: string;
  digestDate: string;
  subjectId: SubjectId;
  topicTag: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  sourceTitle: string;
  sourceUrl: string;
  createdAt?: Timestamp | null;
}

export type MiscCategoryId =
  | 'international-orgs'
  | 'bangladesh-heritage'
  | 'gk-science'
  | 'bangla-grammar-lit'
  | 'english-grammar-lit';

export interface MiscInfoFactRow {
  label: string;
  value: string;
  recallHighlight?: string;
}

export interface MiscInfoEntryRecord {
  id: string;
  userId: string;
  categoryId: MiscCategoryId;
  subjectId: SubjectId;
  title: string;
  subtitle: string;
  summary: string;
  facts: MiscInfoFactRow[];
  extraPoints: string[];
  examTip: string;
  keywords: string[];
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type VerificationMode = 'verify' | 'short_note' | 'both';

export interface VerificationRelatedTopic {
  title: string;
  detail: string;
}

export interface AnswerVerificationOptionNote {
  index: number;
  note: string;
}

export interface AnswerVerificationResult {
  status: 'up_to_date' | 'outdated' | 'context_dependent';
  isLatest: boolean;
  suggestedCorrectIndex: number;
  summary: string;
  latestFacts: string;
  confidence?: 'high' | 'medium' | 'low';
  changeCategory?: 'static_verified' | 'answer_corrected' | 'time_updated' | 'ambiguous_question';
  optionNotes?: AnswerVerificationOptionNote[];
  hasVerify?: boolean;
  hasShortNote?: boolean;
  topicTitle?: string;
  shortNote?: string;
  keyFacts?: string[];
  relatedTopics?: VerificationRelatedTopic[];
  examTip?: string;
  checkedAt: string;
  modelUsed: string;
  sources: Array<{ title: string; url: string }>;
  userFeedback?: string;
}

export type AccessCheckStatus =
  | 'loading'
  | 'signed_out'
  | 'approved'
  | 'pending'
  | 'declined'
  | 'unregistered'
  | 'unverified_email'
  | 'not_gmail';

export type AppView =
  | 'overview'
  | 'job-prep'
  | 'recent'
  | 'misc-info'
  | 'question-bank'
  | 'psc-question-bank'
  | 'other-question-bank'
  | 'live-mcq-bank'
  | 'topic-bank'
  | 'subject-blogs'
  | 'syllabus'
  | 'practice'
  | 'model-test'
  | 'notes'
  | 'study-log'
  | 'admin';
