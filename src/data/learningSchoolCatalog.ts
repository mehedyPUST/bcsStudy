import type { SubjectId } from '@/src/types/bcs';

export type LearningSchoolTrack =
  | 'bcs'
  | 'bank'
  | 'primary'
  | 'ntrca'
  | 'judicial'
  | 'ministry';

export interface LearningSchoolPaper {
  id: string;
  title: string;
  examName: string;
  postName: string;
  date: string;
  year: string;
  meta: string;
  questionCount: number;
  track: LearningSchoolTrack;
  bcsBatchMatch: string;
  subjects: string[];
}

export interface LearningSchoolSubjectEntry {
  id: string;
  name: string;
  subjectId?: SubjectId;
  subjectIds?: SubjectId[];
  keywords: string[];
}

export interface LearningSchoolChapterEntry {
  name: string;
  countLabel: string;
  questionIds: string[];
  keywords: string[];
}

export const LEARNING_SCHOOL_META = {
  syncedAt: '2026-12-04',
  stats: {
    totalPapers: 172,
    totalOtherExamMcqs: 11821,
    subjectsCount: 19,
    chaptersCount: 40,
  },
  organization: 'Learning School Archive',
} as const;

export const LEARNING_SCHOOL_SUBJECTS: LearningSchoolSubjectEntry[] = [
  {
    "id": "ls_sub_english_en",
    "name": "English",
    "subjectId": "english",
    "keywords": []
  },
  {
    "id": "ls_sub_english_bn",
    "name": "ইংরেজি",
    "subjectId": "english",
    "keywords": []
  },
  {
    "id": "ls_sub_eng_lit",
    "name": "ইংরেজি সাহিত্য",
    "subjectId": "english",
    "keywords": [
      "author",
      "poet",
      "poem",
      "novel",
      "drama",
      "shakespeare",
      "written by",
      "literary",
      "কবি",
      "উপন্যাস",
      "নাটক"
    ]
  },
  {
    "id": "ls_sub_comp",
    "name": "কম্পিউটার",
    "subjectId": "ict",
    "keywords": []
  },
  {
    "id": "ls_sub_math",
    "name": "গণিত",
    "subjectId": "math",
    "keywords": []
  },
  {
    "id": "ls_sub_ict",
    "name": "তথ্য ও যোগাযোগ প্রযুক্তি",
    "subjectId": "ict",
    "keywords": []
  },
  {
    "id": "ls_sub_ict_gk_sci",
    "name": "তথ্য ও যোগাযোগ প্রযুক্তি, সাধারণ জ্ঞান ও বিজ্ঞান",
    "subjectIds": [
      "ict",
      "science",
      "bangladesh",
      "international"
    ],
    "keywords": []
  },
  {
    "id": "ls_sub_bangla",
    "name": "বাংলা",
    "subjectId": "bangla",
    "keywords": []
  },
  {
    "id": "ls_sub_bn_gram",
    "name": "বাংলা ব্যাকরণ",
    "subjectId": "bangla",
    "keywords": [
      "সন্ধি",
      "সমাস",
      "কারক",
      "প্রত্যয়",
      "উপসর্গ",
      "বানান",
      "সমার্থক",
      "বিপরীত",
      "বাগধারা",
      "ধ্বনি",
      "বর্ণ",
      "লিঙ্গ",
      "বচন",
      "পদ",
      "বাক্য",
      "এক কথায়"
    ]
  },
  {
    "id": "ls_sub_bn_lit",
    "name": "বাংলা সাহিত্য",
    "subjectId": "bangla",
    "keywords": [
      "রচয়িতা",
      "উপন্যাস",
      "কবিতা",
      "কাব্য",
      "নাটক",
      "গল্প",
      "প্রবন্ধ",
      "কবি",
      "সাহিত্য",
      "পত্রিকা",
      "চর্যাপদ",
      "মুক্তিযুদ্ধ"
    ]
  },
  {
    "id": "ls_sub_bd",
    "name": "বাংলাদেশ বিষয়াবলি",
    "subjectId": "bangladesh",
    "keywords": []
  },
  {
    "id": "ls_sub_sci",
    "name": "বিজ্ঞান",
    "subjectId": "science",
    "keywords": []
  },
  {
    "id": "ls_sub_sci_ict",
    "name": "বিজ্ঞান ও আইসিটি",
    "subjectIds": [
      "science",
      "ict"
    ],
    "keywords": []
  },
  {
    "id": "ls_sub_sci_tech",
    "name": "বিজ্ঞান ও প্রযুক্তি",
    "subjectIds": [
      "science",
      "ict"
    ],
    "keywords": []
  },
  {
    "id": "ls_sub_gk",
    "name": "সাধারণ জ্ঞান",
    "subjectIds": [
      "bangladesh",
      "international",
      "geography"
    ],
    "keywords": []
  },
  {
    "id": "ls_sub_gk_sci",
    "name": "সাধারণ জ্ঞান ও বিজ্ঞান",
    "subjectIds": [
      "bangladesh",
      "international",
      "science"
    ],
    "keywords": []
  },
  {
    "id": "ls_sub_gk_bank",
    "name": "সাধারণ জ্ঞান ও ব্যাংকিং",
    "subjectIds": [
      "bangladesh",
      "international"
    ],
    "keywords": [
      "ব্যাংক",
      "bank",
      "অর্থনীতি",
      "মুদ্রা",
      "রিজার্ভ",
      "বাজেট",
      "রেমিট্যান্স"
    ]
  },
  {
    "id": "ls_sub_gk_sci_ict",
    "name": "সাধারণ জ্ঞান, বিজ্ঞান ও আইসিটি",
    "subjectIds": [
      "bangladesh",
      "international",
      "science",
      "ict"
    ],
    "keywords": []
  },
  {
    "id": "ls_sub_gen_sci",
    "name": "সাধারণ বিজ্ঞান",
    "subjectId": "science",
    "keywords": []
  }
];

