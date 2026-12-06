import { BCS_SUBJECTS } from '@/src/data/bcsData';
import type { BcsBatchGroup, McqQuestion, SubjectId } from '@/src/types/bcs';

export interface ExamBlueprint {
  id: string;
  title: string;
  subtitle: string;
  questionCount: number;
  durationMinutes: number;
  recommendedStream: 'all' | BcsBatchGroup;
  weights: Partial<Record<SubjectId, number>>;
  cutOffRatio: number; // e.g., 0.60 => 60% benchmark
}

export const BCS_PRELI_SAFE_CUTOFF_RATIO = 0.6; // 120 / 200 safe BCS pass zone benchmark

export const EXAM_BLUEPRINTS: ExamBlueprint[] = [
  {
    id: 'bcs-official-200',
    title: 'BCS Official 200',
    subtitle: 'Full 200-mark BPSC distribution · 120m',
    questionCount: 200,
    durationMinutes: 120,
    recommendedStream: 'all',
    weights: {
      bangla: 35,
      english: 35,
      bangladesh: 30,
      international: 20,
      geography: 10,
      science: 15,
      ict: 15,
      math: 15,
      mental: 15,
      ethics: 10,
    },
    cutOffRatio: 0.6,
  },
  {
    id: 'bcs-mini-100',
    title: 'BCS Mini Mock 100',
    subtitle: 'Proportional 100 Qs · 60m',
    questionCount: 100,
    durationMinutes: 60,
    recommendedStream: 'all',
    weights: {
      bangla: 18,
      english: 17,
      bangladesh: 15,
      international: 10,
      geography: 5,
      science: 8,
      ict: 7,
      math: 8,
      mental: 7,
      ethics: 5,
    },
    cutOffRatio: 0.6,
  },
  {
    id: 'psc-non-cadre-100',
    title: 'PSC Non-Cadre 100',
    subtitle: 'ATEO, SAE & Officer mix · 60m',
    questionCount: 100,
    durationMinutes: 60,
    recommendedStream: 'psc-non-cadre',
    weights: {
      bangla: 20,
      english: 20,
      bangladesh: 20,
      international: 10,
      science: 10,
      ict: 10,
      math: 10,
    },
    cutOffRatio: 0.65,
  },
  {
    id: 'bank-preli-100',
    title: 'Bank Preli 100',
    subtitle: 'Math & English heavy mix · 60m',
    questionCount: 100,
    durationMinutes: 60,
    recommendedStream: 'other-exams',
    weights: {
      bangla: 20,
      english: 25,
      math: 25,
      ict: 15,
      bangladesh: 8,
      international: 7,
    },
    cutOffRatio: 0.65,
  },
  {
    id: 'primary-dpe-75',
    title: 'Primary (DPE) 75',
    subtitle: 'Bangla, English, Math & GK · 60m',
    questionCount: 75,
    durationMinutes: 60,
    recommendedStream: 'other-exams',
    weights: {
      bangla: 20,
      english: 20,
      math: 20,
      bangladesh: 8,
      science: 4,
      ict: 3,
    },
    cutOffRatio: 0.7,
  },
  {
    id: 'ntrca-preli-100',
    title: 'NTRCA Preli 100',
    subtitle: 'School & College preli · 60m',
    questionCount: 100,
    durationMinutes: 60,
    recommendedStream: 'other-exams',
    weights: {
      bangla: 25,
      english: 25,
      math: 25,
      bangladesh: 10,
      international: 5,
      science: 5,
      ict: 5,
    },
    cutOffRatio: 0.6,
  },
];

export const OFFICIAL_BCS_WEIGHTS: Record<SubjectId, number> = BCS_SUBJECTS.reduce(
  (acc, s) => {
    acc[s.id] = s.marks;
    return acc;
  },
  {} as Record<SubjectId, number>
);

function shuffleInPlace<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Samples up to `targetCount` unique questions from `pool` respecting subject weight proportions.
 * When `unattemptedIds` is passed, unseen questions are prioritized within each subject bucket.
 */
