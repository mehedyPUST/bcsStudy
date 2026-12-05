import {
  CONSTITUTION_QUESTIONS,
  CONSTITUTION_SUBTOPICS,
  type TopicMcqItem,
  type TopicSubtopic,
} from '@/src/data/constitutionQuestions';
import { W3_TOPIC_MODULES_META } from '@/src/data/topicModulesMeta';
import type { McqQuestion, SubjectId } from '@/src/types/bcs';

export type { TopicMcqItem, TopicSubtopic };

export interface TopicModule {
  id: string;
  idPrefix: string;
  titleBn: string;
  titleEn: string;
  subjectId: SubjectId;
  description: string;
  subtopics: TopicSubtopic[];
  questions: TopicMcqItem[];
  totalCount: number;
  dataUrl?: string;
}

export const TOPIC_MODULES: TopicModule[] = [
  {
    id: 'bd-constitution',
    idPrefix: 'tp_const_',
    titleBn: 'বাংলাদেশের সংবিধান',
    titleEn: 'Constitution of Bangladesh',
    subjectId: 'bangladesh',
    description:
      '১৯৭২ সালের মূল সংবিধানের ইতিহাস ও প্রস্তাবনা থেকে শুরু করে ১ম–১১শ ভাগ (অনুচ্ছেদ ১–১৫৩), গুরুত্বপূর্ণ সংশোধনী ও ৭টি তফসিলের উপর বিসিএস-আদলে ব্যাখ্যাসহ পূর্ণাঙ্গ টপিক ব্যাংক।',
    subtopics: CONSTITUTION_SUBTOPICS,
    questions: CONSTITUTION_QUESTIONS,
    totalCount: CONSTITUTION_QUESTIONS.length,
  },
  ...W3_TOPIC_MODULES_META.map((meta) => ({
    id: meta.id,
    idPrefix: meta.idPrefix,
    titleBn: meta.titleBn,
    titleEn: meta.titleEn,
    subjectId: meta.subjectId,
    description: meta.description,
    subtopics: meta.subtopics,
    questions: [] as TopicMcqItem[],
    totalCount: meta.totalCount,
    dataUrl: meta.dataUrl,
  })),
];

export const TOPIC_MODULE_MAP: Record<string, TopicModule> = Object.fromEntries(
  TOPIC_MODULES.map((mod) => [mod.id, mod])
);

export const ALL_TOPIC_QUESTIONS: TopicMcqItem[] = TOPIC_MODULES.flatMap(
  (mod) => mod.questions
);

export const TOPIC_TOTAL_COUNT: number = TOPIC_MODULES.reduce(
  (sum, mod) => sum + mod.totalCount,
  0
);

export function inferTopicSubjectByQuestionId(questionId: string): SubjectId | null {
  for (const mod of TOPIC_MODULES) {
    if (questionId.startsWith(mod.idPrefix)) {
      return mod.subjectId;
    }
  }
  return null;
}

const loadedTopicCache = new Map<string, TopicMcqItem[]>();
const inFlightTopicLoads = new Map<string, Promise<TopicMcqItem[]>>();

export function getCachedTopicQuestions(mod: TopicModule): TopicMcqItem[] {
  if (mod.questions.length > 0) return mod.questions;
  return loadedTopicCache.get(mod.id) ?? [];
}

export async function loadTopicQuestions(mod: TopicModule): Promise<TopicMcqItem[]> {
  if (mod.questions.length > 0) {
    return mod.questions;
  }
  const cached = loadedTopicCache.get(mod.id);
  if (cached) {
    return cached;
  }
  if (!mod.dataUrl) {
    return [];
  }
  const existingPromise = inFlightTopicLoads.get(mod.id);
  if (existingPromise) {
    return existingPromise;
  }
  const promise = fetch(mod.dataUrl)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Failed to load topic bank (HTTP ${res.status})`);
      }
      const data = (await res.json()) as TopicMcqItem[];
      loadedTopicCache.set(mod.id, data);
      return data;
    })
    .finally(() => {
      inFlightTopicLoads.delete(mod.id);
    });

  inFlightTopicLoads.set(mod.id, promise);
  return promise;
}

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
