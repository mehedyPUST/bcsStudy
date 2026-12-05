import {
  CONSTITUTION_QUESTIONS,
  CONSTITUTION_SUBTOPICS,
  type TopicMcqItem,
  type TopicSubtopic,
} from '@/src/data/constitutionQuestions';
import type { McqQuestion, SubjectId } from '@/src/types/bcs';

export type { TopicMcqItem, TopicSubtopic };

export interface TopicModule {
  id: string;
  titleBn: string;
  titleEn: string;
  subjectId: SubjectId;
  description: string;
  subtopics: TopicSubtopic[];
  questions: TopicMcqItem[];
}

export const TOPIC_MODULES: TopicModule[] = [
  {
    id: 'bd-constitution',
    titleBn: 'বাংলাদেশের সংবিধান',
    titleEn: 'Constitution of Bangladesh',
    subjectId: 'bangladesh',
    description:
      '১৯৭২ সালের মূল সংবিধানের ইতিহাস ও প্রস্তাবনা থেকে শুরু করে ১ম–১১শ ভাগ (অনুচ্ছেদ ১–১৫৩), গুরুত্বপূর্ণ সংশোধনী ও ৭টি তফসিলের উপর বিসিএস-আদলে ব্যাখ্যাসহ পূর্ণাঙ্গ টপিক ব্যাংক।',
    subtopics: CONSTITUTION_SUBTOPICS,
    questions: CONSTITUTION_QUESTIONS,
  },
];

export const TOPIC_MODULE_MAP: Record<string, TopicModule> = Object.fromEntries(
  TOPIC_MODULES.map((mod) => [mod.id, mod])
);

export const ALL_TOPIC_QUESTIONS: TopicMcqItem[] = TOPIC_MODULES.flatMap(
  (mod) => mod.questions
);

export function toMcqQuestion(item: TopicMcqItem): McqQuestion {
  return {
    id: item.id,
    subjectId: item.subjectId,
    question: item.question,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.explanation,
    source: item.source,
    bcsBatch: item.bcsBatch ?? item.articleRef ?? item.subtopicLabel,
    updatedNote: item.updatedNote,
  };
}
