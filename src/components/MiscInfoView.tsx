'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  FilePlus2,
  Globe,
  Landmark,
  Languages,
  Lightbulb,
  Loader2,
  Microscope,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { AiProviderSwitcher } from '@/src/components/AiProviderSwitcher';
import { ShonarBanglaText } from '@/src/components/ShonarBanglaText';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import { useAiProvider } from '@/src/contexts/AiProviderContext';
import { useAuth } from '@/src/contexts/AuthContext';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import {
  MISC_CATEGORIES,
  MISC_INFO_TOPICS,
  type MiscCategoryId,
  type MiscFactRow,
  type MiscInfoTopic,
} from '@/src/data/miscInfoData';
import {
  deleteMiscInfoEntry,
  saveMiscInfoEntry,
  saveStudyNote,
  type MiscInfoEntryRecord,
} from '@/src/lib/bcsStore';
import { getStoredAiProvider, type AiProvider } from '@/src/lib/aiProvider';
import type { MiscInfoRouteState } from '@/src/lib/workspaceRoutes';
import type { SubjectId } from '@/src/types/bcs';

interface MiscInfoViewProps {
  initialCategory?: MiscCategoryId | 'all';
  initialQuery?: string;
  savedNoteTitles?: string[];
  customEntries?: MiscInfoEntryRecord[];
  onUrlSync?: (next: MiscInfoRouteState, options?: { replace?: boolean }) => void;
  onNavigatePractice?: (subjectId: SubjectId) => void;
}

interface DisplayMiscTopic extends MiscInfoTopic {
  isCustom?: boolean;
}

interface DraftMiscTopic {
  localKey: string;
  editingId?: string;
  categoryId: MiscCategoryId;
  subjectId: SubjectId;
  title: string;
  subtitle: string;
  summary: string;
  facts: MiscFactRow[];
  extraPointsText: string;
  examTip: string;
  keywordsText: string;
}

const DEFAULT_SUBJECT_BY_CATEGORY: Record<MiscCategoryId, SubjectId> = {
  'international-orgs': 'international',
  'bangladesh-heritage': 'bangladesh',
  'gk-science': 'science',
  'bangla-grammar-lit': 'bangla',
  'english-grammar-lit': 'english',
};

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

