import type { BcsSubject, SubjectId, SyllabusTopic } from '@/src/types/bcs';
export { RICH_BCS_MCQ_BANK as CURATED_MCQ_BANK } from '@/src/data/bcsQuestions';

export const BCS_SUBJECTS: BcsSubject[] = [
  {
    id: 'bangla',
    nameEn: 'Bangla Language & Literature',
    nameBn: 'বাংলা ভাষা ও সাহিত্য',
    marks: 35,
    shortCode: 'BN',
    focusSummary: 'ব্যাকরণ (১৫) ও বাংলা সাহিত্য (২০)',
  },
  {
    id: 'english',
    nameEn: 'English Language & Literature',
    nameBn: 'ইংরেজি ভাষা ও সাহিত্য',
    marks: 35,
    shortCode: 'EN',
    focusSummary: 'Grammar & Usage (20) and Literature (15)',
  },
  {
    id: 'bangladesh',
    nameEn: 'Bangladesh Affairs',
    nameBn: 'বাংলাদেশ বিষয়াবলি',
    marks: 30,
    shortCode: 'BD',
    focusSummary: 'মুক্তিযুদ্ধ, সংবিধান, অর্থনীতি, শাসনব্যবস্থা ও অর্জন',
  },
  {
    id: 'international',
    nameEn: 'International Affairs',
    nameBn: 'আন্তর্জাতিক বিষয়াবলি',
    marks: 20,
    shortCode: 'IA',
    focusSummary: 'বৈশ্বিক ইতিহাস, ভূ-রাজনীতি, আন্তর্জাতিক সংস্থা ও চুক্তি',
  },
  {
    id: 'geography',
    nameEn: 'Geography, Environment & Disaster',
    nameBn: 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা',
    marks: 10,
    shortCode: 'GEO',
    focusSummary: 'বাংলাদেশের ভৌগোলিক অবস্থান, জলবায়ু ও দুর্যোগ ব্যবস্থাপনা',
  },
  {
    id: 'science',
    nameEn: 'General Science',
    nameBn: 'সাধারণ বিজ্ঞান',
    marks: 15,
    shortCode: 'SCI',
    focusSummary: 'ভৌত বিজ্ঞান, জীববিজ্ঞান ও আধুনিক বিজ্ঞান',
  },
  {
    id: 'ict',
    nameEn: 'Computer & Information Technology',
    nameBn: 'কম্পিউটার ও তথ্যপ্রযুক্তি',
    marks: 15,
    shortCode: 'ICT',
    focusSummary: 'হার্ডওয়্যার, সফটওয়্যার, নেটওয়ার্কিং ও সাইবার নিরাপত্তা',
  },
  {
    id: 'math',
    nameEn: 'Mathematical Reasoning',
    nameBn: 'গাণিতিক যুক্তি',
    marks: 15,
    shortCode: 'MATH',
    focusSummary: 'পাটিগণিত, বীজগণিত, জ্যামিতি ও বিন্যাস-সমাবেশ',
  },
  {
    id: 'mental',
    nameEn: 'Mental Ability',
    nameBn: 'মানসিক দক্ষতা',
    marks: 15,
    shortCode: 'MA',
    focusSummary: 'ভাষাগত যুক্তি, সংখ্যা-শৃঙ্খল, স্থানাঙ্ক ও বানান শুদ্ধি',
  },
  {
    id: 'ethics',
    nameEn: 'Ethics, Values & Good Governance',
    nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন',
    marks: 10,
    shortCode: 'ETH',
    focusSummary: 'সুশাসনের উপাদান, প্রশাসনিক নৈতিকতা ও মূল্যবোধ',
  },
];

export const SUBJECT_MAP: Record<SubjectId, BcsSubject> = BCS_SUBJECTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SubjectId, BcsSubject>
);

