import { BLOG_POSTS_META, type SubjectBlogMeta } from '@/src/data/subjectBlogsMeta';

export interface BlogDomainTrack {
  id: 'bangla' | 'english' | 'bangladesh' | 'world' | 'stem';
  titleBn: string;
  shortBn: string;
  subtitleEn: string;
  subjectSlugs: string[];
}

export const BLOG_DOMAIN_TRACKS: BlogDomainTrack[] = [
  {
    id: 'bangladesh',
    titleBn: 'বাংলাদেশ বিষয়াবলি',
    shortBn: 'বাংলাদেশ',
    subtitleEn: 'History, Constitution & Economy',
    subjectSlugs: ['bangladesh-affairs'],
  },
  {
    id: 'bangla',
    titleBn: 'বাংলা ভাষা ও সাহিত্য',
    shortBn: 'বাংলা',
    subtitleEn: 'Grammar & Literature',
    subjectSlugs: ['bangla-grammar', 'bangla-literature'],
  },
  {
    id: 'english',
    titleBn: 'English ভাষা ও সাহিত্য',
    shortBn: 'English',
    subtitleEn: 'Grammar & Literature',
    subjectSlugs: ['english-grammar', 'english-literature'],
  },
  {
    id: 'world',
    titleBn: 'আন্তর্জাতিক, ভূগোল ও নৈতিকতা',
    shortBn: 'আন্তর্জাতিক ও নৈতিকতা',
    subtitleEn: 'World, Geography & Ethics',
    subjectSlugs: ['international-affairs', 'geography-environment', 'ethics-governance'],
  },
  {
    id: 'stem',
    titleBn: 'বিজ্ঞান, গণিত ও ICT',
    shortBn: 'বিজ্ঞান, গণিত ও ICT',
    subtitleEn: 'Science, Math & Computing',
    subjectSlugs: ['daily-science', 'mathematics', 'computer-ict'],
  },
];

export interface BlogThemeCluster {
  id: string;
  titleBn: string;
  order: number;
}

interface ClusterRule {
  id: string;
  titleBn: string;
  pattern: RegExp;
}