function makeDraftKey(prefix = 'draft'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createBlankDraft(hint: MiscCategoryId | 'all'): DraftMiscTopic {
  const categoryId: MiscCategoryId = hint !== 'all' ? hint : 'gk-science';
  return {
    localKey: makeDraftKey('blank'),
    categoryId,
    subjectId: DEFAULT_SUBJECT_BY_CATEGORY[categoryId],
    title: '',
    subtitle: '',
    summary: '',
    facts: [{ label: '', value: '', recallHighlight: '' }],
    extraPointsText: '',
    examTip: '',
    keywordsText: '',
  };
}

function entryToDraft(entry: DisplayMiscTopic): DraftMiscTopic {
  return {
    localKey: makeDraftKey('edit'),
    editingId: entry.id,
    categoryId: entry.categoryId,
    subjectId: entry.subjectId,
    title: entry.title,
    subtitle: entry.subtitle ?? '',
    summary: entry.summary,
    facts:
      entry.facts.length > 0
        ? entry.facts.map((f) => ({
            label: f.label,
            value: f.value,
            recallHighlight: f.recallHighlight ?? '',
          }))
        : [{ label: '', value: '', recallHighlight: '' }],
    extraPointsText: (entry.extraPoints ?? []).join('\n'),
    examTip: entry.examTip ?? '',
    keywordsText: (entry.keywords ?? []).join(', '),
  };
}

export function MiscInfoView({
  initialCategory = 'all',
  initialQuery = '',
  savedNoteTitles = [],
  customEntries = [],
  onUrlSync,
  onNavigatePractice,
}: MiscInfoViewProps) {
  const { user } = useAuth();
  const { provider: aiProvider, setProvider: setAiProvider } = useAiProvider();
  const alternateAiProvider: AiProvider = aiProvider === 'gemini' ? 'groq' : 'gemini';
  const [selectedCategory, setSelectedCategory] = useState<MiscCategoryId | 'all'>(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [recallMode, setRecallMode] = useState(false);
  const [revealedFacts, setRevealedFacts] = useState<Record<string, boolean>>({});
  const [expandedExtras, setExpandedExtras] = useState<Record<string, boolean>>({});
  const [savingTopicId, setSavingTopicId] = useState<string | null>(null);
  const [recentlySavedIds, setRecentlySavedIds] = useState<Record<string, boolean>>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  // Add / Organize with AI & Custom Entry state
  const composerRef = useRef<HTMLDivElement | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [rawInputText, setRawInputText] = useState('');
  const [categoryHint, setCategoryHint] = useState<MiscCategoryId | 'auto'>('auto');
  const [organizingAi, setOrganizingAi] = useState(false);
  const [aiModelUsed, setAiModelUsed] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DraftMiscTopic[]>([]);
  const [savingDraftKey, setSavingDraftKey] = useState<string | null>(null);
  const [savingAllDrafts, setSavingAllDrafts] = useState(false);
  const [composerStatusMsg, setComposerStatusMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  const allTopics: DisplayMiscTopic[] = useMemo(() => {
    const customMapped: DisplayMiscTopic[] = customEntries.map((entry) => ({
      id: entry.id,
      categoryId: entry.categoryId,
      subjectId: entry.subjectId,
      title: entry.title,
      subtitle: entry.subtitle || undefined,
      summary: entry.summary || entry.title,
      facts: entry.facts ?? [],
      extraPoints: entry.extraPoints ?? [],
      examTip: entry.examTip || undefined,
      keywords: entry.keywords ?? [],
      isCustom: true,
    }));
    return [...customMapped, ...MISC_INFO_TOPICS];
  }, [customEntries]);

  const categoryCounts = useMemo(() => {
    const counts: Record<MiscCategoryId, number> = {
      'international-orgs': 0,
      'bangladesh-heritage': 0,
      'gk-science': 0,
      'bangla-grammar-lit': 0,
      'english-grammar-lit': 0,
    };
    for (const topic of allTopics) {
      counts[topic.categoryId] += 1;
    }
    return counts;
  }, [allTopics]);

  const filteredTopics = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return allTopics.filter((topic) => {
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
  }, [allTopics, query, selectedCategory]);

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

  const handleOpenComposer = () => {
    setComposerOpen((prev) => {
      const next = !prev;
      if (next && selectedCategory !== 'all' && drafts.length === 0) {
        setCategoryHint(selectedCategory);
      }
      return next;
    });
    setAiError(null);
    setComposerStatusMsg(null);
  };

  const handleOrganizeWithAi = async (overrideProvider?: AiProvider) => {
    if (!user || organizingAi) return;
    const trimmed = rawInputText.trim();
    if (trimmed.length < 5) {
      setAiError('অনুগ্রহ করে অন্তত কয়েকটি শব্দ বা তথ্য পেস্ট করুন বা লিখুন।');
      return;
    }

    setOrganizingAi(true);
    setAiError(null);
    setComposerStatusMsg(null);
    const activeProvider = overrideProvider ?? getStoredAiProvider();

    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/ai/organize-misc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rawText: trimmed,
          categoryHint,
          provider: activeProvider,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        topics?: Array<{
          categoryId: MiscCategoryId;
          subjectId: SubjectId;
          title: string;
          subtitle: string;
          summary: string;
          facts: MiscFactRow[];
          extraPoints: string[];
          examTip: string;
          keywords: string[];
        }>;
        modelUsed?: string;
        error?: string;
      };

      if (!res.ok || !Array.isArray(data.topics) || data.topics.length === 0) {
        throw new Error(data.error || 'AI তথ্য সাজাতে পারেনি। আবার চেষ্টা করুন।');
      }

      const nextDrafts: DraftMiscTopic[] = data.topics.map((t) => ({
        localKey: makeDraftKey('ai'),
        categoryId: t.categoryId,
        subjectId: t.subjectId,
        title: t.title,
        subtitle: t.subtitle ?? '',
        summary: t.summary ?? '',
        facts:
          t.facts && t.facts.length > 0
            ? t.facts.map((f) => ({
                label: f.label,
                value: f.value,
                recallHighlight: f.recallHighlight ?? '',
              }))
            : [{ label: 'মূল তথ্য', value: t.summary || t.title, recallHighlight: '' }],
        extraPointsText: (t.extraPoints ?? []).join('\n'),
        examTip: t.examTip ?? '',
        keywordsText: (t.keywords ?? []).join(', '),
      }));

      setDrafts(nextDrafts);
      setAiModelUsed(data.modelUsed ?? null);
      setComposerStatusMsg(
        `AI ${nextDrafts.length}টি স্ট্রাকচার্ড কার্ড তৈরি করেছে। নিচে যাচাই ও প্রয়োজনে সম্পাদনা করে Save করুন।`
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI দিয়ে সাজানো সম্ভব হয়নি।');
    } finally {
      setOrganizingAi(false);
    }
  };

  const handleAddBlankDraft = () => {
    setAiError(null);
    setComposerStatusMsg(null);
    setAiModelUsed(null);
    setDrafts((prev) => [...prev, createBlankDraft(selectedCategory)]);
  };

  const updateDraft = (localKey: string, patch: Partial<DraftMiscTopic>) => {
    setDrafts((prev) =>
      prev.map((d) => (d.localKey === localKey ? { ...d, ...patch } : d))
    );
  };

  const updateDraftFact = (
    localKey: string,
    factIndex: number,
    patch: Partial<MiscFactRow>
  ) => {
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.localKey !== localKey) return d;
        const nextFacts = d.facts.map((f, idx) =>
          idx === factIndex ? { ...f, ...patch } : f
        );
        return { ...d, facts: nextFacts };
      })
    );
  };

  const addDraftFactRow = (localKey: string) => {
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.localKey !== localKey || d.facts.length >= 20) return d;
        return {
          ...d,
          facts: [...d.facts, { label: '', value: '', recallHighlight: '' }],
        };
      })
    );
  };

  const removeDraftFactRow = (localKey: string, factIndex: number) => {
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.localKey !== localKey || d.facts.length <= 1) return d;
        return {
          ...d,
          facts: d.facts.filter((_, idx) => idx !== factIndex),
        };
      })
    );
  };

  const saveSingleDraft = async (draft: DraftMiscTopic): Promise<void> => {
    if (!user) return;
    const cleanFacts = draft.facts
      .map((f) => ({
        label: f.label.trim(),
        value: f.value.trim(),
        recallHighlight: (f.recallHighlight ?? '').trim(),
      }))
      .filter((f) => f.label && f.value);

    if (draft.title.trim().length < 2) {
      throw new Error('শিরোনাম (Title) কমপক্ষে ২ অক্ষরের হতে হবে।');
    }
    if (cleanFacts.length === 0) {
      throw new Error('অন্তত একটি Key Fact (Label ও Value) দিতে হবে।');
    }

    const extraPoints = draft.extraPointsText
      .split('\n')
      .map((line) => line.replace(/^[•\-–*\s]+/, '').trim())
      .filter(Boolean)
      .slice(0, 10);

    const keywords = draft.keywordsText
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)
      .slice(0, 20);

    await saveMiscInfoEntry(user.uid, {
      id: draft.editingId,
      categoryId: draft.categoryId,
      subjectId: draft.subjectId,
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim(),
      summary: draft.summary.trim(),
      facts: cleanFacts,
      extraPoints,
      examTip: draft.examTip.trim(),
      keywords,
    });
  };

  const handleSaveDraftClick = async (draft: DraftMiscTopic) => {
    if (!user || savingDraftKey || savingAllDrafts) return;
    setSavingDraftKey(draft.localKey);
    setAiError(null);
    setComposerStatusMsg(null);
    try {
      await saveSingleDraft(draft);
      const remainingCount = drafts.length - 1;
      setDrafts((prev) => prev.filter((d) => d.localKey !== draft.localKey));
      if (selectedCategory !== 'all' && selectedCategory !== draft.categoryId) {
        setSelectedCategory('all');
        onUrlSync?.({ category: 'all', query }, { replace: true });
      }
      if (remainingCount === 0) {
        setRawInputText('');
        setAiModelUsed(null);
        setComposerStatusMsg('তথ্যটি সফলভাবে ডাটাবেজে সংরক্ষণ করা হয়েছে।');
      } else {
        setComposerStatusMsg(`সংরক্ষিত হয়েছে। আরও ${remainingCount}টি ড্রাফট বাকি আছে।`);
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি।');
    } finally {
      setSavingDraftKey(null);
    }
  };

  const handleSaveAllDrafts = async () => {
    if (!user || drafts.length === 0 || savingAllDrafts || savingDraftKey) return;
    setSavingAllDrafts(true);
    setAiError(null);
    setComposerStatusMsg(null);
    try {
      const snapshot = [...drafts];
      let savedCount = 0;
      const savedCategories = new Set<MiscCategoryId>();
      for (const draft of snapshot) {
        await saveSingleDraft(draft);
        savedCount += 1;
        savedCategories.add(draft.categoryId);
        setDrafts((prev) => prev.filter((d) => d.localKey !== draft.localKey));
      }
      if (selectedCategory !== 'all' && !savedCategories.has(selectedCategory)) {
        setSelectedCategory('all');
        onUrlSync?.({ category: 'all', query }, { replace: true });
      }
      setRawInputText('');
      setAiModelUsed(null);
      setComposerStatusMsg(`${savedCount}টি কার্ড সফলভাবে ডাটাবেজে সংরক্ষণ করা হয়েছে।`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'সব কার্ড সংরক্ষণ করা যায়নি।');
    } finally {
      setSavingAllDrafts(false);
    }
  };

  const handleEditCustomTopic = (topic: DisplayMiscTopic) => {
    setComposerOpen(true);
    setAiError(null);
    setAiModelUsed(null);
    setComposerStatusMsg(null);
    setDrafts([entryToDraft(topic)]);
    requestAnimationFrame(() => {
      composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const handleDeleteCustomTopic = async (entryId: string) => {
    if (!user || deletingId) return;
    setDeletingId(entryId);
    setSaveError(null);
    try {
      await deleteMiscInfoEntry(user.uid, entryId);
      setConfirmDeleteId(null);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'মুছে ফেলা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setDeletingId(null);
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
              <span>{allTopics.length} Topics</span>
              {customEntries.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-violet-700 dark:text-[#C084FC]">
                    {customEntries.length} Custom
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                <ShonarBanglaText text={`${totalFactsCount}টি`} /> Key Facts
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-[#E8EDEB] tracking-tight">
              Miscellaneous Info · গুরুত্বপূর্ণ বিবিধ তথ্যভাণ্ডার
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#B8C7CC] max-w-3xl leading-relaxed">
              বিসিএস প্রিলিমিনারি ও সরকারি চাকরির পরীক্ষায় বারবার আসা আন্তর্জাতিক চুক্তি, বাংলাদেশ পরিচিতি, বিজ্ঞান ও প্রযুক্তি, বাংলা-ইংরেজি ব্যাকরণ ও আপনার নিজস্ব AI-সাজানো তথ্যভাণ্ডার।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleOpenComposer}
                aria-expanded={composerOpen}
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  composerOpen
                    ? 'bg-slate-900 border-slate-900 text-white dark:bg-[#E8EDEB] dark:border-[#E8EDEB] dark:text-[#001E2B]'
                    : 'bg-emerald-700 border-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#00ED64] dark:border-[#00ED64] dark:text-[#001E2B] dark:hover:bg-[#19F278]'
                }`}
              >
                <Wand2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{composerOpen ? 'Close Add Panel' : '+ Add Info (AI)'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleRecallMode}
              aria-pressed={recallMode}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                recallMode
                  ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-[#00ED64] dark:border-[#00ED64] dark:text-[#001E2B]'
                  : 'bg-[#EFF3EE] dark:bg-[#112733] border-slate-300 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A]'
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
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFC010] shrink-0" aria-hidden="true" />
              <span>{anyExtraExpanded ? 'Collapse Extra Notes' : 'Expand All Notes'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Print Sheet</span>
            </button>
          </div>
        </div>

        {/* Search + Recall Banner Controls */}
        <div className="pt-3 border-t border-[#CBD4CC] dark:border-[#1C3442] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
              className="w-full h-10 pl-9 pr-9 text-sm rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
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
                className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-700 dark:text-[#B8C7CC] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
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
                : 'bg-[#EFF3EE] dark:bg-[#112733] border-[#CBD4CC] dark:border-[#244252] text-slate-700 dark:text-[#B8C7CC] hover:border-slate-300 dark:hover:border-[#2C4F63]'
            }`}
          >
            সবগুলো · {allTopics.length}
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
                    : 'bg-[#EFF3EE] dark:bg-[#112733] border-[#CBD4CC] dark:border-[#244252] text-slate-700 dark:text-[#B8C7CC] hover:border-slate-300 dark:hover:border-[#2C4F63]'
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

      {/* AI Add & Organize Workbench */}
      {composerOpen && user && (
        <section
          ref={composerRef}
          aria-label="Add and organize miscellaneous info with AI"
          className="no-print rounded-xl border border-[#CBD4CC] dark:border-[#1C3442] bg-[#EFF3EE] dark:bg-[#0B2230] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#CBD4CC] dark:border-[#1C3442]">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-mono-tabular font-semibold text-emerald-700 dark:text-[#00ED64]">
                <Wand2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>AI NOTE ORGANIZER</span>
                {aiModelUsed && (
                  <span className="text-slate-500 dark:text-[#8899A0] font-normal">
                    · {aiModelUsed}
                  </span>
                )}
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-[#E8EDEB]">
                নতুন তথ্য যোগ করুন ও AI দিয়ে সাজান
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#9FB1B8]">
                এলোমেলো নোট, লেকচার বা পড়াশোনার যেকোনো তথ্য পেস্ট করুন বা লিখুন — AI সেগুলোকে উপযুক্ত ক্যাটাগরি, Key Facts ও Exam Tip-সহ গোছানো কার্ডে রূপান্তর করবে।
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleAddBlankDraft}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-xs font-semibold text-slate-700 dark:text-[#E8EDEB] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Blank Card</span>
              </button>
              <button
                type="button"
                aria-label="Close Add Panel"
                onClick={() => setComposerOpen(false)}
                className="min-h-[38px] w-9 inline-flex items-center justify-center rounded-lg border border-[#CBD4CC] dark:border-[#244252] text-slate-500 hover:text-slate-800 dark:text-[#8899A0] dark:hover:text-[#E8EDEB] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Raw Input + AI Trigger */}
          <div className="space-y-3">
            <label
              htmlFor="misc-ai-raw-input"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]"
            >
              কাঁচা তথ্য লিখুন বা পেস্ট করুন (বাংলা বা ইংরেজি, এক বা একাধিক টপিক)
            </label>
            <textarea
              id="misc-ai-raw-input"
              rows={5}
              value={rawInputText}
              onChange={(e) => setRawInputText(e.target.value)}
              placeholder="উদাহরণ: ন্যাটো (NATO) গঠিত ৪ এপ্রিল ১৯৪৯ ওয়াশিংটনে, সদরদপ্তর ব্রাসেলস, সদস্য ৩২টি (সর্বশেষ সুইডেন)। অথবা একাধিক টপিক একসাথে পেস্ট করুন..."
              className="w-full rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-3.5 py-2.5 text-sm text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="misc-ai-category-hint"
                  className="text-xs font-semibold text-slate-600 dark:text-[#9FB1B8] whitespace-nowrap"
                >
                  ক্যাটাগরি নির্বাচন:
                </label>
                <select
                  id="misc-ai-category-hint"
                  value={categoryHint}
                  onChange={(e) => setCategoryHint(e.target.value as MiscCategoryId | 'auto')}
                  className="h-9 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
                >
                  <option value="auto">Auto-detect with AI (স্বয়ংক্রিয়)</option>
                  {MISC_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.orderLabel}. {cat.titleBn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <AiProviderSwitcher variant="segmented" disabled={organizingAi} />
                {rawInputText && (
                  <button
                    type="button"
                    onClick={() => setRawInputText('')}
                    disabled={organizingAi}
                    className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-[#244252] text-xs font-semibold text-slate-600 dark:text-[#B8C7CC] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Clear Text
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleOrganizeWithAi()}
                  disabled={organizingAi || rawInputText.trim().length < 5}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white dark:bg-[#00ED64] dark:hover:bg-[#19F278] dark:text-[#001E2B] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {organizingAi ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{organizingAi ? 'Organizing with AI...' : 'Organize with AI'}</span>
                </button>
              </div>
            </div>
          </div>

          {aiError && (
            <div
              role="alert"
              className="text-xs text-rose-700 dark:text-[#FB7185] bg-rose-50 dark:bg-[#2D1419] border border-rose-200 dark:border-[#881337] rounded-lg px-3 py-2.5 flex flex-wrap items-center justify-between gap-2"
            >
              <span className="leading-relaxed min-w-0 flex-1">{aiError}</span>
              <button
                type="button"
                disabled={organizingAi}
                onClick={() => {
                  setAiProvider(alternateAiProvider);
                  void handleOrganizeWithAi(alternateAiProvider);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-[#00ED64] dark:hover:bg-[#19F576] text-white dark:text-[#001E2B] font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {alternateAiProvider === 'groq'
                    ? 'Groq দিয়ে চেষ্টা করুন'
                    : 'Gemini দিয়ে চেষ্টা করুন'}
                </span>
              </button>
            </div>
          )}

          {composerStatusMsg && (
            <div
              role="status"
              className="text-xs text-emerald-800 dark:text-[#00ED64] bg-emerald-50 dark:bg-[#023430] border border-emerald-200 dark:border-[#00684A] rounded-lg px-3 py-2 font-medium"
            >
              {composerStatusMsg}
            </div>
          )}

          {/* Editable Preview Drafts */}
          {drafts.length > 0 && (
            <div className="pt-3 border-t border-[#CBD4CC] dark:border-[#1C3442] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-800 dark:text-[#E8EDEB]">
                  ড্রাফট প্রিভিউ ও সম্পাদনা ({drafts.length})
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDrafts([])}
                    disabled={savingAllDrafts}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#244252] text-xs font-semibold text-slate-600 dark:text-[#B8C7CC] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Discard Drafts
                  </button>
                  {drafts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => void handleSaveAllDrafts()}
                      disabled={savingAllDrafts || Boolean(savingDraftKey)}
                      className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white dark:bg-[#00ED64] dark:hover:bg-[#19F278] dark:text-[#001E2B] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {savingAllDrafts ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                      ) : (
                        <Save className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>Save All ({drafts.length})</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-4 divide-y divide-slate-200 dark:divide-[#1C3442]">
                {drafts.map((draft, draftIdx) => {
                  const isSavingThis = savingDraftKey === draft.localKey || savingAllDrafts;
                  return (
                    <div
                      key={draft.localKey}
                      className={draftIdx > 0 ? 'pt-4 space-y-3' : 'space-y-3'}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-mono-tabular font-semibold text-slate-600 dark:text-[#9FB1B8]">
                          {draft.editingId
                            ? 'Editing Saved Card'
                            : `Draft Card ${draftIdx + 1} of ${drafts.length}`}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleSaveDraftClick(draft)}
                            disabled={isSavingThis}
                            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white dark:bg-[#00ED64] dark:hover:bg-[#19F278] dark:text-[#001E2B] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {isSavingThis ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                            ) : (
                              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>{draft.editingId ? 'Update Card' : 'Save Card'}</span>
                          </button>
                          <button
                            type="button"
                            aria-label="Remove draft"
                            disabled={isSavingThis}
                            onClick={() =>
                              setDrafts((prev) =>
                                prev.filter((d) => d.localKey !== draft.localKey)
                              )
                            }
                            className="min-h-[36px] w-9 inline-flex items-center justify-center rounded-lg border border-[#CBD4CC] dark:border-[#244252] text-slate-500 hover:text-rose-700 dark:text-[#8899A0] dark:hover:text-[#FB7185] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-[#9FB1B8]">
                            Section Category
                          </span>
                          <select
                            value={draft.categoryId}
                            onChange={(e) =>
                              updateDraft(draft.localKey, {
                                categoryId: e.target.value as MiscCategoryId,
                              })
                            }
                            className="w-full h-9 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 text-xs text-slate-900 dark:text-[#E8EDEB]"
                          >
                            {MISC_CATEGORIES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.orderLabel}. {c.titleBn}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-[#9FB1B8]">
                            Mapped BCS Subject
                          </span>
                          <select
                            value={draft.subjectId}
                            onChange={(e) =>
                              updateDraft(draft.localKey, {
                                subjectId: e.target.value as SubjectId,
                              })
                            }
                            className="w-full h-9 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 text-xs text-slate-900 dark:text-[#E8EDEB]"
                          >
                            {BCS_SUBJECTS.map((sub) => (
                              <option key={sub.id} value={sub.id}>
                                {sub.nameBn} ({sub.shortCode})
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-[#9FB1B8]">
                            Title (শিরোনাম) *
                          </span>
                          <input
                            type="text"
                            value={draft.title}
                            onChange={(e) =>
                              updateDraft(draft.localKey, { title: e.target.value })
                            }
                            placeholder="যেমন: ন্যাটো (NATO)"
                            className="w-full h-9 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 text-xs text-slate-900 dark:text-[#E8EDEB]"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-[#9FB1B8]">
                            Subtitle (ঐচ্ছিক)
                          </span>
                          <input
                            type="text"
                            value={draft.subtitle}
                            onChange={(e) =>
                              updateDraft(draft.localKey, { subtitle: e.target.value })
                            }
                            placeholder="যেমন: North Atlantic Treaty Organization"
                            className="w-full h-9 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 text-xs text-slate-900 dark:text-[#E8EDEB]"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-[#9FB1B8]">
                          Summary (সংক্ষিপ্ত বিবরণ)
                        </span>
                        <textarea
                          rows={2}
                          value={draft.summary}
                          onChange={(e) =>
                            updateDraft(draft.localKey, { summary: e.target.value })
                          }
                          placeholder="১-২ বাক্যে মূল পরিচিতি..."
                          className="w-full rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 py-2 text-xs text-slate-900 dark:text-[#E8EDEB]"
                        />
                      </label>

                      {/* Key Facts Editor */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-[#9FB1B8]">
                            Key Facts ({draft.facts.length}/20) *
                          </span>
                          {draft.facts.length < 20 && (
                            <button
                              type="button"
                              onClick={() => addDraftFactRow(draft.localKey)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-[#00ED64] hover:underline whitespace-nowrap cursor-pointer"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                              <span>Add Fact Row</span>
                            </button>
                          )}
                        </div>

                        <div className="space-y-2">
                          {draft.facts.map((fact, factIdx) => (
                            <div
                              key={`${draft.localKey}-f-${factIdx}`}
                              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                            >
                              <input
                                type="text"
                                value={fact.label}
                                onChange={(e) =>
                                  updateDraftFact(draft.localKey, factIdx, {
                                    label: e.target.value,
                                  })
                                }
                                placeholder="Label (যেমন: সদরদপ্তর)"
                                aria-label="Fact label"
                                className="sm:col-span-3 h-9 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 text-xs text-slate-900 dark:text-[#E8EDEB]"
                              />
                              <input
                                type="text"
                                value={fact.value}
                                onChange={(e) =>
                                  updateDraftFact(draft.localKey, factIdx, {
                                    value: e.target.value,
                                  })
                                }
                                placeholder="Value (যেমন: ব্রাসেলস, বেলজিয়াম)"
                                aria-label="Fact value"
                                className="sm:col-span-6 h-9 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 text-xs text-slate-900 dark:text-[#E8EDEB]"
                              />
                              <input
                                type="text"
                                value={fact.recallHighlight ?? ''}
                                onChange={(e) =>
                                  updateDraftFact(draft.localKey, factIdx, {
                                    recallHighlight: e.target.value,
                                  })
                                }
                                placeholder="Recall cue (ঐচ্ছিক)"
                                aria-label="Recall highlight cue"
                                className="sm:col-span-2 h-9 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 text-xs text-slate-900 dark:text-[#E8EDEB]"
                              />
                              <div className="sm:col-span-1 flex justify-end">
                                <button
                                  type="button"
                                  disabled={draft.facts.length <= 1}
                                  aria-label="Remove fact row"
                                  onClick={() => removeDraftFactRow(draft.localKey, factIdx)}
                                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#CBD4CC] dark:border-[#244252] text-slate-500 hover:text-rose-700 disabled:opacity-40 dark:text-[#8899A0] dark:hover:text-[#FB7185] cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-[#9FB1B8]">
                            Extra Points (প্রতি লাইনে একটি করে পয়েন্ট)
                          </span>
                          <textarea
                            rows={2}
                            value={draft.extraPointsText}
                            onChange={(e) =>
                              updateDraft(draft.localKey, {
                                extraPointsText: e.target.value,
                              })
                            }
                            placeholder="অতিরিক্ত প্রাসঙ্গিক তথ্য..."
                            className="w-full rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 py-2 text-xs text-slate-900 dark:text-[#E8EDEB]"
                          />
                        </label>

                        <div className="space-y-3">
                          <label className="block space-y-1">
                            <span className="text-[11px] font-semibold text-slate-600 dark:text-[#9FB1B8]">
                              Exam Tip (পরীক্ষার টিপস)
                            </span>
                            <input
                              type="text"
                              value={draft.examTip}
                              onChange={(e) =>
                                updateDraft(draft.localKey, { examTip: e.target.value })
                              }
                              placeholder="যেমন: সর্বশেষ সদস্য দেশ..."
                              className="w-full h-9 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 text-xs text-slate-900 dark:text-[#E8EDEB]"
                            />
                          </label>

                          <label className="block space-y-1">
                            <span className="text-[11px] font-semibold text-slate-600 dark:text-[#9FB1B8]">
                              Keywords (কমা দিয়ে আলাদা করুন)
                            </span>
                            <input
                              type="text"
                              value={draft.keywordsText}
                              onChange={(e) =>
                                updateDraft(draft.localKey, {
                                  keywordsText: e.target.value,
                                })
                              }
                              placeholder="NATO, ব্রাসেলস, সুইডেন"
                              className="w-full h-9 rounded-lg border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] px-2.5 text-xs text-slate-900 dark:text-[#E8EDEB]"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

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
        <div className="rounded-xl border border-[#CBD4CC] dark:border-[#1C3442] bg-[#EFF3EE] dark:bg-[#0B2230] p-8 text-center space-y-3">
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
                    <span className="w-8 h-8 rounded-lg border border-[#CBD4CC] dark:border-[#1C3442] bg-[#EFF3EE] dark:bg-[#0B2230] flex items-center justify-center shrink-0">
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
                    const isConfirmingDelete = confirmDeleteId === topic.id;
                    const isDeletingThis = deletingId === topic.id;

                    return (
                      <article
                        key={topic.id}
                        className="rounded-xl border border-[#CBD4CC] dark:border-[#1C3442] bg-[#EFF3EE] dark:bg-[#0B2230] overflow-hidden flex flex-col"
                      >
                        {/* Topic Card Header */}
                        <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#CBD4CC] dark:border-[#1C3442] flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono-tabular text-slate-500 dark:text-[#8899A0]">
                              <span className={`font-semibold ${category.accentText}`}>
                                {subject?.nameBn ?? topic.subjectId}
                              </span>
                              {topic.isCustom && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-semibold text-violet-700 dark:text-[#C084FC]">
                                    Custom
                                  </span>
                                </>
                              )}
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
                            <div className="no-print flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => void handleSaveToNotes(topic, category.titleBn)}
                                title={isSaved ? 'Saved to Revision Notes' : 'Save card to Revision Notes'}
                                className={`min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                  isSaved
                                    ? 'border-emerald-300 dark:border-[#00684A] bg-emerald-50 dark:bg-[#023430] text-emerald-800 dark:text-[#00ED64]'
                                    : 'border-[#CBD4CC] dark:border-[#244252] bg-[#E2E8E3] dark:bg-[#112733] text-slate-700 dark:text-[#B8C7CC] hover:border-emerald-300 dark:hover:border-[#00684A] hover:text-emerald-800 dark:hover:text-[#00ED64]'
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

                              {topic.isCustom && (
                                <>
                                  <button
                                    type="button"
                                    aria-label={`Edit ${topic.title}`}
                                    onClick={() => handleEditCustomTopic(topic)}
                                    className="min-h-[34px] inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#CBD4CC] dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-[11px] font-semibold text-slate-700 dark:text-[#B8C7CC] hover:border-slate-300 dark:hover:border-[#2C4F63] whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3 shrink-0" aria-hidden="true" />
                                    <span>Edit</span>
                                  </button>

                                  {isConfirmingDelete ? (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={isDeletingThis}
                                        onClick={() => void handleDeleteCustomTopic(topic.id)}
                                        className="min-h-[34px] px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                                      >
                                        {isDeletingThis ? '...' : 'Confirm'}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isDeletingThis}
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="min-h-[34px] px-2 py-1 rounded-lg border border-[#CBD4CC] dark:border-[#244252] text-[11px] font-semibold text-slate-600 dark:text-[#B8C7CC] whitespace-nowrap shrink-0 cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      aria-label={`Delete ${topic.title}`}
                                      onClick={() => setConfirmDeleteId(topic.id)}
                                      className="min-h-[34px] w-8 inline-flex items-center justify-center rounded-lg border border-[#CBD4CC] dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-500 hover:text-rose-700 hover:border-rose-300 dark:text-[#8899A0] dark:hover:text-[#FB7185] shrink-0 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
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
                          <div className="border-t border-[#CBD4CC] dark:border-[#1C3442] bg-[#E2E8E3]/70 dark:bg-[#071923]/65">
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
                                  {topic.extraPoints && topic.extraPoints.length > 0
                                    ? ` (${topic.extraPoints.length})`
                                    : ''}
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
                                <p className="pt-1.5 border-t border-[#CBD4CC] dark:border-[#1C3442] text-amber-900 dark:text-[#FFD666] font-medium">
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
