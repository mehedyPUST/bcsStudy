export interface NewsHeadlineItem {
  title: string;
  source: string;
  link: string;
  pubDate: string;
}

const TRUSTED_RSS_FEEDS: Array<{ source: string; url: string }> = [
  {
    source: 'প্রথম আলো (Prothom Alo)',
    url: 'https://www.prothomalo.com/feed',
  },
  {
    source: 'বিবিসি বাংলা (BBC Bangla)',
    url: 'https://feeds.bbci.co.uk/bengali/rss.xml',
  },
  {
    source: 'গুগল নিউজ বাংলাদেশ (বাংলা)',
    url: 'https://news.google.com/rss/search?q=%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE%E0%A6%A6%E0%A7%87%E0%A6%B6+%E0%A6%85%E0%A6%B0%E0%A7%8D%E0%A6%A5%E0%A6%A8%E0%A7%80%E0%A6%A4%E0%A6%BF+OR+%E0%A6%AC%E0%A7%8D%E0%A6%AF%E0%A6%BE%E0%A6%82%E0%A6%95+OR+%E0%A6%9A%E0%A7%81%E0%A6%95%E0%A7%8D%E0%A6%A4%E0%A6%BF+OR+%E0%A6%B8%E0%A6%B0%E0%A6%95%E0%A6%BE%E0%A6%B0&hl=bn&gl=BD&ceid=BD:bn',
  },
  {
    source: 'গুগল নিউজ আন্তর্জাতিক (বাংলা)',
    url: 'https://news.google.com/rss/search?q=%E0%A6%9C%E0%A6%BE%E0%A6%A4%E0%A6%BF%E0%A6%B8%E0%A6%82%E0%A6%98+OR+%E0%A6%B8%E0%A6%AE%E0%A7%8D%E0%A6%AE%E0%A7%87%E0%A6%B2%E0%A6%A8+OR+%E0%A6%AA%E0%A7%81%E0%A6%B0%E0%A6%B8%E0%A7%8D%E0%A6%95%E0%A6%BE%E0%A6%B0+OR+%E0%A6%AC%E0%A7%88%E0%A6%B6%E0%A7%8D%E0%A6%AC%E0%A6%BF%E0%A6%95&hl=bn&gl=BD&ceid=BD:bn',
  },
  {
    source: 'Google News (Bangladesh)',
    url: 'https://news.google.com/rss/search?q=Bangladesh+government+OR+economy+OR+Bangladesh+Bank+OR+treaty&hl=en-US&gl=BD&ceid=BD:en',
  },
  {
    source: 'The Daily Star',
    url: 'https://www.thedailystar.net/frontpage/rss.xml',
  },
  {
    source: 'BBC World News',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
  },
];

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = block.match(regex);
  return match ? decodeXmlEntities(match[1]) : '';
}

const HEADLINE_CACHE_TTL_MS = 12 * 60 * 1000;
let cachedHeadlines: { items: NewsHeadlineItem[]; expiresAt: number } | null = null;

export async function fetchDailyBcsHeadlines(): Promise<NewsHeadlineItem[]> {
  if (cachedHeadlines && Date.now() < cachedHeadlines.expiresAt) {
    return cachedHeadlines.items;
  }

  const results = await Promise.allSettled(
    TRUSTED_RSS_FEEDS.map(async (feed) => {
      const res = await fetch(feed.url, {
        headers: {
          'User-Agent': 'BCSPrepDesk/1.0 (+news-digest)',
          Accept: 'application/rss+xml, application/xml, text/xml',
        },
        signal: AbortSignal.timeout(4500),
        cache: 'no-store',
      });
      if (!res.ok) return [] as NewsHeadlineItem[];
      const xml = await res.text();
      const itemBlocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
      return itemBlocks.slice(0, 4).map((block) => {
        const rawLink = extractTag(block, 'link');
        return {
          title: extractTag(block, 'title').slice(0, 160),
          source: feed.source,
          link: rawLink && /^https?:\/\//i.test(rawLink) ? rawLink : '',
          pubDate: extractTag(block, 'pubDate').slice(0, 40),
        };
      });
    })
  );

  const buckets = results
    .filter((r): r is PromiseFulfilledResult<NewsHeadlineItem[]> => r.status === 'fulfilled')
    .map((r) => r.value);

  const combined: NewsHeadlineItem[] = [];
  const seenTitles = new Set<string>();
  const maxPerFeed = 4;

  for (let round = 0; round < maxPerFeed; round++) {
    for (const bucket of buckets) {
      const item = bucket[round];
      if (!item || !item.title || seenTitles.has(item.title)) continue;
      seenTitles.add(item.title);
      combined.push(item);
      if (combined.length >= 24) {
        cachedHeadlines = {
          items: combined,
          expiresAt: Date.now() + HEADLINE_CACHE_TTL_MS,
        };
        return combined;
      }
    }
  }

  if (combined.length > 0) {
    cachedHeadlines = {
      items: combined,
      expiresAt: Date.now() + HEADLINE_CACHE_TTL_MS,
    };
  }
  return combined;
}