const SUBJECT_CLUSTER_RULES: Record<string, ClusterRule[]> = {
  'bangla-literature': [
    {
      id: 'ancient-medieval',
      titleBn: 'প্রাচীন ও মধ্যযুগের সাহিত্য',
      pattern:
        /লিপি|চর্যাপদ|শূন্যপুরাণ|শ্রীকৃষ্ণকীর্তন|মঙ্গলকাব্য|চণ্ডীমঙ্গল|মনসামঙ্গল|অন্নদামঙ্গল|ধর্মমঙ্গল|গঙ্গামঙ্গল|বৈষ্ণব|পদাবলি|মর্সিয়া|পুঁথি|রোসাঙ্গ|আরাকান|দৌলত|আলাওল|চণ্ডীদাস|বিদ্যাপতি|মুকুন্দরাম|ভারতচন্দ্র|কৃত্তিবাস|মৈমনসিংহ|নাথসাহিত্য|অনুবাদ সাহিত্য|রোমান্টিক|সুলতান জমজমা|হানিফা|লায়লী|লায়লী|ইউসুফ|গোরক্ষ|জীবনী সাহিত্য|ময়নামতী/i,
    },
    {
      id: 'prose-institutions',
      titleBn: 'বাংলা গদ্য, প্রতিষ্ঠান ও ধারা',
      pattern:
        /গদ্য|ফোর্ট উইলিয়াম|শ্রীরামপুর|ছাপাখানা|বাংলা একাডেমি|মুসলিম সাহিত্য|কল্লোল|সবুজপত্র|সাময়িকপত্র|পত্র-?পত্রিকা|উপন্যাসের উদ্ভব|নাটকের উদ্ভব|ছোটগল্পের|প্রহসন|মুক্তিযুদ্ধভিত্তিক|ভাষা আন্দোলনভিত্তিক|বিখ্যাত বাংলা উপন্যাস|বাংলা নাটক|সমালোচনা|কবিতার ধারা/i,
    },
    {
      id: 'nineteenth-golden',
      titleBn: 'উনিশ শতক ও প্রধান স্তম্ভ',
      pattern:
        /রবীন্দ্রনাথ|নজরুল|বঙ্কিমচন্দ্র|শরৎচন্দ্র|মাইকেল|মধুসূদন|বিদ্যাসাগর|ঈশ্বরচন্দ্র|মীর মশাররফ|বেগম রোকেয়া|রোকেয়া|জীবনানন্দ|জসীম উদ্দীন|জসীমউদদীন|ফররুখ|সুধীন্দ্রনাথ|বুদ্ধদেব|বিষ্ণু দে|অমিয় চক্রবর্তী|কাজী মোতাহার|দীনবন্ধু|রামমোহন|অক্ষয়কুমার|প্যারীচাঁদ|কালীপ্রসন্ন|গিরিশচন্দ্র|বিহারীলাল|সুকুমার রায়|সত্যেন্দ্রনাথ|মানিক বন্দ্যোপাধ্যায়|বিভূতিভূষণ|তারাশঙ্কর|সমর সেন|প্রেমেন্দ্র|মানিক/i,
    },
    {
      id: 'modern-authors',
      titleBn: 'আধুনিক ও সমসাময়িক কবি-সাহিত্যিক',
      pattern: /.*/,
    },
  ],
  'bangla-grammar': [
    {
      id: 'phonetics-sandhi',
      titleBn: 'ধ্বনিতত্ত্ব, বর্ণ, বানান ও সন্ধি',
      pattern: /ধ্বনি|বর্ণ|বানান|ণ-ত্ব|ষ-ত্ব|সন্ধি|উচ্চারণ/i,
    },
    {
      id: 'morphology-words',
      titleBn: 'শব্দ, পদ, উপসর্গ, প্রত্যয় ও সমাস',
      pattern: /উপসর্গ|প্রত্যয়|প্রত্যয়|সমাস|পদ|লিঙ্গ|বচন|পুরুষ|কারক|বিভক্তি|শব্দ|ধাতু|প্রকৃতি|দ্বিরুক্ত|সংখ্যাবাচক/i,
    },
    {
      id: 'syntax-vocab',
      titleBn: 'বাক্য, বাগধারা ও পারিভাষিক শব্দ',
      pattern: /বাক্য|বাচ্য|উক্তি|বাগধারা|প্রবাদ|এক কথায়|এককথায়|সমার্থক|বিপরীত|পরিভাষা|পারিভাষিক|যতি|বিরাম/i,
    },
    {
      id: 'rhetoric-comp',
      titleBn: 'ছন্দ, অলঙ্কার ও পত্র লিখন',
      pattern: /.*/,
    },
  ],
  'english-grammar': [
    {
      id: 'parts-of-speech',
      titleBn: 'Parts of Speech & Determiners',
      pattern: /noun|pronoun|adjective|verb|adverb|preposition|conjunction|interjection|article|determiner|gender|number|parts of speech/i,
    },
    {
      id: 'tense-clauses',
      titleBn: 'Tense, Voice, Narration & Syntax',
      pattern: /tense|voice|narration|conditional|tag question|taq question|subject-verb|right form|clause|phrase|sentence|transformation|mood|gerund|participle|infinitive/i,
    },
    {
      id: 'vocabulary-idioms',
      titleBn: 'Vocabulary, Idioms & Usage',
      pattern: /.*/,
    },
  ],
  'bangladesh-affairs': [
    {
      id: 'ancient-medieval-bd',
      titleBn: 'পরিচিতি ও প্রাচীন-মধ্যযুগের ইতিহাস',
      pattern: /পরিচিতি|প্রাচীন বাংলা|সুলতান|সালতানাত|মুঘল|পাল|সেন|জনপদ|বাংলার নাম/i,
    },
    {
      id: 'colonial-liberation',
      titleBn: 'ব্রিটিশ আমল, ভাষা আন্দোলন ও মুক্তিযুদ্ধ',
      pattern: /ব্রিটিশ|পলাশী|সিপাহী|ফকির|বিভাগ|পাকিস্তান|ভাষা আন্দোলন|মাতৃভাষা|যুক্তফ্রন্ট|৬ দফা|গণঅভ্যুত্থান|মুক্তিযুদ্ধ|৭ মার্চ|বঙ্গবন্ধু|স্বাধীনতা|খেতাব|বীরশ্রেষ্ঠ|সেক্টর/i,
    },
    {
      id: 'constitution-economy',
      titleBn: 'সংবিধান, প্রশাসন ও অর্থনীতি',
      pattern: /সংবিধান|জাতীয় সংসদ|নির্বাচন|প্রশাসন|অর্থনীতি|বাজেট|ব্যাংক|কৃষি|শিল্প|বাণিজ্য|রপ্তানি|পরিকল্পনা|পঞ্চবার্ষিক|উন্নয়ন|মেগা প্রকল্প/i,
    },
    {
      id: 'geography-achievements',
      titleBn: 'নদ-নদী, সংস্কৃতি, নারী ও প্রথম অর্জন',
      pattern: /.*/,
    },
  ],
  'international-affairs': [
    {
      id: 'civilization-continents',
      titleBn: 'সভ্যতা, ধর্ম ও মহাদেশ পরিচিতি',
      pattern: /আদিম মানব|সভ্যতা|ধর্ম|মহাদেশ|এশিয়া|এশিয়া|ইউরোপ|আফ্রিকা|আমেরিকা|ওশেনিয়া|ওশেনিয়া|অঞ্চল পরিচিতি/i,
    },
    {
      id: 'world-geo-states',
      titleBn: 'বিশ্ব ভূগোল, সীমারেখা ও দেশ পরিচিতি',
      pattern: /দেশ|রাজধানী|আইনসভা|উপনিবেশ|উপজাতি|শহর|নগরী|সীমারেখা|সাগর|মহাসাগর|দ্বীপ|হ্রদ|সমুদ্র বন্দর|স্থলবেষ্টিত|প্রণালী|পর্বত|মরুভূমি|নদী|জলপ্রপাত|ভৌগোলিক উপনাম|পুরাতন নাম|উচ্চতম|বৃহত্তম|অট্টালিকা|বিশ্ববিদ্যালয়|বিমানবন্দর/i,
    },
    {
      id: 'wars-diplomacy-un',
      titleBn: 'যুদ্ধ, কূটনীতি, চুক্তি ও জাতিসংঘ',
      pattern: /যুদ্ধ|বিপ্লব|সামরিক|অপারেশন|অমীমাংসিত|কূটনৈতিক|চুক্তি|সনদ|পারমাণবিক|পরমাণু|জীবাণু|পরিবেশগত|জাতিসংঘ|united nations|সেনাবাহিনী|গোয়েন্দা/i,
    },
    {
      id: 'alliances-awards',
      titleBn: 'বৈশ্বিক জোট, সংস্থা ও পুরস্কার',
      pattern: /.*/,
    },
  ],
  'daily-science': [
    {
      id: 'physics-tech',
      titleBn: 'পদার্থবিজ্ঞান, তাপ, আলো ও তড়িৎ',
      pattern: /আবিষ্কার|যন্ত্রপাতি|পরিমাপ|ভৌত|তরঙ্গ|শব্দ|তাপ|আলো|দর্পণ|লেন্স|তড়িৎ|বিদ্যুৎ|চুম্বক|চৌম্বক|গতি|বল|কাজ|শক্তি|চাপ|আপেক্ষিক|ফোটন|কসমিক|কৃষ্ণ গহবর|ব্ল্যাক হোল|ইলেকট্রনিক্স/i,
    },
    {
      id: 'chemistry',
      titleBn: 'রসায়ন ও পদার্থের গঠন',
      pattern: /রসায়ন|পরমাণু|অণু|মৌল|ধাতু|অধাতু|এসিড|অম্ল|ক্ষার|লবণ|গ্যাস|পানি|কার্বন|পলিমার|কাচ|সিমেন্ট|জারণ|বিজারণ|রাসায়নিক/i,
    },
    {
      id: 'biology-anatomy',
      titleBn: 'জীববিজ্ঞান ও মানবদেহ',
      pattern: /জীব|কোষ|উদ্ভিদ|প্রাণী|মানবদেহ|স্নায়ু|কঙ্কাল|পৌষ্টিক|রেচন|হৃৎপিণ্ড|হৃদরোগ|রক্ত|গ্রন্থি|সংবেদী|শ্বসন|প্রজনন|জিন|বংশগতি|টিস্যু|বাস্তুসংস্থান/i,
    },
    {
      id: 'nutrition-diseases',
      titleBn: 'খাদ্য, পুষ্টি ও রোগব্যাধি',
      pattern: /খাদ্য|পুষ্টি|ভিটামিন|খনিজ|আমিষ|প্রোটিন|শর্করা|স্নেহ|রাফেজ|রোগ|ব্যাধি|মশা|পানিবাহিত|সংক্রামক|ওষুধ|টিকা|ভাইরাস|ব্যাকটেরিয়া/i,
    },
    {
      id: 'earth-space',
      titleBn: 'পৃথিবী, সৌরজগৎ ও মহাকাশ',
      pattern: /.*/,
    },
  ],
  mathematics: [
    {
      id: 'arithmetic-core',
      titleBn: 'সংখ্যা, ভগ্নাংশ ও মৌলিক পাটিগণিত',
      pattern: /বাস্তব সংখ্যা|সংখ্যায়ন|ভগ্নাংশ|ল\.সা\.গু|বর্গ|ভাজক|সংখ্যা/i,
    },
    {
      id: 'arithmetic-applied',
      titleBn: 'শতকরা, অনুপাত, লাভ-ক্ষতি ও বাস্তব অংক',
      pattern: /মিশ্রণ|ঐকিক|শতকরা|লাভ-ক্ষতি|সুদকষা|অনুপাত|গড়|গড়|ঘড়ি|ঘড়ি|সময়|কাজ|গতি|নৌকা/i,
    },
    {
      id: 'algebra-series',
      titleBn: 'বীজগণিত, সূচক, লগারিদম ও ধারা',
      pattern: /বীজগাণিত|উৎপাদক|সূচক|লগারিদম|সমীকরণ|ধারা|সমান্তর|গুণোত্তর/i,
    },
    {
      id: 'geometry-prob',
      titleBn: 'জ্যামিতি, পরিমিতি, সেট ও সম্ভাবনা',
      pattern: /.*/,
    },
  ],
  'computer-ict': [
    {
      id: 'ict-history-num',
      titleBn: 'ইতিহাস, প্রকারভেদ ও সংখ্যা পদ্ধতি',
      pattern: /ইতিহাস|প্রজন্ম|প্রকারভেদ|সংখ্যা পদ্ধতি|বাইনারি|মেশিন কোড/i,
    },
    {
      id: 'hardware-os',
      titleBn: 'হার্ডওয়্যার, মেমোরি ও অপারেটিং সিস্টেম',
      pattern: /সংগঠন|পেরিফেরালস|মেমোরি|অপারেটিং|সফটওয়্যার|সফটওয়্যার|রক্ষণাবেক্ষণ/i,
    },
    {
      id: 'network-db-modern',
      titleBn: 'নেটওয়ার্ক, ডাটাবেজ ও আধুনিক ICT',
      pattern: /.*/,
    },
  ],
};

