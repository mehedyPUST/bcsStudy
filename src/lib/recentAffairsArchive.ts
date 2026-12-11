import { fetchJsonData } from '@/src/lib/dataSource';
import type { SubjectId } from '@/src/types/bcs';

export type RecentCuratedCollectionId = 'special-bcs-51-2026' | 'bcs-jul-sep-2026';

export interface RecentCuratedCollectionMeta {
  id: RecentCuratedCollectionId;
  shortLabelBn: string;
  titleBn: string;
  subtitleBn: string;
  periodBn: string;
  count: number;
}

export interface RecentCuratedQuestion {
  id: string;
  collectionId: RecentCuratedCollectionId;
  serial: number;
  monthId: string;
  monthLabelBn: string;
  subjectId: SubjectId;
  question: string;
  answer: string;
  answerLetter?: string;
}

export interface RecentAffairs2026Payload {
  version: number;
  total: number;
  collections: {
    id: RecentCuratedCollectionId;
    titleBn: string;
    subtitleBn: string;
    periodBn: string;
    count: number;
  }[];
  items: RecentCuratedQuestion[];
}

export const RECENT_2026_TOTAL_COUNT = 830;

export const RECENT_CURATED_COLLECTIONS: RecentCuratedCollectionMeta[] = [
  {
    id: 'special-bcs-51-2026',
    shortLabelBn: '৫১তম স্পেশাল বিসিএস',
    titleBn: '৫১তম স্পেশাল বিসিএস: সাম্প্রতিক ও মৌলিক সাজেশন (জানু–নভে ২০২৬)',
    subtitleBn: 'বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলি · জানুয়ারি–নভেম্বর ২০২৬ মাসভিত্তিক সংকলন',
    periodBn: 'জানুয়ারি–নভেম্বর ২০২৬',
    count: 630,
  },
  {
    id: 'bcs-jul-sep-2026',
    shortLabelBn: 'জুলাই–সেপ্টেম্বর ২০২৬',
    titleBn: 'বিসিএস প্রস্তুতি: সাম্প্রতিক ও মৌলিক বিষয়াবলি (জুলাই–সেপ্টেম্বর ২০২৬)',
    subtitleBn: 'অধিক গুরুত্বপূর্ণ ২০০ প্রশ্নোত্তর · সাম্প্রতিক ও মৌলিক সাধারণ জ্ঞান',
    periodBn: 'জুলাই–সেপ্টেম্বর ২০২৬',
    count: 200,
  },
];

let cachedPayload: RecentAffairs2026Payload | null = null;
let inflightRequest: Promise<RecentAffairs2026Payload> | null = null;

export async function fetchRecentAffairs2026(): Promise<RecentAffairs2026Payload> {
  if (cachedPayload) {
    return cachedPayload;
  }
  if (inflightRequest) {
    return inflightRequest;
  }

  inflightRequest = fetchJsonData<RecentAffairs2026Payload>('/data/recent_affairs_2026.json')
    .then((payload) => {
      if (!payload || !Array.isArray(payload.items)) {
        throw new Error('সাম্প্রতিক সংকলন ২০২৬ ডেটা ফরম্যাট সঠিক নয়।');
      }
      cachedPayload = payload;
      return payload;
    })
    .finally(() => {
      inflightRequest = null;
    });

  return inflightRequest;
}

export function getCuratedCollectionShortLabel(id: RecentCuratedCollectionId): string {
  return id === 'special-bcs-51-2026' ? '৫১তম স্পেশাল বিসিএস' : 'জুলাই–সেপ্টে ২০২৬';
}
