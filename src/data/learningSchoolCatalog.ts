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

export interface LearningSchoolProduct {
  id: number;
  type: 'book' | 'course';
  title: string;
  url: string;
  imageUrl: string;
  regularPrice: string;
  currentPrice: string;
  shortDesc: string;
  fullDesc: string;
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
    "booksCount": 9,
    "coursesCount": 3,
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

export const LEARNING_SCHOOL_PRODUCTS: LearningSchoolProduct[] = [
  {
    "id": 1145,
    "type": "book",
    "title": "প্রাইমারি ভাইভা মেন্টর",
    "url": "https://elearningschoolbd.com/product/%e0%a6%aa%e0%a7%8d%e0%a6%b0%e0%a6%be%e0%a6%87%e0%a6%ae%e0%a6%be%e0%a6%b0%e0%a6%bf-%e0%a6%ad%e0%a6%be%e0%a6%87%e0%a6%ad%e0%a6%be-%e0%a6%ae%e0%a7%87%e0%a6%a8%e0%a7%8d%e0%a6%9f%e0%a6%b0/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2026/07/file_00000000130881f5b66f85c88e0965dd.png",
    "regularPrice": "420 ৳",
    "currentPrice": "280 ৳",
    "shortDesc": "প্রাইমারি ভাইভা মেন্টর — নতুন সংস্করণ প্রাথমিক শিক্ষক নিয়োগ পরীক্ষার ভাইভা প্রস্তুতিকে আরও সহজ, পরিকল্পিত ও আত্মবিশ্বাসী করার জন্য “প্রাইমারি",
    "fullDesc": "প্রাইমারি ভাইভা মেন্টর — নতুন সংস্করণ\n প্রাথমিক শিক্ষক নিয়োগ পরীক্ষার ভাইভা প্রস্তুতিকে আরও সহজ, পরিকল্পিত ও আত্মবিশ্বাসী করার জন্য “প্রাইমারি ভাইভা মেন্টর” একটি কার্যকর সহায়ক বই। ভাইভা বোর্ডে সাধারণত যেসব ব্যক্তিগত, বিষয়ভিত্তিক, জেলা-সংক্রান্ত, শিক্ষা ও সাম্প্রতিক বিষয়ক প্রশ্ন করা হয়—সেগুলো বইটিতে সুশৃঙ্খলভাবে উপস্থাপন করা হয়েছে।\n বইটিতে রয়েছে ভাইভায় সফলতার প্রয়োজনীয় কৌশল, ৫০ সেট বাস্তবভিত্তিক ভাইভা অভিজ্ঞতা, বিষয়ভিত্তিক মৌলিক জ্ঞান এবং গুরুত্বপূর্ণ সাম্প্রতিক তথ্য। ফলে একজন প্রার্থী সম্ভাব্য প্রশ্ন সম্পর্কে ধারণা নেওয়ার পাশাপাশি নিজের উত্তর দেওয়ার দক্ষতা, উপস্থাপন ও আত্মবিশ্বাসও উন্নত করতে পারবেন।\n বইটির বিশেষ বৈশিষ্ট্য\n ভাইভায় সফল হওয়ার প্রয়োজনীয় কৌশল ও নির্দেশনা\n ৫০ সেট বাস্তবভিত্তিক ভাইভা অভিজ্ঞতা\n বিষয়ভিত্তিক গুরুত্বপূর্ণ মৌলিক জ্ঞান\n নিজ জেলা, ইতিহাস ও ঐতিহ্যসংক্রান্ত প্রস্তুতি\n মুক্তিযুদ্ধ ও বাংলাদেশবিষয়ক গুরুত্বপূর্ণ তথ্য\n শিক্ষা-সম্পর্কিত প্রয়োজনীয় তথ্য ও ধারণা\n গুরুত্বপূর্ণ সাম্প্রতিক ঘটনাবলি\n নতুন ও অভিজ্ঞ—উভয় ধরনের প্রার্থীর জন্য উপযোগী\n প্রাথমিক শিক্ষক নিয়োগের ভাইভা পরীক্ষায় আত্মবিশ্বাসের সঙ্গে অংশ নিতে এবং সুশৃঙ্খলভাবে প্রস্তুতি সম্পন্ন করতে বইটি হতে পারে আপনার নির্ভরযোগ্য সহায়ক।"
  },
  {
    "id": 1136,
    "type": "book",
    "title": "প্রাইমারি প্রশ্নব্যাংক (ব্যাখ্যাসহ)",
    "url": "https://elearningschoolbd.com/product/%e0%a6%aa%e0%a7%8d%e0%a6%b0%e0%a6%be%e0%a6%87%e0%a6%ae%e0%a6%be%e0%a6%b0%e0%a6%bf-%e0%a6%aa%e0%a7%8d%e0%a6%b0%e0%a6%b6%e0%a7%8d%e0%a6%a8%e0%a6%ac%e0%a7%8d%e0%a6%af%e0%a6%be%e0%a6%82%e0%a6%95/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2026/07/file_00000000f01c820ca077873ed8561556.png",
    "regularPrice": "480 ৳",
    "currentPrice": "320 ৳",
    "shortDesc": "প্রাইমারি প্রশ্ন ব্যাংক — নতুন সংস্করণ ২০২৬ প্রাথমিক, প্রাক-প্রাথমিক ও প্রধান শিক্ষক নিয়োগ পরীক্ষার পূর্ণাঙ্গ প্রস্তুতির জন্য তৈরি একটি কার্যকর",
    "fullDesc": "প্রাইমারি প্রশ্ন ব্যাংক — নতুন সংস্করণ ২০২৬\nপ্রাথমিক, প্রাক-প্রাথমিক ও প্রধান শিক্ষক নিয়োগ পরীক্ষার পূর্ণাঙ্গ প্রস্তুতির জন্য তৈরি একটি কার্যকর প্রশ্নসংকলন। বইটিতে ২০০৯ থেকে ২০২৬ সাল পর্যন্ত অনুষ্ঠিত বিভিন্ন নিয়োগ পরীক্ষার বিগত বছরের প্রশ্ন সুশৃঙ্খলভাবে সাজানো হয়েছে। প্রশ্নের ধরন বোঝা, নিয়মিত অনুশীলন এবং পরীক্ষার প্রস্তুতি যাচাইয়ের জন্য বইটি পরীক্ষার্থীদের নির্ভরযোগ্য সহায়ক হিসেবে কাজ করবে।\nবইটির বিশেষ বৈশিষ্ট্য:\n২০০৯–২০২৬ সালের বিগত নিয়োগ পরীক্ষার প্রশ্ন\nপ্রাথমিক, প্রাক-প্রাথমিক ও প্রধান শিক্ষক নিয়োগ পরীক্ষার প্রস্তুতি\n পরীক্ষাভিত্তিক ও সহজবোধ্য উপস্থাপন\nসহজ ভাষায় নির্ভুল সমাধান\nনিয়মিত অনুশীলন ও দ্রুত প্রস্তুতির উপযোগী\nনতুন সংস্করণ: ২০২৬\nপ্রাইমারি শিক্ষক নিয়োগ পরীক্ষায় ভালো ফলাফল প্রত্যাশী চাকরিপ্রার্থীদের সংগ্রহে রাখার মতো একটি প্রয়োজনীয় প্রশ্নব্যাংক।"
  },
  {
    "id": 1127,
    "type": "book",
    "title": "ইউনিয়ন সমাজকর্মী শর্ট সাজেশন",
    "url": "https://elearningschoolbd.com/product/%e0%a6%87%e0%a6%89%e0%a6%a8%e0%a6%bf%e0%a6%af%e0%a6%bc%e0%a6%a8-%e0%a6%b8%e0%a6%ae%e0%a6%be%e0%a6%9c%e0%a6%95%e0%a6%b0%e0%a7%8d%e0%a6%ae%e0%a7%80-%e0%a6%b6%e0%a6%b0%e0%a7%8d%e0%a6%9f-%e0%a6%b8/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2026/07/Somaj-kormi.jpeg",
    "regularPrice": "450 ৳",
    "currentPrice": "280 ৳",
    "shortDesc": "📚 সমাজসেবা অধিদপ্তরের ইউনিয়ন সমাজকর্মী পদে পরীক্ষার্থীদের জন্য সুপার শর্ট সাজেশন এক মলাটে থাকছে পরীক্ষার জন্য প্রয়োজনীয় গুরুত্বপূর্ণ বিষয়সমূহ— ✅",
    "fullDesc": "📚 সমাজসেবা অধিদপ্তরের ইউনিয়ন সমাজকর্মী পদে পরীক্ষার্থীদের জন্য সুপার শর্ট সাজেশন\n এক মলাটে থাকছে পরীক্ষার জন্য প্রয়োজনীয় গুরুত্বপূর্ণ বিষয়সমূহ—\n ✅ বাংলা ভাষা ও সাহিত্য\n✅ ইংরেজি\n✅ গণিত\n✅ বিজ্ঞান ও কম্পিউটার\n✅ বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলি\n 📖 বই: সমাজসেবা অধিদপ্তর \"ইউনিয়ন সমাজকর্মী শর্ট সাজেশন\"\n 💰 বইয়ের মূল্য: ২৮০ টাকা"
  },
  {
    "id": 1094,
    "type": "book",
    "title": "১৯তম নিবন্ধন ডাইজেস্ট (জেনারেল)",
    "url": "https://elearningschoolbd.com/product/ntrca-digest/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2026/07/NTRCA-diges.png",
    "regularPrice": "450 ৳",
    "currentPrice": "320 ৳",
    "shortDesc": "১৯তম নিবন্ধন প্রিলির জন্য এই একটি বই যথেষ্ঠ।",
    "fullDesc": "১৯তম নিবন্ধন প্রিলির জন্য এই একটি বই যথেষ্ঠ।"
  },
  {
    "id": 749,
    "type": "book",
    "title": "Job Digest 4th Edition Part 2 (Bangladesh, International, Science)",
    "url": "https://elearningschoolbd.com/product/job-digest-4th-edition-part-2-bangladesh-international-science/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2025/08/2nd-part-scaled.jpg",
    "regularPrice": "",
    "currentPrice": "250 ৳",
    "shortDesc": "",
    "fullDesc": ""
  },
  {
    "id": 195,
    "type": "course",
    "title": "তন্ময় স্যারের Basic Math Course",
    "url": "https://elearningschoolbd.com/product/basic-math-course-by-tanmoy-sir/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2024/09/learning-School-Course-Banner-3.webp",
    "regularPrice": "",
    "currentPrice": "৫১০ ৳",
    "shortDesc": "কোর্সের প্রাইস ৫১০  টাকা। কোর্সটি কিনতে এই নাম্বারে যোগাযোগ করুনঃ 01734519229",
    "fullDesc": ""
  },
  {
    "id": 194,
    "type": "course",
    "title": "১৯তম নিবন্ধন Advance ব্যাচ",
    "url": "https://elearningschoolbd.com/product/19th-registration-advance-batch/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2024/09/learning-School-Course-Banner-1.webp",
    "regularPrice": "",
    "currentPrice": "650 ৳",
    "shortDesc": "কোর্সের প্রাইস 650 টাকা। কোর্সটি কিনতে এই নাম্বারে যোগাযোগ করুনঃ 01581503052",
    "fullDesc": ""
  },
  {
    "id": 190,
    "type": "course",
    "title": "Primary advance Batch-2025",
    "url": "https://elearningschoolbd.com/product/primary-advance-batch-2025/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2024/09/learning-School-Course-Banner-2.webp",
    "regularPrice": "",
    "currentPrice": "1050 ৳",
    "shortDesc": "কোর্সের প্রাইস 1050 টাকা। কোর্সটি কিনতে এই নাম্বারে যোগাযোগ করুনঃ 01581503052",
    "fullDesc": ""
  },
  {
    "id": 73,
    "type": "book",
    "title": "১৯তম নিবন্ধন শর্ট সাজেশন",
    "url": "https://elearningschoolbd.com/product/19th-teacher-registration-short-suggestion/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2024/09/Mockup-১৯তম-শিক্ষক-নিবন্ধন-শর্ট-সাজেশন.webp",
    "regularPrice": "",
    "currentPrice": "270 ৳",
    "shortDesc": "",
    "fullDesc": ""
  },
  {
    "id": 72,
    "type": "book",
    "title": "Job Digest 4th Edition Part 1 (Bangla, Gk, Computer)",
    "url": "https://elearningschoolbd.com/product/job-digest-4th-edition/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2024/09/Digest-first-part-1-scaled.jpg",
    "regularPrice": "",
    "currentPrice": "260 ৳",
    "shortDesc": "",
    "fullDesc": ""
  },
  {
    "id": 71,
    "type": "book",
    "title": "Job English 4th Edition",
    "url": "https://elearningschoolbd.com/product/job-english-4th-edition/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2024/09/Mockup-ENGLISH.webp",
    "regularPrice": "",
    "currentPrice": "290 ৳",
    "shortDesc": "",
    "fullDesc": ""
  },
  {
    "id": 69,
    "type": "book",
    "title": "Job Math 4th Edition",
    "url": "https://elearningschoolbd.com/product/job-math-4th-edition/",
    "imageUrl": "https://elearningschoolbd.com/wp-content/uploads/2024/09/Mockup-Job-Math-Cover-3.webp",
    "regularPrice": "",
    "currentPrice": "290 ৳",
    "shortDesc": "ক্যাশ অন ডেলিভারিতে অর্ডার করতে ১০০ টাকা অগ্রিম পেমেন্ট করতে হবে। বাকী টাকা বই হাতে পেয়ে পরিশোধ করতে পারবেন।",
    "fullDesc": ""
  }
];
