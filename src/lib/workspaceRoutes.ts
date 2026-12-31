import { SUBJECT_MAP } from '@/src/data/bcsData';
import { MISC_CATEGORIES, type MiscCategoryId } from '@/src/data/miscInfoData';
import { STUDY_INFOGRAPHICS } from '@/src/data/studyInfographics';
import { BLOG_META_MAP, BLOG_SUBJECT_MAP } from '@/src/data/subjectBlogs';
import { TOPIC_MODULE_MAP, TOPIC_MODULES } from '@/src/data/topicQuestions';
import { EXAM_BLUEPRINTS } from '@/src/lib/examBlueprints';
import type { AppView, BcsBatchGroup, SubjectId, SyllabusStatus } from '@/src/types/bcs';

export type QuestionBankTab =
  | 'all'
  | '45th-50th'
  | '35th-44th'
  | '10th-34th'
  | 'psc-non-cadre'
  | 'psc-combined'
  | 'psc-teacher'
  | 'psc-officer'
  | 'psc-medical'
  | 'psc-technical'
  | 'other-exams'
  | 'other-bank'
  | 'other-primary'
  | 'other-ntrca'
  | 'other-judicial'
  | 'other-ministry'
  | 'other-gk'
  | 'live-mcq'
  | 'updated'
  | 'bookmarked'
  | 'custom'
  | 'trash';

export type PracticeFilterMode =
  | 'all'
  | 'due'
  | 'unread'
  | 'read'
  | 'bookmarked'
  | 'mistakes'
  | 'custom';

export type NotesTab = 'notes' | 'mistakes' | 'infographics';

export type ModelTestModeSlug = 'full_mock' | 'subject_test' | 'mistake_drill';

export interface BankRouteState {
  subject: SubjectId | 'all';
  tab: QuestionBankTab;
  readFilter: 'all' | 'unread' | 'read';
  batch: string;
  query: string;
}

export interface PracticeRouteState {
  subject: SubjectId | 'all';
  mode: PracticeFilterMode;
  style: 'mcq' | 'flashcard';
  batchGroup: 'all' | BcsBatchGroup;
  query: string;
}

export interface SyllabusRouteState {
  subject: SubjectId | 'all';
  status: SyllabusStatus | 'all';
  query: string;
}

export interface NotesRouteState {
  tab: NotesTab;
  subject: SubjectId | 'all';
  query: string;
  infographicId: string | null;
}

export interface RecentRouteState {
  date: string | null;
  subject: SubjectId | 'all';
}

export interface ModelTestRouteState {
  mode: ModelTestModeSlug;
  subject: SubjectId | 'all';
  batchGroup: 'all' | BcsBatchGroup;
  batch: string;
}

export type TopicReadFilter = 'all' | 'unread' | 'read' | 'bookmarked' | 'mistakes' | 'trash';

export interface TopicBankRouteState {
  topicId: string;
  subtopicId: string;
  readFilter: TopicReadFilter;
  query: string;
}

export type BlogStatusFilter = 'all' | 'unread' | 'read' | 'bookmarked';

export interface BlogsRouteState {
  subjectSlug: string;
  postId: string | null;
  statusFilter: BlogStatusFilter;
  onlyTables: boolean;
  query: string;
}

export interface MiscInfoRouteState {
  category: MiscCategoryId | 'all';
  query: string;
}

export interface JobPrepRouteState {
  track: string;
}

export interface ParsedWorkspaceRoute {
  view: AppView;
  isRoot?: boolean;
  bank: BankRouteState;
  topicBank: TopicBankRouteState;
  subjectBlogs: BlogsRouteState;
  practice: PracticeRouteState;
  syllabus: SyllabusRouteState;
  notes: NotesRouteState;
  recent: RecentRouteState;
  miscInfo: MiscInfoRouteState;
  jobPrep: JobPrepRouteState;
  modelTest: ModelTestRouteState;
}

