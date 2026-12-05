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

export async function fetchDailyBcsHeadlines(): Promise<NewsHeadlineItem[]> {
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
        return combined;
      }
    }
  }

  return combined;
}

export async function fetchWebSearchForQuestion(questionText: string): Promise<NewsHeadlineItem[]> {
  const cleaned = questionText
    .replace(/[?।.,!:"'()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);

  if (!cleaned) return [];

  try {
    const searchUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(cleaned)}&hl=bn&gl=BD&ceid=BD:bn`;
    const res = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'BCSPrepDesk/1.0 (+fact-check)',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
      signal: AbortSignal.timeout(3000),
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const itemBlocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
    return itemBlocks
      .slice(0, 5)
      .map((block) => {
        const link = extractTag(block, 'link');
        return {
          title: extractTag(block, 'title').slice(0, 220),
          source: 'Google News Search',
          link: /^https?:\/\//i.test(link) ? link : '',
          pubDate: extractTag(block, 'pubDate').slice(0, 60),
        };
      })
      .filter((item) => Boolean(item.title));
  } catch {
    return [];
  }
}