export function sampleQuestionsByWeights(
  pool: McqQuestion[],
  targetCount: number,
  weights: Partial<Record<SubjectId, number>>,
  unattemptedIds?: Set<string>
): McqQuestion[] {
  const safeCount = Math.min(Math.max(1, targetCount), pool.length);
  if (safeCount === 0 || pool.length === 0) return [];

  const buckets = new Map<SubjectId, McqQuestion[]>();
  for (const q of pool) {
    const list = buckets.get(q.subjectId);
    if (list) list.push(q);
    else buckets.set(q.subjectId, [q]);
  }

  // Order each bucket: unseen first (shuffled), then attempted (shuffled)
  for (const [subId, list] of buckets.entries()) {
    if (unattemptedIds && unattemptedIds.size > 0) {
      const unseen = shuffleInPlace(list.filter((q) => unattemptedIds.has(q.id)));
      const seen = shuffleInPlace(list.filter((q) => !unattemptedIds.has(q.id)));
      buckets.set(subId, [...unseen, ...seen]);
    } else {
      buckets.set(subId, shuffleInPlace(list));
    }
  }

  const activeSubjects = BCS_SUBJECTS.map((s) => s.id).filter(
    (subId) => (weights[subId] ?? 0) > 0 && (buckets.get(subId)?.length ?? 0) > 0
  );

  if (activeSubjects.length === 0) {
    const flat = shuffleInPlace(pool);
    return flat.slice(0, safeCount);
  }

  const totalWeight = activeSubjects.reduce((sum, id) => sum + (weights[id] ?? 0), 0);
  const quotas = new Map<SubjectId, number>();
  const remainders: Array<{ subId: SubjectId; rem: number }> = [];
  let assigned = 0;

  for (const subId of activeSubjects) {
    const exact = ((weights[subId] ?? 0) / totalWeight) * safeCount;
    const floorVal = Math.floor(exact);
    quotas.set(subId, floorVal);
    assigned += floorVal;
    remainders.push({ subId, rem: exact - floorVal });
  }

  remainders.sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < remainders.length && assigned < safeCount; i++) {
    const subId = remainders[i].subId;
    quotas.set(subId, (quotas.get(subId) ?? 0) + 1);
    assigned += 1;
  }

  const picked: McqQuestion[] = [];
  const pickedIds = new Set<string>();

  for (const subId of activeSubjects) {
    const list = buckets.get(subId) ?? [];
    const quota = quotas.get(subId) ?? 0;
    const slice = list.slice(0, quota);
    for (const q of slice) {
      picked.push(q);
      pickedIds.add(q.id);
    }
  }

  // Fill any deficit if one subject bucket had fewer questions than its target quota
  if (picked.length < safeCount) {
    const leftoverUnseen: McqQuestion[] = [];
    const leftoverSeen: McqQuestion[] = [];
    for (const q of pool) {
      if (pickedIds.has(q.id)) continue;
      if (unattemptedIds && unattemptedIds.has(q.id)) {
        leftoverUnseen.push(q);
      } else {
        leftoverSeen.push(q);
      }
    }
    const filler = [
      ...shuffleInPlace(leftoverUnseen),
      ...shuffleInPlace(leftoverSeen),
    ];
    for (const q of filler) {
      if (picked.length >= safeCount) break;
      picked.push(q);
      pickedIds.add(q.id);
    }
  }

  // Group in canonical BCS subject order so the exam feels like an authentic BCS paper
  const subjectOrder = new Map<SubjectId, number>(
    BCS_SUBJECTS.map((s, idx) => [s.id, idx])
  );
  return picked.sort(
    (a, b) => (subjectOrder.get(a.subjectId) ?? 99) - (subjectOrder.get(b.subjectId) ?? 99)
  );
}

export interface SyllabusDrillTarget {
  topicModuleId?: string;
  practiceQuery: string;
}

