import type { McqQuestion } from '@/src/types/bcs';

const BENGALI_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

export function normalizeDigits(input: string): string {
  return input.replace(/[০-৯]/g, (ch) => BENGALI_DIGITS[ch] ?? ch);
}

const batchSortKeyCache = new Map<string, number>();

/**
 * Computes a deterministic descending numeric sort key for any exam batch label:
 * - Full dates (e.g. `Live MCQ (18 Nov 2022)`) -> 2022111800
 * - Year + month/edition (e.g. `Daily GK (2025/DEC-2)`) -> 2025120200
 * - Year + ordinal (e.g. `19th BJS - Assistant Judge-2026`) -> 2026000019
 * - BCS / NTRCA ordinals without year (e.g. `50th BCS`, `১০তম শিক্ষক নিবন্ধন`) -> ordinal * 10
 */
export function getBatchSortKey(batch?: string): number {
  if (!batch) return -1;
  const cached = batchSortKeyCache.get(batch);
  if (cached !== undefined) return cached;

  const norm = normalizeDigits(batch).trim();

  // 1. Full day-month-year date, e.g. "(18 Nov 2022)" or "07 Oct 2022"
  const dmyMatch = norm.match(
    /\b(\d{1,2})\s+(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\s+(19\d{2}|20\d{2})\b/i
  );
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = MONTH_MAP[dmyMatch[2].toLowerCase()] ?? 0;
    const year = Number(dmyMatch[3]);
    const key = (year * 10000 + month * 100 + day) * 100;
    batchSortKeyCache.set(batch, key);
    return key;
  }

  // 2. Year/Month format, e.g. "(2025/DEC-2)" or "(2026/JAN)"
  const ymMatch = norm.match(
    /\b(19\d{2}|20\d{2})\s*[/\-]\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:-(\d+))?/i
  );
  if (ymMatch) {
    const year = Number(ymMatch[1]);
    const month = MONTH_MAP[ymMatch[2].toLowerCase()] ?? 0;
    const edition = ymMatch[3] ? Number(ymMatch[3]) : 1;
    const key = (year * 10000 + month * 100 + edition) * 100;
    batchSortKeyCache.set(batch, key);
    return key;
  }

  // 3. Explicit 4-digit year (prefer the latest year mentioned)
  const yearMatches = norm.match(/\b(19[7-9]\d|20[0-3]\d)\b/g);
  const ordMatch = norm.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:(?:special\s+)?bcs|bjs|ntrca|বিসিএস|তম)\b/i)
    ?? norm.match(/^(\d{1,2})(?:st|nd|rd|th|তম)/i);
  const ordinal = ordMatch ? Number(ordMatch[1]) : 0;

  if (yearMatches && yearMatches.length > 0) {
    const year = Math.max(...yearMatches.map(Number));
    const phaseMatch = norm.match(/(?:phase|ধাপ|পর্যায়|পর্যায়)\s*[-–:]?\s*(\d+)/i);
    const phase = phaseMatch ? Number(phaseMatch[1]) : 0;
    const key = year * 1000000 + ordinal * 100 + phase;
    batchSortKeyCache.set(batch, key);
    return key;
  }

  // 4. Ordinal without explicit year (e.g. `50th BCS`, `24th BCS (Cancelled)`, `১০তম শিক্ষক নিবন্ধন`)
  if (ordinal > 0) {
    const isCancelled = /cancel|বাতিল/i.test(norm);
    const key = ordinal * 10 + (isCancelled ? 0 : 5);
    batchSortKeyCache.set(batch, key);
    return key;
  }

  // 5. Fallback first number (capped low so it never beats real years)
  const numMatch = norm.match(/\d+/);
  const key = numMatch ? Math.min(999, Number(numMatch[0])) : 0;
  batchSortKeyCache.set(batch, key);
  return key;
}

export function extractBatchYear(batch?: string): string | null {
  if (!batch) return null;
  const norm = normalizeDigits(batch);
  const matches = norm.match(/\b(19[89]\d|20[0-3]\d)\b/g);
  if (!matches || matches.length === 0) return null;
  return String(Math.max(...matches.map(Number)));
}

// ============================================================================
// Track Classification Rules
// ============================================================================