const VALID_SUBJECT_IDS = new Set<string>(Object.keys(SUBJECT_MAP));
const VALID_BATCH_GROUPS = new Set<string>([
  '45th-50th',
  '35th-44th',
  '10th-34th',
  'psc-non-cadre',
  'other-exams',
  'live-mcq',
  'recent-affairs',
]);
const VALID_SYLLABUS_STATUSES = new Set<string>([
  'not_started',
  'in_progress',
  'revised',
  'mastered',
]);
const VALID_PRACTICE_MODES = new Set<string>([
  'all',
  'due',
  'unread',
  'read',
  'bookmarked',
  'mistakes',
  'custom',
]);
const VALID_BANK_TABS = new Set<string>([
  'all',
  '45th-50th',
  '35th-44th',
  '10th-34th',
  'psc-non-cadre',
  'psc-combined',
  'psc-teacher',
  'psc-officer',
  'psc-medical',
  'psc-technical',
  'other-exams',
  'other-bank',
  'other-primary',
  'other-ntrca',
  'other-judicial',
  'other-ministry',
  'other-gk',
  'live-mcq',
  'updated',
  'bookmarked',
  'custom',
  'trash',
]);
const VALID_INFOGRAPHIC_IDS = new Set<string>(STUDY_INFOGRAPHICS.map((i) => i.id));
const VALID_MISC_CATEGORY_IDS = new Set<string>(MISC_CATEGORIES.map((c) => c.id));
const VALID_JOB_TRACK_IDS = new Set<string>(EXAM_BLUEPRINTS.map((b) => b.id));
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isSubjectId(value: string | null | undefined): value is SubjectId {
  return Boolean(value && VALID_SUBJECT_IDS.has(value));
}

export function createDefaultWorkspaceRoute(view: AppView = 'overview'): ParsedWorkspaceRoute {
  return {
    view,
    isRoot: view === 'overview',
    bank: {
      subject: 'all',
      tab: 'all',
      readFilter: 'unread',
      batch: 'all',
      query: '',
    },
    topicBank: {
      topicId: TOPIC_MODULES[0]?.id ?? 'bd-constitution',
      subtopicId: 'all',
      readFilter: 'all',
      query: '',
    },
    subjectBlogs: {
      subjectSlug: 'all',
      postId: null,
      statusFilter: 'all',
      onlyTables: false,
      query: '',
    },
    practice: {
      subject: 'all',
      mode: 'all',
      style: 'mcq',
      batchGroup: 'all',
      query: '',
    },
    syllabus: {
      subject: 'all',
      status: 'all',
      query: '',
    },
    notes: {
      tab: 'notes',
      subject: 'all',
      query: '',
      infographicId: null,
    },
    recent: {
      date: null,
      subject: 'all',
    },
    miscInfo: {
      category: 'all',
      query: '',
    },
    jobPrep: {
      track: EXAM_BLUEPRINTS[0]?.id ?? 'bcs-official-200',
    },
    modelTest: {
      mode: 'full_mock',
      subject: 'all',
      batchGroup: 'all',
      batch: 'all',
    },
  };
}

function toSearchParams(search?: string | URLSearchParams | Record<string, string | string[] | undefined>): URLSearchParams {
  if (!search) return new URLSearchParams();
  if (search instanceof URLSearchParams) return search;
  if (typeof search === 'string') {
    return new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  }
  const params = new URLSearchParams();
  for (const [key, val] of Object.entries(search)) {
    if (typeof val === 'string') {
      params.set(key, val);
    } else if (Array.isArray(val) && val[0]) {
      params.set(key, val[0]);
    }
  }
  return params;
}

