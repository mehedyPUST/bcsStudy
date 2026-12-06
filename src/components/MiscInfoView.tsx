'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Landmark,
  Languages,
  Lightbulb,
  Loader2,
  Microscope,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ShonarBanglaText } from '@/src/components/ShonarBanglaText';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import { useAuth } from '@/src/contexts/AuthContext';
import { SUBJECT_MAP } from '@/src/data/bcsData';
import {
  MISC_CATEGORIES,
  MISC_INFO_TOPICS,
  type MiscCategoryId,
  type MiscInfoTopic,
} from '@/src/data/miscInfoData';
import { saveStudyNote } from '@/src/lib/bcsStore';
import type { MiscInfoRouteState } from '@/src/lib/workspaceRoutes';
import type { SubjectId } from '@/src/types/bcs';

interface MiscInfoViewProps {
  initialCategory?: MiscCategoryId | 'all';
  initialQuery?: string;
  savedNoteTitles?: string[];
  onUrlSync?: (next: MiscInfoRouteState, options?: { replace?: boolean }) => void;
  onNavigatePractice?: (subjectId: SubjectId) => void;
}

function getCategoryIcon(categoryId: MiscCategoryId) {
  switch (categoryId) {
    case 'international-orgs':
      return Globe;
    case 'bangladesh-heritage':
      return Landmark;
    case 'gk-science':
      return Microscope;
    case 'bangla-grammar-lit':
      return Languages;
    case 'english-grammar-lit':
      return BookOpen;
  }
}

function formatTopicAsNoteMarkdown(topic: MiscInfoTopic, categoryTitle: string): string {
  const lines: string[] = [
    `[${categoryTitle}]`,
    '',
    topic.summary,
    '',
    'মূল তথ্য:',
    ...topic.facts.map((f) => `• ${f.label}: ${f.value}`),
  ];

  if (topic.extraPoints && topic.extraPoints.length > 0) {
    lines.push('', 'অতিরিক্ত প্রাসঙ্গিক তথ্য:');
    for (const pt of topic.extraPoints) {
      lines.push(`• ${pt}`);
    }
  }

  if (topic.examTip) {
    lines.push('', `পরীক্ষার টিপস: ${topic.examTip}`);
  }

  return lines.join('\n');
}