// Precompute syllabus-logical sequence number for every blog ID:
// Within each subject JSON, posts were originally appended newest-first,
// so reversing within a subject yields natural introductory -> advanced curriculum progression.
const SYLLABUS_INDEX_BY_ID: Record<string, number> = {};
const CHAPTER_NUMBER_BY_ID: Record<string, number> = {};

(() => {
  const bySubject = new Map<string, SubjectBlogMeta[]>();
  for (const meta of BLOG_POSTS_META) {
    const arr = bySubject.get(meta.subjectSlug) ?? [];
    arr.push(meta);
    bySubject.set(meta.subjectSlug, arr);
  }
  const trackOrder = BLOG_DOMAIN_TRACKS.flatMap((t) => t.subjectSlugs);
  let globalIdx = 0;
  for (const slug of trackOrder) {
    const list = bySubject.get(slug) ?? [];
    // Reverse so earliest foundational chapters come first
    const ordered = [...list].reverse();
    ordered.forEach((post, i) => {
      CHAPTER_NUMBER_BY_ID[post.id] = i + 1;
      SYLLABUS_INDEX_BY_ID[post.id] = globalIdx++;
    });
  }
  // Fallback for any post not in trackOrder
  for (const meta of BLOG_POSTS_META) {
    if (SYLLABUS_INDEX_BY_ID[meta.id] === undefined) {
      SYLLABUS_INDEX_BY_ID[meta.id] = globalIdx++;
      CHAPTER_NUMBER_BY_ID[meta.id] = 1;
    }
  }
})();