export interface WikiResearchExtract {
  title: string;
  extract: string;
  url: string;
  lang: 'bn' | 'en';
}

export interface QuestionResearchContext {
  topicQuery: string;
  newsSnippets: NewsHeadlineItem[];
  wikiExtracts: WikiResearchExtract[];
}

const QUESTION_BOILERPLATE_REGEX =
  /\b(?:which of the following|who among the following|what is the|where is|when was|according to|choose the correct|select the correct|correct answer|is known as|refers to|following is not)\b|নিচের কোনটি|কোনটি সঠিক|সঠিক উত্তর|সঠিক নয়|কোনটি নয়|কোনটি সত্য|কোনটি অসত্য|কত সালে|কত তারিখ|কোন জেলায়|কোন দেশে|কোথায় অবস্থিত|কে রচনা করেন|কার রচনা|কাকে বলা হয়|বলতে কী বোঝায়|হিসেবে পরিচিত|কবে গঠিত হয়|কবে প্রতিষ্ঠিত হয়|সদর দপ্তর কোথায়|কোনটি ভিন্ন|কার আমলে|কোন সংস্থার/gi;

export function extractTopicSearchQuery(
  questionText: string,
  correctOptionText?: string
): { topicQuery: string; entityQuery: string; hasEnglishTerms: boolean } {
  const quotedMatches = Array.from(
    questionText.matchAll(/["'“”‘’]([^"'“”‘’]{2,60})["'“”‘’]/g)
  )
    .map((m) => m[1].trim())
    .filter(Boolean);

  const stripped = questionText
    .replace(QUESTION_BOILERPLATE_REGEX, ' ')
    .replace(/[_—–\-–?।.,!:"'“”‘’()[\]{}/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const optionClean = (correctOptionText ?? '')
    .replace(/[_—–\-–?।.,!:"'“”‘’()[\]{}/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const topicParts = [...quotedMatches, stripped]
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter((w) => w.length > 1);

  const uniqueTopicWords: string[] = [];
  const seen = new Set<string>();
  for (const w of topicParts) {
    const key = w.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueTopicWords.push(w);
    }
    if (uniqueTopicWords.length >= 10) break;
  }

  const topicQuery = uniqueTopicWords.join(' ').slice(0, 110) || questionText.slice(0, 100);
  const entityQuery = [optionClean.slice(0, 48), uniqueTopicWords.slice(0, 4).join(' ')]
    .filter(Boolean)
    .join(' ')
    .trim()
    .slice(0, 100);

  const hasEnglishTerms = /[A-Za-z]{3,}/.test(`${questionText} ${optionClean}`);

  return { topicQuery, entityQuery: entityQuery || topicQuery, hasEnglishTerms };
}

async function fetchWikipediaExtracts(
  query: string,
  lang: 'bn' | 'en'
): Promise<WikiResearchExtract[]> {
  const clean = query.trim().slice(0, 100);
  if (clean.length < 2) return [];

  try {
    const apiUrl =
      `https://${lang}.wikipedia.org/w/api.php` +
      `?action=query&generator=search&gsrsearch=${encodeURIComponent(clean)}` +
      `&gsrlimit=2&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exchars=650&format=json&redirects=1`;

    const res = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'BCSPrepDesk/1.0 (+study-research)',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(3200),
      cache: 'no-store',
    });
    if (!res.ok) return [];

    const json = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            extract?: string;
            fullurl?: string;
            index?: number;
          }
        >;
      };
    };

    const pages = Object.values(json.query?.pages ?? {});
    pages.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));

    return pages
      .filter((p) => Boolean(p.title && p.extract && p.extract.trim().length > 30))
      .slice(0, 2)
      .map((p) => ({
        title: (p.title ?? '').trim().slice(0, 140),
        extract: (p.extract ?? '').replace(/\s+/g, ' ').trim().slice(0, 620),
        url:
          p.fullurl && /^https?:\/\//i.test(p.fullurl)
            ? p.fullurl
            : `https://${lang}.wikipedia.org/wiki/${encodeURIComponent((p.title ?? '').replace(/\s+/g, '_'))}`,
        lang,
      }));
  } catch {
    return [];
  }
}

