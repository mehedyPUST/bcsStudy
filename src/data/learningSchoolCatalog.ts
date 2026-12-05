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
  url: string;
}

export interface LearningSchoolSubjectEntry {
  url: string;
  label: string;
}

export interface LearningSchoolChapterEntry {
  name: string;
  countLabel: string;
  url: string;
}

export const LEARNING_SCHOOL_META = {
  "sourceUrl": "https://elearningschoolbd.com/",
  "syncedAt": "2026-12-04",
  "stats": {
    "totalPapers": 172,
    "totalOtherExamMcqs": 11820,
    "subjectsCount": 19,
    "chaptersCount": 40
  },
  "contact": {
    "organization": "Learning School Publications",
    "address": "38/3, P K Ray Road, Banglabazar, Dhaka-1100, Bangladesh",
    "phone": "01734519229",
    "email": "info@elearningschoolbd.com",
    "website": "https://elearningschoolbd.com"
  }
} as const;

export const LEARNING_SCHOOL_SUBJECTS: LearningSchoolSubjectEntry[] = [
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=English",
    "label": "English ৬৪৯ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=ইংরেজি",
    "label": "ইংরেজি ১০৮ স্বতন্ত্র প্রশ্ন · ৩ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=ইংরেজি%20সাহিত্য",
    "label": "ইংরেজি সাহিত্য ২ স্বতন্ত্র প্রশ্ন · ১ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=কম্পিউটার",
    "label": "কম্পিউটার ২৩ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=গণিত",
    "label": "গণিত ৬৬৯ স্বতন্ত্র প্রশ্ন · ৮ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=তথ্য%20ও%20যোগাযোগ%20প্রযুক্তি",
    "label": "তথ্য ও যোগাযোগ প্রযুক্তি ৩০ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=তথ্য%20ও%20যোগাযোগ%20প্রযুক্তি,%20সাধারণ%20জ্ঞান%20ও%20বিজ্ঞান",
    "label": "তথ্য ও যোগাযোগ প্রযুক্তি, সাধারণ জ্ঞান ও বিজ্ঞান ৪০ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=বাংলা",
    "label": "বাংলা ৭২৮ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=বাংলা%20ব্যাকরণ",
    "label": "বাংলা ব্যাকরণ ১৬ স্বতন্ত্র প্রশ্ন · ১৪ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=বাংলা%20সাহিত্য",
    "label": "বাংলা সাহিত্য ৫ স্বতন্ত্র প্রশ্ন · ৫ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=বাংলাদেশ%20বিষয়াবলি",
    "label": "বাংলাদেশ বিষয়াবলি ১৭ স্বতন্ত্র প্রশ্ন · ৮ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=বিজ্ঞান",
    "label": "বিজ্ঞান ১৫ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=বিজ্ঞান%20ও%20আইসিটি",
    "label": "বিজ্ঞান ও আইসিটি ৯ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=বিজ্ঞান%20ও%20প্রযুক্তি",
    "label": "বিজ্ঞান ও প্রযুক্তি ১ স্বতন্ত্র প্রশ্ন · ১ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=সাধারণ%20জ্ঞান",
    "label": "সাধারণ জ্ঞান ৬২৪ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=সাধারণ%20জ্ঞান%20ও%20বিজ্ঞান",
    "label": "সাধারণ জ্ঞান ও বিজ্ঞান ৩০ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=সাধারণ%20জ্ঞান%20ও%20ব্যাংকিং",
    "label": "সাধারণ জ্ঞান ও ব্যাংকিং ৪০ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=সাধারণ%20জ্ঞান,%20বিজ্ঞান%20ও%20আইসিটি",
    "label": "সাধারণ জ্ঞান, বিজ্ঞান ও আইসিটি ৩০ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  },
  {
    "url": "https://elearningschoolbd.com/job-solution/?lsc_bank=subject&lsc_category=সাধারণ%20বিজ্ঞান",
    "label": "সাধারণ বিজ্ঞান ৫৪ স্বতন্ত্র প্রশ্ন · ০ অধ্যায়"
  }
];

