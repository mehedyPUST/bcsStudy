import type { SubjectId } from '@/src/types/bcs';

export type MiscCategoryId =
  | 'international-orgs'
  | 'bangladesh-heritage'
  | 'gk-science'
  | 'bangla-grammar-lit'
  | 'english-grammar-lit';

export interface MiscFactRow {
  label: string;
  value: string;
  /** Optional short recall cue highlighted in Quick Recall Mode */
  recallHighlight?: string;
}

export interface MiscInfoTopic {
  id: string;
  categoryId: MiscCategoryId;
  subjectId: SubjectId;
  title: string;
  subtitle?: string;
  summary: string;
  facts: MiscFactRow[];
  extraPoints?: string[];
  examTip?: string;
  keywords: string[];
}

export interface MiscCategoryMeta {
  id: MiscCategoryId;
  orderLabel: string;
  titleBn: string;
  titleEn: string;
  description: string;
  subjectId: SubjectId;
  accentText: string;
}

export const MISC_CATEGORIES: MiscCategoryMeta[] = [
  {
    id: 'international-orgs',
    orderLabel: '০১',
    titleBn: 'আন্তর্জাতিক সংস্থা ও চুক্তি',
    titleEn: 'International Organizations & Treaties',
    description: 'SCO, রোম সংবিধি (ICC), প্যারিস চুক্তি, গুড ফ্রাইডে চুক্তি ও কমনওয়েলথের গুরুত্বপূর্ণ তথ্য।',
    subjectId: 'international',
    accentText: 'text-sky-700 dark:text-[#38BDF8]',
  },
  {
    id: 'bangladesh-heritage',
    orderLabel: '০২',
    titleBn: 'বাংলাদেশ: ইতিহাস ও ভূগোল',
    titleEn: 'Bangladesh: History, Borders & Geography',
    description: 'সীমান্ত দৈর্ঘ্য, বীরশ্রেষ্ঠ, ইসিএ এলাকা, পাল বংশ, প্রথম বিশ্বকাপ ও আবহাওয়া রাডার।',
    subjectId: 'bangladesh',
    accentText: 'text-emerald-700 dark:text-[#00ED64]',
  },
  {
    id: 'gk-science',
    orderLabel: '০৩',
    titleBn: 'সাধারণ জ্ঞান ও বিজ্ঞান',
    titleEn: 'General Science, Tech & Philosophy',
    description: 'ভৌগোলিক বিস্ময়, মানব মস্তিষ্ক, ক্লাউড কম্পিউটিং (SaaS) ও দর্শন-মূল্যবোধ।',
    subjectId: 'science',
    accentText: 'text-violet-700 dark:text-[#C084FC]',
  },
  {
    id: 'bangla-grammar-lit',
    orderLabel: '০৪',
    titleBn: 'বাংলা ব্যাকরণ ও সাহিত্য',
    titleEn: 'Bangla Grammar, Phonetics & Literature',
    description: 'সমধাতুজ কর্ম, বিপ্রকর্ষ, বাক্যের ৩ গুণ, পুঁথি সাহিত্য, প্রবাসী, আরবি শব্দ ও সমার্থক শব্দ।',
    subjectId: 'bangla',
    accentText: 'text-amber-700 dark:text-[#FFC010]',
  },
  {
    id: 'english-grammar-lit',
    orderLabel: '০৫',
    titleBn: 'ইংরেজি গ্রামার ও ভোকাবুলারি',
    titleEn: 'English Grammar, Idioms & Literature',
    description: 'Gerund, Predicative Adjective, হাই-ইয়েল্ড শব্দভাণ্ডার ও টি. এস. এলিয়টের রচনাবলি।',
    subjectId: 'english',
    accentText: 'text-rose-700 dark:text-[#FB7185]',
  },
];