export function getBlogSyllabusRank(postId: string): number {
  return SYLLABUS_INDEX_BY_ID[postId] ?? 9999;
}

export function getBlogChapterNumber(postId: string): number {
  return CHAPTER_NUMBER_BY_ID[postId] ?? 1;
}

export function getBlogTrackId(subjectSlug: string): BlogDomainTrack['id'] {
  const found = BLOG_DOMAIN_TRACKS.find((t) => t.subjectSlugs.includes(subjectSlug));
  return found?.id ?? 'bangladesh';
}

export function getSubjectThemeRules(subjectSlug: string): ClusterRule[] {
  return SUBJECT_CLUSTER_RULES[subjectSlug] ?? [];
}

export function classifyBlogTheme(post: SubjectBlogMeta): BlogThemeCluster | null {
  const rules = SUBJECT_CLUSTER_RULES[post.subjectSlug];
  if (!rules || rules.length <= 1) return null;
  for (let i = 0; i < rules.length; i += 1) {
    if (rules[i].pattern.test(post.title)) {
      return {
        id: rules[i].id,
        titleBn: rules[i].titleBn,
        order: i,
      };
    }
  }
  const last = rules[rules.length - 1];
  return { id: last.id, titleBn: last.titleBn, order: rules.length - 1 };
}

// Curated comprehensive reference guides for the "সব বিষয়" hub spotlight
export const COMPREHENSIVE_GUIDE_IDS = [
  'blog_enlit_001', // English Literature For BCS | A to Z (41,483w)
  'blog_bd_054', // প্রাচীন বাংলার ইতিহাস (9,055w)
  'blog_eth_001', // সুশাসন - বিসিএস প্রস্তুতি (8,619w)
  'blog_math_005', // বিন্যাস ও সমাবেশ- এ টু জেড আলোচনা (8,732w)
];