export const LEARNING_SCHOOL_CHAPTERS: LearningSchoolChapterEntry[] = [
  {
    "name": "Grammar",
    "countLabel": "৯ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/Grammar/"
  },
  {
    "name": "Literature",
    "countLabel": "২ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/Literature/"
  },
  {
    "name": "Translation",
    "countLabel": "২ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/Translation/"
  },
  {
    "name": "Vocabulary",
    "countLabel": "৭ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/Vocabulary/"
  },
  {
    "name": "অর্থনীতি",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%85%E0%A6%B0%E0%A7%8D%E0%A6%A5%E0%A6%A8%E0%A7%80%E0%A6%A4%E0%A6%BF/"
  },
  {
    "name": "উপন্যাস",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%89%E0%A6%AA%E0%A6%A8%E0%A7%8D%E0%A6%AF%E0%A6%BE%E0%A6%B8/"
  },
  {
    "name": "উপভাষা",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%89%E0%A6%AA%E0%A6%AD%E0%A6%BE%E0%A6%B7%E0%A6%BE/"
  },
  {
    "name": "এক কথায় প্রকাশ",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%8F%E0%A6%95%20%E0%A6%95%E0%A6%A5%E0%A6%BE%E0%A7%9F%20%E0%A6%AA%E0%A7%8D%E0%A6%B0%E0%A6%95%E0%A6%BE%E0%A6%B6/"
  },
  {
    "name": "কবি ও উপাধি",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%95%E0%A6%AC%E0%A6%BF%20%E0%A6%93%20%E0%A6%89%E0%A6%AA%E0%A6%BE%E0%A6%A7%E0%A6%BF/"
  },
  {
    "name": "কবিতা",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%95%E0%A6%AC%E0%A6%BF%E0%A6%A4%E0%A6%BE/"
  },
  {
    "name": "কাব্য",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%95%E0%A6%BE%E0%A6%AC%E0%A7%8D%E0%A6%AF/"
  },
  {
    "name": "কারক",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%95%E0%A6%BE%E0%A6%B0%E0%A6%95/"
  },
  {
    "name": "কৃষি",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%95%E0%A7%83%E0%A6%B7%E0%A6%BF/"
  },
  {
    "name": "গ্রন্থ",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%97%E0%A7%8D%E0%A6%B0%E0%A6%A8%E0%A7%8D%E0%A6%A5/"
  },
  {
    "name": "চতুর্থ শিল্পবিপ্লব",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%9A%E0%A6%A4%E0%A7%81%E0%A6%B0%E0%A7%8D%E0%A6%A5%20%E0%A6%B6%E0%A6%BF%E0%A6%B2%E0%A7%8D%E0%A6%AA%E0%A6%AC%E0%A6%BF%E0%A6%AA%E0%A7%8D%E0%A6%B2%E0%A6%AC/"
  },
  {
    "name": "জাতীয় প্রতীক",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%9C%E0%A6%BE%E0%A6%A4%E0%A7%80%E0%A7%9F%20%E0%A6%AA%E0%A7%8D%E0%A6%B0%E0%A6%A4%E0%A7%80%E0%A6%95/"
  },
  {
    "name": "জ্যামিতি",
    "countLabel": "৩ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%9C%E0%A7%8D%E0%A6%AF%E0%A6%BE%E0%A6%AE%E0%A6%BF%E0%A6%A4%E0%A6%BF/"
  },
  {
    "name": "ধারা",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%A7%E0%A6%BE%E0%A6%B0%E0%A6%BE/"
  },
  {
    "name": "ধ্বনি ও বর্ণ",
    "countLabel": "২ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%A7%E0%A7%8D%E0%A6%AC%E0%A6%A8%E0%A6%BF%20%E0%A6%93%20%E0%A6%AC%E0%A6%B0%E0%A7%8D%E0%A6%A3/"
  },
  {
    "name": "পরিমাপ",
    "countLabel": "৪ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%AA%E0%A6%B0%E0%A6%BF%E0%A6%AE%E0%A6%BE%E0%A6%AA/"
  },
  {
    "name": "প্রকৃতি-প্রত্যয়",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%AA%E0%A7%8D%E0%A6%B0%E0%A6%95%E0%A7%83%E0%A6%A4%E0%A6%BF-%E0%A6%AA%E0%A7%8D%E0%A6%B0%E0%A6%A4%E0%A7%8D%E0%A6%AF%E0%A7%9F/"
  },
  {
    "name": "প্রশাসন",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%AA%E0%A7%8D%E0%A6%B0%E0%A6%B6%E0%A6%BE%E0%A6%B8%E0%A6%A8/"
  },
  {
    "name": "বাগধারা",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%AC%E0%A6%BE%E0%A6%97%E0%A6%A7%E0%A6%BE%E0%A6%B0%E0%A6%BE/"
  },
  {
    "name": "বানান",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%AC%E0%A6%BE%E0%A6%A8%E0%A6%BE%E0%A6%A8/"
  },
  {
    "name": "বীজগণিত",
    "countLabel": "৪ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%AC%E0%A7%80%E0%A6%9C%E0%A6%97%E0%A6%A3%E0%A6%BF%E0%A6%A4/"
  },
  {
    "name": "ভাষাতত্ত্ব",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%AD%E0%A6%BE%E0%A6%B7%E0%A6%BE%E0%A6%A4%E0%A6%A4%E0%A7%8D%E0%A6%A4%E0%A7%8D%E0%A6%AC/"
  },
  {
    "name": "মুক্তিযুদ্ধ",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%AE%E0%A7%81%E0%A6%95%E0%A7%8D%E0%A6%A4%E0%A6%BF%E0%A6%AF%E0%A7%81%E0%A6%A6%E0%A7%8D%E0%A6%A7/"
  },
  {
    "name": "যুবনীতি",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%AF%E0%A7%81%E0%A6%AC%E0%A6%A8%E0%A7%80%E0%A6%A4%E0%A6%BF/"
  },
  {
    "name": "যোজক",
    "countLabel": "২ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%AF%E0%A7%8B%E0%A6%9C%E0%A6%95/"
  },
  {
    "name": "রাষ্ট্র ও গণমাধ্যম",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B0%E0%A6%BE%E0%A6%B7%E0%A7%8D%E0%A6%9F%E0%A7%8D%E0%A6%B0%20%E0%A6%93%20%E0%A6%97%E0%A6%A3%E0%A6%AE%E0%A6%BE%E0%A6%A7%E0%A7%8D%E0%A6%AF%E0%A6%AE/"
  },
  {
    "name": "লগারিদম",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B2%E0%A6%97%E0%A6%BE%E0%A6%B0%E0%A6%BF%E0%A6%A6%E0%A6%AE/"
  },
  {
    "name": "লিঙ্গ",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B2%E0%A6%BF%E0%A6%99%E0%A7%8D%E0%A6%97/"
  },
  {
    "name": "শতকরা",
    "countLabel": "৩ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B6%E0%A6%A4%E0%A6%95%E0%A6%B0%E0%A6%BE/"
  },
  {
    "name": "শব্দের উৎস",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B6%E0%A6%AC%E0%A7%8D%E0%A6%A6%E0%A7%87%E0%A6%B0%20%E0%A6%89%E0%A7%8E%E0%A6%B8/"
  },
  {
    "name": "সন্ধি",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B8%E0%A6%A8%E0%A7%8D%E0%A6%A7%E0%A6%BF/"
  },
  {
    "name": "সংবিধান",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B8%E0%A6%82%E0%A6%AC%E0%A6%BF%E0%A6%A7%E0%A6%BE%E0%A6%A8/"
  },
  {
    "name": "সমার্থক শব্দ",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B8%E0%A6%AE%E0%A6%BE%E0%A6%B0%E0%A7%8D%E0%A6%A5%E0%A6%95%20%E0%A6%B6%E0%A6%AC%E0%A7%8D%E0%A6%A6/"
  },
  {
    "name": "সমাস",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B8%E0%A6%AE%E0%A6%BE%E0%A6%B8/"
  },
  {
    "name": "সুদ-মুনাফা",
    "countLabel": "১ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B8%E0%A7%81%E0%A6%A6-%E0%A6%AE%E0%A7%81%E0%A6%A8%E0%A6%BE%E0%A6%AB%E0%A6%BE/"
  },
  {
    "name": "সেট",
    "countLabel": "৩ প্রশ্ন",
    "url": "https://elearningschoolbd.com/job-solution/chapter/%E0%A6%B8%E0%A7%87%E0%A6%9F/"
  }
];