export function MiscInfoView({
  initialCategory = 'all',
  initialQuery = '',
  savedNoteTitles = [],
  onUrlSync,
  onNavigatePractice,
}: MiscInfoViewProps) {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<MiscCategoryId | 'all'>(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [recallMode, setRecallMode] = useState(false);
  const [revealedFacts, setRevealedFacts] = useState<Record<string, boolean>>({});
  const [expandedExtras, setExpandedExtras] = useState<Record<string, boolean>>({});
  const [savingTopicId, setSavingTopicId] = useState<string | null>(null);
  const [recentlySavedIds, setRecentlySavedIds] = useState<Record<string, boolean>>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const savedTitlesSet = useMemo(() => {
    const set = new Set<string>();
    for (const title of savedNoteTitles) {
      set.add(title.trim().toLowerCase());
    }
    return set;
  }, [savedNoteTitles]);

  const categoryCounts = useMemo(() => {
    const counts: Record<MiscCategoryId, number> = {
      'international-orgs': 0,
      'bangladesh-heritage': 0,
      'gk-science': 0,
      'bangla-grammar-lit': 0,
      'english-grammar-lit': 0,
    };
    for (const topic of MISC_INFO_TOPICS) {
      counts[topic.categoryId] += 1;
    }
    return counts;
  }, []);

  const filteredTopics = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return MISC_INFO_TOPICS.filter((topic) => {
      if (selectedCategory !== 'all' && topic.categoryId !== selectedCategory) {
        return false;
      }
      if (!needle) return true;
      const haystack = [
        topic.title,
        topic.subtitle ?? '',
        topic.summary,
        topic.examTip ?? '',
        ...topic.keywords,
        ...topic.facts.map((f) => `${f.label} ${f.value}`),
        ...(topic.extraPoints ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [query, selectedCategory]);

  const groupedSections = useMemo(() => {
    return MISC_CATEGORIES.map((category) => ({
      category,
      topics: filteredTopics.filter((t) => t.categoryId === category.id),
    })).filter((section) => section.topics.length > 0);
  }, [filteredTopics]);

  const totalFactsCount = useMemo(
    () => filteredTopics.reduce((sum, topic) => sum + topic.facts.length, 0),
    [filteredTopics]
  );

  const handleSelectCategory = (category: MiscCategoryId | 'all') => {
    setSelectedCategory(category);
    onUrlSync?.({ category, query }, { replace: false });
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    onUrlSync?.({ category: selectedCategory, query: nextQuery }, { replace: true });
  };

  const toggleRecallMode = () => {
    setRecallMode((prev) => {
      const next = !prev;
      if (!next) {
        setRevealedFacts({});
      }
      return next;
    });
  };

  const toggleFactReveal = (factKey: string) => {
    setRevealedFacts((prev) => ({
      ...prev,
      [factKey]: !prev[factKey],
    }));
  };

  const handleRevealAllCurrent = () => {
    const next: Record<string, boolean> = {};
    for (const topic of filteredTopics) {
      topic.facts.forEach((_, idx) => {
        next[`${topic.id}:${idx}`] = true;
      });
    }
    setRevealedFacts(next);
  };

  const handleResetRecall = () => {
    setRevealedFacts({});
  };

  const toggleExtraSection = (topicId: string) => {
    setExpandedExtras((prev) => ({
      ...prev,
      [topicId]: !prev[topicId],
    }));
  };

  const handleExpandAllExtras = (expand: boolean) => {
    if (!expand) {
      setExpandedExtras({});
      return;
    }
    const all: Record<string, boolean> = {};
    for (const topic of filteredTopics) {
      all[topic.id] = true;
    }
    setExpandedExtras(all);
  };

  const handleSaveToNotes = async (topic: MiscInfoTopic, categoryTitle: string) => {
    if (!user || savingTopicId) return;
    setSavingTopicId(topic.id);
    setSaveError(null);
    try {
      await saveStudyNote(user.uid, {
        subjectId: topic.subjectId,
        title: topic.title,
        content: formatTopicAsNoteMarkdown(topic, categoryTitle),
        pinned: true,
      });
      setRecentlySavedIds((prev) => ({ ...prev, [topic.id]: true }));
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'নোট সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।'
      );
    } finally {
      setSavingTopicId(null);
    }
  };

  const anyExtraExpanded = filteredTopics.some((t) => expandedExtras[t.id]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header & Controls Card */}
      <SurfaceCard
        as="section"
        hue="neutral"
        className="no-print border rounded-xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3.5">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0]">
              <span className="font-semibold text-emerald-700 dark:text-[#00ED64]">
                HIGH-YIELD REVISION SHEET
              </span>
              <span aria-hidden="true">·</span>
              <span>{MISC_CATEGORIES.length} Categories</span>
              <span aria-hidden="true">·</span>
              <span>{MISC_INFO_TOPICS.length} Topics</span>
              <span aria-hidden="true">·</span>
              <span>
                <ShonarBanglaText text={`${totalFactsCount}টি`} /> Key Facts
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-[#E8EDEB] tracking-tight">
              Miscellaneous Info · গুরুত্বপূর্ণ বিবিধ তথ্যভাণ্ডার
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#B8C7CC] max-w-3xl leading-relaxed">
              বিসিএস প্রিলিমিনারি ও সরকারি চাকরির পরীক্ষায় বারবার আসা আন্তর্জাতিক চুক্তি, বাংলাদেশ পরিচিতি, বিজ্ঞান ও প্রযুক্তি, এবং বাংলা-ইংরেজি ব্যাকরণ ও সাহিত্যের সুবিন্যস্ত সংকলন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleRecallMode}
              aria-pressed={recallMode}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                recallMode
                  ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-[#00ED64] dark:border-[#00ED64] dark:text-[#001E2B]'
                  : 'bg-white dark:bg-[#112733] border-slate-300 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-50 dark:hover:bg-[#18384A]'
              }`}
            >
              {recallMode ? (
                <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{recallMode ? 'Recall Mode Active' : 'Self-Test Recall'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleExpandAllExtras(!anyExtraExpanded)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-50 dark:hover:bg-[#18384A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFC010] shrink-0" aria-hidden="true" />
              <span>{anyExtraExpanded ? 'Collapse Extra Notes' : 'Expand All Notes'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-50 dark:hover:bg-[#18384A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Print Sheet</span>
            </button>
          </div>
        </div>

        {/* Search + Recall Banner Controls */}
        <div className="pt-3 border-t border-slate-200 dark:border-[#1C3442] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-xl">
            <Search
              className="w-4 h-4 text-slate-400 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="তথ্য খুঁজুন (যেমন: SCO, ৪,০৯৬, হাকালুকি, বিপ্রকর্ষ, Ubiquitous, Eliot...)"
              aria-label="Search miscellaneous info"
              className="w-full h-10 pl-9 pr-9 text-sm rounded-lg border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => handleQueryChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-[#8899A0] dark:hover:text-[#E8EDEB] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {recallMode && (
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleRevealAllCurrent}
                className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-emerald-300 dark:border-[#00684A] bg-emerald-50 dark:bg-[#023430] text-emerald-800 dark:text-[#00ED64] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reveal All
              </button>
              <button
                type="button"
                onClick={handleResetRecall}
                className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#B8C7CC] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Hide Again</span>
              </button>
            </div>
          )}
        </div>

        {/* Category Navigation Bar */}
        <nav
          aria-label="Miscellaneous Info categories"
          className="bcs-slide-bar md:flex-wrap gap-1.5 pt-1"
        >
          <button
            type="button"
            onClick={() => handleSelectCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-[#00ED64] dark:border-[#00ED64] dark:text-[#001E2B]'
                : 'bg-white dark:bg-[#112733] border-slate-200 dark:border-[#244252] text-slate-700 dark:text-[#B8C7CC] hover:border-slate-300 dark:hover:border-[#2C4F63]'
            }`}
          >
            সবগুলো · {MISC_INFO_TOPICS.length}
          </button>

          {MISC_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            const Icon = getCategoryIcon(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                aria-pressed={active}
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-[#00ED64] dark:border-[#00ED64] dark:text-[#001E2B]'
                    : 'bg-white dark:bg-[#112733] border-slate-200 dark:border-[#244252] text-slate-700 dark:text-[#B8C7CC] hover:border-slate-300 dark:hover:border-[#2C4F63]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${active ? '' : cat.accentText}`}
                  aria-hidden="true"
                />
                <span>
                  <ShonarBanglaText text={`${cat.orderLabel}.`} /> {cat.titleBn} · {categoryCounts[cat.id]}
                </span>
              </button>
            );
          })}
        </nav>

        {saveError && (
          <div
            role="alert"
            className="text-xs text-rose-700 dark:text-[#FB7185] bg-rose-50 dark:bg-[#2D1419] border border-rose-200 dark:border-[#881337] rounded-lg px-3 py-2"
          >
            {saveError}
          </div>
        )}
      </SurfaceCard>

      {/* Print-Only Sheet Title */}
      <div className="hidden print:block pb-3 border-b border-slate-300">
        <h1 className="text-lg font-bold text-slate-900">
          BCS Prep Desk — Miscellaneous High-Yield Revision Info
        </h1>
        <p className="text-xs text-slate-600 mt-0.5">
          {filteredTopics.length} topics · {totalFactsCount} key facts
        </p>
      </div>

      {/* Empty Search State */}
      {groupedSections.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
            &ldquo;{query}&rdquo; সংক্রান্ত কোনো তথ্য পাওয়া যায়নি।
          </p>
          <p className="text-xs text-slate-600 dark:text-[#8899A0]">
            অন্য শব্দ দিয়ে সার্চ করুন অথবা ফিল্টার রিসেট করুন।
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setQuery('');
              onUrlSync?.({ category: 'all', query: '' }, { replace: false });
            }}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 dark:bg-[#00ED64] text-white dark:text-[#001E2B] text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            সব তথ্য দেখুন
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSections.map(({ category, topics }) => {
            const CategoryIcon = getCategoryIcon(category.id);
            return (
              <section
                key={category.id}
                aria-labelledby={`misc-cat-${category.id}`}
                className="space-y-3"
              >
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] flex items-center justify-center shrink-0">
                      <CategoryIcon
                        className={`w-4 h-4 ${category.accentText}`}
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0">
                      <h3
                        id={`misc-cat-${category.id}`}
                        className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-[#E8EDEB] tracking-tight"
                      >
                        <ShonarBanglaText text={`${category.orderLabel}.`} /> {category.titleBn}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-0.5">
                        {category.titleEn} · {category.description}
                      </p>
                    </div>
                  </div>

                  {onNavigatePractice && (
                    <button
                      type="button"
                      onClick={() => onNavigatePractice(category.subjectId)}
                      className="no-print self-start sm:self-auto inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Practice {SUBJECT_MAP[category.subjectId]?.shortCode ?? 'MCQ'}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Topic Cards Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 items-start">
                  {topics.map((topic) => {
                    const subject = SUBJECT_MAP[topic.subjectId];
                    const isSaved =
                      recentlySavedIds[topic.id] ||
                      savedTitlesSet.has(topic.title.trim().toLowerCase());
                    const isSaving = savingTopicId === topic.id;
                    const hasExtra =
                      Boolean(topic.extraPoints && topic.extraPoints.length > 0) ||
                      Boolean(topic.examTip);
                    const isExpanded = Boolean(expandedExtras[topic.id]);

                    return (
                      <article
                        key={topic.id}
                        className="rounded-xl border border-slate-200 dark:border-[#1C3442] bg-white dark:bg-[#0B2230] overflow-hidden flex flex-col"
                      >
                        {/* Topic Card Header */}
                        <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-slate-200 dark:border-[#1C3442] flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono-tabular text-slate-500 dark:text-[#8899A0]">
                              <span className={`font-semibold ${category.accentText}`}>
                                {subject?.nameBn ?? topic.subjectId}
                              </span>
                              {topic.subtitle && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">{topic.subtitle}</span>
                                </>
                              )}
                            </div>
                            <h4 className="font-display text-[15px] sm:text-base font-bold text-slate-900 dark:text-[#E8EDEB] leading-snug">
                              <ShonarBanglaText text={topic.title} />
                            </h4>
                            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-[#B8C7CC] leading-relaxed">
                              <ShonarBanglaText text={topic.summary} />
                            </p>
                          </div>

                          {user && (
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => void handleSaveToNotes(topic, category.titleBn)}
                              title={isSaved ? 'Saved to Revision Notes' : 'Save card to Revision Notes'}
                              className={`no-print min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                isSaved
                                  ? 'border-emerald-300 dark:border-[#00684A] bg-emerald-50 dark:bg-[#023430] text-emerald-800 dark:text-[#00ED64]'
                                  : 'border-slate-200 dark:border-[#244252] bg-slate-50 dark:bg-[#112733] text-slate-700 dark:text-[#B8C7CC] hover:border-emerald-300 dark:hover:border-[#00684A] hover:text-emerald-800 dark:hover:text-[#00ED64]'
                              }`}
                            >
                              {isSaving ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                              ) : isSaved ? (
                                <BookmarkCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              ) : (
                                <BookmarkPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              )}
                              <span>{isSaved ? 'Saved' : 'Save Note'}</span>
                            </button>
                          )}
                        </div>

                        {/* Fact Rows */}
                        <dl className="divide-y divide-slate-200/80 dark:divide-[#1C3442]">
                          {topic.facts.map((fact, idx) => {
                            const factKey = `${topic.id}:${idx}`;
                            const isMasked = recallMode && !revealedFacts[factKey];

                            return (
                              <div
                                key={factKey}
                                className="px-4 sm:px-5 py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3 items-baseline"
                              >
                                <dt className="sm:col-span-4 text-xs font-semibold text-slate-600 dark:text-[#9FB1B8]">
                                  <ShonarBanglaText text={fact.label} />
                                </dt>
                                <dd className="sm:col-span-8 text-[13.5px] text-slate-900 dark:text-[#E8EDEB] leading-relaxed">
                                  {isMasked ? (
                                    <button
                                      type="button"
                                      onClick={() => toggleFactReveal(factKey)}
                                      className="inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-md border border-dashed border-emerald-400 dark:border-[#00684A] bg-emerald-50/60 dark:bg-[#023430]/60 text-xs font-medium text-emerald-800 dark:text-[#00ED64] hover:bg-emerald-100/80 dark:hover:bg-[#023430] transition-colors cursor-pointer"
                                    >
                                      <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                      <span>
                                        Tap to reveal
                                        {fact.recallHighlight ? ' key answer' : ''}
                                      </span>
                                    </button>
                                  ) : (
                                    <div className="flex items-start justify-between gap-2">
                                      <span className="font-medium">
                                        <ShonarBanglaText text={fact.value} />
                                      </span>
                                      {recallMode && (
                                        <button
                                          type="button"
                                          aria-label="Hide fact again"
                                          onClick={() => toggleFactReveal(factKey)}
                                          className="text-[11px] font-medium text-slate-500 dark:text-[#8899A0] hover:text-slate-800 dark:hover:text-[#E8EDEB] whitespace-nowrap shrink-0 cursor-pointer"
                                        >
                                          Hide
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </dd>
                              </div>
                            );
                          })}
                        </dl>

                        {/* Extra Insights & Exam Tip Accordion */}
                        {hasExtra && (
                          <div className="border-t border-slate-200 dark:border-[#1C3442] bg-slate-50/70 dark:bg-[#071923]/65">
                            <button
                              type="button"
                              onClick={() => toggleExtraSection(topic.id)}
                              aria-expanded={isExpanded}
                              className="no-print w-full px-4 sm:px-5 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-[#B8C7CC] hover:text-emerald-800 dark:hover:text-[#00ED64] transition-colors cursor-pointer"
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <Lightbulb
                                  className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFC010] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  Exam Insights &amp; প্রাসঙ্গিক তথ্য
                                  {topic.extraPoints ? ` (${topic.extraPoints.length})` : ''}
                                </span>
                              </span>
                              <ChevronDown
                                className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>

                            <div
                              className={`px-4 sm:px-5 pb-3.5 space-y-2 text-xs sm:text-[13px] text-slate-700 dark:text-[#B8C7CC] leading-relaxed ${
                                isExpanded ? 'block' : 'hidden print:block'
                              }`}
                            >
                                {topic.extraPoints && topic.extraPoints.length > 0 && (
                                  <ul className="space-y-1.5">
                                    {topic.extraPoints.map((point, ptIdx) => (
                                      <li key={ptIdx} className="flex items-start gap-2">
                                        <CheckCircle2
                                          className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64] mt-1 shrink-0"
                                          aria-hidden="true"
                                        />
                                        <span>
                                          <ShonarBanglaText text={point} />
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                                {topic.examTip && (
                                  <p className="pt-1.5 border-t border-slate-200/80 dark:border-[#1C3442] text-amber-900 dark:text-[#FFD666] font-medium">
                                    <span className="font-semibold">Exam Tip:</span>{' '}
                                    <ShonarBanglaText text={topic.examTip} />
                                  </p>
                                )}
                              </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
