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

export type BcsBatchGroup = '10th-34th' | '35th-44th' | '45th-50th' | 'custom';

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
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type AppView =
  | 'overview'
  | 'question-bank'
  | 'syllabus'
  | 'practice'
  | 'model-test'
  | 'notes'
  | 'study-log';