export function parseWorkspaceUrl(
  pathname: string,
  search?: string | URLSearchParams | Record<string, string | string[] | undefined>
): ParsedWorkspaceRoute {
  const segments = pathname
    .split('/')
    .map((s) => decodeURIComponent(s).trim())
    .filter(Boolean);
  const params = toSearchParams(search);
  const first = (segments[0] ?? '').toLowerCase();
  const second = segments[1] ?? '';
  const third = segments[2] ?? '';

  if (!first) {
    return createDefaultWorkspaceRoute('overview');
  }

  if (first === 'overview') {
    const route = createDefaultWorkspaceRoute('overview');
    route.isRoot = false;
    return route;
  }

  if (first === 'job-prep' || first === 'job-readiness') {
    const route = createDefaultWorkspaceRoute('job-prep');
    const trackCandidate = second || params.get('track') || '';
    if (trackCandidate && VALID_JOB_TRACK_IDS.has(trackCandidate)) {
      route.jobPrep.track = trackCandidate;
    }
    return route;
  }

  if (first === 'recent') {
    const route = createDefaultWorkspaceRoute('recent');
    if (DATE_PATTERN.test(second)) {
      route.recent.date = second;
      if (isSubjectId(third)) {
        route.recent.subject = third;
      }
    } else if (isSubjectId(second)) {
      route.recent.subject = second;
    }
    const qSub = params.get('subject');
    if (route.recent.subject === 'all' && isSubjectId(qSub)) {
      route.recent.subject = qSub;
    }
    const qDate = params.get('date');
    if (!route.recent.date && qDate && DATE_PATTERN.test(qDate)) {
      route.recent.date = qDate;
    }
    return route;
  }

  if (first === 'misc-info' || first === 'miscellaneous' || first === 'miscellaneous-info') {
    const route = createDefaultWorkspaceRoute('misc-info');
    const catCandidate = second || params.get('category') || '';
    if (catCandidate && VALID_MISC_CATEGORY_IDS.has(catCandidate)) {
      route.miscInfo.category = catCandidate as MiscCategoryId;
    }
    const qParam = params.get('q');
    if (qParam) {
      route.miscInfo.query = qParam;
    }
    return route;
  }

  if (
    first === 'bcs-question-bank' ||
    first === 'question-bank' ||
    first === 'psc-question-bank' ||
    first === 'other-exams-bank' ||
    first === 'other-question-bank' ||
    first === 'live-mcq-bank' ||
    first === 'live-mcq-question-bank'
  ) {
    const view: AppView =
      first === 'psc-question-bank'
        ? 'psc-question-bank'
        : first === 'other-exams-bank' || first === 'other-question-bank'
          ? 'other-question-bank'
          : first === 'live-mcq-bank' || first === 'live-mcq-question-bank'
            ? 'live-mcq-bank'
            : 'question-bank';
    const route = createDefaultWorkspaceRoute(view);

    if (isSubjectId(second)) {
      route.bank.subject = second;
    } else if (second && VALID_BANK_TABS.has(second) && second !== 'all') {
      route.bank.tab = second as QuestionBankTab;
    }

    const qSub = params.get('subject');
    if (route.bank.subject === 'all' && isSubjectId(qSub)) {
      route.bank.subject = qSub;
    }
    const tabParam = params.get('tab');
    if (tabParam && VALID_BANK_TABS.has(tabParam)) {
      route.bank.tab = tabParam as QuestionBankTab;
    }
    const readParam = params.get('read');
    if (readParam === 'all' || readParam === 'unread' || readParam === 'read') {
      route.bank.readFilter = readParam;
    }
    const batchParam = params.get('batch');
    if (batchParam) {
      route.bank.batch = batchParam;
    }
    const qParam = params.get('q');
    if (qParam) {
      route.bank.query = qParam;
    }
    return route;
  }

  if (first === 'topic-bank' || first === 'topics') {
    const route = createDefaultWorkspaceRoute('topic-bank');
    const topicCandidate = second || params.get('topic') || '';
    const matchedTopic = TOPIC_MODULE_MAP[topicCandidate] ?? TOPIC_MODULES[0];
    if (matchedTopic) {
      route.topicBank.topicId = matchedTopic.id;
      const subParam = third || params.get('subtopic') || '';
      if (subParam && matchedTopic.subtopics.some((s) => s.id === subParam)) {
        route.topicBank.subtopicId = subParam;
      }
    }
    const readParam = params.get('read');
    if (
      readParam === 'unread' ||
      readParam === 'read' ||
      readParam === 'bookmarked' ||
      readParam === 'mistakes' ||
      readParam === 'trash'
    ) {
      route.topicBank.readFilter = readParam;
    }
    const qParam = params.get('q');
    if (qParam) {
      route.topicBank.query = qParam;
    }
    return route;
  }

  if (first === 'blogs' || first === 'subject-blogs') {
    const route = createDefaultWorkspaceRoute('subject-blogs');
    const slugCandidate = second || params.get('subject') || '';
    if (slugCandidate && BLOG_SUBJECT_MAP[slugCandidate]) {
      route.subjectBlogs.subjectSlug = slugCandidate;
    }
    const postCandidate = third || params.get('post') || '';
    if (postCandidate && BLOG_META_MAP[postCandidate]) {
      route.subjectBlogs.postId = postCandidate;
      route.subjectBlogs.subjectSlug = BLOG_META_MAP[postCandidate].subjectSlug;
    }
    const statusParam = params.get('status');
    if (statusParam === 'unread' || statusParam === 'read' || statusParam === 'bookmarked') {
      route.subjectBlogs.statusFilter = statusParam;
    }
    if (params.get('tables') === '1') {
      route.subjectBlogs.onlyTables = true;
    }
    const qParam = params.get('q');
    if (qParam) {
      route.subjectBlogs.query = qParam;
    }
    return route;
  }

  if (first === 'syllabus') {
    const route = createDefaultWorkspaceRoute('syllabus');
    if (isSubjectId(second)) {
      route.syllabus.subject = second;
    } else {
      const qSub = params.get('subject');
      if (isSubjectId(qSub)) route.syllabus.subject = qSub;
    }
    const statusParam = params.get('status');
    if (statusParam && VALID_SYLLABUS_STATUSES.has(statusParam)) {
      route.syllabus.status = statusParam as SyllabusStatus;
    }
    const qParam = params.get('q');
    if (qParam) {
      route.syllabus.query = qParam;
    }
    return route;
  }

  if (first === 'practice') {
    const route = createDefaultWorkspaceRoute('practice');
    if (isSubjectId(second)) {
      route.practice.subject = second;
      if (third && VALID_PRACTICE_MODES.has(third)) {
        route.practice.mode = third as PracticeFilterMode;
      }
    } else if (second && VALID_PRACTICE_MODES.has(second)) {
      route.practice.mode = second as PracticeFilterMode;
    }

    const qSub = params.get('subject');
    if (route.practice.subject === 'all' && isSubjectId(qSub)) {
      route.practice.subject = qSub;
    }
    const modeParam = params.get('mode');
    if (modeParam && VALID_PRACTICE_MODES.has(modeParam)) {
      route.practice.mode = modeParam as PracticeFilterMode;
    }
    const styleParam = params.get('style');
    if (styleParam === 'flashcard' || styleParam === 'mcq') {
      route.practice.style = styleParam;
    }
    const batchParam = params.get('batch');
    if (batchParam && VALID_BATCH_GROUPS.has(batchParam)) {
      route.practice.batchGroup = batchParam as BcsBatchGroup;
    }
    const qParam = params.get('q');
    if (qParam) {
      route.practice.query = qParam;
    }
    return route;
  }

  if (first === 'model-test') {
    const route = createDefaultWorkspaceRoute('model-test');
    if (isSubjectId(second)) {
      route.modelTest.mode = 'subject_test';
      route.modelTest.subject = second;
    } else if (second === 'mistake-drill' || second === 'mistakes') {
      route.modelTest.mode = 'mistake_drill';
    } else if (second === 'subject-test') {
      route.modelTest.mode = 'subject_test';
    }

    const modeParam = params.get('mode');
    if (modeParam === 'full_mock' || modeParam === 'subject_test' || modeParam === 'mistake_drill') {
      route.modelTest.mode = modeParam;
    }
    const qSub = params.get('subject');
    if (route.modelTest.subject === 'all' && isSubjectId(qSub)) {
      route.modelTest.subject = qSub;
    }
    const streamParam = params.get('stream');
    if (streamParam && VALID_BATCH_GROUPS.has(streamParam)) {
      route.modelTest.batchGroup = streamParam as BcsBatchGroup;
    }
    const batchParam = params.get('batch');
    if (batchParam) {
      route.modelTest.batch = batchParam;
    }
    return route;
  }

  if (first === 'notes') {
    const route = createDefaultWorkspaceRoute('notes');
    if (second === 'mistakes') {
      route.notes.tab = 'mistakes';
    } else if (second === 'infographics') {
      route.notes.tab = 'infographics';
      if (third && VALID_INFOGRAPHIC_IDS.has(third)) {
        route.notes.infographicId = third;
      }
    } else if (isSubjectId(second)) {
      route.notes.subject = second;
    }

    const tabParam = params.get('tab');
    if (tabParam === 'notes' || tabParam === 'mistakes' || tabParam === 'infographics') {
      route.notes.tab = tabParam;
    }
    const qSub = params.get('subject');
    if (route.notes.subject === 'all' && isSubjectId(qSub)) {
      route.notes.subject = qSub;
    }
    const qParam = params.get('q');
    if (qParam) {
      route.notes.query = qParam;
    }
    return route;
  }

  if (first === 'study-log') {
    return createDefaultWorkspaceRoute('study-log');
  }

  if (first === 'admin') {
    return createDefaultWorkspaceRoute('admin');
  }

  return createDefaultWorkspaceRoute('overview');
}