export const BCS_SYLLABUS_TOPICS: SyllabusTopic[] = [
  // Bangla (35)
  {
    id: 'bn_grammar_phonology',
    subjectId: 'bangla',
    title: 'ধ্বনি, বর্ণ ও ণ-ত্ব ষ-ত্ব বিধান',
    subtopics: 'ধ্বনি পরিবর্তন, স্বরসঙ্গতি, যুক্তবর্ণ, ণ-ত্ব ও ষ-ত্ব বিধানের ব্যতিক্রম',
    weightHint: '৩–৪ নম্বর',
  },
  {
    id: 'bn_grammar_sandhi_samas',
    subjectId: 'bangla',
    title: 'সন্ধি, সমাস, উপসর্গ ও প্রত্যয়',
    subtopics: 'স্বর ও ব্যঞ্জন সন্ধি, দ্বন্দ্ব-কর্মধারয়-তৎপুরুষ-বহুব্রীহি সমাস, কৃৎ ও তদ্ধিত প্রত্যয়',
    weightHint: '৫–৬ নম্বর',
  },
  {
    id: 'bn_grammar_vocab',
    subjectId: 'bangla',
    title: 'সমার্থক, বিপরীত শব্দ, বাগধারা ও বানান শুদ্ধি',
    subtopics: 'পারিভাষিক শব্দ, এক কথায় প্রকাশ, বাক্য ও বানান শুদ্ধি',
    weightHint: '৫–৬ নম্বর',
  },
  {
    id: 'bn_lit_ancient_medieval',
    subjectId: 'bangla',
    title: 'প্রাচীন ও মধ্যযুগের বাংলা সাহিত্য',
    subtopics: 'চর্যাপদ, শ্রীকৃষ্ণকীর্তন, বৈষ্ণব পদাবলি, মঙ্গলকাব্য, রোমান্টিক প্রণয়োপাখ্যান ও নাথসাহিত্য',
    weightHint: '৫ নম্বর',
  },
  {
    id: 'bn_lit_modern_pioneers',
    subjectId: 'bangla',
    title: 'আধুনিক যুগ ও প্রধান সাহিত্যিকগণ',
    subtopics: 'ফোর্ট উইলিয়াম কলেজ, রবীন্দ্রনাথ, নজরুল, বঙ্কিমচন্দ্র, মধুসূদন, শরৎচন্দ্র, জসীমউদদীন',
    weightHint: '১০ নম্বর',
  },
  {
    id: 'bn_lit_liberation_journals',
    subjectId: 'bangla',
    title: 'মুক্তিযুদ্ধভিত্তিক সাহিত্য ও সাময়িকপত্র',
    subtopics: 'মুক্তিযুদ্ধের উপন্যাস-নাটক-কবিতা, সবুজপত্র, কল্লোল, শিখা, সওগাত ও ভাষা আন্দোলনভিত্তিক রচনা',
    weightHint: '৫ নম্বর',
  },

  // English (35)
  {
    id: 'en_parts_of_speech',
    subjectId: 'english',
    title: 'Parts of Speech, Determiners & Noun/Pronoun',
    subtopics: 'Countable/uncountable, gerund vs participle, relative pronouns, modifiers',
    weightHint: '5 Marks',
  },
  {
    id: 'en_tense_voice_narration',
    subjectId: 'english',
    title: 'Right Form of Verbs, Conditionals, Voice & Narration',
    subtopics: 'Subjunctive mood, zero-to-third conditionals, passive transformations, reported speech',
    weightHint: '5 Marks',
  },
  {
    id: 'en_clauses_correction',
    subjectId: 'english',
    title: 'Clauses, Phrases, Sentence Correction & Prepositions',
    subtopics: 'Noun/adjective/adverb clauses, appropriate prepositions, subject-verb agreement',
    weightHint: '5 Marks',
  },
  {
    id: 'en_vocab_idioms',
    subjectId: 'english',
    title: 'Synonyms, Antonyms, Idioms & Spelling',
    subtopics: 'High-frequency BCS vocabulary, group verbs, one-word substitutions',
    weightHint: '5 Marks',
  },
  {
    id: 'en_lit_periods',
    subjectId: 'english',
    title: 'Periods of English Literature & Shakespeare',
    subtopics: 'Renaissance, Romantic, Victorian, Modern & Post-modern eras; Shakespearean plays & quotes',
    weightHint: '8 Marks',
  },
  {
    id: 'en_lit_authors_terms',
    subjectId: 'english',
    title: 'Major Authors, Literary Terms & Quotations',
    subtopics: 'Wordsworth, Keats, Shelley, Dickens, Eliot, Shaw, Yeats, literary devices (metaphor, irony, elegy)',
    weightHint: '7 Marks',
  },

  // Bangladesh Affairs (30)
  {
    id: 'bd_ancient_history',
    subjectId: 'bangladesh',
    title: 'প্রাচীন বাংলার জনপদ, সুলতানি ও মুঘল আমল',
    subtopics: 'পুণ্ড্র, বঙ্গ, সমতট, পাল ও সেন বংশ, ইলিয়াস শাহী ও স্বাধীন সুলতানি আমল, বারো ভূঁইয়া',
    weightHint: '৬ নম্বর',
  },
  {
    id: 'bd_movement_1947_1971',
    subjectId: 'bangladesh',
    title: 'ভাষা আন্দোলন থেকে মহান মুক্তিযুদ্ধ (১৯৪৭–১৯৭১)',
    subtopics: '১৯৫২ ভাষা আন্দোলন, ১৯৫৪ নির্বাচন, ৬ দফা, ৬৯-এর গণঅভ্যুত্থান, ৭০-এর নির্বাচন, মুজিবনগর সরকার ও ১১ সেক্টর',
    weightHint: '৮ নম্বর',
  },
  {
    id: 'bd_constitution',
    subjectId: 'bangladesh',
    title: 'বাংলাদেশের সংবিধান ও সংশোধনীসমূহ',
    subtopics: 'রাষ্ট্রপরিচালনার মূলনীতি, মৌলিক অধিকার, সংসদ ও বিচার বিভাগ, তফসিল ও গুরুত্বপূর্ণ সংশোধনী',
    weightHint: '৫ নম্বর',
  },
  {
    id: 'bd_economy_budget',
    subjectId: 'bangladesh',
    title: 'বাংলাদেশের অর্থনীতি, বাজেট ও কৃষি-শিল্প',
    subtopics: 'জিডিপি, বৈদেশিক মুদ্রার রিজার্ভ, রেমিট্যান্স, তৈরি পোশাক, অর্থনৈতিক সমীক্ষা ও পঞ্চবার্ষিক পরিকল্পনা',
    weightHint: '৬ নম্বর',
  },
  {
    id: 'bd_culture_mega_projects',
    subjectId: 'bangladesh',
    title: 'জনসংখ্যা, নৃগোষ্ঠী, মেগা প্রকল্প ও জাতীয় অর্জন',
    subtopics: 'ক্ষুদ্র নৃগোষ্ঠী, পদ্মা সেতু, মেট্রোরেল, রূপপুর, স্বীকৃতি ও সমসাময়িক বিষয়াবলি',
    weightHint: '৫ নম্বর',
  },

  // International Affairs (20)
  {
    id: 'ia_geopolitics_history',
    subjectId: 'international',
    title: 'বৈশ্বিক ইতিহাস, ভূ-রাজনীতি ও প্রধান অঞ্চল',
    subtopics: 'প্রথম ও দ্বিতীয় বিশ্বযুদ্ধ, স্নায়ুযুদ্ধ, মধ্যপ্রাচ্য, ইন্দো-প্যাসিফিক ও সীমান্তরেখা',
    weightHint: '৫ নম্বর',
  },
  {
    id: 'ia_un_organizations',
    subjectId: 'international',
    title: 'জাতিসংঘ ও আন্তর্জাতিক সংস্থাসমূহ',
    subtopics: 'UN অঙ্গসংগঠন, বিশ্বব্যাংক, IMF, WTO, SAARC, BIMSTEC, ASEAN, OIC, NATO, BRICS',
    weightHint: '৬ নম্বর',
  },
  {
    id: 'ia_treaties_conventions',
    subjectId: 'international',
    title: 'আন্তর্জাতিক চুক্তি, সনদ ও জলবায়ু কূটনীতি',
    subtopics: 'জেনেভা কনভেনশন, প্যারিস জলবায়ু চুক্তি, COP সম্মেলন, NPT, ওয়েস্টফেলিয়া ও ডব্লিউটিও চুক্তি',
    weightHint: '৫ নম্বর',
  },
  {
    id: 'ia_current_affairs',
    subjectId: 'international',
    title: 'সাম্প্রতিক আন্তর্জাতিক ঘটনা, পুরস্কার ও শীর্ষ সম্মেলন',
    subtopics: 'নোবেল পুরস্কার, G7/G20, কমনওয়েলথ, সাম্প্রতিক নির্বাচন ও বৈশ্বিক সূচক',
    weightHint: '৪ নম্বর',
  },

  // Geography (10)
  {
    id: 'geo_bangladesh_physical',
    subjectId: 'geography',
    title: 'বাংলাদেশের ভূ-প্রকৃতি, নদ-নদী ও সীমান্ত',
    subtopics: 'টার্শিয়ারি পাহাড়, প্লাইস্টোসিন সোপান, নদ-নদীর উৎস ও মোহনা, প্রাকৃতিক সম্পদ',
    weightHint: '৪ নম্বর',
  },
  {
    id: 'geo_environment_climate',
    subjectId: 'geography',
    title: 'পরিবেশ, জীববৈচিত্র্য ও জলবায়ু পরিবর্তন',
    subtopics: 'বায়ুমণ্ডলের স্তর, গ্রিনহাউস গ্যাস, সুন্দরবন ও রামসার সাইট, বায়োম',
    weightHint: '৩ নম্বর',
  },
  {
    id: 'geo_disaster_mgmt',
    subjectId: 'geography',
    title: 'দুর্যোগ ব্যবস্থাপনা চক্র ও প্রাকৃতিক দুর্যোগ',
    subtopics: 'ঘূর্ণিঝড়, বন্যা, ভূমিকম্প বলয়, দুর্যোগ পূর্ব-মধ্য-পরবর্তী ব্যবস্থাপনা',
    weightHint: '৩ নম্বর',
  },

  // Science (15)
  {
    id: 'sci_physics',
    subjectId: 'science',
    title: 'ভৌত বিজ্ঞান: বল, আলো, তাপ, শব্দ ও বিদ্যুৎ',
    subtopics: 'পরিমাপ ও একক, নিউটনের সূত্র, প্রতিসরণ-প্রতিফলন, ওহমের সূত্র, চৌম্বকত্ব ও তেজস্ক্রিয়তা',
    weightHint: '৫ নম্বর',
  },
  {
    id: 'sci_chemistry',
    subjectId: 'science',
    title: 'রসায়ন: মৌল, এসিড-ক্ষার, ধাতু ও দৈনন্দিন রসায়ন',
    subtopics: 'পর্যায় সারণি, pH স্কেল, সংকর ধাতু, জৈব যৌগ, পলিমার ও কাঁচ-সিমেন্ট',
    weightHint: '৫ নম্বর',
  },
  {
    id: 'sci_biology',
    subjectId: 'science',
    title: 'জীববিজ্ঞান: কোষ, মানবদেহ, ভিটামিন ও রোগজীবাণু',
    subtopics: 'রক্ত সংবহন, স্নায়ুতন্ত্র, হরমোন, ভিটামিন ঘাটতিজনিত রোগ, ভাইরাস-ব্যাকটেরিয়া ও জিনতত্ত্ব',
    weightHint: '৫ নম্বর',
  },

  // ICT (15)
  {
    id: 'ict_hardware_memory',
    subjectId: 'ict',
    title: 'কম্পিউটার আর্কিটেকচার, CPU ও মেমোরি',
    subtopics: 'প্রজন্ম, রেজিস্টার, ক্যাশ, RAM/ROM, ইনপুট-আউটপুট ডিভাইস ও বাস',
    weightHint: '৪ নম্বর',
  },
  {
    id: 'ict_number_logic',
    subjectId: 'ict',
    title: 'সংখ্যা পদ্ধতি, কোড ও লজিক গেট',
    subtopics: 'বাইনারি-অক্টাল-হেক্সাডেসিমেল রূপান্তর, ২-এর পরিপূরক, ASCII/Unicode, বুলিয়ান অ্যালজেবরা ও গেট',
    weightHint: '৪ নম্বর',
  },
  {
    id: 'ict_network_security',
    subjectId: 'ict',
    title: 'নেটওয়ার্কিং, ওয়েব, ডেটাবেজ ও সাইবার নিরাপত্তা',
    subtopics: 'OSI/TCP-IP মডেল, টপোলজি, HTTP/DNS, RDBMS-SQL, ক্লাউড কম্পিউটিং ও ম্যালওয়্যার',
    weightHint: '৭ নম্বর',
  },

  // Math (15)
  {
    id: 'math_arithmetic',
    subjectId: 'math',
    title: 'পাটিগণিত: শতকরা, লাভ-ক্ষতি, সুদকষা ও অনুপাত',
    subtopics: 'ঐকিক নিয়ম, ল.সা.গু ও গ.সা.গু, সরল ও চক্রবৃদ্ধি মুনাফা, গড় ও মিশ্রণ',
    weightHint: '৫ নম্বর',
  },
  {
    id: 'math_algebra',
    subjectId: 'math',
    title: 'বীজগণিত: সূচক, লগারিদম, সমীকরণ ও ধারা',
    subtopics: 'মান নির্ণয়, দ্বিঘাত সমীকরণ, অসমতা, সমান্তর ও গুণোত্তর ধারা, সেট ও ফাংশন',
    weightHint: '৫ নম্বর',
  },
  {
    id: 'math_geometry_combo',
    subjectId: 'math',
    title: 'জ্যামিতি, পরিমিতি, বিন্যাস-সমাবেশ ও সম্ভাবনা',
    subtopics: 'ত্রিভুজ, বৃত্ত, বহুভুজের কোণ, ক্ষেত্রফল-আয়তন, Permutation, Combination ও Probability',
    weightHint: '৫ নম্বর',
  },

  // Mental Ability (15)
  {
    id: 'ma_verbal_spelling',
    subjectId: 'mental',
    title: 'ভাষাগত যুক্তি, সাদৃশ্য ও বাংলা/ইংরেজি বানান',
    subtopics: 'Analogy, সম্পর্ক নির্ণয়, শব্দার্থ, আয়না ও পানির প্রতিবিম্ব',
    weightHint: '৫ নম্বর',
  },
  {
    id: 'ma_series_puzzle',
    subjectId: 'mental',
    title: 'সংখ্যা-শৃঙ্খল, ঘড়ি, ক্যালেন্ডার ও দিক নির্ণয়',
    subtopics: 'Missing number, ঘড়ির কাঁটার কোণ, বার নির্ণয়, ত্রিভুজ গণনা ও কোডিং-ডিকোডিং',
    weightHint: '১০ নম্বর',
  },

  // Ethics (10)
  {
    id: 'eth_values_morality',
    subjectId: 'ethics',
    title: 'মূল্যবোধ, নৈতিকতা ও নাগরিক দায়িত্ব',
    subtopics: 'নৈতিকতার উৎস, মূল্যবোধের শ্রেণিবিভাগ, ব্যক্তিগত ও সামাজিক মূল্যবোধ',
    weightHint: '৫ নম্বর',
  },
  {
    id: 'eth_good_governance',
    subjectId: 'ethics',
    title: 'সুশাসন: সংজ্ঞা, স্তম্ভ ও জাতীয় শুদ্ধাচার কৌশল',
    subtopics: 'বিশ্বব্যাংক ও UNDP-র সুশাসন উপাদান, জবাবদিহিতা, স্বচ্ছতা ও আইনের শাসন',
    weightHint: '৫ নম্বর',
  },
];