export const MISC_INFO_TOPICS: MiscInfoTopic[] = [
  // ============================================================================
  // ১. আন্তর্জাতিক সংস্থা ও চুক্তি
  // ============================================================================
  {
    id: 'intl-sco',
    categoryId: 'international-orgs',
    subjectId: 'international',
    title: 'সাংহাই সহযোগিতা সংস্থা (SCO)',
    subtitle: 'Shanghai Cooperation Organisation',
    summary:
      'একটি ইউরেশীয় রাজনৈতিক, অর্থনৈতিক ও নিরাপত্তা সংস্থা; যা মূলত আঞ্চলিক নিরাপত্তা, অর্থনৈতিক সহযোগিতা এবং রাজনৈতিক স্থিতিশীলতা নিশ্চিত করতে কাজ করে।',
    facts: [
      { label: 'ধরন', value: 'ইউরেশীয় রাজনৈতিক, অর্থনৈতিক ও নিরাপত্তা সংস্থা' },
      { label: 'গঠিত', value: '১৫ জুন, ২০০১ (সাংহাই, চীন)', recallHighlight: '১৫ জুন, ২০০১' },
      { label: 'সদরদপ্তর', value: 'বেইজিং, চীন', recallHighlight: 'বেইজিং, চীন' },
      {
        label: 'বর্তমান মহাসচিব',
        value: 'নুরলান ইয়ারমেকবায়েভ (Nurlan Yermekbayev, কাজাখস্তান)',
        recallHighlight: 'Nurlan Yermekbayev',
      },
      {
        label: 'প্রতিষ্ঠাতা সদস্য (৬টি)',
        value: 'চীন, রাশিয়া, কাজাখস্তান, কিরগিজস্তান, তাজিকিস্তান ও উজবেকিস্তান',
        recallHighlight: '৬টি দেশ',
      },
      {
        label: 'বর্তমান পূর্ণাঙ্গ সদস্য (১০টি)',
        value:
          'রাশিয়া, চীন, ভারত, কাজাখস্তান, কিরগিজস্তান, পাকিস্তান, তাজিকিস্তান, উজবেকিস্তান, ইরান এবং বেলারুশ (সর্বশেষ ১০ম সদস্য, ২০২৪)',
        recallHighlight: '১০টি · সর্বশেষ বেলারুশ',
      },
      { label: 'পর্যবেক্ষক রাষ্ট্র', value: 'আফগানিস্তান ও মঙ্গোলিয়া' },
    ],
    extraPoints: [
      '১৯৯৬ সালে "সাংহাই ফাইভ" হিসেবে যাত্রা শুরু হয় এবং ২০০১ সালে উজবেকিস্তান যুক্ত হয়ে SCO গঠিত হয়।',
      'ভারত ও পাকিস্তান ২০১৭ সালে এবং ইরান ২০২৩ সালে পূর্ণাঙ্গ সদস্যপদ লাভ করে।',
      'SCO-এর আঞ্চলিক সন্ত্রাসবিরোধী কাঠামো (RATS)-এর সদরদপ্তর উজবেকিস্তানের তাসখন্দে অবস্থিত।',
    ],
    examTip: 'সদরদপ্তর (বেইজিং) এবং সর্বশেষ ১০ম সদস্য রাষ্ট্র (বেলারুশ, জুলাই ২০২৪) বিসিএস ও অন্যান্য চাকরির পরীক্ষায় প্রায়ই আসে।',
    keywords: ['sco', 'shanghai', 'সাংহাই', 'বেইজিং', 'বেলারুশ', 'nurlan yermekbayev'],
  },
  {
    id: 'intl-rome-statute',
    categoryId: 'international-orgs',
    subjectId: 'international',
    title: 'রোম সংবিধি (Rome Statute)',
    subtitle: 'Rome Statute of the International Criminal Court',
    summary:
      'আন্তর্জাতিক অপরাধ আদালত (ICC) প্রতিষ্ঠার ভিত্তি চুক্তি; যার মাধ্যমে যুদ্ধাপরাধ ও মানবতাবিরোধী গুরুতর অপরাধের আন্তর্জাতিক বিচার পরিচালিত হয়।',
    facts: [
      {
        label: 'পূর্ণ নাম',
        value: 'Rome Statute of the International Criminal Court',
      },
      {
        label: 'মূল উদ্দেশ্য',
        value: 'আন্তর্জাতিক অপরাধ আদালত (ICC) প্রতিষ্ঠা (সদরদপ্তর: দ্য হেগ, নেদারল্যান্ডস)',
        recallHighlight: 'ICC · দ্য হেগ',
      },
      { label: 'গৃহীত', value: '১৭ জুলাই, ১৯৯৮ (রোম সম্মেলনে)', recallHighlight: '১৭ জুলাই, ১৯৯৮' },
      { label: 'কার্যকর', value: '১ জুলাই, ২০০২', recallHighlight: '১ জুলাই, ২০০২' },
      {
        label: 'বিচারিক এখতিয়ার (৪ ধরনের অপরাধ)',
        value:
          '১. গণহত্যা (Genocide), ২. মানবতাবিরোধী অপরাধ, ৩. যুদ্ধাপরাধ (War Crimes), ৪. আগ্রাসনের অপরাধ (২০১০ সালে যুক্ত)',
        recallHighlight: '৪ ধরনের অপরাধ',
      },
    ],
    extraPoints: [
      'বাংলাদেশ ২৩ মার্চ ২০১০ তারিখে দক্ষিণ এশিয়ার প্রথম দেশ হিসেবে রোম সংবিধি অনুসমর্থন (Ratify) করে।',
      'ICC রাষ্ট্রীয় নয়, বরং ব্যক্তির আন্তর্জাতিক অপরাধের বিচার করে (যেখানে ICJ রাষ্ট্রগুলোর মধ্যকার বিরোধ নিষ্পত্তি করে)।',
    ],
    examTip: 'গৃহীত (১৯৯৮) ও কার্যকর (২০০২) সালের পার্থক্য এবং ৪টি অপরাধের তালিকা মনে রাখুন।',
    keywords: ['rome statute', 'icc', 'রোম সংবিধি', 'আন্তর্জাতিক অপরাধ আদালত', 'দ্য হেগ'],
  },
  {
    id: 'intl-paris-agreement',
    categoryId: 'international-orgs',
    subjectId: 'international',
    title: 'প্যারিস চুক্তি (The Paris Agreement)',
    subtitle: 'UNFCCC Climate Treaty (COP21)',
    summary:
      'জলবায়ু পরিবর্তন মোকাবিলা এবং বৈশ্বিক উষ্ণায়ন সীমিত রাখার লক্ষ্যে গৃহীত আইনত বাধ্যতামূলক আন্তর্জাতিক জলবায়ু চুক্তি।',
    facts: [
      { label: 'ধরন', value: 'জলবায়ু পরিবর্তনবিষয়ক আইনত বাধ্যতামূলক আন্তর্জাতিক চুক্তি' },
      {
        label: 'গৃহীত',
        value: '১২ ডিসেম্বর, ২০১৫ (COP21 সম্মেলন, প্যারিস)',
        recallHighlight: '১২ ডিসেম্বর, ২০১৫ (COP21)',
      },
      { label: 'কার্যকর', value: '৪ নভেম্বর, ২০১৬', recallHighlight: '৪ নভেম্বর, ২০১৬' },
      {
        label: 'প্রধান লক্ষ্য',
        value:
          'বৈশ্বিক গড় তাপমাত্রা বৃদ্ধি প্রাক-শিল্প যুগের তুলনায় ২° সেলসিয়াসের অনেক নিচে রাখা এবং ১.৫° সেলসিয়াসের মধ্যে সীমাবদ্ধ রাখার প্রচেষ্টা চালানো',
        recallHighlight: '১.৫°C – ২°C সীমা',
      },
    ],
    extraPoints: [
      'অংশগ্রহণকারী দেশগুলো প্রতি ৫ বছর পরপর নিজ নিজ নির্গমন কমানোর লক্ষ্যমাত্রা (NDC) হালনাগাদ করে।',
    ],
    examTip: 'COP21 (প্যারিস, ২০১৫) ও কার্যকর হওয়ার তারিখ (৪ নভেম্বর, ২০১৬) পরীক্ষায় খুব কমন প্রশ্ন।',
    keywords: ['paris agreement', 'cop21', 'প্যারিস চুক্তি', 'জলবায়ু', '১.৫ ডিগ্রি'],
  },
  {
    id: 'intl-good-friday',
    categoryId: 'international-orgs',
    subjectId: 'international',
    title: 'গুড ফ্রাইডে চুক্তি (Good Friday Agreement)',
    subtitle: 'Belfast Agreement (1998)',
    summary:
      'উত্তর আয়ারল্যান্ডের দীর্ঘ ৩০ বছরের রক্তক্ষয়ী রাজনৈতিক ও সাম্প্রদায়িক সংঘাত ("দ্য ট্রাবলস") নিরসনের ঐতিহাসিক শান্তি চুক্তি।',
    facts: [
      { label: 'অন্য নাম', value: 'বেলফাস্ট চুক্তি (Belfast Agreement)', recallHighlight: 'বেলফাস্ট চুক্তি' },
      {
        label: 'উদ্দেশ্য',
        value: 'উত্তর আয়ারল্যান্ডে "দ্য ট্রাবলস" (The Troubles) নামে পরিচিত ৩০ বছরের সহিংস সংঘাতের অবসান ঘটানো',
        recallHighlight: 'উত্তর আয়ারল্যান্ড · The Troubles',
      },
      { label: 'স্বাক্ষরিত', value: '১০ এপ্রিল, ১৯৯৮', recallHighlight: '১০ এপ্রিল, ১৯৯৮' },
    ],
    extraPoints: [
      'এই চুক্তিটি ১৯৯৮ সালের গুড ফ্রাইডে দিনে স্বাক্ষরিত হওয়ায় "গুড ফ্রাইডে চুক্তি" নামে পরিচিত এবং গণভোটের মাধ্যমে অনুমোদিত হয়।',
    ],
    keywords: ['good friday', 'belfast', 'গুড ফ্রাইডে', 'বেলফাস্ট চুক্তি', 'উত্তর আয়ারল্যান্ড', 'the troubles'],
  },
  {
    id: 'intl-commonwealth',
    categoryId: 'international-orgs',
    subjectId: 'international',
    title: 'কমনওয়েলথ (The Commonwealth)',
    subtitle: '56 Member Nations',
    summary:
      'স্বাধীন ও সার্বভৌম রাষ্ট্রগুলোর স্বেচ্ছাসেবী আন্তর্জাতিক সংস্থা, যা মূলত ব্রিটিশ সাম্রাজ্যভুক্ত প্রাক্তন দেশ এবং পরবর্তীতে যোগদানকারী রাষ্ট্রসমূহ নিয়ে গঠিত।',
    facts: [
      { label: 'ধরন', value: 'স্বাধীন ও সার্বভৌম রাষ্ট্রের স্বেচ্ছাসেবী সংস্থা' },
      {
        label: 'সদস্যসংখ্যা',
        value: '৫৬টি (এর মধ্যে ৩৩টি ক্ষুদ্র রাষ্ট্র বা দ্বীপরাষ্ট্র)',
        recallHighlight: '৫৬টি (৩৩টি ক্ষুদ্র রাষ্ট্র)',
      },
      {
        label: 'সর্বশেষ সদস্য',
        value: 'গ্যাবন ও টোগো (জুন ২০২২-এ কিগালি CHOGM-এ ৫৫ ও ৫৬তম সদস্য হিসেবে যোগদান)',
        recallHighlight: 'গ্যাবন ও টোগো (জুন ২০২২)',
      },
      { label: 'প্রধান (Head)', value: 'রাজা তৃতীয় চার্লস (King Charles III)', recallHighlight: 'রাজা তৃতীয় চার্লস' },
      {
        label: 'CHOGM 2026',
        value: 'অ্যান্টিগুয়া ও বারবুডার রাজধানী সেন্ট জনস-এ অনুষ্ঠিত (নভেম্বর ২০২৬)',
        recallHighlight: 'সেন্ট জনস, অ্যান্টিগুয়া ও বারবুডা',
      },
    ],
    extraPoints: [
      'কমনওয়েলথের সদরদপ্তর লন্ডনের মার্লবোরো হাউসে (Marlborough House) অবস্থিত।',
      'বাংলাদেশ ১৮ এপ্রিল, ১৯৭২ তারিখে কমনওয়েলথের ৩২তম সদস্য হিসেবে যোগদান করে।',
      '২০২৪ সালের CHOGM অনুষ্ঠিত হয় সামোয়ার রাজধানী আপিয়াতে (Apia) এবং ২০২৬ সালের CHOGM অ্যান্টিগুয়া ও বারবুডার সেন্ট জনসে।',
    ],
    examTip: 'মোট সদস্য ৫৬টি, সর্বশেষ ২ সদস্য (গ্যাবন ও টোগো — ২০২২), এবং CHOGM ২০২৬-এর ভেন্যু (সেন্ট জনস) আলাদাভাবে খেয়াল রাখুন।',
    keywords: ['commonwealth', 'কমনওয়েলথ', 'গ্যাবন', 'টোগো', 'chogm', 'অ্যান্টিগুয়া', 'চার্লস'],
  },

  // ============================================================================
  // ২. বাংলাদেশ: ইতিহাস ও ভূগোল
  // ============================================================================
  {
    id: 'bd-india-border',
    categoryId: 'bangladesh-heritage',
    subjectId: 'bangladesh',
    title: 'বাংলাদেশ-ভারত ও আন্তর্জাতিক সীমান্ত',
    subtitle: 'Border Length & Neighboring Indian States',
    summary:
      'বাংলাদেশের সাথে ভারতের দীর্ঘ স্থলসীমান্ত রয়েছে, যা ভারতের ৫টি রাজ্যের সাথে সংযুক্ত। দক্ষিণ-পূর্বে মিয়ানমারের সাথেও স্থলসীমান্ত রয়েছে।',
    facts: [
      { label: 'ভারতের সাথে মোট দৈর্ঘ্য', value: 'প্রায় ৪,০৯৬ কিলোমিটার (৪,০৯৬.৭ কিমি)', recallHighlight: 'প্রায় ৪,০৯৬ কিমি' },
      {
        label: 'পশ্চিমবঙ্গ (সর্বোচ্চ)',
        value: 'প্রায় ২,২১৭ কিমি',
        recallHighlight: '২,২১৭ কিমি',
      },
      { label: 'ত্রিপুরা', value: 'প্রায় ৮৫৬ কিমি', recallHighlight: '৮৫৬ কিমি' },
      { label: 'মেঘালয়', value: 'প্রায় ৪৪৩ কিমি', recallHighlight: '৪৪৩ কিমি' },
      { label: 'মিজোরাম', value: 'প্রায় ৩১৮ কিমি', recallHighlight: '৩১৮ কিমি' },
      { label: 'আসাম (সর্বনিম্ন)', value: 'প্রায় ২৬২–২৬৩ কিমি', recallHighlight: '২৬২–২৬৩ কিমি' },
      { label: 'মিয়ানমার সীমান্ত', value: 'প্রায় ২৭১ কিমি (দক্ষিণ-পূর্বে নাফ নদী ও পার্বত্য সীমান্ত)', recallHighlight: 'প্রায় ২৭১ কিমি' },
    ],
    extraPoints: [
      'বাংলাদেশের মোট ৩২টি জেলার সাথে আন্তর্জাতিক সীমান্ত রয়েছে — ভারতের সাথে ৩০টি এবং মিয়ানমারের সাথে ৩টি (রাঙামাটি একমাত্র জেলা যার সাথে উভয় দেশের সীমান্ত রয়েছে)।',
      'ভারত-বাংলাদেশ সীমান্ত বিশ্বের পঞ্চম দীর্ঘতম স্থলসীমান্ত।',
    ],
    examTip: 'ভারতের ৫টি রাজ্যের দৈর্ঘ্যের ক্রম: পশ্চিমবঙ্গ > ত্রিপুরা > মেঘালয় > মিজোরাম > আসাম।',
    keywords: ['সীমান্ত', 'ভারত', '৪০৯৬', 'পশ্চিমবঙ্গ', 'ত্রিপুরা', 'মেঘালয়', 'মিজোরাম', 'আসাম', 'মিয়ানমার'],
  },
  {
    id: 'bd-munshi-abdur-rouf',
    categoryId: 'bangladesh-heritage',
    subjectId: 'bangladesh',
    title: 'বীরশ্রেষ্ঠ মুন্সী আব্দুর রউফ',
    subtitle: 'মুক্তিযুদ্ধের ১ নং সেক্টরের বীরশ্রেষ্ঠ',
    summary:
      'বাংলাদেশের স্বাধীনতা যুদ্ধের অন্যতম বীরশ্রেষ্ঠ। ১ নং সেক্টরের অধীনে পার্বত্য চট্টগ্রামের রাঙামাটি-মহালছড়ি নৌপথে পাকিস্তানি বাহিনীর বিরুদ্ধে বীরত্বপূর্ণ লড়াইয়ে শহীদ হন।',
    facts: [
      { label: 'পরিচয় ও পদবি', value: 'তৎকালীন ইপিআর (বর্তমান বিজিবি)-এর ল্যান্স নায়েক', recallHighlight: 'ইপিআর ল্যান্স নায়েক' },
      { label: 'যুদ্ধের সেক্টর', value: '১ নং সেক্টর (পার্বত্য চট্টগ্রাম অঞ্চল)', recallHighlight: '১ নং সেক্টর' },
      { label: 'শাহাদাৎবরণ', value: '২০ এপ্রিল, ১৯৭১ (বুড়িঘাট, নানিয়ারচর, রাঙামাটি)', recallHighlight: '২০ এপ্রিল, ১৯৭১' },
      { label: 'সমাধিস্থল', value: 'বুড়িঘাট, নানিয়ারচর, রাঙামাটি', recallHighlight: 'নানিয়ারচর, রাঙামাটি' },
    ],
    extraPoints: [
      'তাঁর জন্মস্থান ফরিদপুর জেলার মধুখালী উপজেলার কামারখালী/সালামতপুর (বর্তমানে রউফনগর) গ্রামে।',
      'বুড়িঘাটে চিংড়িখালের পাড়ে একাই মেশিনগান চালিয়ে সহযোদ্ধাদের নিরাপদ স্থানে সরে যাওয়ার সুযোগ করে দিয়েছিলেন।',
    ],
    keywords: ['বীরশ্রেষ্ঠ', 'মুন্সী আব্দুর রউফ', 'নানিয়ারচর', 'রাঙামাটি', '১ নং সেক্টর', '১৯৭১'],
  },
  {
    id: 'bd-eca-areas',
    categoryId: 'bangladesh-heritage',
    subjectId: 'geography',
    title: 'প্রতিবেশগত সংকটাপন্ন এলাকা (ECA)',
    subtitle: 'Ecologically Critical Areas in Bangladesh',
    summary:
      'বাংলাদেশ পরিবেশ সংরক্ষণ আইন, ১৯৯৫ অনুযায়ী জীববৈচিত্র্য ও ভঙ্গুর প্রতিবেশ রক্ষায় পরিবেশ অধিদপ্তর (DoE) কর্তৃক ঘোষিত বিশেষ সংরক্ষিত অঞ্চল।',
    facts: [
      { label: 'মোট ECA সংখ্যা', value: '১৩টি', recallHighlight: '১৩টি' },
      {
        label: 'উল্লেখযোগ্য উদাহরণ',
        value: 'হাকালুকি হাওর, টাঙ্গুয়ার হাওর, সুন্দরবন সংলগ্ন ১০ কিমি এলাকা, সেন্ট মার্টিন দ্বীপ, কক্সবাজার-টেকনাফ সৈকত',
        recallHighlight: 'হাকালুকি হাওর · টাঙ্গুয়ার হাওর',
      },
      {
        label: 'ঘোষিত নদ-নদী ও লেক',
        value: 'বুড়িগঙ্গা, শীতলক্ষ্যা, তুরাগ, বালু, পিয়াইন নদী এবং গুলশান-বারিধারা লেক (অন্য দুটি: সোনাদিয়া দ্বীপ ও মারজাত বাঁওড়)',
      },
    ],
    extraPoints: [
      'হাকালুকি হাওর (সিলেট ও মৌলভীবাজার) বাংলাদেশের বৃহত্তম হাওর (২৩৮টিরও বেশি বিল সমন্বয়ে গঠিত)।',
      'টাঙ্গুয়ার হাওর (সুনামগঞ্জ) ECA-এর পাশাপাশি আন্তর্জাতিকভাবে স্বীকৃত একটি রামসার সাইট (Ramsar Site)।',
    ],
    examTip: 'মোট ১৩টি ECA এবং ঢাকার চারপাশের ৪টি নদী (বুড়িগঙ্গা, শীতলক্ষ্যা, তুরাগ, বালু) মনে রাখা জরুরি।',
    keywords: ['eca', 'প্রতিবেশগত সংকটাপন্ন', 'হাকালুকি', 'টাঙ্গুয়ার', 'সেন্ট মার্টিন', '১৩টি'],
  },
  {
    id: 'bd-pala-dynasty',
    categoryId: 'bangladesh-heritage',
    subjectId: 'bangladesh',
    title: 'পাল বংশ ও প্রাচীন বাংলার ঐতিহ্য',
    subtitle: 'Pala Dynasty & Buddhist Manuscripts',
    summary:
      'বাংলায় অরাজকতাময় "মাৎস্যন্যায়" যুগের অবসান ঘটিয়ে গোপালের নেতৃত্বে পাল বংশ প্রতিষ্ঠিত হয়; যা প্রায় ৪০০ বছর স্থায়ী হয়ে শিল্প, স্থাপত্য ও বৌদ্ধ শিক্ষার স্বর্ণযুগ রচনা করে।',
    facts: [
      { label: 'প্রতিষ্ঠাতা', value: 'গোপাল (আনুমানিক ৭৫০ খ্রিস্টাব্দ)', recallHighlight: 'গোপাল (৭৫০ খ্রি.)' },
      { label: 'শাসনকাল', value: 'প্রায় ৪০০ বছর (অষ্টম–দ্বাদশ শতাব্দী)' },
      {
        label: 'অন্যতম প্রাচীন পাণ্ডুলিপি',
        value: 'অষ্টসাহস্রিকা প্রজ্ঞাপারমিতা (Ashtasahasrika Prajnaparamita) — পাল যুগের চিত্রিত তালপাতার বৌদ্ধ পাণ্ডুলিপি',
        recallHighlight: 'অষ্টসাহস্রিকা প্রজ্ঞাপারমিতা',
      },
    ],
    extraPoints: [
      'ধর্মপাল ছিলেন পাল বংশের সর্বশ্রেষ্ঠ সম্রাট; তিনি নওগাঁয় সোমপুর মহাবিহার (পাহাড়পুর) ও বিক্রমশীলা মহাবিহার প্রতিষ্ঠা করেন।',
      'দ্বিতীয় মহীপাল বা রামপাল আমলে বরেন্দ্র বিদ্রোহ (কৈবর্ত বিদ্রোহ — দিব্য/ভীম) সংঘটিত হয়।',
    ],
    keywords: ['পাল বংশ', 'গোপাল', 'মাৎস্যন্যায়', 'অষ্টসাহস্রিকা প্রজ্ঞাপারমিতা', 'ধর্মপাল', 'সোমপুর'],
  },
  {
    id: 'bd-cricket-wc-1999',
    categoryId: 'bangladesh-heritage',
    subjectId: 'bangladesh',
    title: 'ওয়ানডে ক্রিকেট বিশ্বকাপে বাংলাদেশের যাত্রা',
    subtitle: '1999 ICC Cricket World Cup',
    summary:
      '১৯৯৭ সালে আইসিসি ট্রফি জয়ের পর ১৯৯৯ সালের ইংল্যান্ড বিশ্বকাপে বাংলাদেশ প্রথমবারের মতো মূলপর্বে অংশগ্রহণ করে।',
    facts: [
      { label: 'প্রথম অংশগ্রহণ', value: '১৯৯৯ সালের আইসিসি ক্রিকেট বিশ্বকাপ (ইংল্যান্ড)', recallHighlight: '১৯৯৯ বিশ্বকাপ' },
      { label: 'অধিনায়ক', value: 'আমিনুল ইসলাম বুলবুল', recallHighlight: 'আমিনুল ইসলাম বুলবুল' },
      { label: 'ঐতিহাসিক জয়', value: 'স্কটল্যান্ড এবং পাকিস্তানকে (৬২ রানে, নর্দাম্পটন) পরাজিত করে' },
    ],
    extraPoints: [
      'এই সাফল্যের ধারাবাহিকতায় ২০০০ সালের ২৬ জুন বাংলাদেশ আইসিসি-র পূর্ণাঙ্গ সদস্য (Test Status) লাভ করে।',
    ],
    keywords: ['বিশ্বকাপ', 'ক্রিকেট', '১৯৯৯', 'আমিনুল ইসলাম', 'পাকিস্তান', 'স্কটল্যান্ড'],
  },
  {
    id: 'bd-fisheries-radar',
    categoryId: 'bangladesh-heritage',
    subjectId: 'geography',
    title: 'মৎস্য ও আবহাওয়া রাডার স্টেশন (বাংলাদেশ)',
    subtitle: 'Bagda Shrimp & BMD Weather Radar Network',
    summary:
      'বাংলাদেশের উপকূলীয় অর্থনীতিতে গুরুত্বপূর্ণ বাগদা চিংড়ির বৈজ্ঞানিক নাম এবং ঘূর্ণিঝড় ও দুর্যোগ পূর্বাভাসের রাডার নেটওয়ার্ক সংক্রান্ত তথ্য।',
    facts: [
      {
        label: 'বাগদা চিংড়ির বৈজ্ঞানিক নাম',
        value: 'Penaeus monodon (পেনিয়াস মনোডন)',
        recallHighlight: 'Penaeus monodon',
      },
      {
        label: 'আবহাওয়া রাডার স্টেশন (৫টি)',
        value: 'ঢাকা (আগারগাঁও), কক্সবাজার, খেপুপাড়া (পটুয়াখালী), রংপুর এবং মৌলভীবাজার',
        recallHighlight: '৫টি রাডার স্টেশন',
      },
    ],
    extraPoints: [
      'মিঠাপানির গলদা চিংড়ির বৈজ্ঞানিক নাম Macrobrachium rosenbergii।',
      'বাংলাদেশ আবহাওয়া অধিদপ্তর (BMD) প্রতিরক্ষা মন্ত্রণালয়ের অধীন একটি সংস্থা।',
    ],
    keywords: ['বাগদা চিংড়ি', 'penaeus monodon', 'রাডার', 'কক্সবাজার', 'খেপুপাড়া', 'রংপুর', 'মৌলভীবাজার'],
  },

  // ============================================================================
  // ৩. সাধারণ জ্ঞান ও বিজ্ঞান
  // ============================================================================
  {
    id: 'gk-bay-of-fundy',
    categoryId: 'gk-science',
    subjectId: 'geography',
    title: 'ফান্ডি উপসাগর (Bay of Fundy)',
    subtitle: 'Highest Tidal Range in the World',
    summary:
      'উত্তর আমেরিকার আটলান্টিক উপকূলে অবস্থিত উপসাগর, যা পৃথিবীর সর্বোচ্চ জোয়ার-ভাটার পার্থক্যের জন্য বিশ্বজুড়ে পরিচিত।',
    facts: [
      {
        label: 'অবস্থান',
        value: 'উত্তর আমেরিকার আটলান্টিক উপকূলে কানাডার নিউ ব্রান্সউইক ও নোভা স্কশিয়ার মধ্যে',
        recallHighlight: 'কানাডা',
      },
      {
        label: 'প্রধান বৈশিষ্ট্য',
        value: 'বিশ্বে সর্বোচ্চ জোয়ার-ভাটার পার্থক্য (প্রায় ১৬ মিটার বা ৫০ ফুটের বেশি)',
        recallHighlight: 'সর্বোচ্চ জোয়ার-ভাটা (~১৬ মি.)',
      },
    ],
    keywords: ['bay of fundy', 'ফান্ডি উপসাগর', 'কানাডা', 'জোয়ার-ভাটা'],
  },
  {
    id: 'gk-cerebellum',
    categoryId: 'gk-science',
    subjectId: 'science',
    title: 'সেরিবেলাম (Cerebellum)',
    subtitle: 'The Little Brain — Balance & Coordination',
    summary:
      'মানব মস্তিষ্কের পশ্চাৎমস্তিষ্কের একটি গুরুত্বপূর্ণ অংশ, যা দেহের ভারসাম্য ও পেশির সমন্বয় রক্ষায় মুখ্য ভূমিকা পালন করে।',
    facts: [
      { label: 'পরিচিতি', value: '"ছোট মস্তিষ্ক" (Little Brain) নামে পরিচিত', recallHighlight: 'Little Brain' },
      { label: 'অবস্থান', value: 'পশ্চাৎমস্তিষ্ক (Hindbrain)-এর অংশ' },
      {
        label: 'প্রধান কাজ',
        value: 'দেহের ভারসাম্য রক্ষা (Balance), অঙ্গভঙ্গি (Posture) ও ঐচ্ছিক পেশির সমন্বিত সঞ্চালন নিয়ন্ত্রণ',
        recallHighlight: 'দেহের ভারসাম্য রক্ষা',
      },
    ],
    extraPoints: [
      'বৃহৎ মস্তিষ্ক বা সেরিব্রাম (Cerebrum) চিন্তা, স্মৃতি, বুদ্ধিমত্তা ও সচেতন অনুভূতি নিয়ন্ত্রণ করে; আর মেডুলা অবলংগাটা শ্বাস-প্রশ্বাস ও হৃদস্পন্দন নিয়ন্ত্রণ করে।',
    ],
    keywords: ['cerebellum', 'সেরিবেলাম', 'little brain', 'মস্তিষ্ক', 'ভারসাম্য'],
  },
  {
    id: 'gk-cloud-minicomputer',
    categoryId: 'gk-science',
    subjectId: 'ict',
    title: 'কম্পিউটার প্রযুক্তি: SaaS ও মিনিকম্পিউটার',
    subtitle: 'Cloud Delivery Model & Mid-range Systems',
    summary:
      'আধুনিক ক্লাউড কম্পিউটিংয়ের সফটওয়্যার ডেলিভারি মডেল এবং ঐতিহ্যবাহী মধ্যম ক্ষমতাসম্পন্ন কম্পিউটার শ্রেণির ধারণা।',
    facts: [
      {
        label: 'SaaS (Software as a Service)',
        value: 'ক্লাউড কম্পিউটিংয়ের একটি মডেল যেখানে ইন্টারনেটের মাধ্যমে ব্যবহারযোগ্য সফটওয়্যার সেবা সরবরাহ করা হয় (যেমন: Google Workspace, Microsoft 365)',
        recallHighlight: 'Software as a Service',
      },
      {
        label: 'মিনিকম্পিউটার (Minicomputer)',
        value: 'মেইনফ্রেম ও মাইক্রোকম্পিউটারের মাঝামাঝি আকার ও ক্ষমতাসম্পন্ন মধ্যম সারির কম্পিউটার (একসাথে বহু ব্যবহারকারী কাজ করতে পারে; যেমন PDP-11, VAX)',
        recallHighlight: 'মেইনফ্রেম ও মাইক্রোর মাঝামাঝি',
      },
    ],
    extraPoints: [
      'ক্লাউড কম্পিউটিংয়ের তিনটি প্রধান সার্ভিস মডেল হলো: IaaS (Infrastructure), PaaS (Platform) এবং SaaS (Software)।',
    ],
    keywords: ['saas', 'cloud', 'minicomputer', 'মিনিকম্পিউটার', 'ক্লাউড', 'ict'],
  },
  {
    id: 'gk-philosophy-values',
    categoryId: 'gk-science',
    subjectId: 'ethics',
    title: 'মূল্যবোধ ও দর্শন (Values & Philosophy)',
    subtitle: 'Process and Reality & Eternal Values',
    summary:
      'বিসিএস নৈতিকতা, মূল্যবোধ ও সুশাসন অংশের জন্য গুরুত্বপূর্ণ দার্শনিক গ্রন্থ ও পরম মানবিক মূল্যবোধসমূহ।',
    facts: [
      {
        label: 'Process and Reality',
        value: 'বিখ্যাত ব্রিটিশ গণিতবিদ ও দার্শনিক আলফ্রেড নর্থ হোয়াইটহেড (Alfred North Whitehead, ১৯২৯) রচিত প্রসেস ফিলোসফির মূল গ্রন্থ',
        recallHighlight: 'Alfred North Whitehead',
      },
      {
        label: 'পরম মূল্যবোধ (শাশ্বত মূল্যবোধ)',
        value: 'সত্য (Truth), সুন্দর (Beauty) ও মঙ্গল (Goodness)',
        recallHighlight: 'সত্য, সুন্দর ও মঙ্গল',
      },
    ],
    extraPoints: [
      'নৈতিকতা ও সুশাসনের ক্ষেত্রে সামাজিক, সাংস্কৃতিক, ধর্মীয়, পেশাগত ও গণতান্ত্রিক মূল্যবোধের পাশাপাশি "সত্য, সুন্দর ও মঙ্গল"-কে শাশ্বত বা পরম আদর্শ হিসেবে বিবেচনা করা হয়।',
    ],
    keywords: ['whitehead', 'process and reality', 'মূল্যবোধ', 'দর্শন', 'সত্য সুন্দর মঙ্গল', 'ethics'],
  },

  // ============================================================================
  // ৪. বাংলা ব্যাকরণ ও সাহিত্য
  // ============================================================================
  {
    id: 'bn-somodhatuj-kormo',
    categoryId: 'bangla-grammar-lit',
    subjectId: 'bangla',
    title: 'সমধাতুজ কর্ম (বা ধাত্বর্থক কর্ম)',
    subtitle: 'Cognate Object in Bangla Grammar',
    summary:
      'বাক্যের ক্রিয়াপদ ও কর্মপদ যদি একই ধাতু (Verb root) থেকে গঠিত বা নিষ্পন্ন হয়, তবে সেই কর্মপদকে সমধাতুজ কর্ম বলে।',
    facts: [
      {
        label: 'সংজ্ঞা',
        value: 'বাক্যের ক্রিয়া ও কর্ম একই ধাতু থেকে নিষ্পন্ন হলে তাকে সমধাতুজ কর্ম বলে',
        recallHighlight: 'একই ধাতু থেকে ক্রিয়া ও কর্ম',
      },
      {
        label: 'উদাহরণ ১',
        value: 'সে বড় মার মেরেছে (√মার্ ধাতু থেকে "মার" ও "মেরেছে")',
        recallHighlight: 'মার মেরেছে',
      },
      {
        label: 'উদাহরণ ২',
        value: 'খুব এক ঘুম ঘুমিয়েছি / কী খেলাই না খেলেছে / আর কত কান্না কাঁদবে',
      },
    ],
    examTip: 'একই ধাতু থেকে ক্রিয়া + করণ পদ গঠিত হলে তা সমধাতুজ করণ হয় (যেমন: মায়ার বাঁধনে বেঁধেছে)। কর্ম ও করণের পার্থক্য খেয়াল রাখুন।',
    keywords: ['সমধাতুজ কর্ম', 'ধাত্বর্থক', 'কারক', 'মার মেরেছে', 'ঘুম ঘুমিয়েছি'],
  },
  {
    id: 'bn-biprokorsho',
    categoryId: 'bangla-grammar-lit',
    subjectId: 'bangla',
    title: 'বিপ্রকর্ষ বা স্বরভক্তি',
    subtitle: 'ধ্বনি পরিবর্তনের নিয়ম (Anaptyxis)',
    summary:
      'উচ্চারণের সুবিধার জন্য সংযুক্ত ব্যঞ্জনধ্বনির মাঝখানে স্বরধ্বনি নিয়ে এসে যুক্তব্যঞ্জন ভেঙে দেওয়ার ধ্বনিতাত্ত্বিক প্রক্রিয়া।',
    facts: [
      {
        label: 'সংজ্ঞা',
        value: 'উচ্চারণের সুবিধার জন্য যুক্তব্যঞ্জনের মাঝখানে স্বরধ্বনি আনা হলে তাকে বিপ্রকর্ষ বা স্বরভক্তি বলে',
        recallHighlight: 'যুক্তব্যঞ্জনের মাঝে স্বরধ্বনি আগমন',
      },
      {
        label: 'প্রধান উদাহরণ',
        value: 'রত্ন → রতন, ধর্ম → ধরম, প্রীতি → পিরীতি, গ্রাম → গেরাম, কর্ম → করম, শ্লোক → শোলোক, মুক্তা → মুকুতা',
        recallHighlight: 'রত্ন → রতন · ধর্ম → ধরম',
      },
    ],
    extraPoints: [
      'বিপরীতে শব্দের শুরুতে স্বরধ্বনি এলে "আদি স্বরাগম" (স্কুল → ইস্কুল) এবং শব্দের শেষে এলে "অন্ত্য স্বরাগম" (দিশ্ → দিশা) হয়। বিপ্রকর্ষ মূলত মধ্য স্বরাগম নামেও পরিচিত।',
    ],
    keywords: ['বিপ্রকর্ষ', 'স্বরভক্তি', 'মধ্য স্বরাগম', 'ধ্বনি পরিবর্তন', 'রতন', 'ধরম', 'পিরীতি'],
  },
  {
    id: 'bn-sentence-qualities',
    categoryId: 'bangla-grammar-lit',
    subjectId: 'bangla',
    title: 'সার্থক বাক্যের তিনটি গুণ',
    subtitle: 'আকাঙ্ক্ষা, যোগ্যতা ও আসত্তি',
    summary:
      'ভাষাতত্ত্বে ও বাংলা ব্যাকরণে একটি সার্থক বাক্য গঠনের জন্য অপরিহার্য তিনটি মৌলিক বৈশিষ্ট্য বা গুণ।',
    facts: [
      {
        label: '১. আকাঙ্ক্ষা (Expectancy)',
        value: 'বাক্যের অর্থ পরিষ্কারভাবে বোঝার জন্য এক পদের পর অন্য পদ শোনার যে ইচ্ছা (যেমন: "পলাশ মন দিয়ে..." বলে থেমে গেলে আকাঙ্ক্ষা অপূর্ণ থাকে)',
        recallHighlight: 'এক পদের পর অন্য পদ শোনার ইচ্ছা',
      },
      {
        label: '২. যোগ্যতা (Compatibility)',
        value: 'বাক্যস্থিত পদগুলোর অন্তর্গত ও ভাবগত মিলবন্ধন বা বাস্তবসংগত সংগতি (যেমন: "গরু আকাশে ওড়ে" — যোগ্যতাহীন বাক্য)',
        recallHighlight: 'অন্তর্গত ও ভাবগত মিলবন্ধন',
      },
      {
        label: '৩. আসত্তি (Proximity / Word Order)',
        value: 'বাক্যের অর্থসঙ্গতি রক্ষার জন্য সুশৃঙ্খল পদবিন্যাস বা নৈকট্য (সঠিক ক্রম ছাড়া পদ বসালে আসত্তি নষ্ট হয়)',
        recallHighlight: 'সুশৃঙ্খল পদবিন্যাস',
      },
    ],
    examTip: 'বানান সতর্কতা: "আসত্তি" (নৈকট্য/পদবিন্যাস), "আসক্তি" (অনুরাগ) নয় — বিসিএস পরীক্ষায় প্রায়ই বানানের এই ফাঁদ দেওয়া হয়।',
    keywords: ['বাক্যের গুণ', 'আকাঙ্ক্ষা', 'যোগ্যতা', 'আসত্তি', 'সার্থক বাক্য'],
  },
  {
    id: 'bn-puthi-sahitya',
    categoryId: 'bangla-grammar-lit',
    subjectId: 'bangla',
    title: 'পুঁথি সাহিত্য (দোভাষী পুঁথি)',
    subtitle: 'Puthi Literature in Medieval & Early Modern Bengal',
    summary:
      'আঠারো ও উনিশ শতকে বাংলা, আরবি, ফারসি ও হিন্দি শব্দের মিশ্রণে রচিত বিশেষ জনপ্রিয় আখ্যানকাব্যধারা, যা সাধারণ মানুষের মধ্যে ব্যাপক সমাদৃত ছিল।',
    facts: [
      {
        label: 'বৈশিষ্ট্য',
        value: 'আরবি-ফারসি-হিন্দি শব্দবহুল মিশ্র ভাষা ("দোভাষী বাংলা")-য় রচিত ঐতিহাসিক, ধর্মীয় ও রোমান্টিক আখ্যানকাব্য',
        recallHighlight: 'আরবি-ফারসি মিশ্র ভাষা (দোভাষী)',
      },
      {
        label: 'প্রধান কবি ও রচনা',
        value: 'ফকির গরীবুল্লাহ (সোনাভান, জঙ্গনামা, ইউসুফ-জোলেখা) ও সৈয়দ হামজা (আমীর হামজা, জৈগুনের পুঁথি)',
        recallHighlight: 'ফকির গরীবুল্লাহ · সৈয়দ হামজা',
      },
    ],
    extraPoints: [
      'ফকির গরীবুল্লাহকে প্রথম সার্থক দোভাষী পুঁথি রচয়িতা হিসেবে গণ্য করা হয়; কলকাতার বটতলা থেকে মুদ্রিত হয়ে এসব পুঁথি ঘরে ঘরে জনপ্রিয় হয়েছিল।',
    ],
    keywords: ['পুঁথি সাহিত্য', 'দোভাষী', 'ফকির গরীবুল্লাহ', 'সৈয়দ হামজা', 'আমীর হামজা', 'বটতলা'],
  },
  {
    id: 'bn-probashi-magazine',
    categoryId: 'bangla-grammar-lit',
    subjectId: 'bangla',
    title: 'প্রবাসী পত্রিকা',
    subtitle: 'Probashi Monthly (1901)',
    summary:
      'বিংশ শতাব্দীর বাংলা সাময়িকপত্র ও সাহিত্য আন্দোলনের অন্যতম প্রভাবশালী মাসিক পত্রিকা।',
    facts: [
      { label: 'প্রকাশকাল', value: '১৯০১ খ্রিস্টাব্দ (১৩০৮ বঙ্গাব্দের বৈশাখ, এলাহাবাদ থেকে)', recallHighlight: '১৯০১ সাল' },
      { label: 'সম্পাদক', value: 'রামানন্দ চট্টোপাধ্যায়', recallHighlight: 'রামানন্দ চট্টোপাধ্যায়' },
      {
        label: 'গুরুত্ব',
        value: 'রবীন্দ্রনাথ ঠাকুরের গোরা, ডাকঘর, রক্তকরবীসহ বহু কালজয়ী রচনা এবং উচ্চমানের প্রবন্ধ ও চিত্রকলা এতে প্রকাশিত হয়েছিল',
      },
    ],
    keywords: ['প্রবাসী', 'পত্রিকা', 'রামানন্দ চট্টোপাধ্যায়', '১৯০১', 'এলাহাবাদ'],
  },
  {
    id: 'bn-arabic-words',
    categoryId: 'bangla-grammar-lit',
    subjectId: 'bangla',
    title: 'বাংলায় ব্যবহৃত প্রধান আরবি শব্দ',
    subtitle: 'Arabic Loanwords in Bengali Vocabulary',
    summary:
      'প্রশাসন, বিচারব্যবস্থা, ধর্মীয় ও দৈনন্দিন জীবনে বহুল ব্যবহৃত কিছু গুরুত্বপূর্ণ আরবি তৎসম/বিদেশি শব্দ।',
    facts: [
      {
        label: 'প্রশাসন ও আদালত বিষয়ক',
        value: 'আদালত, উকিল, ওজর, কানুন, খাজনা, খারিজ, দলিল, নগদ, বাকি, মহকুমা, রায়, হুকুম',
        recallHighlight: 'আদালত, উকিল, মহকুমা, দলিল',
      },
      {
        label: 'দৈনন্দিন ও সাহিত্য-ধর্মীয়',
        value: 'আলেম, ইনসান, ঈদ, কবর, কলম, কিসসা, কুরআন, কেতাব, গায়েব, গোসল, জান্নাত, জাহান্নাম, জুলুম, তওবা, তদবির, দোয়া, মুসাফির, শরবত, হারাম, হালাল, হজ',
        recallHighlight: 'কলম, কেতাব, গোসল, মুসাফির',
      },
    ],
    examTip: 'চাকরি-বাকরি, নালিশ, দস্তখত, চশমা, কারখানা, নামাজ, রোজা, ফেরেশতা — এগুলো ফারসি শব্দ; গুলিয়ে ফেলবেন না।',
    keywords: ['আরবি শব্দ', 'বিদেশি শব্দ', 'আদালত', 'কলম', 'মহকুমা', 'কেতাব', 'উকিল'],
  },
  {
    id: 'bn-synonyms-sun',
    categoryId: 'bangla-grammar-lit',
    subjectId: 'bangla',
    title: 'সমার্থক শব্দ: সূর্য',
    subtitle: 'Synonyms of সূর্য (Sun)',
    summary:
      'বিসিএস বাংলা ভাষা ও ব্যাকরণ অংশে প্রায়ই আসা "সূর্য" শব্দের প্রচলিত ও অপ্রচলিত সমার্থক শব্দসমূহ।',
    facts: [
      {
        label: 'প্রধান সমার্থক শব্দ',
        value: 'তপন, দিবাকর, ভাস্কর, মার্তণ্ড, রবি, আদিত্য, ভানু, সবিতা, অর্ক, মিহির, অংশুমালী, প্রভাকর, দিনমণি, দিননাথ, বিভাকর, পূষা',
        recallHighlight: 'তপন, মার্তণ্ড, অর্ক, মিহির, সবিতা',
      },
    ],
    examTip: '"সবিতা", "অর্ক", "মিহির", "অংশুমালী" ও "মার্তণ্ড" পরীক্ষার প্রশ্নে সবচেয়ে বেশি আসে। (বিপরীতে চাঁদের সমার্থক: শশী, সুধাকর, নিশাকর, বিধু, মৃগাঙ্ক, শশাঙ্ক)।',
    keywords: ['সূর্য', 'সমার্থক শব্দ', 'তপন', 'দিবাকর', 'ভাস্কর', 'মার্তণ্ড', 'সবিতা', 'অর্ক', 'মিহির'],
  },

  // ============================================================================
  // ৫. ইংরেজি গ্রামার ও ভোকাবুলারি
  // ============================================================================
  {
    id: 'en-gerund-adjective',
    categoryId: 'english-grammar-lit',
    subjectId: 'english',
    title: 'English Grammar: Gerund & Predicative Adjective',
    subtitle: 'Non-finite Verbals & Adjective Positions',
    summary:
      'Verb+ing ফর্ম কখন Noun-এর মতো কাজ করে এবং Adjective কীভাবে Linking Verb-এর পরে বসে Subject-কে বিশেষায়িত করে তার নির্ভুল ধারণা।',
    facts: [
      {
        label: 'Gerund (Verb + ing as Noun)',
        value:
          'একসাথে Verb ও Noun-এর কাজ করে। যেমন: "Swimming is a good exercise." (এখানে Swimming হলো Subject হিসেবে ব্যবহৃত Gerund)।',
        recallHighlight: 'Verb + Noun কাজ করে',
      },
      {
        label: 'Predicative Adjective',
        value:
          'যে Adjective কোনো Noun-এর পূর্বে না বসে Linking Verb (be, seem, look, feel, become)-এর পরে বসে Subject/Object-কে Modify করে। যেমন: "The sky is blue." / "She looks happy."',
        recallHighlight: 'Linking Verb-এর পরে বসে',
      },
    ],
    extraPoints: [
      'Noun-এর ঠিক আগে বসলে সেটি Attributive Adjective (যেমন: "a blue sky"); আর Linking verb-এর পরে বসলে Predicative Adjective ("The sky is blue")।',
      'Verb+ing যদি Noun-কে Modify করে (Adjective-এর কাজ করে), তখন তা Present Participle (যেমন: "a rolling stone")।',
    ],
    keywords: ['gerund', 'participle', 'predicative adjective', 'attributive', 'linking verb', 'grammar'],
  },
  {
    id: 'en-vocabulary-idioms',
    categoryId: 'english-grammar-lit',
    subjectId: 'english',
    title: 'High-Yield Vocabulary & Idioms',
    subtitle: 'Synonyms, Antonyms & Contextual Usage',
    summary:
      'বিসিএস ও ব্যাংক প্রিলিমিনারিতে বারবার আসা গুরুত্বপূর্ণ ইংরেজি শব্দ, বিপরীত শব্দ ও বাগধারা।',
    facts: [
      {
        label: 'Ubiquitous (Adj.)',
        value: 'অর্থ: সর্বব্যাপী / সর্বত্র বিদ্যমান (Omnipresent) ↔ Antonym: Rare / Scarce / Uncommon',
        recallHighlight: 'Ubiquitous ↔ Rare',
      },
      {
        label: 'Scrupulous (Adj.)',
        value: 'অর্থ: নৈতিকভাবে অত্যন্ত সতর্ক, নিখুঁত ও বিবেকবান = Synonym: Conscientious / Meticulous',
        recallHighlight: 'Scrupulous = Conscientious',
      },
      {
        label: 'The last straw (Idiom)',
        value:
          'অর্থ: ধৈর্যের বাঁধ ভেঙে দেওয়ার মতো সর্বশেষ ক্ষুদ্র ঘটনা বা কষ্ট (The final irritation in a series that makes a situation unbearable)',
        recallHighlight: 'Final point breaking patience',
      },
    ],
    keywords: ['ubiquitous', 'rare', 'scrupulous', 'conscientious', 'the last straw', 'vocabulary', 'idiom'],
  },
  {
    id: 'en-ts-eliot',
    categoryId: 'english-grammar-lit',
    subjectId: 'english',
    title: 'English Literature: T. S. Eliot',
    subtitle: 'Modernist Poet & 1948 Nobel Laureate',
    summary:
      'বিংশ শতাব্দীর আধুনিকতাবাদী ইংরেজি সাহিত্যের অন্যতম প্রধান কবি, নাট্যকার ও সাহিত্য সমালোচক।',
    facts: [
      { label: 'পূর্ণ নাম ও পরিচিতি', value: 'Thomas Stearns Eliot (আধুনিক যুগের কবি; ১৯৪৮ সালে সাহিত্যে নোবেল পুরস্কার)', recallHighlight: 'Nobel Prize (1948)' },
      {
        label: 'বিখ্যাত কাব্যগ্রন্থ ও কবিতা',
        value: 'The Waste Land (1922), Ash Wednesday (1930), Four Quartets (1943), The Love Song of J. Alfred Prufrock',
        recallHighlight: 'Ash Wednesday · The Waste Land · Four Quartets',
      },
      {
        label: 'উল্লেখযোগ্য নাটক (Poetic Drama)',
        value: 'Murder in the Cathedral (1935), The Cocktail Party (1949)',
      },
    ],
    examTip: 'The Waste Land-এর বিখ্যাত পঙ্‌ক্তি ("April is the cruellest month") ও Gerontion/Ash Wednesday প্রায়ই প্রশ্নে আসে।',
    keywords: ['ts eliot', 't.s. eliot', 'ash wednesday', 'the waste land', 'four quartets', 'nobel'],
  },
];
