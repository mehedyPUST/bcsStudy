import {
  BLOG_POSTS_META,
  BLOG_SUBJECTS,
  BLOG_SUBJECT_MAP,
  BLOG_TOTAL_COUNT,
  type BlogSubjectInfo,
  type SubjectBlogMeta,
} from '@/src/data/subjectBlogsMeta';
import type { SubjectId } from '@/src/types/bcs';

export {
  BLOG_POSTS_META,
  BLOG_SUBJECTS,
  BLOG_SUBJECT_MAP,
  BLOG_TOTAL_COUNT,
  type BlogSubjectInfo,
  type SubjectBlogMeta,
};

export type InlineRun =
  | string
  | {
      t: string;
      b?: 1;
      i?: 1;
      href?: string;
    };

export type BlogBlock =
  | {
      type: 'heading';
      id: string;
      level: 2 | 3 | 4;
      text: string;
    }
  | {
      type: 'paragraph';
      runs: InlineRun[];
    }
  | {
      type: 'list';
      ordered: boolean;
      items: InlineRun[][];
    }
  | {
      type: 'table';
      caption?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'blockquote';
      text: string;
    }
  | {
      type: 'quiz';
      question: string;
      source?: string;
      options: string[];
      answer: string;
    }
  | {
      type: 'image';
      src: string;
      alt: string;
    };

export interface BlogTocItem {
  id: string;
  level: 2 | 3 | 4;
  text: string;
}

export interface SubjectBlogPost {
  id: string;
  subjectSlug: string;
  subjectId: SubjectId;
  title: string;
  excerpt: string;
  readingMinutes: number;
  wordCount: number;
  publishedAt: string;
  sourceUrl: string;
  hasTables: boolean;
  hasQuiz: boolean;
  toc: BlogTocItem[];
  blocks: BlogBlock[];
}

export const BLOG_META_MAP: Record<string, SubjectBlogMeta> = Object.fromEntries(
  BLOG_POSTS_META.map((p) => [p.id, p])
);

const blogSubjectCache = new Map<string, SubjectBlogPost[]>();
const inFlightBlogLoads = new Map<string, Promise<SubjectBlogPost[]>>();

export function getCachedSubjectBlogs(subjectSlug: string): SubjectBlogPost[] | null {
  return blogSubjectCache.get(subjectSlug) ?? null;
}

export async function loadSubjectBlogs(subjectSlug: string): Promise<SubjectBlogPost[]> {
  const cached = blogSubjectCache.get(subjectSlug);
  if (cached) return cached;

  const info = BLOG_SUBJECT_MAP[subjectSlug];
  if (!info) return [];

  const inFlight = inFlightBlogLoads.get(subjectSlug);
  if (inFlight) return inFlight;

  const promise = fetch(info.dataUrl)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`ব্লগ লোড করা যায়নি (HTTP ${res.status})`);
      }
      const posts = (await res.json()) as SubjectBlogPost[];
      blogSubjectCache.set(subjectSlug, posts);
      return posts;
    })
    .finally(() => {
      inFlightBlogLoads.delete(subjectSlug);
    });

  inFlightBlogLoads.set(subjectSlug, promise);
  return promise;
}

export function mapBlogSlugToTopicModuleId(subjectSlug: string): string {
  switch (subjectSlug) {
    case 'bangla-literature':
    case 'bangla-grammar':
    case 'english-grammar':
    case 'english-literature':
    case 'bangladesh-affairs':
    case 'international-affairs':
    case 'daily-science':
    case 'mathematics':
    case 'computer-ict':
    case 'geography-environment':
    case 'ethics-governance':
      return subjectSlug;
    default:
      return 'bd-constitution';
  }
}