export function matchesPscTrack(
  q: Pick<McqQuestion, 'bcsBatch'>,
  tab: string
): boolean {
  const batch = q.bcsBatch ?? '';
  if (tab === 'psc-teacher') {
    return /teacher|ateo|instructor|lecturer|ntrca|pti|প্রধান শিক্ষক|সহকারী শিক্ষক/i.test(
      batch
    );
  }
  if (tab === 'psc-officer') {
    return /officer|director|passport|sub-registrar|auditor|inspector|narcotics|supt|admin|staff|manager|editor|economist|custodian|roshayanbid|afo|analyst|statistician/i.test(
      batch
    );
  }
  if (tab === 'psc-medical') return /nurse|নার্স|medical|health/i.test(batch);
  if (tab === 'psc-technical') {
    return /sae|engineer|estimator|draftsman|supervisor|tech|operator|প্রকৌশলী/i.test(
      batch
    );
  }
  if (tab === 'psc-combined') return /combined/i.test(batch);
  return true;
}

const OTHER_GK_EXPLICIT_REGEX =
  /সাধারণ জ্ঞান|সাম্প্রতিক|learning school job bank|global general science bank|global ict & computing bank|science & gk bank|^(?:daily gk|current gk|global |world |international |society,|competitive (?!law))/i;

const OTHER_PRIMARY_REGEX =
  /প্রাইমারি|প্রাথমিক|primary|\bdpe\b|pre-primary|\bdpeo\b|nesco plc.*teacher/i;

const OTHER_NTRCA_REGEX = /ntrca|নিবন্ধন/i;

const OTHER_JUDICIAL_REGEX =
  /জুডিসিয়াল|জুডিশিয়াল|জজ|বার কাউন্সিল|সুপ্রিম কোর্ট|সুপ্রীম কোর্ট|bar council|\bbjsc\b|\bbjs\b|judge|judicial|supreme court|competitive law|sub-registrar|law ministry|\bdlrs\b|acc court/i;

const OTHER_BANK_REGEX =
  /ব্যাংক|বীমা|সমন্বিত.*ব্যাংক|ক্রেডিট|আর্থিক|ইনভেস্টমেন্ট কর্পোরেশন|house building finance|\bbank\b|\bbima\b|finance corp|dhakabank|\b(?:ab|al-arafah|agrani|alfalah|basic|bb|bcbl|bdbl|bhbfc|bkb|brac|city|combined.*bank|combined\s+\d+\s+bank|dbbl|disa|ebl|exim|fsibl|global islami|grameen|ibbl|icb|ific|jamuna|janata|jbc|karmasangsthan|meghna|mercantile|midland|modhumoti|nbl|ncc|national po|nrbb|nrb|obl|one|pkb|pksf|premier|prime|probashi kallyan|psb|pubali|rakub|rupali|sbac|sbc|sibl|sjibl|sonali|southeast|standard|trust|ucb|ucbl|union bank|uttara)\b/i;

export type OtherTrackId =
  | 'other-bank'
  | 'other-primary'
  | 'other-ntrca'
  | 'other-judicial'
  | 'other-ministry'
  | 'other-gk';

export function classifyOtherTrack(batch?: string): OtherTrackId {
  const b = batch ?? '';
  if (OTHER_GK_EXPLICIT_REGEX.test(b)) return 'other-gk';
  if (OTHER_JUDICIAL_REGEX.test(b)) return 'other-judicial';
  if (OTHER_PRIMARY_REGEX.test(b)) return 'other-primary';
  if (OTHER_NTRCA_REGEX.test(b)) return 'other-ntrca';
  if (OTHER_BANK_REGEX.test(b)) return 'other-bank';
  return 'other-ministry';
}

export function matchesOtherTrack(
  q: Pick<McqQuestion, 'bcsBatch'>,
  tab: string
): boolean {
  if (
    tab === 'other-bank' ||
    tab === 'other-primary' ||
    tab === 'other-ntrca' ||
    tab === 'other-judicial' ||
    tab === 'other-ministry' ||
    tab === 'other-gk'
  ) {
    return classifyOtherTrack(q.bcsBatch) === tab;
  }
  return true;
}

// ============================================================================
// Structured Exam Series / Institution Grouping
// ============================================================================

export interface QuestionSeriesInfo {
  id: string;
  label: string;
  groupOrder: number;
}

const seriesCache = new Map<string, QuestionSeriesInfo>();