async function fetchGoogleNewsRss(query: string, lang: 'bn' | 'en'): Promise<NewsHeadlineItem[]> {
  const cleaned = query
    .replace(/[?।.,!:"'()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 110);
  if (!cleaned) return [];

  try {
    const localeParams = lang === 'bn' ? 'hl=bn&gl=BD&ceid=BD:bn' : 'hl=en-US&gl=BD&ceid=BD:en';
    const searchUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(cleaned)}&${localeParams}`;
    const res = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'BCSPrepDesk/1.0 (+fact-check)',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
      signal: AbortSignal.timeout(3200),
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const itemBlocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
    return itemBlocks
      .slice(0, 4)
      .map((block) => {
        const link = extractTag(block, 'link');
        return {
          title: extractTag(block, 'title').slice(0, 220),
          source: lang === 'bn' ? 'Google News (BD)' : 'Google News (EN)',
          link: /^https?:\/\//i.test(link) ? link : '',
          pubDate: extractTag(block, 'pubDate').slice(0, 60),
        };
      })
      .filter((item) => Boolean(item.title));
  } catch {
    return [];
  }
}

export async function fetchWebSearchForQuestion(questionText: string): Promise<NewsHeadlineItem[]> {
  const { topicQuery } = extractTopicSearchQuery(questionText);
  return fetchGoogleNewsRss(topicQuery, 'bn');
}

const RESEARCH_CACHE_TTL_MS = 10 * 60 * 1000;
const researchCache = new Map<string, { value: QuestionResearchContext; expiresAt: number }>();

export async function researchQuestionContext(
  questionText: string,
  correctOptionText?: string,
  extraContextText?: string
): Promise<QuestionResearchContext> {
  const cacheKey = `${questionText.slice(0, 220)}||${(correctOptionText ?? '').slice(0, 80)}||${(extraContextText ?? '').slice(0, 120)}`;
  const cached = researchCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.value;
  }

  const combinedSource = extraContextText
    ? `${questionText} ${extraContextText}`
    : questionText;
  const { topicQuery, entityQuery, hasEnglishTerms } = extractTopicSearchQuery(
    combinedSource,
    correctOptionText
  );

  const englishWordMatch = `${combinedSource} ${correctOptionText ?? ''}`.match(/[A-Za-z][A-Za-z0-9\-']{2,}/g);
  const englishWikiQuery = englishWordMatch ? englishWordMatch.slice(0, 6).join(' ') : entityQuery;

  const extraQuery = extraContextText
    ? extractTopicSearchQuery(extraContextText).topicQuery
    : '';

  const [bnNewsRes, enNewsRes, bnWikiRes, enWikiRes, extraWikiRes] = await Promise.allSettled([
    fetchGoogleNewsRss(topicQuery, 'bn'),
    hasEnglishTerms ? fetchGoogleNewsRss(entityQuery, 'en') : Promise.resolve([] as NewsHeadlineItem[]),
    fetchWikipediaExtracts(topicQuery, 'bn'),
    fetchWikipediaExtracts(englishWikiQuery, 'en'),
    extraQuery && extraQuery !== topicQuery
      ? fetchWikipediaExtracts(extraQuery, /[A-Za-z]{3,}/.test(extraQuery) ? 'en' : 'bn')
      : Promise.resolve([] as WikiResearchExtract[]),
  ]);

  const newsSnippets: NewsHeadlineItem[] = [];
  const seenNews = new Set<string>();
  for (const res of [bnNewsRes, enNewsRes]) {
    if (res.status === 'fulfilled') {
      for (const item of res.value) {
        if (!seenNews.has(item.title)) {
          seenNews.add(item.title);
          newsSnippets.push(item);
        }
      }
    }
  }

  const wikiExtracts: WikiResearchExtract[] = [];
  const seenWiki = new Set<string>();
  for (const res of [bnWikiRes, enWikiRes, extraWikiRes]) {
    if (res.status === 'fulfilled') {
      for (const item of res.value) {
        if (!seenWiki.has(item.url)) {
          seenWiki.add(item.url);
          wikiExtracts.push(item);
        }
      }
    }
  }

  const result: QuestionResearchContext = {
    topicQuery,
    newsSnippets: newsSnippets.slice(0, 6),
    wikiExtracts: wikiExtracts.slice(0, 4),
  };

  researchCache.set(cacheKey, {
    value: result,
    expiresAt: Date.now() + RESEARCH_CACHE_TTL_MS,
  });
  if (researchCache.size > 120) {
    const oldestKey = researchCache.keys().next().value;
    if (oldestKey) researchCache.delete(oldestKey);
  }

  return result;
}