const APP_BASE_TITLE = 'Job Assistant';

export function buildWorkspacePathAndTitle(route: ParsedWorkspaceRoute): {
  url: string;
  title: string;
  description: string;
} {
  const params = new URLSearchParams();
  let path = '/';
  let pageTitle = 'BCS, PSC & Career Preparation Workspace';
  let description =
    'Job Assistant: personal BCS, PSC Non-Cadre, and competitive job preparation workspace with syllabus tracking, MCQ practice, negative-marked model tests, revision notes, and study logs.';

  switch (route.view) {
    case 'overview': {
      path = route.isRoot ? '/' : '/overview';
      pageTitle = 'Overview';
      break;
    }

    case 'job-prep': {
      const matchedTrack = EXAM_BLUEPRINTS.find((b) => b.id === route.jobPrep.track);
      path =
        matchedTrack && matchedTrack.id !== EXAM_BLUEPRINTS[0]?.id
          ? `/job-prep/${matchedTrack.id}`
          : '/job-prep';
      pageTitle = matchedTrack ? `Job Prep · ${matchedTrack.title}` : 'Job Prep Hub';
      description =
        'Multi-exam Bangladesh government job readiness tracker, smart daily revision queues, negative-marking risk simulator, and circular age calculator.';
      break;
    }

    case 'recent': {
      const parts = ['recent'];
      if (route.recent.date) parts.push(route.recent.date);
      if (route.recent.subject !== 'all') parts.push(route.recent.subject);
      path = `/${parts.join('/')}`;

      const subName =
        route.recent.subject !== 'all' ? SUBJECT_MAP[route.recent.subject]?.nameBn : null;
      const meta = [route.recent.date, subName].filter(Boolean).join(' · ');
      pageTitle = meta ? `Recent Affairs · ${meta}` : 'Recent Affairs Bank';
      description = 'Manually collected Bangladesh and international current affairs MCQs for BCS and PSC preparation.';
      break;
    }

    case 'misc-info': {
      path =
        route.miscInfo.category !== 'all'
          ? `/misc-info/${route.miscInfo.category}`
          : '/misc-info';
      if (route.miscInfo.query.trim()) {
        params.set('q', route.miscInfo.query.trim());
      }
      const matchedCat =
        route.miscInfo.category !== 'all'
          ? MISC_CATEGORIES.find((c) => c.id === route.miscInfo.category)
          : null;
      pageTitle = matchedCat ? `Miscellaneous Info · ${matchedCat.titleBn}` : 'Miscellaneous Info';
      description =
        'High-yield BCS & job preparation miscellaneous notes covering international treaties, Bangladesh geography & history, general science, Bangla, and English.';
      break;
    }

    case 'question-bank':
    case 'psc-question-bank':
    case 'other-question-bank':
    case 'live-mcq-bank': {
      const baseSlug =
        route.view === 'psc-question-bank'
          ? 'psc-question-bank'
          : route.view === 'other-question-bank'
            ? 'other-exams-bank'
            : route.view === 'live-mcq-bank'
              ? 'live-mcq-bank'
              : 'bcs-question-bank';
      const baseLabel =
        route.view === 'psc-question-bank'
          ? 'PSC Non-Cadre Archive'
          : route.view === 'other-question-bank'
            ? 'Other Exams Archive'
            : route.view === 'live-mcq-bank'
              ? 'Live MCQ Archive'
              : 'BCS Archive';

      path =
        route.bank.subject !== 'all' ? `/${baseSlug}/${route.bank.subject}` : `/${baseSlug}`;

      if (route.bank.tab !== 'all') params.set('tab', route.bank.tab);
      if (route.bank.readFilter !== 'unread') params.set('read', route.bank.readFilter);
      if (route.bank.batch !== 'all') params.set('batch', route.bank.batch);
      if (route.bank.query.trim()) params.set('q', route.bank.query.trim());

      const subLabel =
        route.bank.subject !== 'all' ? SUBJECT_MAP[route.bank.subject]?.nameBn : null;
      const detailParts = [
        subLabel,
        route.bank.batch !== 'all' ? route.bank.batch : null,
        route.bank.tab !== 'all' ? route.bank.tab : null,
      ].filter(Boolean);
      pageTitle = detailParts.length > 0 ? `${baseLabel} · ${detailParts.join(' · ')}` : baseLabel;
      description = `Search and practice curated MCQs across ${baseLabel}.`;
      break;
    }

    case 'topic-bank': {
      const mod = TOPIC_MODULE_MAP[route.topicBank.topicId] ?? TOPIC_MODULES[0];
      const topicId = mod?.id ?? 'bd-constitution';
      path = `/topic-bank/${topicId}`;
      if (route.topicBank.subtopicId && route.topicBank.subtopicId !== 'all') {
        params.set('subtopic', route.topicBank.subtopicId);
      }
      if (route.topicBank.readFilter !== 'all') {
        params.set('read', route.topicBank.readFilter);
      }
      if (route.topicBank.query.trim()) {
        params.set('q', route.topicBank.query.trim());
      }

      const subtopicObj = mod?.subtopics.find((s) => s.id === route.topicBank.subtopicId);
      const detailParts = [mod?.titleBn, subtopicObj?.titleBn].filter(Boolean);
      pageTitle =
        detailParts.length > 0 ? `Topic Chapters · ${detailParts.join(' · ')}` : 'Topic Chapters';
      description =
        mod?.description ??
        'Topic-wise BCS & PSC MCQs with detailed explanations, article references, and instant practice.';
      break;
    }

    case 'subject-blogs': {
      const post = route.subjectBlogs.postId ? BLOG_META_MAP[route.subjectBlogs.postId] : null;
      const slug = post?.subjectSlug ?? route.subjectBlogs.subjectSlug;
      const subjectInfo = slug !== 'all' ? BLOG_SUBJECT_MAP[slug] : null;

      if (post && subjectInfo) {
        path = `/blogs/${subjectInfo.slug}/${post.id}`;
        pageTitle = `${post.title} · বিষয়ভিত্তিক ব্লগ`;
        description = post.excerpt;
      } else {
        path = subjectInfo ? `/blogs/${subjectInfo.slug}` : '/blogs';
        if (route.subjectBlogs.statusFilter !== 'all') {
          params.set('status', route.subjectBlogs.statusFilter);
        }
        if (route.subjectBlogs.onlyTables) {
          params.set('tables', '1');
        }
        if (route.subjectBlogs.query.trim()) {
          params.set('q', route.subjectBlogs.query.trim());
        }
        pageTitle = subjectInfo ? `বিষয়ভিত্তিক ব্লগ · ${subjectInfo.titleBn}` : 'বিষয়ভিত্তিক ব্লগ';
        description =
          subjectInfo?.description ??
          'বিসিএস ও সরকারি চাকরি প্রস্তুতির ১১টি বিষয়ের ৫০৮টি অধ্যায়ভিত্তিক বিস্তারিত ব্লগ, সারণি ও স্টাডি নোট।';
      }
      break;
    }

    case 'syllabus': {
      path = route.syllabus.subject !== 'all' ? `/syllabus/${route.syllabus.subject}` : '/syllabus';
      if (route.syllabus.status !== 'all') params.set('status', route.syllabus.status);
      if (route.syllabus.query.trim()) params.set('q', route.syllabus.query.trim());

      const subLabel =
        route.syllabus.subject !== 'all' ? SUBJECT_MAP[route.syllabus.subject]?.nameBn : null;
      pageTitle = subLabel ? `Syllabus · ${subLabel}` : 'BCS Syllabus Tracker';
      description = 'Track BCS Preliminary syllabus topic mastery and confidence across all 10 subjects.';
      break;
    }

    case 'practice': {
      if (route.practice.subject !== 'all') {
        path = `/practice/${route.practice.subject}`;
        if (route.practice.mode !== 'all') params.set('mode', route.practice.mode);
      } else if (route.practice.mode !== 'all') {
        path = `/practice/${route.practice.mode}`;
      } else {
        path = '/practice';
      }

      if (route.practice.style === 'flashcard') params.set('style', 'flashcard');
      if (route.practice.batchGroup !== 'all') params.set('batch', route.practice.batchGroup);
      if (route.practice.query.trim()) params.set('q', route.practice.query.trim());

      const subLabel =
        route.practice.subject !== 'all' ? SUBJECT_MAP[route.practice.subject]?.nameBn : null;
      const modeLabel =
        route.practice.mode === 'due'
          ? 'Due for Review'
          : route.practice.mode === 'mistakes'
            ? 'Mistakes Drill'
            : route.practice.mode === 'bookmarked'
              ? 'Bookmarked'
              : route.practice.mode === 'custom'
                ? 'My Questions'
                : route.practice.mode === 'unread'
                  ? 'Unread'
                  : route.practice.mode === 'read'
                    ? 'Read'
                    : null;
      const styleLabel = route.practice.style === 'flashcard' ? 'Flashcards' : 'MCQ Practice';
      const detail = [subLabel, modeLabel].filter(Boolean).join(' · ');
      pageTitle = detail ? `${styleLabel} · ${detail}` : styleLabel;
      description = 'Interactive BCS & PSC MCQ drill and active recall flashcards.';
      break;
    }

    case 'model-test': {
      if (route.modelTest.mode === 'mistake_drill') {
        path = '/model-test/mistake-drill';
      } else if (route.modelTest.mode === 'subject_test') {
        path =
          route.modelTest.subject !== 'all'
            ? `/model-test/${route.modelTest.subject}`
            : '/model-test/subject-test';
      } else {
        path = '/model-test';
      }

      if (route.modelTest.batchGroup !== 'all') params.set('stream', route.modelTest.batchGroup);
      if (route.modelTest.batch !== 'all') params.set('batch', route.modelTest.batch);

      const subLabel =
        route.modelTest.subject !== 'all' ? SUBJECT_MAP[route.modelTest.subject]?.nameBn : null;
      pageTitle =
        route.modelTest.mode === 'mistake_drill'
          ? 'Model Test · Mistake Drill'
          : subLabel
            ? `Model Test · ${subLabel}`
            : 'Timed Model Test';
      description = 'Timed BCS & PSC model test simulator with authentic PSC negative marking.';
      break;
    }

    case 'notes': {
      if (route.notes.tab === 'mistakes') {
        path = '/notes/mistakes';
        pageTitle = 'Mistake Vault';
      } else if (route.notes.tab === 'infographics') {
        if (route.notes.infographicId && VALID_INFOGRAPHIC_IDS.has(route.notes.infographicId)) {
          path = `/notes/infographics/${route.notes.infographicId}`;
          const info = STUDY_INFOGRAPHICS.find((item) => item.id === route.notes.infographicId);
          pageTitle = info ? `Infographic · ${info.titleEn}` : 'Study Infographics';
        } else {
          path = '/notes/infographics';
          pageTitle = 'Study Infographics';
        }
      } else {
        path = '/notes';
        pageTitle = 'Revision Notes';
      }

      if (route.notes.subject !== 'all') params.set('subject', route.notes.subject);
      if (route.notes.query.trim()) params.set('q', route.notes.query.trim());

      if (route.notes.subject !== 'all') {
        const subName = SUBJECT_MAP[route.notes.subject]?.nameBn;
        if (subName) pageTitle = `${pageTitle} · ${subName}`;
      }
      description = 'Personal BCS revision notes, mistake vault, and study infographics.';
      break;
    }

    case 'study-log': {
      path = '/study-log';
      pageTitle = 'Focus & Study Log';
      description = 'Pomodoro timer and daily BCS study session tracker.';
      break;
    }

    case 'admin': {
      path = '/admin';
      pageTitle = 'Admin Panel';
      description = 'Workspace access management for approved aspirants.';
      break;
    }
  }

  const query = params.toString();
  const url = query ? `${path}?${query}` : path;
  const fullTitle =
    route.view === 'overview' && route.isRoot
      ? `${APP_BASE_TITLE} — BCS, PSC & Career Preparation Workspace`
      : `${pageTitle} — ${APP_BASE_TITLE}`;

  return {
    url,
    title: fullTitle,
    description,
  };
}