const SYLLABUS_DRILL_MAP: Record<string, SyllabusDrillTarget> = {
  bn_grammar_phonology: { topicModuleId: 'bangla-grammar', practiceQuery: 'ধ্বনি' },
  bn_grammar_sandhi_samas: { topicModuleId: 'bangla-grammar', practiceQuery: 'সন্ধি' },
  bn_grammar_vocab: { topicModuleId: 'bangla-grammar', practiceQuery: 'বাগধারা' },
  bn_lit_ancient_medieval: { topicModuleId: 'bangla-literature', practiceQuery: 'চর্যাপদ' },
  bn_lit_modern_pioneers: { topicModuleId: 'bangla-literature', practiceQuery: 'রবীন্দ্রনাথ' },
  bn_lit_liberation_journals: { topicModuleId: 'bangla-literature', practiceQuery: 'মুক্তিযুদ্ধ' },
  en_parts_of_speech: { topicModuleId: 'english-grammar', practiceQuery: 'noun' },
  en_tense_voice_narration: { topicModuleId: 'english-grammar', practiceQuery: 'passive' },
  en_clauses_correction: { topicModuleId: 'english-grammar', practiceQuery: 'clause' },
  en_vocab_idioms: { topicModuleId: 'english-grammar', practiceQuery: 'synonym' },
  en_lit_periods: { topicModuleId: 'english-literature', practiceQuery: 'Shakespeare' },
  en_lit_authors_terms: { topicModuleId: 'english-literature', practiceQuery: 'Wordsworth' },
  bd_ancient_history: { topicModuleId: 'bangladesh-affairs', practiceQuery: 'সুলতানি' },
  bd_movement_1947_1971: { topicModuleId: 'bangladesh-affairs', practiceQuery: 'মুক্তিযুদ্ধ' },
  bd_constitution: { topicModuleId: 'bd-constitution', practiceQuery: 'সংবিধান' },
  bd_economy_budget: { topicModuleId: 'bangladesh-affairs', practiceQuery: 'বাজেট' },
  bd_culture_mega_projects: { topicModuleId: 'bangladesh-affairs', practiceQuery: 'পদ্মা' },
  ia_geopolitics_history: { topicModuleId: 'international-affairs', practiceQuery: 'বিশ্বযুদ্ধ' },
  ia_un_organizations: { topicModuleId: 'international-affairs', practiceQuery: 'জাতিসংঘ' },
  ia_treaties_conventions: { topicModuleId: 'international-affairs', practiceQuery: 'চুক্তি' },
  ia_current_affairs: { topicModuleId: 'international-affairs', practiceQuery: 'নোবেল' },
  geo_bangladesh_physical: { topicModuleId: 'geography-environment', practiceQuery: 'নদী' },
  geo_environment_climate: { topicModuleId: 'geography-environment', practiceQuery: 'জলবায়ু' },
  geo_disaster_mgmt: { topicModuleId: 'geography-environment', practiceQuery: 'দুর্যোগ' },
  sci_physics: { topicModuleId: 'daily-science', practiceQuery: 'আলো' },
  sci_chemistry: { topicModuleId: 'daily-science', practiceQuery: 'এসিড' },
  sci_biology: { topicModuleId: 'daily-science', practiceQuery: 'ভিটামিন' },
  ict_hardware_memory: { topicModuleId: 'computer-ict', practiceQuery: 'RAM' },
  ict_number_logic: { topicModuleId: 'computer-ict', practiceQuery: 'বাইনারি' },
  ict_network_security: { topicModuleId: 'computer-ict', practiceQuery: 'নেটওয়ার্ক' },
  math_arithmetic: { topicModuleId: 'mathematics', practiceQuery: 'শতকরা' },
  math_algebra: { topicModuleId: 'mathematics', practiceQuery: 'সমীকরণ' },
  math_geometry_combo: { topicModuleId: 'mathematics', practiceQuery: 'ত্রিভুজ' },
  ma_verbal_spelling: { practiceQuery: 'বানান' },
  ma_series_puzzle: { practiceQuery: 'ধারা' },
  eth_values_morality: { topicModuleId: 'ethics-governance', practiceQuery: 'মূল্যবোধ' },
  eth_good_governance: { topicModuleId: 'ethics-governance', practiceQuery: 'সুশাসন' },
};

export function getSyllabusDrillTarget(topicId: string): SyllabusDrillTarget {
  return SYLLABUS_DRILL_MAP[topicId] ?? { practiceQuery: '' };
}