export const LEARNING_SCHOOL_CHAPTERS: LearningSchoolChapterEntry[] = [
  {
    "name": "Grammar",
    "countLabel": "৯ প্রশ্ন",
    "questionIds": [
      "ls_q_71",
      "ls_q_70",
      "ls_q_68",
      "ls_q_65",
      "ls_q_63",
      "ls_q_62",
      "ls_q_61",
      "ls_q_60",
      "ls_q_58"
    ],
    "keywords": [
      "Grammar"
    ]
  },
  {
    "name": "Literature",
    "countLabel": "২ প্রশ্ন",
    "questionIds": [
      "ls_q_54",
      "ls_q_53"
    ],
    "keywords": [
      "Literature"
    ]
  },
  {
    "name": "Translation",
    "countLabel": "২ প্রশ্ন",
    "questionIds": [
      "ls_q_69",
      "ls_q_64"
    ],
    "keywords": [
      "Translation"
    ]
  },
  {
    "name": "Vocabulary",
    "countLabel": "৭ প্রশ্ন",
    "questionIds": [
      "ls_q_67",
      "ls_q_66",
      "ls_q_59",
      "ls_q_57",
      "ls_q_56",
      "ls_q_55",
      "ls_q_52"
    ],
    "keywords": [
      "Vocabulary"
    ]
  },
  {
    "name": "অর্থনীতি",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_30"
    ],
    "keywords": [
      "অর্থনীতি"
    ]
  },
  {
    "name": "উপন্যাস",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_49"
    ],
    "keywords": [
      "উপন্যাস"
    ]
  },
  {
    "name": "উপভাষা",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_46"
    ],
    "keywords": [
      "উপভাষা"
    ]
  },
  {
    "name": "এক কথায় প্রকাশ",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_42"
    ],
    "keywords": [
      "এক কথায় প্রকাশ"
    ]
  },
  {
    "name": "কবি ও উপাধি",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_51"
    ],
    "keywords": [
      "কবি ও উপাধি"
    ]
  },
  {
    "name": "কবিতা",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_43"
    ],
    "keywords": [
      "কবিতা"
    ]
  },
  {
    "name": "কাব্য",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_38"
    ],
    "keywords": [
      "কাব্য"
    ]
  },
  {
    "name": "কারক",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_50"
    ],
    "keywords": [
      "কারক"
    ]
  },
  {
    "name": "কৃষি",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_26"
    ],
    "keywords": [
      "কৃষি"
    ]
  },
  {
    "name": "গ্রন্থ",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_44"
    ],
    "keywords": [
      "গ্রন্থ"
    ]
  },
  {
    "name": "চতুর্থ শিল্পবিপ্লব",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_25"
    ],
    "keywords": [
      "চতুর্থ শিল্পবিপ্লব"
    ]
  },
  {
    "name": "জাতীয় প্রতীক",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_24"
    ],
    "keywords": [
      "জাতীয় প্রতীক"
    ]
  },
  {
    "name": "জ্যামিতি",
    "countLabel": "৩ প্রশ্ন",
    "questionIds": [
      "ls_q_16",
      "ls_q_14",
      "ls_q_12"
    ],
    "keywords": [
      "জ্যামিতি"
    ]
  },
  {
    "name": "ধারা",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_20"
    ],
    "keywords": [
      "ধারা"
    ]
  },
  {
    "name": "ধ্বনি ও বর্ণ",
    "countLabel": "২ প্রশ্ন",
    "questionIds": [
      "ls_q_36",
      "ls_q_32"
    ],
    "keywords": [
      "ধ্বনি ও বর্ণ"
    ]
  },
  {
    "name": "পরিমাপ",
    "countLabel": "৪ প্রশ্ন",
    "questionIds": [
      "ls_q_19",
      "ls_q_13",
      "ls_q_6",
      "ls_q_5"
    ],
    "keywords": [
      "পরিমাপ"
    ]
  },
  {
    "name": "প্রকৃতি-প্রত্যয়",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_33"
    ],
    "keywords": [
      "প্রকৃতি-প্রত্যয়"
    ]
  },
  {
    "name": "প্রশাসন",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_31"
    ],
    "keywords": [
      "প্রশাসন"
    ]
  },
  {
    "name": "বাগধারা",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_39"
    ],
    "keywords": [
      "বাগধারা"
    ]
  },
  {
    "name": "বানান",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_37"
    ],
    "keywords": [
      "বানান"
    ]
  },
  {
    "name": "বীজগণিত",
    "countLabel": "৪ প্রশ্ন",
    "questionIds": [
      "ls_q_18",
      "ls_q_9",
      "ls_q_4",
      "ls_q_2"
    ],
    "keywords": [
      "বীজগণিত"
    ]
  },
  {
    "name": "ভাষাতত্ত্ব",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_45"
    ],
    "keywords": [
      "ভাষাতত্ত্ব"
    ]
  },
  {
    "name": "মুক্তিযুদ্ধ",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_23"
    ],
    "keywords": [
      "মুক্তিযুদ্ধ"
    ]
  },
  {
    "name": "যুবনীতি",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_27"
    ],
    "keywords": [
      "যুবনীতি"
    ]
  },
  {
    "name": "যোজক",
    "countLabel": "২ প্রশ্ন",
    "questionIds": [
      "ls_q_48",
      "ls_q_47"
    ],
    "keywords": [
      "যোজক"
    ]
  },
  {
    "name": "রাষ্ট্র ও গণমাধ্যম",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_22"
    ],
    "keywords": [
      "রাষ্ট্র ও গণমাধ্যম"
    ]
  },
  {
    "name": "লগারিদম",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_3"
    ],
    "keywords": [
      "লগারিদম"
    ]
  },
  {
    "name": "লিঙ্গ",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_35"
    ],
    "keywords": [
      "লিঙ্গ"
    ]
  },
  {
    "name": "শতকরা",
    "countLabel": "৩ প্রশ্ন",
    "questionIds": [
      "ls_q_17",
      "ls_q_15",
      "ls_q_7"
    ],
    "keywords": [
      "শতকরা"
    ]
  },
  {
    "name": "শব্দের উৎস",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_29"
    ],
    "keywords": [
      "শব্দের উৎস"
    ]
  },
  {
    "name": "সন্ধি",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_40"
    ],
    "keywords": [
      "সন্ধি"
    ]
  },
  {
    "name": "সংবিধান",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_28"
    ],
    "keywords": [
      "সংবিধান"
    ]
  },
  {
    "name": "সমার্থক শব্দ",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_34"
    ],
    "keywords": [
      "সমার্থক শব্দ"
    ]
  },
  {
    "name": "সমাস",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_41"
    ],
    "keywords": [
      "সমাস"
    ]
  },
  {
    "name": "সুদ-মুনাফা",
    "countLabel": "১ প্রশ্ন",
    "questionIds": [
      "ls_q_8"
    ],
    "keywords": [
      "সুদ-মুনাফা"
    ]
  },
  {
    "name": "সেট",
    "countLabel": "৩ প্রশ্ন",
    "questionIds": [
      "ls_q_21",
      "ls_q_11",
      "ls_q_10"
    ],
    "keywords": [
      "সেট"
    ]
  }
];