export function getQuestionSeriesInfo(
  q: Pick<McqQuestion, 'bcsBatch' | 'batchGroup' | 'isCustom'>,
  scope: 'all' | 'bcs' | 'psc' | 'other' | 'live-mcq' = 'all'
): QuestionSeriesInfo {
  const batch = (q.bcsBatch ?? '').trim();
  const group = q.batchGroup ?? '';
  const cacheKey = `${scope}|${group}|${q.isCustom ? '1' : '0'}|${batch}`;
  const cached = seriesCache.get(cacheKey);
  if (cached) return cached;

  let res: QuestionSeriesInfo;

  if (scope === 'live-mcq' || group === 'live-mcq') {
    if (/2026/i.test(batch)) {
      res = {
        id: 'live-2026',
        label: 'Weekly Model Tests (2026)',
        groupOrder: 1,
      };
    } else if (/2022/i.test(batch)) {
      res = {
        id: 'live-2022',
        label: 'Weekly Model Tests (2022)',
        groupOrder: 2,
      };
    } else if (/2021/i.test(batch)) {
      res = {
        id: 'live-2021',
        label: 'Weekly Model Tests (2021)',
        groupOrder: 3,
      };
    } else if (/bcs/i.test(batch)) {
      res = {
        id: 'live-bcs',
        label: 'BCS Special Model Tests',
        groupOrder: 4,
      };
    } else {
      res = {
        id: 'live-topical',
        label: 'Topical & GK Special Archives',
        groupOrder: 5,
      };
    }
  } else if (scope === 'psc' || group === 'psc-non-cadre') {
    if (/teacher|ateo|instructor|lecturer|ntrca|pti|প্রধান শিক্ষক|সহকারী শিক্ষক/i.test(batch)) {
      res = {
        id: 'psc-series-teacher',
        label: 'ATEO, Teacher & Instructor',
        groupOrder: 1,
      };
    } else if (/combined/i.test(batch)) {
      res = {
        id: 'psc-series-combined',
        label: 'Combined Non-Cadre Exams',
        groupOrder: 2,
      };
    } else if (/nurse|নার্স|medical|health/i.test(batch)) {
      res = {
        id: 'psc-series-medical',
        label: 'Senior Staff Nurse & Medical',
        groupOrder: 3,
      };
    } else if (/sae|engineer|estimator|draftsman|supervisor|tech|operator|প্রকৌশলী/i.test(batch)) {
      res = {
        id: 'psc-series-tech',
        label: 'SAE & Technical Engineering',
        groupOrder: 4,
      };
    } else {
      res = {
        id: 'psc-series-officer',
        label: 'Officer, Auditor & Admin Posts',
        groupOrder: 5,
      };
    }
  } else if (scope === 'other' || group === 'other-exams') {
    const track = classifyOtherTrack(batch);
    if (track === 'other-gk') {
      if (/^(?:daily gk|current gk)|সাধারণ জ্ঞান|সাম্প্রতিক/i.test(batch)) {
        res = {
          id: 'other-gk-daily',
          label: 'Daily & Current GK Digest',
          groupOrder: 21,
        };
      } else if (/^competitive /i.test(batch)) {
        res = {
          id: 'other-gk-competitive',
          label: 'Competitive Subject & Grammar Sets',
          groupOrder: 22,
        };
      } else {
        res = {
          id: 'other-gk-global',
          label: 'Global GK, Science & Reference Banks',
          groupOrder: 23,
        };
      }
    } else if (track === 'other-judicial') {
      if (/\bbjs\b|\bbjsc\b|জুডিসিয়াল|জুডিশিয়াল|জজ|judge|judicial/i.test(batch)) {
        res = {
          id: 'other-law-bjs',
          label: 'BJS & Judicial Service',
          groupOrder: 10,
        };
      } else if (/bar council|বার কাউন্সিল|supreme court|সুপ্রিম কোর্ট|সুপ্রীম কোর্ট/i.test(batch)) {
        res = {
          id: 'other-law-bar',
          label: 'Bar Council & Supreme Court',
          groupOrder: 11,
        };
      } else {
        res = {
          id: 'other-law-dlrs',
          label: 'Sub-Registrar, DLRS & Law',
          groupOrder: 12,
        };
      }
    } else if (track === 'other-primary') {
      if (/প্রধান শিক্ষক|head teacher|\bdpeo\b|officer/i.test(batch)) {
        res = {
          id: 'other-primary-head',
          label: 'Primary Head Teacher & DPEO',
          groupOrder: 7,
        };
      } else {
        res = {
          id: 'other-primary-asst',
          label: 'Primary Assistant Teacher (DPE)',
          groupOrder: 6,
        };
      }
    } else if (track === 'other-ntrca') {
      if (/college|প্রভাষক|কলেজ|principal|vice-principal|super|madrasah/i.test(batch)) {
        res = {
          id: 'other-ntrca-college',
          label: 'NTRCA College & Madrasah',
          groupOrder: 9,
        };
      } else {
        res = {
          id: 'other-ntrca-school',
          label: 'NTRCA School & General',
          groupOrder: 8,
        };
      }
    } else if (track === 'other-bank') {
      if (/bangladesh bank|\bbb\b|বাংলাদেশ ব্যাংক/i.test(batch)) {
        res = {
          id: 'other-bank-bb',
          label: 'Bangladesh Bank (BB)',
          groupOrder: 1,
        };
      } else if (/combined|\bসমন্বিত\b/i.test(batch)) {
        res = {
          id: 'other-bank-combined',
          label: 'Combined Banks (BSC)',
          groupOrder: 2,
        };
      } else if (/sonali|janata|agrani|rupali|সোনালী|জনতা|অগ্রণী|রূপালী/i.test(batch)) {
        res = {
          id: 'other-bank-state',
          label: 'State Banks (Sonali · Janata · Agrani · Rupali)',
          groupOrder: 3,
        };
      } else if (/krishi|bkb|rakub|probashi|pkb|karmasangsthan|bdbl|basic|bhbfc|house building|কৃষি|প্রবাসী|কর্মসংস্থান/i.test(batch)) {
        res = {
          id: 'other-bank-specialized',
          label: 'Specialized Banks (BKB · RAKUB · PKB · BHBFC)',
          groupOrder: 4,
        };
      } else if (/jbc|sbc|bima|বীমা|pksf|icb|ইনভেস্টমেন্ট|disa/i.test(batch)) {
        res = {
          id: 'other-bank-insurance',
          label: 'Insurance & Dev Finance (SBC · JBC · ICB · PKSF)',
          groupOrder: 5,
        };
      } else {
        res = {
          id: 'other-bank-private',
          label: 'Private & Islamic Banks',
          groupOrder: 5.5,
        };
      }
    } else {
      // other-ministry
      if (/dgfood|খাদ্য/i.test(batch)) {
        res = {
          id: 'other-min-dgfood',
          label: 'DGFOOD (Food Directorate)',
          groupOrder: 13,
        };
      } else if (
        /railway|রেলওয়ে|রেলওয়ে|\bdak\b|ডাক|post\s*office|posts\s*office|postmaster|পোস্টমাস্টার|\bbpo\b|bd post|biman|বিমান|বিআইডব্লিউটি|biwt|ম্যাস ট্রানজিট|dmtcl|brta|brtc/i.test(
          batch
        )
      ) {
        res = {
          id: 'other-min-transport',
          label: 'Railway, Post Office, Aviation & Transport',
          groupOrder: 14,
        };
      } else if (
        /pgcb|bpdb|desco|nesco|dpdc|titas|তিতাস|petrobangla|পেট্রোবাংলা|bapex|wzpdcl|brpl|reb|breb|পল্লী বিদ্যুৎ|বিদ্যুৎ|পাওয়ার|পাওয়ার|গ্যাস|বিদ্যুতায়ন|নেসকো|ডেসকো|ডিপিডিসি|sgcl|bgdcl|gtcl|kgdcl|bgfcl|apscl|cpgcbl|nwpgcl|rpcl|egcb|spcl|spcbl/i.test(
          batch
        )
      ) {
        res = {
          id: 'other-min-power',
          label: 'Power, Energy & Gas (BPDB · PGCB · Titas · Petrobangla)',
          groupOrder: 15,
        };
      } else if (
        /lged|pwd|গণপূর্ত|rhd|dphe|rajuk|wasa|dwasa|eed|hed|এলজিইডি|প্রকৌশল|সড়ক|সড়ক|উন্নয়ন কর্তৃপক্ষ/i.test(
          batch
        )
      ) {
        res = {
          id: 'other-min-eng',
          label: 'Engineering, PWD, LGED & Urban (RHD · DPHE · RAJUK)',
          groupOrder: 16,
        };
      } else if (
        /audit|auditor|cag|cgdf|cgao|comptroller|controller general|nbr|tax|customs|হিসাব|নিরীক্ষক|রাজস্ব/i.test(
          batch
        )
      ) {
        res = {
          id: 'other-min-audit',
          label: 'Audit, Tax & Defence Finance (CAG · CGDF · NBR)',
          groupOrder: 17,
        };
      } else if (
        /nsi|dgfi|police|পুলিশ|navy|নৌবাহিনী|\bbn\b|defence|defense|ansar|আনসার|\bacc\b|দুদক|দুর্নীতি দমন|\bmes\b|প্রতিরক্ষা|স্বরাষ্ট্র|moha|কারা|fscd|মাদকদ্রব্য|dnc|নির্বাচন কমিশন/i.test(
          batch
        )
      ) {
        res = {
          id: 'other-min-defence',
          label: 'Defence, ACC, NSI, Narcotics & Election Commission',
          groupOrder: 18,
        };
      } else if (
        /nurse|নার্স|nursing|health|স্বাস্থ্য|medical|mohfw|pharmacy|\bpcb\b|dghs|dgnm|dgfp|cbhc|bsmmu|পরিবার পরিকল্পনা|সিভিল সার্জন/i.test(
          batch
        )
      ) {
        res = {
          id: 'other-min-health',
          label: 'Health, Nursing, Civil Surgeon & Pharmacy',
          groupOrder: 18.5,
        };
      } else if (
        /dss|dyd|সমাজসেবা|সমাজকর্মী|যুব|women|mowca|শিশু একাডেমি|social|labor|labour|শ্রম|wewb|কর্মচারী কল্যাণ|land|ভূমি|minland|আদমশুমারি|stat|পরিবেশ/i.test(
          batch
        )
      ) {
        res = {
          id: 'other-min-social',
          label: 'Social Welfare, Youth, Land & Environment',
          groupOrder: 19,
        };
      } else if (
        /dte|dshe|teacher|শিক্ষক|pti|পিটিআই|dmlc|mlcd|bmet|মাধ্যমিক|কারিগরি|শিক্ষা|মঞ্জুরি কমিশন|ugc/i.test(
          batch
        )
      ) {
        res = {
          id: 'other-min-edu',
          label: 'Education, DTE, PTI, UGC & DMLC Posts',
          groupOrder: 19.2,
        };
      } else if (
        /public service commission|\bbpsc|\bbpscs\b|সরকারি কর্ম কমিশন|cabinet|pmo|মন্ত্রণালয়|মন্ত্রণালয়|ministry|various ministries|mopa|mof|mofa|mor|moib|mole|mocat|moewoe|bcsaa|bpatc/i.test(
          batch
        )
      ) {
        res = {
          id: 'other-min-ministries',
          label: 'Ministries, PMO, Cabinet & PSC Posts',
          groupOrder: 19.5,
        };
      } else {
        res = {
          id: 'other-min-corp',
          label: 'Industry, Trade, Printing & Autonomous Bodies (BEZA · BCIC · BSCIC)',
          groupOrder: 20,
        };
      }
    }
  } else {
    // BCS & Custom / All
    const norm = normalizeDigits(batch);
    const numMatch = norm.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:special\s+)?bcs/i);
    const num = numMatch ? Number(numMatch[1]) : 0;
    if (group === '45th-50th' || num >= 45) {
      res = { id: 'bcs-45-50', label: '45th–51st BCS (Latest)', groupOrder: 1 };
    } else if (group === '35th-44th' || (num >= 35 && num <= 44)) {
      res = { id: 'bcs-35-44', label: '35th–44th BCS', groupOrder: 2 };
    } else if (num >= 25 && num <= 34) {
      res = { id: 'bcs-25-34', label: '25th–34th BCS', groupOrder: 3 };
    } else if (group === '10th-34th' || (num >= 10 && num <= 24)) {
      res = { id: 'bcs-10-24', label: '10th–24th BCS', groupOrder: 4 };
    } else if (q.isCustom || group === 'custom') {
      res = { id: 'bcs-custom', label: 'Personal & Custom Sets', groupOrder: 5 };
    } else {
      res = { id: 'bcs-archive', label: 'BCS General & Special', groupOrder: 6 };
    }
  }

  seriesCache.set(cacheKey, res);
  return res;
}
