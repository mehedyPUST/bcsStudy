import type { SubjectId } from "@/src/types/bcs";

export interface TopicSubtopicMeta {
  id: string;
  titleBn: string;
  titleEn: string;
  articleRange?: string;
}

export interface ExternalTopicModuleMeta {
  id: string;
  idPrefix: string;
  titleBn: string;
  titleEn: string;
  subjectId: SubjectId;
  description: string;
  dataUrl: string;
  totalCount: number;
  subtopics: TopicSubtopicMeta[];
}

export const W3_TOPIC_MODULES_META: ExternalTopicModuleMeta[] = [
  {
    "id": "bangla-grammar",
    "idPrefix": "tp_bg_",
    "titleBn": "বাংলা ভাষা ও ব্যাকরণ",
    "titleEn": "Bangla Language & Grammar",
    "subjectId": "bangla",
    "description": "ধ্বনি, বর্ণ, সন্ধি, সমাস, উপসর্গ, প্রত্যয়, বানান ও বাক্যশুদ্ধি, পদপ্রকরণ, কারক, বাগধারা ও পরিভাষাসহ বিসিএস বাংলা ব্যাকরণের পূর্ণাঙ্গ অধ্যায়ভিত্তিক সংকলন।",
    "dataUrl": "/data/topics/bangla-grammar.json",
    "totalCount": 5676,
    "subtopics": [
      {
        "id": "ch_001",
        "titleBn": "ভাষা ও বাংলা ভাষা",
        "titleEn": "112 MCQs",
        "articleRange": "112 প্রশ্ন"
      },
      {
        "id": "ch_002",
        "titleBn": "ব্যাকরণ বিষয়ক গ্রন্থ ও আলোচ্য বিষয়",
        "titleEn": "71 MCQs",
        "articleRange": "71 প্রশ্ন"
      },
      {
        "id": "ch_003",
        "titleBn": "ধ্বনি ও বর্ণ",
        "titleEn": "257 MCQs",
        "articleRange": "257 প্রশ্ন"
      },
      {
        "id": "ch_004",
        "titleBn": "ধ্বনি পরিবর্তন",
        "titleEn": "98 MCQs",
        "articleRange": "98 প্রশ্ন"
      },
      {
        "id": "ch_005",
        "titleBn": "বানান শুদ্ধিকরণ",
        "titleEn": "106 MCQs",
        "articleRange": "106 প্রশ্ন"
      },
      {
        "id": "ch_006",
        "titleBn": "বাক্য শুদ্ধিকরণ",
        "titleEn": "40 MCQs",
        "articleRange": "40 প্রশ্ন"
      },
      {
        "id": "ch_007",
        "titleBn": "সন্ধি বিচ্ছেদ",
        "titleEn": "370 MCQs",
        "articleRange": "370 প্রশ্ন"
      },
      {
        "id": "ch_008",
        "titleBn": "পুরুষ ও স্ত্রীবাচক শব্দ",
        "titleEn": "189 MCQs",
        "articleRange": "189 প্রশ্ন"
      },
      {
        "id": "ch_009",
        "titleBn": "পুরুষ",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_010",
        "titleBn": "দ্বিরুক্ত শব্দ",
        "titleEn": "127 MCQs",
        "articleRange": "127 প্রশ্ন"
      },
      {
        "id": "ch_011",
        "titleBn": "বচন",
        "titleEn": "136 MCQs",
        "articleRange": "136 প্রশ্ন"
      },
      {
        "id": "ch_012",
        "titleBn": "পদাশ্রিত নির্দেশক",
        "titleEn": "30 MCQs",
        "articleRange": "30 প্রশ্ন"
      },
      {
        "id": "ch_013",
        "titleBn": "ণ-ত্ব ও ষ-ত্ব বিধান",
        "titleEn": "107 MCQs",
        "articleRange": "107 প্রশ্ন"
      },
      {
        "id": "ch_014",
        "titleBn": "অনুসর্গ",
        "titleEn": "21 MCQs",
        "articleRange": "21 প্রশ্ন"
      },
      {
        "id": "ch_015",
        "titleBn": "সমাস",
        "titleEn": "490 MCQs",
        "articleRange": "490 প্রশ্ন"
      },
      {
        "id": "ch_016",
        "titleBn": "উপসর্গ",
        "titleEn": "213 MCQs",
        "articleRange": "213 প্রশ্ন"
      },
      {
        "id": "ch_017",
        "titleBn": "প্রকৃতি ও প্রত্যয়",
        "titleEn": "205 MCQs",
        "articleRange": "205 প্রশ্ন"
      },
      {
        "id": "ch_018",
        "titleBn": "শব্দের শ্রেণীবিভাগ",
        "titleEn": "339 MCQs",
        "articleRange": "339 প্রশ্ন"
      },
      {
        "id": "ch_019",
        "titleBn": "পদ প্রকরণ",
        "titleEn": "262 MCQs",
        "articleRange": "262 প্রশ্ন"
      },
      {
        "id": "ch_020",
        "titleBn": "ক্রিয়ার কাল",
        "titleEn": "33 MCQs",
        "articleRange": "33 প্রশ্ন"
      },
      {
        "id": "ch_021",
        "titleBn": "ক্রিয়ার ভাব",
        "titleEn": "41 MCQs",
        "articleRange": "41 প্রশ্ন"
      },
      {
        "id": "ch_022",
        "titleBn": "কারক ও বিভক্তি",
        "titleEn": "315 MCQs",
        "articleRange": "315 প্রশ্ন"
      },
      {
        "id": "ch_023",
        "titleBn": "সমার্থক শব্দ",
        "titleEn": "498 MCQs",
        "articleRange": "498 প্রশ্ন"
      },
      {
        "id": "ch_024",
        "titleBn": "বিপরীত শব্দ",
        "titleEn": "208 MCQs",
        "articleRange": "208 প্রশ্ন"
      },
      {
        "id": "ch_025",
        "titleBn": "বাক্য প্রকরণ",
        "titleEn": "185 MCQs",
        "articleRange": "185 প্রশ্ন"
      },
      {
        "id": "ch_026",
        "titleBn": "প্রতিশব্দ",
        "titleEn": "145 MCQs",
        "articleRange": "145 প্রশ্ন"
      },
      {
        "id": "ch_027",
        "titleBn": "শব্দের বিশিষ্ট অর্থ ও প্রয়োগ",
        "titleEn": "56 MCQs",
        "articleRange": "56 প্রশ্ন"
      },
      {
        "id": "ch_028",
        "titleBn": "এক কথায় প্রকাশ",
        "titleEn": "323 MCQs",
        "articleRange": "323 প্রশ্ন"
      },
      {
        "id": "ch_029",
        "titleBn": "বাগধারা",
        "titleEn": "289 MCQs",
        "articleRange": "289 প্রশ্ন"
      },
      {
        "id": "ch_030",
        "titleBn": "প্রবাদ-প্রবচন",
        "titleEn": "58 MCQs",
        "articleRange": "58 প্রশ্ন"
      },
      {
        "id": "ch_031",
        "titleBn": "যতি বা ছেদ চিহ্ন",
        "titleEn": "64 MCQs",
        "articleRange": "64 প্রশ্ন"
      },
      {
        "id": "ch_032",
        "titleBn": "পারিভাষিক শব্দ",
        "titleEn": "107 MCQs",
        "articleRange": "107 প্রশ্ন"
      },
      {
        "id": "ch_033",
        "titleBn": "ইংরেজি থেকে বাংলা অনুবাদ",
        "titleEn": "78 MCQs",
        "articleRange": "78 প্রশ্ন"
      },
      {
        "id": "ch_034",
        "titleBn": "ছন্দ ও অলঙ্কার",
        "titleEn": "51 MCQs",
        "articleRange": "51 প্রশ্ন"
      },
      {
        "id": "ch_035",
        "titleBn": "পত্র লেখার নিয়ম",
        "titleEn": "46 MCQs",
        "articleRange": "46 প্রশ্ন"
      }
    ]
  },
  {
    "id": "bangla-literature",
    "idPrefix": "tp_bl_",
    "titleBn": "বাংলা সাহিত্য",
    "titleEn": "Bangla Literature",
    "subjectId": "bangla",
    "description": "প্রাচীন ও মধ্যযুগের সাহিত্য, বাংলা গদ্যের বিকাশ, মুক্তিযুদ্ধ ও ভাষা আন্দোলনভিত্তিক সাহিত্য এবং আধুনিক যুগের সকল প্রধান কবি-সাহিত্যিকদের রচনাবলি।",
    "dataUrl": "/data/topics/bangla-literature.json",
    "totalCount": 3505,
    "subtopics": [
      {
        "id": "ch_001",
        "titleBn": "বাংলা ভাষার জন্মকথা",
        "titleEn": "33 MCQs",
        "articleRange": "33 প্রশ্ন"
      },
      {
        "id": "ch_002",
        "titleBn": "বাংলা লিপি",
        "titleEn": "9 MCQs",
        "articleRange": "9 প্রশ্ন"
      },
      {
        "id": "ch_003",
        "titleBn": "বাংলা সাহিত্যের যুগবিভাগ",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_004",
        "titleBn": "বাংলা সাহিত্যের প্রাচীন যুগ",
        "titleEn": "73 MCQs",
        "articleRange": "73 প্রশ্ন"
      },
      {
        "id": "ch_005",
        "titleBn": "বাংলা সাহিত্যের মধ্যযুগ",
        "titleEn": "454 MCQs",
        "articleRange": "454 প্রশ্ন"
      },
      {
        "id": "ch_006",
        "titleBn": "বাংলা গদ্য সাহিত্যের ইতিহাস",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_007",
        "titleBn": "ফোর্ট উইলিয়াম কলেজ",
        "titleEn": "24 MCQs",
        "articleRange": "24 প্রশ্ন"
      },
      {
        "id": "ch_008",
        "titleBn": "শ্রীরামপুর মিশন-বাংলা ছাপাখানা",
        "titleEn": "8 MCQs",
        "articleRange": "8 প্রশ্ন"
      },
      {
        "id": "ch_009",
        "titleBn": "হিন্দু কলেজ ও ইয়ংবেঙ্গল",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_010",
        "titleBn": "ঢাকা মুসলিম সাহিত্য সমাজ",
        "titleEn": "10 MCQs",
        "articleRange": "10 প্রশ্ন"
      },
      {
        "id": "ch_011",
        "titleBn": "বাংলাদেশ এশিয়াটিক সোসাইটি",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_012",
        "titleBn": "বাংলা একাডেমি",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_013",
        "titleBn": "বঙ্গীয় মুসলমান সাহিত্য সমিতি",
        "titleEn": "15 MCQs",
        "articleRange": "15 প্রশ্ন"
      },
      {
        "id": "ch_014",
        "titleBn": "বাংলা উপন্যাস",
        "titleEn": "142 MCQs",
        "articleRange": "142 প্রশ্ন"
      },
      {
        "id": "ch_015",
        "titleBn": "বাংলা নাটক",
        "titleEn": "115 MCQs",
        "articleRange": "115 প্রশ্ন"
      },
      {
        "id": "ch_016",
        "titleBn": "বাংলা প্রবন্ধ",
        "titleEn": "66 MCQs",
        "articleRange": "66 প্রশ্ন"
      },
      {
        "id": "ch_017",
        "titleBn": "সাহিত্যের ইতিহাস বিষয়ক গ্রন্থ",
        "titleEn": "13 MCQs",
        "articleRange": "13 প্রশ্ন"
      },
      {
        "id": "ch_018",
        "titleBn": "ভ্রমন কাহিনী",
        "titleEn": "10 MCQs",
        "articleRange": "10 প্রশ্ন"
      },
      {
        "id": "ch_019",
        "titleBn": "রম্য রচনা",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_020",
        "titleBn": "কাব্য সাহিত্য",
        "titleEn": "60 MCQs",
        "articleRange": "60 প্রশ্ন"
      },
      {
        "id": "ch_021",
        "titleBn": "মহাকাব্য",
        "titleEn": "23 MCQs",
        "articleRange": "23 প্রশ্ন"
      },
      {
        "id": "ch_022",
        "titleBn": "ছোটগল্প",
        "titleEn": "30 MCQs",
        "articleRange": "30 প্রশ্ন"
      },
      {
        "id": "ch_023",
        "titleBn": "জীবন চরিত",
        "titleEn": "8 MCQs",
        "articleRange": "8 প্রশ্ন"
      },
      {
        "id": "ch_024",
        "titleBn": "ভাষা আন্দোলনভিত্তিক সাহিত্য",
        "titleEn": "14 MCQs",
        "articleRange": "14 প্রশ্ন"
      },
      {
        "id": "ch_025",
        "titleBn": "মুক্তিযুদ্ধভিত্তিক সাহিত্য",
        "titleEn": "64 MCQs",
        "articleRange": "64 প্রশ্ন"
      },
      {
        "id": "ch_026",
        "titleBn": "বিখ্যাত চরিত্র ও তাঁর স্রষ্টা",
        "titleEn": "86 MCQs",
        "articleRange": "86 প্রশ্ন"
      },
      {
        "id": "ch_027",
        "titleBn": "উপাধি ও ছদ্মনাম",
        "titleEn": "106 MCQs",
        "articleRange": "106 প্রশ্ন"
      },
      {
        "id": "ch_028",
        "titleBn": "পত্রিকা,সাময়িকী ও সম্পাদক",
        "titleEn": "156 MCQs",
        "articleRange": "156 প্রশ্ন"
      },
      {
        "id": "ch_029",
        "titleBn": "মধ্যযুগের সাহিত্যিক ও তাদের সাহিত্যকর্ম",
        "titleEn": "110 MCQs",
        "articleRange": "110 প্রশ্ন"
      },
      {
        "id": "ch_030",
        "titleBn": "এন্টনি ফিরিঙ্গি",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_031",
        "titleBn": "উইলিয়াম কেরি",
        "titleEn": "9 MCQs",
        "articleRange": "9 প্রশ্ন"
      },
      {
        "id": "ch_032",
        "titleBn": "রামরাম বসু",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_033",
        "titleBn": "লালন সাঁই",
        "titleEn": "7 MCQs",
        "articleRange": "7 প্রশ্ন"
      },
      {
        "id": "ch_034",
        "titleBn": "রাজা রামমোহন রায়",
        "titleEn": "16 MCQs",
        "articleRange": "16 প্রশ্ন"
      },
      {
        "id": "ch_035",
        "titleBn": "ঈশ্বরচন্দ্র গুপ্ত",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_036",
        "titleBn": "প্যারীচাঁদ মিত্র",
        "titleEn": "10 MCQs",
        "articleRange": "10 প্রশ্ন"
      },
      {
        "id": "ch_037",
        "titleBn": "মদনমোহন তর্কালঙ্কার",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_038",
        "titleBn": "অক্ষয়কুমার দত্ত",
        "titleEn": "7 MCQs",
        "articleRange": "7 প্রশ্ন"
      },
      {
        "id": "ch_039",
        "titleBn": "ঈশ্বরচন্দ্র বিদ্যাসাগর",
        "titleEn": "46 MCQs",
        "articleRange": "46 প্রশ্ন"
      },
      {
        "id": "ch_040",
        "titleBn": "মাইকেল মধুসূদন দত্ত",
        "titleEn": "110 MCQs",
        "articleRange": "110 প্রশ্ন"
      },
      {
        "id": "ch_041",
        "titleBn": "দীনবন্ধু মিত্র",
        "titleEn": "30 MCQs",
        "articleRange": "30 প্রশ্ন"
      },
      {
        "id": "ch_042",
        "titleBn": "সঞ্জীবচন্দ্র চট্রোপাধ্যায়",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_043",
        "titleBn": "বিহারীলাল চক্রবর্তী",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_044",
        "titleBn": "গিরিশচন্দ্র সেন",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_045",
        "titleBn": "বঙ্কিমচন্দ্র চট্টোপাধ্যায়",
        "titleEn": "59 MCQs",
        "articleRange": "59 প্রশ্ন"
      },
      {
        "id": "ch_046",
        "titleBn": "হেমচন্দ্র বন্দ্যোপাধ্যায়",
        "titleEn": "1 MCQs",
        "articleRange": "1 প্রশ্ন"
      },
      {
        "id": "ch_047",
        "titleBn": "কালীপ্রসন্ন সিংহ",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_048",
        "titleBn": "মীর মশাররফ হোসেন",
        "titleEn": "53 MCQs",
        "articleRange": "53 প্রশ্ন"
      },
      {
        "id": "ch_049",
        "titleBn": "হরপ্রসাদ শাস্ত্রী",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_050",
        "titleBn": "স্বর্ণকুমারী দেবী",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_051",
        "titleBn": "কায়কোবাদ",
        "titleEn": "22 MCQs",
        "articleRange": "22 প্রশ্ন"
      },
      {
        "id": "ch_052",
        "titleBn": "নজিবর রহমান সাহিত্যরত্ন",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_053",
        "titleBn": "রবীন্দ্রনাথ ঠাকুর",
        "titleEn": "269 MCQs",
        "articleRange": "269 প্রশ্ন"
      },
      {
        "id": "ch_054",
        "titleBn": "দ্বিজেন্দ্রলাল রায়",
        "titleEn": "7 MCQs",
        "articleRange": "7 প্রশ্ন"
      },
      {
        "id": "ch_055",
        "titleBn": "মোহাম্মদ আকরাম খাঁ",
        "titleEn": "1 MCQs",
        "articleRange": "1 প্রশ্ন"
      },
      {
        "id": "ch_056",
        "titleBn": "প্রমথ চৌধুরী",
        "titleEn": "20 MCQs",
        "articleRange": "20 প্রশ্ন"
      },
      {
        "id": "ch_057",
        "titleBn": "শরৎচন্দ্র চট্রোপাধ্যায়",
        "titleEn": "56 MCQs",
        "articleRange": "56 প্রশ্ন"
      },
      {
        "id": "ch_058",
        "titleBn": "বেগম রোকেয়া সাখাওয়াত হোসেন",
        "titleEn": "34 MCQs",
        "articleRange": "34 প্রশ্ন"
      },
      {
        "id": "ch_059",
        "titleBn": "সৈয়দ ইসমাইল হোসেন সিরাজী",
        "titleEn": "17 MCQs",
        "articleRange": "17 প্রশ্ন"
      },
      {
        "id": "ch_060",
        "titleBn": "কাজী ইমদাদুল হক",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_061",
        "titleBn": "সত্যেন্দ্রনাথ দত্ত",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_062",
        "titleBn": "ড. মুহম্মদ শহীদুল্লাহ",
        "titleEn": "22 MCQs",
        "articleRange": "22 প্রশ্ন"
      },
      {
        "id": "ch_064",
        "titleBn": "এস. ওয়াজেদ আলী",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_065",
        "titleBn": "বিভূতিভূষণ বন্দ্যোপাধ্যায়",
        "titleEn": "9 MCQs",
        "articleRange": "9 প্রশ্ন"
      },
      {
        "id": "ch_066",
        "titleBn": "প্রিন্সিপাল ইব্রাহীম খাঁ",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_067",
        "titleBn": "কাজী আবদুল ওদুদ",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_068",
        "titleBn": "কাজী মোতাহার হোসেন",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_069",
        "titleBn": "গোলাম মোস্তফা",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_070",
        "titleBn": "আবুল মনসুর আহমদ",
        "titleEn": "10 MCQs",
        "articleRange": "10 প্রশ্ন"
      },
      {
        "id": "ch_071",
        "titleBn": "মোঃ বরকতুল্লাহ",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_072",
        "titleBn": "তারাশঙ্কর বন্দোপাধ্যায়",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_073",
        "titleBn": "জীবনানন্দ দাশ",
        "titleEn": "59 MCQs",
        "articleRange": "59 প্রশ্ন"
      },
      {
        "id": "ch_074",
        "titleBn": "কাজী নজরুল ইসলাম",
        "titleEn": "213 MCQs",
        "articleRange": "213 প্রশ্ন"
      },
      {
        "id": "ch_075",
        "titleBn": "অমিয় চক্রবর্তী",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_076",
        "titleBn": "সুধীন্দ্রনাথ দত্ত",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_077",
        "titleBn": "মুহাম্মদ এনামুল হক",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_078",
        "titleBn": "আবুল ফজল",
        "titleEn": "1 MCQs",
        "articleRange": "1 প্রশ্ন"
      },
      {
        "id": "ch_079",
        "titleBn": "জসীমউদ্দীন",
        "titleEn": "72 MCQs",
        "articleRange": "72 প্রশ্ন"
      },
      {
        "id": "ch_080",
        "titleBn": "মোতাহের হোসেন চৌধুরী",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_081",
        "titleBn": "প্রেমেন্দ্র মিত্র",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_082",
        "titleBn": "সৈয়দ মুজতবা আলী",
        "titleEn": "15 MCQs",
        "articleRange": "15 প্রশ্ন"
      },
      {
        "id": "ch_083",
        "titleBn": "বন্দে আলী মিয়া",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_084",
        "titleBn": "বিজন ভট্টাচার্য",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_085",
        "titleBn": "নুরুল মোমেন",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_086",
        "titleBn": "বুদ্ধদেব বসু",
        "titleEn": "14 MCQs",
        "articleRange": "14 প্রশ্ন"
      },
      {
        "id": "ch_087",
        "titleBn": "মানিক বন্দ্যোপাধ্যায়",
        "titleEn": "25 MCQs",
        "articleRange": "25 প্রশ্ন"
      },
      {
        "id": "ch_088",
        "titleBn": "বিষ্ণু দে",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_089",
        "titleBn": "বেগম সুফিয়া কামাল",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_090",
        "titleBn": "অদ্বৈত মল্লবর্মণ",
        "titleEn": "13 MCQs",
        "articleRange": "13 প্রশ্ন"
      },
      {
        "id": "ch_091",
        "titleBn": "আহসান হাবীব",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_092",
        "titleBn": "শওকত ওসমান",
        "titleEn": "20 MCQs",
        "articleRange": "20 প্রশ্ন"
      },
      {
        "id": "ch_093",
        "titleBn": "ফররুখ আহমদ",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_094",
        "titleBn": "মুহম্মদ আব্দুল হাই",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_095",
        "titleBn": "সিকান্দার আবু জাফর",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_096",
        "titleBn": "সোমেন চন্দ",
        "titleEn": "1 MCQs",
        "articleRange": "1 প্রশ্ন"
      },
      {
        "id": "ch_097",
        "titleBn": "ড. আহমদ শরীফ",
        "titleEn": "7 MCQs",
        "articleRange": "7 প্রশ্ন"
      },
      {
        "id": "ch_098",
        "titleBn": "ড. নীলিমা ইব্রাহিম",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_099",
        "titleBn": "সৈয়দ আলী আহসান",
        "titleEn": "7 MCQs",
        "articleRange": "7 প্রশ্ন"
      },
      {
        "id": "ch_100",
        "titleBn": "সৈয়দ ওয়ালীউল্লাহ",
        "titleEn": "36 MCQs",
        "articleRange": "36 প্রশ্ন"
      },
      {
        "id": "ch_101",
        "titleBn": "মুনীর চৌধুরী",
        "titleEn": "23 MCQs",
        "articleRange": "23 প্রশ্ন"
      },
      {
        "id": "ch_102",
        "titleBn": "রশীদ করিম",
        "titleEn": "1 MCQs",
        "articleRange": "1 প্রশ্ন"
      },
      {
        "id": "ch_103",
        "titleBn": "আবু ইসহাক",
        "titleEn": "8 MCQs",
        "articleRange": "8 প্রশ্ন"
      },
      {
        "id": "ch_104",
        "titleBn": "শামসুদ্দিন আবুল কালাম",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_105",
        "titleBn": "সুকান্ত ভট্টাচার্য",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_106",
        "titleBn": "শহীদুল্লা কায়সার",
        "titleEn": "7 MCQs",
        "articleRange": "7 প্রশ্ন"
      },
      {
        "id": "ch_107",
        "titleBn": "আনোয়ার পাশা",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_108",
        "titleBn": "শামসুর রাহমান",
        "titleEn": "49 MCQs",
        "articleRange": "49 প্রশ্ন"
      },
      {
        "id": "ch_109",
        "titleBn": "আলাউদ্দীন আল আজাদ",
        "titleEn": "15 MCQs",
        "articleRange": "15 প্রশ্ন"
      },
      {
        "id": "ch_110",
        "titleBn": "হাসান হাফিজুর রহমান",
        "titleEn": "10 MCQs",
        "articleRange": "10 প্রশ্ন"
      },
      {
        "id": "ch_111",
        "titleBn": "জহির রায়হান",
        "titleEn": "25 MCQs",
        "articleRange": "25 প্রশ্ন"
      },
      {
        "id": "ch_112",
        "titleBn": "আবু জাফর ওবায়দুল্লাহ",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_113",
        "titleBn": "রাবেয়া খাতুন",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_114",
        "titleBn": "সৈয়দ শামসুল হক",
        "titleEn": "24 MCQs",
        "articleRange": "24 প্রশ্ন"
      },
      {
        "id": "ch_115",
        "titleBn": "আল মাহমুদ",
        "titleEn": "15 MCQs",
        "articleRange": "15 প্রশ্ন"
      },
      {
        "id": "ch_116",
        "titleBn": "রাজিয়া খান",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_117",
        "titleBn": "শওকত আলী",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_118",
        "titleBn": "আনিসুজ্জামান",
        "titleEn": "9 MCQs",
        "articleRange": "9 প্রশ্ন"
      },
      {
        "id": "ch_119",
        "titleBn": "হাসান আজিজুল হক",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_120",
        "titleBn": "শহীদ কাদরী",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_121",
        "titleBn": "আবদুল্লাহ আল মামুন",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_122",
        "titleBn": "আহমদ ছফা",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_123",
        "titleBn": "আখতারুজ্জামান ইলিয়াস",
        "titleEn": "14 MCQs",
        "articleRange": "14 প্রশ্ন"
      },
      {
        "id": "ch_124",
        "titleBn": "আবদুল মান্নান সৈয়দ",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_125",
        "titleBn": "নির্মলেন্দু গুণ",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_126",
        "titleBn": "আবুল হাসান",
        "titleEn": "8 MCQs",
        "articleRange": "8 প্রশ্ন"
      },
      {
        "id": "ch_127",
        "titleBn": "হুমায়ুন আজাদ",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_128",
        "titleBn": "সেলিনা হোসেন",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_129",
        "titleBn": "হেলাল হাফিজ",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_130",
        "titleBn": "হুমায়ুন আহমেদ",
        "titleEn": "34 MCQs",
        "articleRange": "34 প্রশ্ন"
      },
      {
        "id": "ch_131",
        "titleBn": "সেলিম আল দীন",
        "titleEn": "19 MCQs",
        "articleRange": "19 প্রশ্ন"
      },
      {
        "id": "ch_132",
        "titleBn": "জাফর ইকবাল",
        "titleEn": "7 MCQs",
        "articleRange": "7 প্রশ্ন"
      },
      {
        "id": "ch_133",
        "titleBn": "ইমদাদুল হক মিলন",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_134",
        "titleBn": "রুদ্র মুহম্মদ শহিদুল্লাহ",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_135",
        "titleBn": "কামিনী রায়",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_136",
        "titleBn": "মাহমুদুল হক",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      }
    ]
  },
  {
    "id": "english-grammar",
    "idPrefix": "tp_eg_",
    "titleBn": "ইংরেজি গ্রামার",
    "titleEn": "English Grammar",
    "subjectId": "english",
    "description": "Parts of Speech, Determiner, Tense, Voice, Narration, Preposition, Clause, Conditional, Subject-Verb Agreement ও Vocabulary বিষয়ক অধ্যায়ভিত্তিক অনুশীলন।",
    "dataUrl": "/data/topics/english-grammar.json",
    "totalCount": 3843,
    "subtopics": [
      {
        "id": "ch_001",
        "titleBn": "Determiner",
        "titleEn": "14 MCQs",
        "articleRange": "14 প্রশ্ন"
      },
      {
        "id": "ch_002",
        "titleBn": "Gender",
        "titleEn": "64 MCQs",
        "articleRange": "64 প্রশ্ন"
      },
      {
        "id": "ch_003",
        "titleBn": "Number",
        "titleEn": "146 MCQs",
        "articleRange": "146 প্রশ্ন"
      },
      {
        "id": "ch_004",
        "titleBn": "Identification of Parts of Speech",
        "titleEn": "212 MCQs",
        "articleRange": "212 প্রশ্ন"
      },
      {
        "id": "ch_005",
        "titleBn": "Noun",
        "titleEn": "86 MCQs",
        "articleRange": "86 প্রশ্ন"
      },
      {
        "id": "ch_006",
        "titleBn": "Pronoun",
        "titleEn": "55 MCQs",
        "articleRange": "55 প্রশ্ন"
      },
      {
        "id": "ch_007",
        "titleBn": "Adjective",
        "titleEn": "82 MCQs",
        "articleRange": "82 প্রশ্ন"
      },
      {
        "id": "ch_008",
        "titleBn": "Verb",
        "titleEn": "74 MCQs",
        "articleRange": "74 প্রশ্ন"
      },
      {
        "id": "ch_009",
        "titleBn": "Preposition",
        "titleEn": "327 MCQs",
        "articleRange": "327 প্রশ্ন"
      },
      {
        "id": "ch_010",
        "titleBn": "Conjunction",
        "titleEn": "37 MCQs",
        "articleRange": "37 প্রশ্ন"
      },
      {
        "id": "ch_011",
        "titleBn": "Adverb",
        "titleEn": "34 MCQs",
        "articleRange": "34 প্রশ্ন"
      },
      {
        "id": "ch_012",
        "titleBn": "Interjection",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_013",
        "titleBn": "Clause",
        "titleEn": "32 MCQs",
        "articleRange": "32 প্রশ্ন"
      },
      {
        "id": "ch_014",
        "titleBn": "Subject verb agreement",
        "titleEn": "30 MCQs",
        "articleRange": "30 প্রশ্ন"
      },
      {
        "id": "ch_015",
        "titleBn": "Right form of verb",
        "titleEn": "371 MCQs",
        "articleRange": "371 প্রশ্ন"
      },
      {
        "id": "ch_016",
        "titleBn": "Idioms and phrases",
        "titleEn": "494 MCQs",
        "articleRange": "494 প্রশ্ন"
      },
      {
        "id": "ch_017",
        "titleBn": "Synonym",
        "titleEn": "341 MCQs",
        "articleRange": "341 প্রশ্ন"
      },
      {
        "id": "ch_018",
        "titleBn": "Antonym",
        "titleEn": "254 MCQs",
        "articleRange": "254 প্রশ্ন"
      },
      {
        "id": "ch_019",
        "titleBn": "Voice change",
        "titleEn": "227 MCQs",
        "articleRange": "227 প্রশ্ন"
      },
      {
        "id": "ch_020",
        "titleBn": "Narration",
        "titleEn": "66 MCQs",
        "articleRange": "66 প্রশ্ন"
      },
      {
        "id": "ch_021",
        "titleBn": "Group verb",
        "titleEn": "109 MCQs",
        "articleRange": "109 প্রশ্ন"
      },
      {
        "id": "ch_022",
        "titleBn": "Correct Spelling",
        "titleEn": "124 MCQs",
        "articleRange": "124 প্রশ্ন"
      },
      {
        "id": "ch_023",
        "titleBn": "The Modal Auxiliary verb",
        "titleEn": "26 MCQs",
        "articleRange": "26 প্রশ্ন"
      },
      {
        "id": "ch_024",
        "titleBn": "Tense",
        "titleEn": "177 MCQs",
        "articleRange": "177 প্রশ্ন"
      },
      {
        "id": "ch_025",
        "titleBn": "Kinds of Sentence",
        "titleEn": "49 MCQs",
        "articleRange": "49 প্রশ্ন"
      },
      {
        "id": "ch_026",
        "titleBn": "Degree of Comparison",
        "titleEn": "51 MCQs",
        "articleRange": "51 প্রশ্ন"
      },
      {
        "id": "ch_027",
        "titleBn": "Tag Question",
        "titleEn": "34 MCQs",
        "articleRange": "34 প্রশ্ন"
      },
      {
        "id": "ch_028",
        "titleBn": "Conditional Sentence",
        "titleEn": "77 MCQs",
        "articleRange": "77 প্রশ্ন"
      },
      {
        "id": "ch_029",
        "titleBn": "Medical related terms",
        "titleEn": "31 MCQs",
        "articleRange": "31 প্রশ্ন"
      },
      {
        "id": "ch_030",
        "titleBn": "One word substitution",
        "titleEn": "214 MCQs",
        "articleRange": "214 প্রশ্ন"
      }
    ]
  },
  {
    "id": "english-literature",
    "idPrefix": "tp_el_",
    "titleBn": "ইংরেজি সাহিত্য",
    "titleEn": "English Literature",
    "subjectId": "english",
    "description": "Old & Middle English থেকে শুরু করে Shakespeare, Romantic, Victorian, Modern যুগ ও Literary Terms-ভিত্তিক বিসিএস ইংরেজি সাহিত্যের পূর্ণাঙ্গ প্রশ্নব্যাংক।",
    "dataUrl": "/data/topics/english-literature.json",
    "totalCount": 916,
    "subtopics": [
      {
        "id": "old-middle",
        "titleBn": "Old & Middle English (৪৫০–১৫০০)",
        "titleEn": "Anglo-Saxon & Chaucer",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "renaissance",
        "titleBn": "Renaissance & Shakespeare (১৫০০–১৬৬০)",
        "titleEn": "Elizabethan & Jacobean",
        "articleRange": "102 প্রশ্ন"
      },
      {
        "id": "neoclassical",
        "titleBn": "Neoclassical & Restoration (১৬৬০–১৭৯৮)",
        "titleEn": "Milton, Pope, Swift & Defoe",
        "articleRange": "37 প্রশ্ন"
      },
      {
        "id": "romantic",
        "titleBn": "The Romantic Period (১৭৯৮–১৮৩২)",
        "titleEn": "Wordsworth, Keats, Shelley & Austen",
        "articleRange": "59 প্রশ্ন"
      },
      {
        "id": "victorian",
        "titleBn": "The Victorian Period (১৮৩২–১৯০১)",
        "titleEn": "Dickens, Tennyson, Hardy & Browning",
        "articleRange": "39 প্রশ্ন"
      },
      {
        "id": "modern",
        "titleBn": "Modern & Postmodern (১৯০১–বর্তমান)",
        "titleEn": "Shaw, Eliot, Yeats, Orwell & Global",
        "articleRange": "47 প্রশ্ন"
      },
      {
        "id": "literary-terms",
        "titleBn": "Literary Terms & Figures of Speech",
        "titleEn": "Poetic Devices & Genres",
        "articleRange": "106 প্রশ্ন"
      },
      {
        "id": "mixed-authors-quotes",
        "titleBn": "Important Authors, Quotes & Books",
        "titleEn": "General English Literature",
        "articleRange": "514 প্রশ্ন"
      }
    ]
  },
  {
    "id": "bangladesh-affairs",
    "idPrefix": "tp_bd_",
    "titleBn": "বাংলাদেশ বিষয়াবলি",
    "titleEn": "Bangladesh Affairs",
    "subjectId": "bangladesh",
    "description": "বাংলার ইতিহাস, মুক্তিযুদ্ধ, বাংলাদেশ পরিচিতি, অর্থনীতি, কৃষি ও শিল্প, সরকার ব্যবস্থা, গণমাধ্যম ও সংস্কৃতি (সংবিধানের ৫৩০টি প্রশ্ন আলাদা মডিউলে)।",
    "dataUrl": "/data/topics/bangladesh-affairs.json",
    "totalCount": 3810,
    "subtopics": [
      {
        "id": "ch_001",
        "titleBn": "বাংলাদেশ পরিচিতি",
        "titleEn": "423 MCQs",
        "articleRange": "423 প্রশ্ন"
      },
      {
        "id": "ch_002",
        "titleBn": "প্রাচীন বাংলার ইতিহাস",
        "titleEn": "216 MCQs",
        "articleRange": "216 প্রশ্ন"
      },
      {
        "id": "ch_003",
        "titleBn": "দিল্লী সালতানাত",
        "titleEn": "14 MCQs",
        "articleRange": "14 প্রশ্ন"
      },
      {
        "id": "ch_004",
        "titleBn": "মুঘল সাম্রাজ্যের ইতিহাস",
        "titleEn": "72 MCQs",
        "articleRange": "72 প্রশ্ন"
      },
      {
        "id": "ch_005",
        "titleBn": "ব্রিটিশ শাসন আমল",
        "titleEn": "70 MCQs",
        "articleRange": "70 প্রশ্ন"
      },
      {
        "id": "ch_006",
        "titleBn": "ব্রিটিশ বিরোধী আন্দোলন",
        "titleEn": "55 MCQs",
        "articleRange": "55 প্রশ্ন"
      },
      {
        "id": "ch_007",
        "titleBn": "ভারত বিভাগপূর্ব রাজনীতি",
        "titleEn": "17 MCQs",
        "articleRange": "17 প্রশ্ন"
      },
      {
        "id": "ch_008",
        "titleBn": "বাংলাদেশের স্বাধীনতা যুদ্ধের ইতিহাস",
        "titleEn": "379 MCQs",
        "articleRange": "379 প্রশ্ন"
      },
      {
        "id": "ch_009",
        "titleBn": "জাতিসংঘ ও বাংলাদেশ",
        "titleEn": "27 MCQs",
        "articleRange": "27 প্রশ্ন"
      },
      {
        "id": "ch_010",
        "titleBn": "বিভিন্ন আন্তর্জাতিক সংস্থায় বাংলাদেশের সদস্যপদ লাভ",
        "titleEn": "24 MCQs",
        "articleRange": "24 প্রশ্ন"
      },
      {
        "id": "ch_011",
        "titleBn": "বাংলাদেশকে স্বীকৃতি দানকারী বিভিন্ন দেশ",
        "titleEn": "29 MCQs",
        "articleRange": "29 প্রশ্ন"
      },
      {
        "id": "ch_012",
        "titleBn": "বাংলাদেশের কৃষিজ সম্পদ",
        "titleEn": "159 MCQs",
        "articleRange": "159 প্রশ্ন"
      },
      {
        "id": "ch_013",
        "titleBn": "বাংলাদেশের খনিজ সম্পদ",
        "titleEn": "79 MCQs",
        "articleRange": "79 প্রশ্ন"
      },
      {
        "id": "ch_014",
        "titleBn": "বাংলাদেশের শক্তি সম্পদ",
        "titleEn": "31 MCQs",
        "articleRange": "31 প্রশ্ন"
      },
      {
        "id": "ch_015",
        "titleBn": "বাংলাদেশের বনজ সম্পদ",
        "titleEn": "43 MCQs",
        "articleRange": "43 প্রশ্ন"
      },
      {
        "id": "ch_016",
        "titleBn": "বাংলাদেশের জনসংখ্যা",
        "titleEn": "108 MCQs",
        "articleRange": "108 প্রশ্ন"
      },
      {
        "id": "ch_017",
        "titleBn": "বাংলাদেশের অর্থনীতি",
        "titleEn": "217 MCQs",
        "articleRange": "217 প্রশ্ন"
      },
      {
        "id": "ch_018",
        "titleBn": "বাংলাদেশের শিল্প ও বানিজ্য",
        "titleEn": "127 MCQs",
        "articleRange": "127 প্রশ্ন"
      },
      {
        "id": "ch_019",
        "titleBn": "বাংলাদেশের রাজনৈতিক ব্যবস্থা",
        "titleEn": "7 MCQs",
        "articleRange": "7 প্রশ্ন"
      },
      {
        "id": "ch_020",
        "titleBn": "বাংলাদেশের সরকার ব্যবস্থা",
        "titleEn": "231 MCQs",
        "articleRange": "231 প্রশ্ন"
      },
      {
        "id": "ch_021",
        "titleBn": "বাংলাদেশের জাতীয় বিষয়াবলী",
        "titleEn": "136 MCQs",
        "articleRange": "136 প্রশ্ন"
      },
      {
        "id": "ch_022",
        "titleBn": "বাংলাদেশের শিক্ষা ব্যবস্থা",
        "titleEn": "100 MCQs",
        "articleRange": "100 প্রশ্ন"
      },
      {
        "id": "ch_023",
        "titleBn": "বাংলাদেশের সাক্ষরতা",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_024",
        "titleBn": "বাংলাদেশের স্বাস্থ্য সেবা",
        "titleEn": "23 MCQs",
        "articleRange": "23 প্রশ্ন"
      },
      {
        "id": "ch_025",
        "titleBn": "বাংলাদেশের বিশিষ্ট ব্যক্তিত্ব",
        "titleEn": "133 MCQs",
        "articleRange": "133 প্রশ্ন"
      },
      {
        "id": "ch_026",
        "titleBn": "বাংলাদেশের গুরুত্বপূর্ণ প্রতিষ্ঠান",
        "titleEn": "74 MCQs",
        "articleRange": "74 প্রশ্ন"
      },
      {
        "id": "ch_027",
        "titleBn": "বাংলাদেশের বিভিন্ন কমিশন",
        "titleEn": "21 MCQs",
        "articleRange": "21 প্রশ্ন"
      },
      {
        "id": "ch_028",
        "titleBn": "বাংলাদেশের যোগাযোগ ব্যবস্থা",
        "titleEn": "69 MCQs",
        "articleRange": "69 প্রশ্ন"
      },
      {
        "id": "ch_029",
        "titleBn": "বাংলাদেশের বন্দর সমূহ",
        "titleEn": "44 MCQs",
        "articleRange": "44 প্রশ্ন"
      },
      {
        "id": "ch_030",
        "titleBn": "বাংলাদেশ ডাক ব্যবস্থা",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_031",
        "titleBn": "বাংলাদেশের টেলিযোগাযোগ ব্যবস্থা",
        "titleEn": "23 MCQs",
        "articleRange": "23 প্রশ্ন"
      },
      {
        "id": "ch_032",
        "titleBn": "সাবমেরিন কেবল ও বাংলাদেশ",
        "titleEn": "9 MCQs",
        "articleRange": "9 প্রশ্ন"
      },
      {
        "id": "ch_033",
        "titleBn": "বাংলাদেশ সশস্ত্র বাহিনী ও প্রতিরক্ষা বিভাগ",
        "titleEn": "40 MCQs",
        "articleRange": "40 প্রশ্ন"
      },
      {
        "id": "ch_034",
        "titleBn": "বাংলাদেশের প্রত্নতাত্ত্বিক নিদর্শন সমূহ",
        "titleEn": "93 MCQs",
        "articleRange": "93 প্রশ্ন"
      },
      {
        "id": "ch_035",
        "titleBn": "বাংলাদেশের দর্শনীয় স্থান ও ভবন",
        "titleEn": "33 MCQs",
        "articleRange": "33 প্রশ্ন"
      },
      {
        "id": "ch_036",
        "titleBn": "বাংলাদেশের স্থাপত্য ও স্থপতি",
        "titleEn": "19 MCQs",
        "articleRange": "19 প্রশ্ন"
      },
      {
        "id": "ch_037",
        "titleBn": "বাংলাদেশের স্থাপত্য ও ভাস্কর্য",
        "titleEn": "39 MCQs",
        "articleRange": "39 প্রশ্ন"
      },
      {
        "id": "ch_038",
        "titleBn": "বাংলাদেশের জাদুঘর",
        "titleEn": "31 MCQs",
        "articleRange": "31 প্রশ্ন"
      },
      {
        "id": "ch_039",
        "titleBn": "বাংলাদেশের পার্ক",
        "titleEn": "10 MCQs",
        "articleRange": "10 প্রশ্ন"
      },
      {
        "id": "ch_040",
        "titleBn": "বিশ্ব ঐতিহ্য ও বাংলাদেশ",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_041",
        "titleBn": "বাংলাদেশের জাতীয় পুরস্কার",
        "titleEn": "28 MCQs",
        "articleRange": "28 প্রশ্ন"
      },
      {
        "id": "ch_042",
        "titleBn": "বাংলাদেশের খেলাধুলা",
        "titleEn": "91 MCQs",
        "articleRange": "91 প্রশ্ন"
      },
      {
        "id": "ch_043",
        "titleBn": "বাংলাদেশের এভারেস্ট জয়",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_044",
        "titleBn": "বাংলাদেশের ভূ-উপগ্রহ",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_045",
        "titleBn": "বাংলাদেশের স্যাটেলাইট",
        "titleEn": "21 MCQs",
        "articleRange": "21 প্রশ্ন"
      },
      {
        "id": "ch_046",
        "titleBn": "বাংলাদেশের চলচ্চিত্র",
        "titleEn": "48 MCQs",
        "articleRange": "48 প্রশ্ন"
      },
      {
        "id": "ch_047",
        "titleBn": "বাঙালি চলচ্চিত্র পরিচালক",
        "titleEn": "38 MCQs",
        "articleRange": "38 প্রশ্ন"
      },
      {
        "id": "ch_048",
        "titleBn": "বাংলাদেশের গণমাধ্যম",
        "titleEn": "193 MCQs",
        "articleRange": "193 প্রশ্ন"
      },
      {
        "id": "ch_049",
        "titleBn": "বিখ্যাত বাংলা গান",
        "titleEn": "55 MCQs",
        "articleRange": "55 প্রশ্ন"
      },
      {
        "id": "ch_050",
        "titleBn": "বাংলাদেশের বিভিন্ন অঞ্চলের নৃত্য",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_051",
        "titleBn": "নারী ও শিশু বিষয়ক তথ্যাবলী",
        "titleEn": "19 MCQs",
        "articleRange": "19 প্রশ্ন"
      },
      {
        "id": "ch_052",
        "titleBn": "আন্তর্জাতিক মাতৃভাষা দিবস",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_053",
        "titleBn": "বাংলাদেশের যত প্রথম",
        "titleEn": "8 MCQs",
        "articleRange": "8 প্রশ্ন"
      },
      {
        "id": "ch_054",
        "titleBn": "বাংলাদেশের যত মহিলা প্রথম",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      }
    ]
  },
  {
    "id": "international-affairs",
    "idPrefix": "tp_ia_",
    "titleBn": "আন্তর্জাতিক বিষয়াবলি",
    "titleEn": "International Affairs",
    "subjectId": "international",
    "description": "মহাদেশ ও দেশ পরিচিতি, জাতিসংঘ, আন্তর্জাতিক সংস্থা, চুক্তি ও সনদ, বিশ্বযুদ্ধ, নোবেল পুরস্কার ও সাম্প্রতিক ভূ-রাজনীতি বিষয়ক অধ্যায়ভিত্তিক প্রশ্ন।",
    "dataUrl": "/data/topics/international-affairs.json",
    "totalCount": 2564,
    "subtopics": [
      {
        "id": "ch_001",
        "titleBn": "আদিম মানব থেকে প্রাচীন সভ্যতা সমূহ",
        "titleEn": "184 MCQs",
        "articleRange": "184 প্রশ্ন"
      },
      {
        "id": "ch_002",
        "titleBn": "বিশ্বের প্রধান ধর্মসমূহ",
        "titleEn": "125 MCQs",
        "articleRange": "125 প্রশ্ন"
      },
      {
        "id": "ch_003",
        "titleBn": "মহাদেশ পরিচিতি",
        "titleEn": "51 MCQs",
        "articleRange": "51 প্রশ্ন"
      },
      {
        "id": "ch_004",
        "titleBn": "এশিয়া মহাদেশ",
        "titleEn": "92 MCQs",
        "articleRange": "92 প্রশ্ন"
      },
      {
        "id": "ch_005",
        "titleBn": "ইউরোপ মহাদেশ",
        "titleEn": "49 MCQs",
        "articleRange": "49 প্রশ্ন"
      },
      {
        "id": "ch_006",
        "titleBn": "আফ্রিকা মহাদেশ",
        "titleEn": "38 MCQs",
        "articleRange": "38 প্রশ্ন"
      },
      {
        "id": "ch_007",
        "titleBn": "উত্তর আমেরিকা মহাদেশ",
        "titleEn": "42 MCQs",
        "articleRange": "42 প্রশ্ন"
      },
      {
        "id": "ch_008",
        "titleBn": "দক্ষিণ আমেরিকা মহাদেশ",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_009",
        "titleBn": "ওশেনিয়া মহাদেশ",
        "titleEn": "21 MCQs",
        "articleRange": "21 প্রশ্ন"
      },
      {
        "id": "ch_010",
        "titleBn": "বিশ্বের উল্লেখযোগ্য অঞ্চল পরিচিতি",
        "titleEn": "33 MCQs",
        "articleRange": "33 প্রশ্ন"
      },
      {
        "id": "ch_011",
        "titleBn": "বিভিন্ন দেশের রাজধানী",
        "titleEn": "58 MCQs",
        "articleRange": "58 প্রশ্ন"
      },
      {
        "id": "ch_012",
        "titleBn": "বিভিন্ন দেশের আইনসভার নাম",
        "titleEn": "43 MCQs",
        "articleRange": "43 প্রশ্ন"
      },
      {
        "id": "ch_013",
        "titleBn": "বিশ্বের বিভিন্ন উপজাতি",
        "titleEn": "17 MCQs",
        "articleRange": "17 প্রশ্ন"
      },
      {
        "id": "ch_014",
        "titleBn": "বিশ্বের বৃহত্তম শহর",
        "titleEn": "5 MCQs",
        "articleRange": "5 প্রশ্ন"
      },
      {
        "id": "ch_015",
        "titleBn": "বিশ্বের বিখ্যাত সীমারেখা",
        "titleEn": "21 MCQs",
        "articleRange": "21 প্রশ্ন"
      },
      {
        "id": "ch_016",
        "titleBn": "সাগর-মহাসাগর-উপসাগর",
        "titleEn": "23 MCQs",
        "articleRange": "23 প্রশ্ন"
      },
      {
        "id": "ch_017",
        "titleBn": "দ্বীপ ও উপদ্বীপ",
        "titleEn": "36 MCQs",
        "articleRange": "36 প্রশ্ন"
      },
      {
        "id": "ch_018",
        "titleBn": "বিশ্বের বিভিন্ন হ্রদ",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_019",
        "titleBn": "বিশ্বের বিখ্যাত সমুদ্র বন্দর",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_020",
        "titleBn": "স্থলবেষ্টিত দেশ সমূহ",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_021",
        "titleBn": "প্রণালী , অন্তরীপ ও খাল",
        "titleEn": "46 MCQs",
        "articleRange": "46 প্রশ্ন"
      },
      {
        "id": "ch_022",
        "titleBn": "পর্বত , পর্বতশৃঙ্গ ও গিরিপথ",
        "titleEn": "32 MCQs",
        "articleRange": "32 প্রশ্ন"
      },
      {
        "id": "ch_023",
        "titleBn": "মরুভূমি , মালভূমি ও সমভূমি",
        "titleEn": "17 MCQs",
        "articleRange": "17 প্রশ্ন"
      },
      {
        "id": "ch_024",
        "titleBn": "বিশ্বের বিখ্যাত জলপ্রপাত",
        "titleEn": "8 MCQs",
        "articleRange": "8 প্রশ্ন"
      },
      {
        "id": "ch_025",
        "titleBn": "পৃথিবীর বিখ্যাত নদ-নদী",
        "titleEn": "39 MCQs",
        "articleRange": "39 প্রশ্ন"
      },
      {
        "id": "ch_026",
        "titleBn": "বন / ফরেস্ট",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_027",
        "titleBn": "সাবেক উপনিবেশ এবং প্রধান ভাষা",
        "titleEn": "38 MCQs",
        "articleRange": "38 প্রশ্ন"
      },
      {
        "id": "ch_028",
        "titleBn": "ভৌগোলিক উপনাম",
        "titleEn": "71 MCQs",
        "articleRange": "71 প্রশ্ন"
      },
      {
        "id": "ch_029",
        "titleBn": "বিশ্বের বিভিন্ন স্থানের নতুন ও পুরাতন নাম",
        "titleEn": "27 MCQs",
        "articleRange": "27 প্রশ্ন"
      },
      {
        "id": "ch_030",
        "titleBn": "বিশ্বের বিমানবন্দর ও বিমান সংস্থা",
        "titleEn": "15 MCQs",
        "articleRange": "15 প্রশ্ন"
      },
      {
        "id": "ch_031",
        "titleBn": "বিশ্বের গুরুত্বপূর্ণ বিশ্ববিদ্যালয়",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_032",
        "titleBn": "বিশ্বের বিখ্যাত ব্যক্তিত্ব",
        "titleEn": "30 MCQs",
        "articleRange": "30 প্রশ্ন"
      },
      {
        "id": "ch_033",
        "titleBn": "বিশ্ব বরেণ্য চিত্রকর",
        "titleEn": "43 MCQs",
        "articleRange": "43 প্রশ্ন"
      },
      {
        "id": "ch_034",
        "titleBn": "রাজনৈতিক ও কূটনৈতিক পরিভাষা",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_035",
        "titleBn": "বিশ্বের অমীমাংসিত ভূখন্ড/অঞ্চল",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_036",
        "titleBn": "ইতিহাসের বিভিন্ন যুদ্ধ",
        "titleEn": "58 MCQs",
        "articleRange": "58 প্রশ্ন"
      },
      {
        "id": "ch_037",
        "titleBn": "আন্তর্জাতিক সামরিক অপারেশনসমূহ",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_038",
        "titleBn": "বিশ্বের বিভিন্ন বিপ্লব",
        "titleEn": "16 MCQs",
        "articleRange": "16 প্রশ্ন"
      },
      {
        "id": "ch_039",
        "titleBn": "বিভিন্ন দেশের সেনাবাহিনী ও সামরিক শক্তি",
        "titleEn": "30 MCQs",
        "articleRange": "30 প্রশ্ন"
      },
      {
        "id": "ch_040",
        "titleBn": "আন্তর্জাতিক চুক্তি ও সনদ সমূহ",
        "titleEn": "57 MCQs",
        "articleRange": "57 প্রশ্ন"
      },
      {
        "id": "ch_041",
        "titleBn": "পরমাণু অস্ত্র, জীবাণু অস্ত্র ও রাসায়নিক অস্ত্র চুক্তি",
        "titleEn": "27 MCQs",
        "articleRange": "27 প্রশ্ন"
      },
      {
        "id": "ch_042",
        "titleBn": "পুলিশ ও গোয়েন্দা সংস্থা",
        "titleEn": "23 MCQs",
        "articleRange": "23 প্রশ্ন"
      },
      {
        "id": "ch_043",
        "titleBn": "আন্তর্জাতিক পরিবেশগত ইস্যু ও কূটনীতি",
        "titleEn": "123 MCQs",
        "articleRange": "123 প্রশ্ন"
      },
      {
        "id": "ch_044",
        "titleBn": "জাতিসংঘ",
        "titleEn": "284 MCQs",
        "articleRange": "284 প্রশ্ন"
      },
      {
        "id": "ch_045",
        "titleBn": "আন্তর্জাতিক রাজনৈতিক জোট",
        "titleEn": "56 MCQs",
        "articleRange": "56 প্রশ্ন"
      },
      {
        "id": "ch_046",
        "titleBn": "আঞ্চলিক রাজনৈতিক জোট",
        "titleEn": "44 MCQs",
        "articleRange": "44 প্রশ্ন"
      },
      {
        "id": "ch_047",
        "titleBn": "আন্তর্জাতিক সেবা সংস্থা",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_048",
        "titleBn": "আন্তর্জাতিক মানবাধিকার সংস্থা",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_049",
        "titleBn": "আঞ্চলিক সামরিক জোট",
        "titleEn": "26 MCQs",
        "articleRange": "26 প্রশ্ন"
      },
      {
        "id": "ch_050",
        "titleBn": "বৈশ্বিক অর্থনৈতিক প্রতিষ্ঠানাদি",
        "titleEn": "47 MCQs",
        "articleRange": "47 প্রশ্ন"
      },
      {
        "id": "ch_051",
        "titleBn": "আন্তর্জাতিক অর্থনৈতিক জোট",
        "titleEn": "79 MCQs",
        "articleRange": "79 প্রশ্ন"
      },
      {
        "id": "ch_052",
        "titleBn": "আঞ্চলিক বাণিজ্য চুক্তি",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_053",
        "titleBn": "আঞ্চলিক অর্থনৈতিক জোট",
        "titleEn": "73 MCQs",
        "articleRange": "73 প্রশ্ন"
      },
      {
        "id": "ch_054",
        "titleBn": "বিভিন্ন দেশের গেরিলা সংগঠন",
        "titleEn": "17 MCQs",
        "articleRange": "17 প্রশ্ন"
      },
      {
        "id": "ch_055",
        "titleBn": "বিভিন্ন দেশের সংবাদ সংস্থা",
        "titleEn": "31 MCQs",
        "articleRange": "31 প্রশ্ন"
      },
      {
        "id": "ch_056",
        "titleBn": "বিভিন্ন দেশের প্রধান সংবাদপত্র",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_057",
        "titleBn": "মহাশূন্যচারী ও মহাকাশ গবেষণা সংস্থা",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_058",
        "titleBn": "পৃথিবীর বৃহত্তম, ক্ষুদ্রতম, উচ্চতম, দীর্ঘতম",
        "titleEn": "33 MCQs",
        "articleRange": "33 প্রশ্ন"
      },
      {
        "id": "ch_059",
        "titleBn": "বিশ্বের উচ্চতম অট্টালিকা",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_060",
        "titleBn": "বিখ্যাত ব্যক্তিদের উপাধি",
        "titleEn": "15 MCQs",
        "articleRange": "15 প্রশ্ন"
      },
      {
        "id": "ch_061",
        "titleBn": "নোবেল পুরস্কার",
        "titleEn": "99 MCQs",
        "articleRange": "99 প্রশ্ন"
      },
      {
        "id": "ch_062",
        "titleBn": "আন্তর্জাতিক বিভিন্ন পুরস্কার",
        "titleEn": "43 MCQs",
        "articleRange": "43 প্রশ্ন"
      },
      {
        "id": "ch_063",
        "titleBn": "নোবেল পুরস্কার ২০২৪",
        "titleEn": "17 MCQs",
        "articleRange": "17 প্রশ্ন"
      }
    ]
  },
  {
    "id": "daily-science",
    "idPrefix": "tp_sc_",
    "titleBn": "দৈনন্দিন বিজ্ঞান",
    "titleEn": "Everyday Science",
    "subjectId": "science",
    "description": "পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান, মানবদেহ, রোগব্যাধি, খাদ্য ও পুষ্টি, পরিবেশ ও মহাকাশ বিজ্ঞান সংক্রান্ত বিসিএস ও অন্যান্য পরীক্ষার প্রশ্ন।",
    "dataUrl": "/data/topics/daily-science.json",
    "totalCount": 2262,
    "subtopics": [
      {
        "id": "ch_001",
        "titleBn": "পদার্থ বিজ্ঞানের ক্রমবিকাশ",
        "titleEn": "24 MCQs",
        "articleRange": "24 প্রশ্ন"
      },
      {
        "id": "ch_002",
        "titleBn": "তরঙ্গ ও শব্দ",
        "titleEn": "49 MCQs",
        "articleRange": "49 প্রশ্ন"
      },
      {
        "id": "ch_003",
        "titleBn": "বৈজ্ঞানিক যন্ত্রপাতি",
        "titleEn": "34 MCQs",
        "articleRange": "34 প্রশ্ন"
      },
      {
        "id": "ch_004",
        "titleBn": "ভৌত রাশি ও পরিমাপ",
        "titleEn": "16 MCQs",
        "articleRange": "16 প্রশ্ন"
      },
      {
        "id": "ch_005",
        "titleBn": "তাপ ও তাপগতিবিদ্যা",
        "titleEn": "137 MCQs",
        "articleRange": "137 প্রশ্ন"
      },
      {
        "id": "ch_006",
        "titleBn": "আলোর প্রকৃতি",
        "titleEn": "31 MCQs",
        "articleRange": "31 প্রশ্ন"
      },
      {
        "id": "ch_007",
        "titleBn": "আলোর প্রতিফলন ও প্রতিসরণ",
        "titleEn": "16 MCQs",
        "articleRange": "16 প্রশ্ন"
      },
      {
        "id": "ch_008",
        "titleBn": "দর্পণ ও লেন্স",
        "titleEn": "13 MCQs",
        "articleRange": "13 প্রশ্ন"
      },
      {
        "id": "ch_009",
        "titleBn": "আলোর বিচ্ছুরণ ও বিক্ষেপণ",
        "titleEn": "43 MCQs",
        "articleRange": "43 প্রশ্ন"
      },
      {
        "id": "ch_010",
        "titleBn": "আলোক যন্ত্রপাতি",
        "titleEn": "14 MCQs",
        "articleRange": "14 প্রশ্ন"
      },
      {
        "id": "ch_011",
        "titleBn": "স্থির তড়িৎ এবং চল তড়িৎ",
        "titleEn": "25 MCQs",
        "articleRange": "25 প্রশ্ন"
      },
      {
        "id": "ch_012",
        "titleBn": "বৈদ্যুতিক রোধ",
        "titleEn": "7 MCQs",
        "articleRange": "7 প্রশ্ন"
      },
      {
        "id": "ch_013",
        "titleBn": "বৈদ্যুতিক ক্ষমতা ও শক্তি",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_014",
        "titleBn": "তড়িৎ বর্তনী",
        "titleEn": "40 MCQs",
        "articleRange": "40 প্রশ্ন"
      },
      {
        "id": "ch_015",
        "titleBn": "ইলেক্ট্রনিক্স",
        "titleEn": "44 MCQs",
        "articleRange": "44 প্রশ্ন"
      },
      {
        "id": "ch_016",
        "titleBn": "তড়িৎ চৌম্বক",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_017",
        "titleBn": "বিভিন্ন রশ্মি ও তেজস্ক্রিয়তা",
        "titleEn": "24 MCQs",
        "articleRange": "24 প্রশ্ন"
      },
      {
        "id": "ch_018",
        "titleBn": "শক্তির উৎস ও ব্যবহার",
        "titleEn": "26 MCQs",
        "articleRange": "26 প্রশ্ন"
      },
      {
        "id": "ch_019",
        "titleBn": "নবায়নযোগ্য শক্তির উৎস",
        "titleEn": "28 MCQs",
        "articleRange": "28 প্রশ্ন"
      },
      {
        "id": "ch_020",
        "titleBn": "পারমাণবিক শক্তি",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_021",
        "titleBn": "শক্তির রূপান্তর",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_022",
        "titleBn": "বলবিদ্যা",
        "titleEn": "37 MCQs",
        "articleRange": "37 প্রশ্ন"
      },
      {
        "id": "ch_023",
        "titleBn": "মহাকর্ষ ও অভিকর্ষ",
        "titleEn": "13 MCQs",
        "articleRange": "13 প্রশ্ন"
      },
      {
        "id": "ch_024",
        "titleBn": "বস্তুর ভর ও ওজন",
        "titleEn": "37 MCQs",
        "articleRange": "37 প্রশ্ন"
      },
      {
        "id": "ch_025",
        "titleBn": "সরল দোলক",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_026",
        "titleBn": "কাজ , ক্ষমতা ও শক্তি",
        "titleEn": "16 MCQs",
        "articleRange": "16 প্রশ্ন"
      },
      {
        "id": "ch_027",
        "titleBn": "স্থিতিস্থাপকতা (পদার্থ বিজ্ঞান )",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_028",
        "titleBn": "তরল ও বায়বীয় পদার্থ",
        "titleEn": "29 MCQs",
        "articleRange": "29 প্রশ্ন"
      },
      {
        "id": "ch_029",
        "titleBn": "পদার্থের অবস্থা",
        "titleEn": "23 MCQs",
        "articleRange": "23 প্রশ্ন"
      },
      {
        "id": "ch_030",
        "titleBn": "পরমাণুর গঠন",
        "titleEn": "55 MCQs",
        "articleRange": "55 প্রশ্ন"
      },
      {
        "id": "ch_031",
        "titleBn": "মৌলের প্রতীক",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_032",
        "titleBn": "জারণ-বিজারণ",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_033",
        "titleBn": "এসিড, ক্ষার ও লবণ",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_034",
        "titleBn": "পানির খরতা",
        "titleEn": "14 MCQs",
        "articleRange": "14 প্রশ্ন"
      },
      {
        "id": "ch_035",
        "titleBn": "দ্রবণ",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_036",
        "titleBn": "পর্যায় সারণি",
        "titleEn": "20 MCQs",
        "articleRange": "20 প্রশ্ন"
      },
      {
        "id": "ch_037",
        "titleBn": "ধাতব পদার্থ",
        "titleEn": "83 MCQs",
        "articleRange": "83 প্রশ্ন"
      },
      {
        "id": "ch_038",
        "titleBn": "অধাতব পদার্থ",
        "titleEn": "79 MCQs",
        "articleRange": "79 প্রশ্ন"
      },
      {
        "id": "ch_039",
        "titleBn": "জৈব যৌগ",
        "titleEn": "45 MCQs",
        "articleRange": "45 প্রশ্ন"
      },
      {
        "id": "ch_040",
        "titleBn": "সাবান এবং সাবানের কাজ",
        "titleEn": "9 MCQs",
        "articleRange": "9 প্রশ্ন"
      },
      {
        "id": "ch_041",
        "titleBn": "অ্যারোমেটিক যৌগ",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_042",
        "titleBn": "জীববিজ্ঞানের শাখা",
        "titleEn": "22 MCQs",
        "articleRange": "22 প্রশ্ন"
      },
      {
        "id": "ch_043",
        "titleBn": "জিনতত্ত্ব ও বংশগতিবিদ্যা",
        "titleEn": "32 MCQs",
        "articleRange": "32 প্রশ্ন"
      },
      {
        "id": "ch_044",
        "titleBn": "কোষ (জীববিজ্ঞান)",
        "titleEn": "25 MCQs",
        "articleRange": "25 প্রশ্ন"
      },
      {
        "id": "ch_045",
        "titleBn": "টিস্যু বা কলা (জীববিজ্ঞান)",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_046",
        "titleBn": "কোষ বিভাজন",
        "titleEn": "8 MCQs",
        "articleRange": "8 প্রশ্ন"
      },
      {
        "id": "ch_047",
        "titleBn": "উদ্ভিদ",
        "titleEn": "52 MCQs",
        "articleRange": "52 প্রশ্ন"
      },
      {
        "id": "ch_048",
        "titleBn": "উদ্ভিদের ফুল ও ফল",
        "titleEn": "20 MCQs",
        "articleRange": "20 প্রশ্ন"
      },
      {
        "id": "ch_049",
        "titleBn": "অঙ্কুরোদগম",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_050",
        "titleBn": "ব্যাপন, অভিস্রবণ, শোষণ, পরিবহন ও প্রস্বেদন",
        "titleEn": "13 MCQs",
        "articleRange": "13 প্রশ্ন"
      },
      {
        "id": "ch_051",
        "titleBn": "সালোকসংশ্লেষণ",
        "titleEn": "27 MCQs",
        "articleRange": "27 প্রশ্ন"
      },
      {
        "id": "ch_052",
        "titleBn": "শ্বসন",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_053",
        "titleBn": "উদ্ভিদের প্রজনন",
        "titleEn": "3 MCQs",
        "articleRange": "3 প্রশ্ন"
      },
      {
        "id": "ch_054",
        "titleBn": "পরাগায়ন",
        "titleEn": "9 MCQs",
        "articleRange": "9 প্রশ্ন"
      },
      {
        "id": "ch_055",
        "titleBn": "উদ্ভিদের পুষ্টি উপাদান",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_056",
        "titleBn": "প্রাণিজগৎ",
        "titleEn": "42 MCQs",
        "articleRange": "42 প্রশ্ন"
      },
      {
        "id": "ch_057",
        "titleBn": "মাইক্রোবায়োলজি",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_058",
        "titleBn": "ভাইরাস",
        "titleEn": "57 MCQs",
        "articleRange": "57 প্রশ্ন"
      },
      {
        "id": "ch_059",
        "titleBn": "ব্যাকটেরিয়া",
        "titleEn": "35 MCQs",
        "articleRange": "35 প্রশ্ন"
      },
      {
        "id": "ch_060",
        "titleBn": "রক্ত ও রক্ত সংবহনতন্ত্র",
        "titleEn": "70 MCQs",
        "articleRange": "70 প্রশ্ন"
      },
      {
        "id": "ch_061",
        "titleBn": "রক্তচাপ",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_062",
        "titleBn": "হৃৎপিণ্ড এবং হৃদ্‌রোগ",
        "titleEn": "24 MCQs",
        "articleRange": "24 প্রশ্ন"
      },
      {
        "id": "ch_063",
        "titleBn": "স্নায়ু ও স্নায়ুরোগ",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_064",
        "titleBn": "কঙ্কালতন্ত্র",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      },
      {
        "id": "ch_065",
        "titleBn": "পৌষ্টিকতন্ত্র",
        "titleEn": "26 MCQs",
        "articleRange": "26 প্রশ্ন"
      },
      {
        "id": "ch_066",
        "titleBn": "রেচনতন্ত্র",
        "titleEn": "16 MCQs",
        "articleRange": "16 প্রশ্ন"
      },
      {
        "id": "ch_067",
        "titleBn": "মানবদেহের গ্রন্থি ও নিঃসৃত রস",
        "titleEn": "34 MCQs",
        "articleRange": "34 প্রশ্ন"
      },
      {
        "id": "ch_068",
        "titleBn": "সংবেদী অঙ্গ",
        "titleEn": "16 MCQs",
        "articleRange": "16 প্রশ্ন"
      },
      {
        "id": "ch_069",
        "titleBn": "খাদ্য ও পুষ্টি",
        "titleEn": "9 MCQs",
        "articleRange": "9 প্রশ্ন"
      },
      {
        "id": "ch_070",
        "titleBn": "শর্করা বা শ্বেতসার",
        "titleEn": "20 MCQs",
        "articleRange": "20 প্রশ্ন"
      },
      {
        "id": "ch_071",
        "titleBn": "আমিষ বা প্রোটিন",
        "titleEn": "28 MCQs",
        "articleRange": "28 প্রশ্ন"
      },
      {
        "id": "ch_072",
        "titleBn": "স্নেহ পদার্থ",
        "titleEn": "8 MCQs",
        "articleRange": "8 প্রশ্ন"
      },
      {
        "id": "ch_073",
        "titleBn": "খাদ্যপ্রাণ বা ভিটামিন",
        "titleEn": "61 MCQs",
        "articleRange": "61 প্রশ্ন"
      },
      {
        "id": "ch_074",
        "titleBn": "খনিজ লবণ",
        "titleEn": "25 MCQs",
        "articleRange": "25 প্রশ্ন"
      },
      {
        "id": "ch_075",
        "titleBn": "পানি এবং রাফেজ বা আঁশ",
        "titleEn": "7 MCQs",
        "articleRange": "7 প্রশ্ন"
      },
      {
        "id": "ch_076",
        "titleBn": "পৃথিবী সৃষ্টির ইতিহাস",
        "titleEn": "27 MCQs",
        "articleRange": "27 প্রশ্ন"
      },
      {
        "id": "ch_077",
        "titleBn": "আপেক্ষিক তত্ত্ব",
        "titleEn": "8 MCQs",
        "articleRange": "8 প্রশ্ন"
      },
      {
        "id": "ch_078",
        "titleBn": "কসমিক রে",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_079",
        "titleBn": "ব্ল‍্যাক হোল / কৃষ্ণ গহবর",
        "titleEn": "2 MCQs",
        "articleRange": "2 প্রশ্ন"
      },
      {
        "id": "ch_080",
        "titleBn": "ফোটন কণা , হিগের কণা , অধরা কণা",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_081",
        "titleBn": "সৌরজগৎ",
        "titleEn": "57 MCQs",
        "articleRange": "57 প্রশ্ন"
      },
      {
        "id": "ch_082",
        "titleBn": "সূর্যগ্রহণ",
        "titleEn": "6 MCQs",
        "articleRange": "6 প্রশ্ন"
      },
      {
        "id": "ch_083",
        "titleBn": "মহাকাশ অভিযান",
        "titleEn": "32 MCQs",
        "articleRange": "32 প্রশ্ন"
      },
      {
        "id": "ch_084",
        "titleBn": "এক নজরে পৃথিবী",
        "titleEn": "15 MCQs",
        "articleRange": "15 প্রশ্ন"
      },
      {
        "id": "ch_085",
        "titleBn": "পৃথিবীর গতি",
        "titleEn": "28 MCQs",
        "articleRange": "28 প্রশ্ন"
      },
      {
        "id": "ch_086",
        "titleBn": "পৃথিবীর কাল্পনিক রেখাসমূহ",
        "titleEn": "62 MCQs",
        "articleRange": "62 প্রশ্ন"
      },
      {
        "id": "ch_087",
        "titleBn": "মশা বাহিত রোগ",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_088",
        "titleBn": "শ্বাসতন্ত্রের রোগ",
        "titleEn": "4 MCQs",
        "articleRange": "4 প্রশ্ন"
      },
      {
        "id": "ch_089",
        "titleBn": "পৌষ্টিকতন্ত্রের রোগ",
        "titleEn": "11 MCQs",
        "articleRange": "11 প্রশ্ন"
      },
      {
        "id": "ch_090",
        "titleBn": "যকৃতের রোগ",
        "titleEn": "8 MCQs",
        "articleRange": "8 প্রশ্ন"
      },
      {
        "id": "ch_091",
        "titleBn": "মানব রোগ",
        "titleEn": "33 MCQs",
        "articleRange": "33 প্রশ্ন"
      },
      {
        "id": "ch_092",
        "titleBn": "অ্যান্টিবায়োটিক এবং ভ্যাক্সিনাইজেশন",
        "titleEn": "25 MCQs",
        "articleRange": "25 প্রশ্ন"
      },
      {
        "id": "ch_093",
        "titleBn": "সংক্রামক রোগ",
        "titleEn": "16 MCQs",
        "articleRange": "16 প্রশ্ন"
      },
      {
        "id": "ch_094",
        "titleBn": "তড়িৎ কোষ",
        "titleEn": "12 MCQs",
        "articleRange": "12 প্রশ্ন"
      }
    ]
  },
  {
    "id": "mathematics",
    "idPrefix": "tp_ma_",
    "titleBn": "গাণিতিক যুক্তি",
    "titleEn": "Mathematical Reasoning",
    "subjectId": "math",
    "description": "বাস্তব সংখ্যা, ল.সা.গু-গ.সা.গু, শতকরা, সুদকষা, লাভ-ক্ষতি, অনুপাত, বীজগণিত, ধারা, সূচক-লগারিদম, জ্যামিতি ও পরিমিতির ব্যাখ্যাসহ সমাধান।",
    "dataUrl": "/data/topics/mathematics.json",
    "totalCount": 3197,
    "subtopics": [
      {
        "id": "ch_001",
        "titleBn": "ধারার অজানা পদ",
        "titleEn": "88 MCQs",
        "articleRange": "88 প্রশ্ন"
      },
      {
        "id": "ch_002",
        "titleBn": "বাস্তব সংখ্যা",
        "titleEn": "123 MCQs",
        "articleRange": "123 প্রশ্ন"
      },
      {
        "id": "ch_003",
        "titleBn": "সংখ্যা সম্পর্কিত সমস্যা",
        "titleEn": "120 MCQs",
        "articleRange": "120 প্রশ্ন"
      },
      {
        "id": "ch_004",
        "titleBn": "গড়",
        "titleEn": "52 MCQs",
        "articleRange": "52 প্রশ্ন"
      },
      {
        "id": "ch_005",
        "titleBn": "বয়স সংক্রান্ত সমস্যা",
        "titleEn": "98 MCQs",
        "articleRange": "98 প্রশ্ন"
      },
      {
        "id": "ch_006",
        "titleBn": "ল.সা.গু এবং গ.সা.গু.",
        "titleEn": "107 MCQs",
        "articleRange": "107 প্রশ্ন"
      },
      {
        "id": "ch_007",
        "titleBn": "সাধারণ ভগ্নাংশ",
        "titleEn": "109 MCQs",
        "articleRange": "109 প্রশ্ন"
      },
      {
        "id": "ch_008",
        "titleBn": "দশমিক ভগ্নাংশ",
        "titleEn": "41 MCQs",
        "articleRange": "41 প্রশ্ন"
      },
      {
        "id": "ch_009",
        "titleBn": "বর্গ ও বর্গমূল",
        "titleEn": "30 MCQs",
        "articleRange": "30 প্রশ্ন"
      },
      {
        "id": "ch_010",
        "titleBn": "ঐকিক নিয়ম",
        "titleEn": "198 MCQs",
        "articleRange": "198 প্রশ্ন"
      },
      {
        "id": "ch_011",
        "titleBn": "অনুপাত, সমানুপাত, মিশ্রণ ও অংশীদারী কারবার",
        "titleEn": "97 MCQs",
        "articleRange": "97 প্রশ্ন"
      },
      {
        "id": "ch_012",
        "titleBn": "শতকরা",
        "titleEn": "169 MCQs",
        "articleRange": "169 প্রশ্ন"
      },
      {
        "id": "ch_013",
        "titleBn": "সরল ও চক্রবৃদ্ধি মুনাফা / সুদকষা",
        "titleEn": "118 MCQs",
        "articleRange": "118 প্রশ্ন"
      },
      {
        "id": "ch_014",
        "titleBn": "লাভ ও ক্ষতি",
        "titleEn": "154 MCQs",
        "articleRange": "154 প্রশ্ন"
      },
      {
        "id": "ch_015",
        "titleBn": "সময়, দুরত্ব ও গতিবেগ",
        "titleEn": "31 MCQs",
        "articleRange": "31 প্রশ্ন"
      },
      {
        "id": "ch_016",
        "titleBn": "আন্তর্জাতিক গণনা পদ্ধতি",
        "titleEn": "13 MCQs",
        "articleRange": "13 প্রশ্ন"
      },
      {
        "id": "ch_017",
        "titleBn": "পরিমাপ ও একক",
        "titleEn": "72 MCQs",
        "articleRange": "72 প্রশ্ন"
      },
      {
        "id": "ch_018",
        "titleBn": "বীজগাণিতিয় রাশিমালার প্রাথমিক চার নিয়ম",
        "titleEn": "65 MCQs",
        "articleRange": "65 প্রশ্ন"
      },
      {
        "id": "ch_019",
        "titleBn": "বীজগাণিতিক সূত্রাবলী ও মান নির্ণয়",
        "titleEn": "127 MCQs",
        "articleRange": "127 প্রশ্ন"
      },
      {
        "id": "ch_020",
        "titleBn": "উৎপাদকে বিশ্লেষণ",
        "titleEn": "93 MCQs",
        "articleRange": "93 প্রশ্ন"
      },
      {
        "id": "ch_021",
        "titleBn": "বীজগাণিতিক রাশিমালার ল.সা.গু ও গ.সা.গু",
        "titleEn": "43 MCQs",
        "articleRange": "43 প্রশ্ন"
      },
      {
        "id": "ch_022",
        "titleBn": "বীজগণিতীয় ভগ্নাংশ",
        "titleEn": "16 MCQs",
        "articleRange": "16 প্রশ্ন"
      },
      {
        "id": "ch_023",
        "titleBn": "অসমতা",
        "titleEn": "29 MCQs",
        "articleRange": "29 প্রশ্ন"
      },
      {
        "id": "ch_024",
        "titleBn": "সমীকরণ",
        "titleEn": "57 MCQs",
        "articleRange": "57 প্রশ্ন"
      },
      {
        "id": "ch_025",
        "titleBn": "সরল সহ-সমীকরণ",
        "titleEn": "33 MCQs",
        "articleRange": "33 প্রশ্ন"
      },
      {
        "id": "ch_026",
        "titleBn": "দ্বিঘাত সমীকরণ",
        "titleEn": "25 MCQs",
        "articleRange": "25 প্রশ্ন"
      },
      {
        "id": "ch_027",
        "titleBn": "সূচক",
        "titleEn": "104 MCQs",
        "articleRange": "104 প্রশ্ন"
      },
      {
        "id": "ch_028",
        "titleBn": "লগারিদম",
        "titleEn": "65 MCQs",
        "articleRange": "65 প্রশ্ন"
      },
      {
        "id": "ch_029",
        "titleBn": "সমান্তর ও গুণোত্তর অনুক্রম ও ধারা",
        "titleEn": "63 MCQs",
        "articleRange": "63 প্রশ্ন"
      },
      {
        "id": "ch_030",
        "titleBn": "সেট",
        "titleEn": "69 MCQs",
        "articleRange": "69 প্রশ্ন"
      },
      {
        "id": "ch_031",
        "titleBn": "বিন্যাস ও সমাবেশ",
        "titleEn": "31 MCQs",
        "articleRange": "31 প্রশ্ন"
      },
      {
        "id": "ch_032",
        "titleBn": "পরিসংখ্যান",
        "titleEn": "50 MCQs",
        "articleRange": "50 প্রশ্ন"
      },
      {
        "id": "ch_033",
        "titleBn": "সম্ভাব্যতা",
        "titleEn": "15 MCQs",
        "articleRange": "15 প্রশ্ন"
      },
      {
        "id": "ch_034",
        "titleBn": "পরিমিতি",
        "titleEn": "87 MCQs",
        "articleRange": "87 প্রশ্ন"
      },
      {
        "id": "ch_035",
        "titleBn": "ঘড়ির কাঁটার অংক",
        "titleEn": "15 MCQs",
        "articleRange": "15 প্রশ্ন"
      },
      {
        "id": "ch_036",
        "titleBn": "ঘন জ্যামিতি",
        "titleEn": "18 MCQs",
        "articleRange": "18 প্রশ্ন"
      },
      {
        "id": "ch_037",
        "titleBn": "ত্রিকোণমিতি",
        "titleEn": "76 MCQs",
        "articleRange": "76 প্রশ্ন"
      },
      {
        "id": "ch_038",
        "titleBn": "বিন্দু, রেখা ও কোণ",
        "titleEn": "77 MCQs",
        "articleRange": "77 প্রশ্ন"
      },
      {
        "id": "ch_039",
        "titleBn": "ত্রিভুজ",
        "titleEn": "159 MCQs",
        "articleRange": "159 প্রশ্ন"
      },
      {
        "id": "ch_040",
        "titleBn": "চতুর্ভুজ",
        "titleEn": "163 MCQs",
        "articleRange": "163 প্রশ্ন"
      },
      {
        "id": "ch_041",
        "titleBn": "বহুভুজ",
        "titleEn": "30 MCQs",
        "articleRange": "30 প্রশ্ন"
      },
      {
        "id": "ch_042",
        "titleBn": "বৃত্ত",
        "titleEn": "67 MCQs",
        "articleRange": "67 প্রশ্ন"
      }
    ]
  },
  {
    "id": "computer-ict",
    "idPrefix": "tp_ic_",
    "titleBn": "কম্পিউটার ও তথ্য প্রযুক্তি",
    "titleEn": "Computer & Information Technology",
    "subjectId": "ict",
    "description": "কম্পিউটারের ইতিহাস ও প্রজন্ম, হার্ডওয়্যার-সফটওয়্যার, মেমোরি, সংখ্যা পদ্ধতি, বুলিয়ান অ্যালজেব্রা, নেটওয়ার্ক, ইন্টারনেট ও সাইবার নিরাপত্তা।",
    "dataUrl": "/data/topics/computer-ict.json",
    "totalCount": 1398,
    "subtopics": [
      {
        "id": "ch_001",
        "titleBn": "কম্পিউটারের ইতিহাস , বিবর্তন ও প্রজন্ম",
        "titleEn": "61 MCQs",
        "articleRange": "61 প্রশ্ন"
      },
      {
        "id": "ch_002",
        "titleBn": "কম্পিউটারের প্রকারভেদ",
        "titleEn": "32 MCQs",
        "articleRange": "32 প্রশ্ন"
      },
      {
        "id": "ch_003",
        "titleBn": "তথ্য প্রযুক্তির বড় প্রতিষ্ঠান",
        "titleEn": "27 MCQs",
        "articleRange": "27 প্রশ্ন"
      },
      {
        "id": "ch_004",
        "titleBn": "সংখ্যা পদ্ধতির ইতিহাস ও প্রকারভেদ",
        "titleEn": "30 MCQs",
        "articleRange": "30 প্রশ্ন"
      },
      {
        "id": "ch_005",
        "titleBn": "সংখ্যা পদ্ধতির রুপান্তর",
        "titleEn": "65 MCQs",
        "articleRange": "65 প্রশ্ন"
      },
      {
        "id": "ch_006",
        "titleBn": "মেশিন কোড( বিসিডি, আলফানিউমেরিক কোড , আসকি , ইউনিকোড )",
        "titleEn": "28 MCQs",
        "articleRange": "28 প্রশ্ন"
      },
      {
        "id": "ch_007",
        "titleBn": "বাইনারি সংখ্যার যোগ বিয়োগ",
        "titleEn": "15 MCQs",
        "articleRange": "15 প্রশ্ন"
      },
      {
        "id": "ch_008",
        "titleBn": "কম্পিউটার সংগঠন",
        "titleEn": "78 MCQs",
        "articleRange": "78 প্রশ্ন"
      },
      {
        "id": "ch_009",
        "titleBn": "কম্পিউটার পেরিফেরালস",
        "titleEn": "102 MCQs",
        "articleRange": "102 প্রশ্ন"
      },
      {
        "id": "ch_010",
        "titleBn": "কম্পিউটার মেমোরি",
        "titleEn": "149 MCQs",
        "articleRange": "149 প্রশ্ন"
      },
      {
        "id": "ch_011",
        "titleBn": "কম্পিউটার সফটওয়্যার",
        "titleEn": "45 MCQs",
        "articleRange": "45 প্রশ্ন"
      },
      {
        "id": "ch_012",
        "titleBn": "অপারেটিং সিস্টেম",
        "titleEn": "115 MCQs",
        "articleRange": "115 প্রশ্ন"
      },
      {
        "id": "ch_013",
        "titleBn": "ডেটাবেজ ম্যানেজমেন্ট সিস্টেম",
        "titleEn": "95 MCQs",
        "articleRange": "95 প্রশ্ন"
      },
      {
        "id": "ch_014",
        "titleBn": "তথ্য ও যোগাযোগ প্রযুক্তির সাম্প্রতিক প্রবণতা",
        "titleEn": "71 MCQs",
        "articleRange": "71 প্রশ্ন"
      },
      {
        "id": "ch_015",
        "titleBn": "ডেটা কমিউনিকেশন",
        "titleEn": "140 MCQs",
        "articleRange": "140 প্রশ্ন"
      },
      {
        "id": "ch_016",
        "titleBn": "কম্পিউটার নেটওয়ার্ক",
        "titleEn": "121 MCQs",
        "articleRange": "121 প্রশ্ন"
      },
      {
        "id": "ch_017",
        "titleBn": "কম্পিউটার রক্ষণাবেক্ষণ",
        "titleEn": "75 MCQs",
        "articleRange": "75 প্রশ্ন"
      },
      {
        "id": "ch_018",
        "titleBn": "দৈনন্দিন জীবনে তথ্য প্রযুক্তির ব্যবহার",
        "titleEn": "149 MCQs",
        "articleRange": "149 প্রশ্ন"
      }
    ]
  },
  {
    "id": "geography-environment",
    "idPrefix": "tp_ge_",
    "titleBn": "ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা",
    "titleEn": "Geography, Environment & Disaster",
    "subjectId": "geography",
    "description": "বায়ুমণ্ডল, বারিমণ্ডল, আবহাওয়া ও জলবায়ু, মেঘ ও বৃষ্টিপাত, প্রাকৃতিক দুর্যোগ, পরিবেশ দূষণ ও দুর্যোগ ব্যবস্থাপনা বিষয়ক অধ্যায়ভিত্তিক প্রশ্ন।",
    "dataUrl": "/data/topics/geography-environment.json",
    "totalCount": 292,
    "subtopics": [
      {
        "id": "ch_001",
        "titleBn": "বায়ুর তাপ , চাপ , আর্দ্রতা",
        "titleEn": "27 MCQs",
        "articleRange": "27 প্রশ্ন"
      },
      {
        "id": "ch_002",
        "titleBn": "বায়ুর প্রবাহ",
        "titleEn": "13 MCQs",
        "articleRange": "13 প্রশ্ন"
      },
      {
        "id": "ch_003",
        "titleBn": "বারিমণ্ডল",
        "titleEn": "17 MCQs",
        "articleRange": "17 প্রশ্ন"
      },
      {
        "id": "ch_004",
        "titleBn": "দুর্যোগ ব্যবস্থাপনা ও বাংলাদেশ",
        "titleEn": "20 MCQs",
        "articleRange": "20 প্রশ্ন"
      },
      {
        "id": "ch_005",
        "titleBn": "বাংলাদেশের পরিবেশ দূষণ",
        "titleEn": "21 MCQs",
        "articleRange": "21 প্রশ্ন"
      },
      {
        "id": "ch_006",
        "titleBn": "প্রাকৃতিক দূর্যোগ",
        "titleEn": "39 MCQs",
        "articleRange": "39 প্রশ্ন"
      },
      {
        "id": "ch_007",
        "titleBn": "মেঘ,বৃষ্টিপাত বা বারিপাত",
        "titleEn": "10 MCQs",
        "articleRange": "10 প্রশ্ন"
      },
      {
        "id": "ch_008",
        "titleBn": "আবহাওয়া ও জলবায়ু",
        "titleEn": "76 MCQs",
        "articleRange": "76 প্রশ্ন"
      },
      {
        "id": "ch_009",
        "titleBn": "বায়ুমণ্ডল",
        "titleEn": "24 MCQs",
        "articleRange": "24 প্রশ্ন"
      },
      {
        "id": "ch_010",
        "titleBn": "ভূগোল ও পরিবেশ",
        "titleEn": "45 MCQs",
        "articleRange": "45 প্রশ্ন"
      }
    ]
  },
  {
    "id": "ethics-governance",
    "idPrefix": "tp_et_",
    "titleBn": "নৈতিকতা, মূল্যবোধ ও সুশাসন",
    "titleEn": "Ethics, Values & Good Governance",
    "subjectId": "ethics",
    "description": "নৈতিকতা, মূল্যবোধ এবং সুশাসনের সংজ্ঞা, উপাদান, বিশ্বব্যাংক ও UNDP নির্দেশক এবং বিসিএস প্রিলিমিনারির প্রামাণ্য প্রশ্নাবলি।",
    "dataUrl": "/data/topics/ethics-governance.json",
    "totalCount": 174,
    "subtopics": [
      {
        "id": "ch_001",
        "titleBn": "সুশাসন",
        "titleEn": "55 MCQs",
        "articleRange": "55 প্রশ্ন"
      },
      {
        "id": "ch_002",
        "titleBn": "মূল্যবোধ",
        "titleEn": "64 MCQs",
        "articleRange": "64 প্রশ্ন"
      },
      {
        "id": "ch_003",
        "titleBn": "নৈতিকতা",
        "titleEn": "55 MCQs",
        "articleRange": "55 প্রশ্ন"
      }
    ]
  }
];
