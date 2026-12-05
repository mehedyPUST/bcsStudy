'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  FilePlus2,
  Globe,
  Loader2,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Timer,
  XCircle,
} from 'lucide-react';
import {
  formatShortUrlLabel,
  LinkButton,
  RichTextWithLinks,
} from '@/src/components/RichTextWithLinks';
import { SUBJECT_MAP } from '@/src/data/bcsData';
import { useAuth } from '@/src/contexts/AuthContext';
import {
  fetchDailyDigestByDate,
  listRecentDailyDigests,
  saveBankQuestion,
  saveStudyNote,
  type DailyDigestItemRecord,
  type DailyDigestRecord,
} from '@/src/lib/bcsStore';
import {
  ensureDailyDigestForToday,
  getCachedDailyDigestSync,
  type RecentFocusArea,
} from '@/src/lib/dailyDigestSync';
import { getDhakaDateKey } from '@/src/lib/validation';
import type { RecentRouteState } from '@/src/lib/workspaceRoutes';
import type { McqQuestion, SubjectId } from '@/src/types/bcs';

interface RecentViewProps {
  initialDate?: string | null;
  initialSubject?: SubjectId | 'all';
  onUrlSync?: (next: RecentRouteState, options?: { replace?: boolean }) => void;
  onLaunchPracticeSet: (questions: McqQuestion[], label: string) => void;
  onLaunchModelTest: (questions: McqQuestion[], label: string) => void;
}

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

const FOCUS_AREA_OPTIONS: Array<{ id: RecentFocusArea; label: string }> = [
  { id: 'mixed', label: 'সমন্বিত (সব বিষয়)' },
  { id: 'bangladesh_economy', label: 'বাংলাদেশ ও অর্থনীতি' },
  { id: 'international_diplomacy', label: 'আন্তর্জাতিক ও কূটনীতি' },
  { id: 'science_environment', label: 'বিজ্ঞান, প্রযুক্তি ও জলবায়ু' },
];

function toMcqQuestion(item: DailyDigestItemRecord): McqQuestion {
  return {
    id: `recent_${item.digestDate}_${item.id}`,
    subjectId: item.subjectId,
    question: item.question,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.explanation,
    source: item.sourceTitle || 'সাম্প্রতিক সংবাদ বিশ্লেষণ',
    bcsBatch: `Recent (${item.digestDate})`,
    batchGroup: '45th-50th',
    updatedNote: item.topicTag ? `টপিক: ${item.topicTag}` : undefined,
    isCustom: false,
    inDatabase: false,
  };
}

export function RecentView({
  initialDate = null,
  initialSubject = 'all',
  onUrlSync,
  onLaunchPracticeSet,
  onLaunchModelTest,
}: RecentViewProps) {
  const { user, isAdmin } = useAuth();
  const todayKey = getDhakaDateKey();
  const resolvedInitialDate = initialDate || todayKey;

  const initialCachedToday = useMemo(
    () => (resolvedInitialDate === todayKey ? getCachedDailyDigestSync(todayKey, 'mixed') : null),
    [resolvedInitialDate, todayKey]
  );

  const [selectedDate, setSelectedDate] = useState<string>(resolvedInitialDate);
  const [focusArea, setFocusArea] = useState<RecentFocusArea>('mixed');
  const [recentDigests, setRecentDigests] = useState<DailyDigestRecord[]>([]);
  const [digest, setDigest] = useState<DailyDigestRecord | null>(
    initialCachedToday?.digest ?? null
  );
  const [items, setItems] = useState<DailyDigestItemRecord[]>(initialCachedToday?.items ?? []);
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);

  useEffect(() => {
    setSelectedDate(initialDate || todayKey);
  }, [initialDate, todayKey]);

  useEffect(() => {
    setSubjectFilter(initialSubject);
  }, [initialSubject]);

  const [loading, setLoading] = useState(!initialCachedToday);
  const [collecting, setCollecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [rulesNotice, setRulesNotice] = useState(Boolean(initialCachedToday?.rulesPendingDeploy));

  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [savedBankIds, setSavedBankIds] = useState<Record<string, boolean>>({});
  const [savedNoteIds, setSavedNoteIds] = useState<Record<string, boolean>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    try {
      const list = await listRecentDailyDigests(14);
      setRecentDigests(list);
    } catch {
      // Non-fatal if history list is empty or rules not yet published
    }
  }, []);

  const loadForDate = useCallback(
    async (
      dateKey: string,
      manualReload = false,
      targetFocus: RecentFocusArea = 'mixed'
    ) => {
      if (!user) return;
      setError(null);
      setStatusNotice(null);

      if (dateKey === todayKey) {
        if (!manualReload) {
          const cachedSync = getCachedDailyDigestSync(dateKey, targetFocus);
          if (cachedSync) {
            setDigest(cachedSync.digest);
            setItems(cachedSync.items);
            setRulesNotice(Boolean(cachedSync.rulesPendingDeploy));
            setLoading(false);
            setCollecting(false);
            if (cachedSync.firestoreSynced) {
              void loadHistory();
            }
            return;
          }
        }

        if (manualReload) {
          setSelectedOptions({});
          setRevealedIds({});
        } else {
          setLoading(true);
        }
        setCollecting(true);

        try {
          const result = await ensureDailyDigestForToday(
            user.uid,
            () => user.getIdToken(),
            { forceReload: manualReload, isAdmin, focusArea: targetFocus }
          );
          setDigest(result.digest);
          setItems(result.items);
          setTopicFilter('all');
          setRulesNotice(Boolean(result.rulesPendingDeploy));
          if (manualReload) {
            setStatusNotice(`${dateKey} তারিখের জন্য নতুন বাংলা সাম্প্রতিক প্রশ্ন সংকলিত হয়েছে।`);
          } else if (result.collectedNow) {
            setStatusNotice(
              `${dateKey} তারিখের বাংলা সাম্প্রতিক প্রশ্ন সংকলিত ও সংরক্ষিত হয়েছে।`
            );
          }
          if (result.firestoreSynced) {
            await loadHistory();
          }
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : 'আজকের সাম্প্রতিক বিষয়াবলি সংগ্রহ করা যায়নি।'
          );
        } finally {
          setLoading(false);
          setCollecting(false);
        }
      } else {
        setLoading(true);
        try {
          const res = await fetchDailyDigestByDate(dateKey);
          setDigest(res.digest);
          setItems(res.items);
          setTopicFilter('all');
        } catch (err) {
          setError(
            err instanceof Error ? err.message : 'পূর্ববর্তী দিনের ডাইজেস্ট লোড করা যায়নি।'
          );
        } finally {
          setLoading(false);
        }
      }
    },
    [user, todayKey, isAdmin, loadHistory]
  );

  useEffect(() => {
    void loadForDate(selectedDate, false, focusArea);
  }, [selectedDate, focusArea, loadForDate]);

  const availableSubjects = useMemo(() => {
    const ids = new Set<SubjectId>();
    items.forEach((item) => ids.add(item.subjectId));
    return Array.from(ids);
  }, [items]);

  const availableTopics = useMemo(() => {
    const tags = new Set<string>();
    items.forEach((item) => {
      if (item.topicTag?.trim()) tags.add(item.topicTag.trim());
    });
    return Array.from(tags);
  }, [items]);

  const filteredItems = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (subjectFilter !== 'all' && item.subjectId !== subjectFilter) return false;
      if (topicFilter !== 'all' && item.topicTag.trim() !== topicFilter) return false;
      if (needle) {
        const subj = SUBJECT_MAP[item.subjectId]?.nameBn ?? '';
        const hay = [
          item.question,
          item.explanation,
          item.topicTag,
          item.sourceTitle,
          subj,
          ...item.options,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [items, subjectFilter, topicFilter, searchQuery]);

  const mcqPool = useMemo(() => filteredItems.map(toMcqQuestion), [filteredItems]);

  const answeredCount = useMemo(
    () => items.filter((item) => selectedOptions[item.id] !== undefined).length,
    [items, selectedOptions]
  );
  const correctCount = useMemo(
    () =>
      items.filter(
        (item) =>
          selectedOptions[item.id] !== undefined && selectedOptions[item.id] === item.correctIndex
      ).length,
    [items, selectedOptions]
  );

  const handleSaveToBank = async (item: DailyDigestItemRecord) => {
    if (!user) return;
    try {
      const bankId = `recent_${item.digestDate}_${item.id}`;
      await saveBankQuestion(user.uid, {
        id: bankId,
        subjectId: item.subjectId,
        bcsBatch: `Recent (${item.digestDate})`,
        batchGroup: '45th-50th',
        question: item.question,
        options: item.options,
        correctIndex: item.correctIndex,
        explanation: item.explanation,
        source: item.sourceTitle || 'সাম্প্রতিক বিষয়াবলি',
        updatedNote: `সংগ্রহ তারিখ ${item.digestDate} · ${item.topicTag}`,
        isCustom: true,
        existsInDb: Boolean(savedBankIds[item.id]),
      });
      setSavedBankIds((prev) => ({ ...prev, [item.id]: true }));
      setStatusNotice('প্রশ্নটি আপনার ব্যক্তিগত প্রশ্ন ব্যাংকে সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'প্রশ্ন ব্যাংকে সংরক্ষণ করা যায়নি।');
    }
  };

  const handleSaveToNote = async (item: DailyDigestItemRecord) => {
    if (!user || savingNoteId === item.id) return;
    setSavingNoteId(item.id);
    setError(null);
    try {
      await saveStudyNote(user.uid, {
        subjectId: item.subjectId,
        title: `[সাম্প্রতিক ${item.digestDate}] ${item.question.slice(0, 75)}`,
        content: [
          `প্রশ্ন: ${item.question}`,
          `সঠিক উত্তর: (${OPTION_LABELS[item.correctIndex]}) ${item.options[item.correctIndex]}`,
          `ব্যাখ্যা: ${item.explanation || 'প্রযোজ্য নয়'}`,
          `সূত্র: ${item.sourceTitle}${item.sourceUrl ? ` (${item.sourceUrl})` : ''}`,
        ].join('\n\n'),
        pinned: true,
      });
      setSavedNoteIds((prev) => ({ ...prev, [item.id]: true }));
      setStatusNotice('প্রশ্ন ও ব্যাখ্যা Revision Notes-এ সংরক্ষিত হয়েছে।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Revision Notes-এ সংরক্ষণ করা যায়নি।');
    } finally {
      setSavingNoteId(null);
    }
  };

  const dateChoices = useMemo(() => {
    const keys = new Set<string>([todayKey, ...recentDigests.map((d) => d.dateKey)]);
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [todayKey, recentDigests]);

  const summaryLines = useMemo(() => {
    const raw =
      digest?.summary ||
      'বাংলাদেশ ও আন্তর্জাতিক অঙ্গনের গুরুত্বপূর্ণ সাম্প্রতিক ঘটনাবলি বিসিএস প্রিলিমিনারি উপযোগী বাংলা MCQ ও ব্যাখ্যাসহ সংকলিত হয়েছে।';
    return raw
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
  }, [digest?.summary]);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="bg-white dark:bg-black border border-slate-300/90 dark:border-white/30 rounded-2xl p-4 sm:p-6 space-y-4 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.06)] dark:shadow-none">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 dark:text-white/75 font-medium">
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800 dark:text-white">
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>সাম্প্রতিক তথ্য ও বিশ্লেষণ (বাংলা)</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">ঢাকা তারিখ: {selectedDate}</span>
              {items.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{items.length}টি বিসিএস MCQ</span>
                </>
              )}
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white [text-wrap:balance]">
              {digest?.title || `বিসিএস সাম্প্রতিক বিষয়াবলি (${selectedDate})`}
            </h2>

            <div className="space-y-1 text-sm text-slate-700 dark:text-white/85 leading-relaxed max-w-3xl">
              {summaryLines.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 w-full lg:w-auto shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              {mcqPool.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchPracticeSet(mcqPool, `সাম্প্রতিক বিষয়াবলি (${selectedDate})`)
                    }
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl border border-slate-300 dark:border-white/35 bg-white dark:bg-black hover:bg-slate-50 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 text-emerald-700 dark:text-white" />
                    <span>প্র্যাকটিস সেট</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchModelTest(mcqPool, `সাম্প্রতিক মক টেস্ট (${selectedDate})`)
                    }
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 dark:bg-white dark:hover:bg-white/90 text-xs font-semibold text-white dark:text-black transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Timer className="w-3.5 h-3.5" />
                    <span>মক টেস্ট</span>
                  </button>
                </>
              )}
            </div>

            {selectedDate === todayKey && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={focusArea}
                  onChange={(e) => {
                    const nextFocus = e.target.value as RecentFocusArea;
                    setFocusArea(nextFocus);
                    setSelectedOptions({});
                    setRevealedIds({});
                  }}
                  aria-label="সাম্প্রতিক প্রশ্নের ফোকাস বিষয় নির্বাচন করুন"
                  className="flex-1 sm:flex-initial h-10 sm:h-9 px-3 rounded-xl border border-slate-300 dark:border-white/35 bg-white dark:bg-black text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
                >
                  {FOCUS_AREA_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={collecting}
                  onClick={() => void loadForDate(todayKey, true, focusArea)}
                  className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl border border-amber-300 dark:border-white/35 bg-amber-50 dark:bg-black hover:bg-amber-100 dark:hover:bg-white/10 disabled:opacity-50 text-xs font-semibold text-amber-900 dark:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${collecting ? 'animate-spin' : ''}`} />
                  <span>{collecting ? 'সংগ্রহ হচ্ছে…' : 'নতুন বাংলা প্রশ্ন'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Date Selector & Quick Score */}
        <div className="pt-3 border-t border-slate-200 dark:border-white/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-white/75 mr-1 shrink-0">
              <Calendar className="w-3.5 h-3.5" />
              <span>আর্কাইভ:</span>
            </span>
            {dateChoices.map((dateKey) => {
              const active = selectedDate === dateKey;
              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => {
                    setSelectedDate(dateKey);
                    setSubjectFilter('all');
                    setTopicFilter('all');
                    setSelectedOptions({});
                    setRevealedIds({});
                    onUrlSync?.({
                      date: dateKey === todayKey ? null : dateKey,
                      subject: 'all',
                    });
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono-tabular font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-emerald-800 border-emerald-800 dark:bg-white dark:border-white text-white dark:text-black shadow-2xs dark:shadow-none'
                      : 'bg-slate-100 border-slate-300/80 dark:bg-black dark:border-white/30 text-slate-700 dark:text-white/80 hover:bg-slate-200/75 dark:hover:bg-white/10'
                  }`}
                >
                  {dateKey === todayKey ? `আজ (${dateKey})` : dateKey}
                </button>
              );
            })}
          </div>

          {items.length > 0 && (
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-mono-tabular text-slate-700 dark:text-white/80">
                উত্তর দিয়েছেন: <strong className="dark:text-white">{answeredCount}/{items.length}</strong> · সঠিক:{' '}
                <strong className="text-emerald-800 dark:text-white">{correctCount}</strong>
              </span>
              <button
                type="button"
                onClick={() => setShowAllAnswers((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300/90 dark:border-white/30 bg-white dark:bg-black text-xs font-medium text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer whitespace-nowrap"
              >
                {showAllAnswers ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>কুইজ মোড</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-emerald-700 dark:text-white" aria-hidden="true" />
                    <span>সব উত্তর দেখুন</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Search, Subject Filter & Topic Filter */}
        {items.length > 0 && (
          <div className="space-y-2.5 pt-2 border-t border-slate-200/80 dark:border-white/15">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-4 h-4 text-slate-400 dark:text-white/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="প্রশ্ন, টপিক বা ব্যাখ্যা খুঁজুন…"
                  aria-label="Search recent affairs MCQs"
                  className="w-full h-9 pl-9 pr-3 text-xs sm:text-sm rounded-xl border border-slate-300/90 dark:border-white/30 bg-slate-50/70 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-white/55 focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
                />
              </div>

              {availableTopics.length > 1 && (
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  aria-label="Filter by topic tag"
                  className="h-9 px-3 text-xs sm:text-sm rounded-xl border border-slate-300/90 dark:border-white/30 bg-white dark:bg-black text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-white"
                >
                  <option value="all">সব টপিক ({items.length})</option>
                  {availableTopics.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {availableSubjects.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => {
                    setSubjectFilter('all');
                    onUrlSync?.({
                      date: selectedDate === todayKey ? null : selectedDate,
                      subject: 'all',
                    });
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                    subjectFilter === 'all'
                      ? 'bg-slate-900 border-slate-900 dark:bg-white dark:border-white text-white dark:text-black'
                      : 'bg-slate-100 border-slate-300/80 dark:bg-black dark:border-white/30 text-slate-700 dark:text-white/80 hover:bg-slate-200/70 dark:hover:bg-white/10'
                  }`}
                >
                  সব বিষয় ({items.length})
                </button>
                {availableSubjects.map((subId) => {
                  const count = items.filter((i) => i.subjectId === subId).length;
                  return (
                    <button
                      key={subId}
                      type="button"
                      onClick={() => {
                        setSubjectFilter(subId);
                        onUrlSync?.({
                          date: selectedDate === todayKey ? null : selectedDate,
                          subject: subId,
                        });
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                        subjectFilter === subId
                          ? 'bg-slate-900 border-slate-900 dark:bg-white dark:border-white text-white dark:text-black'
                          : 'bg-slate-100 border-slate-300/80 dark:bg-black dark:border-white/30 text-slate-700 dark:text-white/80 hover:bg-slate-200/70 dark:hover:bg-white/10'
                      }`}
                    >
                      {SUBJECT_MAP[subId]?.nameBn ?? subId} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Notices & Errors */}
      {rulesNotice && (
        <div className="px-4 py-3 rounded-xl bg-amber-50 dark:bg-black border border-amber-200 dark:border-white/30 text-xs text-amber-950 dark:text-white space-y-1">
          <div className="font-semibold">
            লাইভ বাংলা সাম্প্রতিক ডাইজেস্ট প্রদর্শিত হচ্ছে (Firestore <code>/dailyDigests</code> নিয়ম পেন্ডিং)
          </div>
          <p className="text-amber-900 dark:text-white/75 leading-relaxed">
            আজকের বাংলা প্রশ্নগুলো সার্ভার ও আপনার ব্রাউজারে সংরক্ষিত আছে।
          </p>
        </div>
      )}

      {statusNotice && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-black border border-emerald-200 dark:border-white/35 text-xs text-emerald-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-700 dark:text-white shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-black border border-rose-200 dark:border-white/40 text-xs text-rose-900 dark:text-white flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="font-semibold">সাম্প্রতিক বিষয়াবলি লোড করা যায়নি</p>
            <p className="text-rose-800 dark:text-white/80">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void loadForDate(selectedDate, false, focusArea)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-white text-rose-800 dark:text-black border border-rose-200 dark:border-white font-semibold hover:bg-rose-100/60 dark:hover:bg-white/90 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {/* Loading / Collecting State */}
      {loading ? (
        <div className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-2xl p-10 text-center space-y-3">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-700 dark:text-white mx-auto" />
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            {collecting
              ? 'আজকের বাংলাদেশ ও বিশ্বের সাম্প্রতিক সংবাদ বিশ্লেষণ করে বাংলায় বিসিএস প্রশ্ন তৈরি হচ্ছে…'
              : 'সাম্প্রতিক বাংলা প্রশ্ন লোড হচ্ছে…'}
          </div>
          <p className="text-xs text-slate-500 dark:text-white/65 max-w-md mx-auto">
            {collecting
              ? 'প্রতিদিন বাংলাদেশ, অর্থনীতি, আন্তর্জাতিক, বিজ্ঞান ও সূচক থেকে ১৫টি সমৃদ্ধ বাংলা MCQ প্রস্তুত করা হয়।'
              : 'সংরক্ষিত ডাইজেস্ট আনা হচ্ছে।'}
          </p>
        </div>
      ) : filteredItems.length === 0 && !error ? (
        <div className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {selectedDate} তারিখের ফিল্টারকৃত কোনো প্রশ্ন পাওয়া যায়নি
          </p>
          <p className="text-xs text-slate-500 dark:text-white/65">
            ফিল্টার রিসেট করুন অথবা আজকের ({todayKey}) প্রশ্ন দেখুন।
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item, idx) => {
            const picked = selectedOptions[item.id];
            const isRevealed =
              showAllAnswers || Boolean(revealedIds[item.id]) || picked !== undefined;
            const subject = SUBJECT_MAP[item.subjectId];
            const safeUrl =
              item.sourceUrl && /^https?:\/\//i.test(item.sourceUrl) ? item.sourceUrl : '';

            return (
              <article
                key={item.id}
                className={`${
                  idx % 2 === 0
                    ? 'bg-white dark:bg-black'
                    : 'bg-slate-100/60 dark:bg-white/[0.05]'
                } border border-slate-300/90 dark:border-white/30 rounded-2xl p-4 sm:p-6 space-y-4 shadow-[0_2px_10px_-6px_rgba(15,23,42,0.05)] dark:shadow-none`}
              >
                {/* Metadata & Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs text-slate-600 dark:text-white/75 flex flex-wrap items-center gap-y-1">
                    <span className="font-mono-tabular font-semibold text-slate-800 dark:text-white">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-medium text-emerald-800 dark:text-white">
                      {subject?.nameBn ?? item.subjectId}
                    </span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700 dark:text-white/85">
                      {item.topicTag}
                    </span>
                    {safeUrl ? (
                      <>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <LinkButton
                          href={safeUrl}
                          label={
                            item.sourceTitle && !/^https?:\/\//i.test(item.sourceTitle.trim())
                              ? item.sourceTitle
                              : formatShortUrlLabel(safeUrl, 'source')
                          }
                          kind="source"
                        />
                      </>
                    ) : (
                      item.sourceTitle && (
                        <>
                          <span className="mx-2" aria-hidden="true">·</span>
                          <RichTextWithLinks text={item.sourceTitle} kind="source" />
                        </>
                      )
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {!showAllAnswers && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                        className="min-h-[34px] sm:min-h-0 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-slate-700 dark:text-white bg-white dark:bg-black hover:text-slate-950 dark:hover:bg-white/10 border border-slate-300 dark:border-white/35 rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        {isRevealed ? 'লুকান' : 'উত্তর'}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={savingNoteId === item.id}
                      onClick={() => void handleSaveToNote(item)}
                      className={`min-h-[34px] sm:min-h-0 inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium border rounded-lg cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                        savedNoteIds[item.id]
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-white dark:border-white dark:text-black'
                          : 'bg-white dark:bg-black border-slate-300 dark:border-white/35 text-slate-700 dark:text-white hover:text-emerald-900 dark:hover:bg-white/10'
                      }`}
                    >
                      <FilePlus2 className="w-3 h-3" />
                      <span>
                        {savingNoteId === item.id
                          ? 'সেভ হচ্ছে…'
                          : savedNoteIds[item.id]
                            ? 'নোট হয়েছে'
                            : 'নোট'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSaveToBank(item)}
                      className={`min-h-[34px] sm:min-h-0 inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium border rounded-lg cursor-pointer whitespace-nowrap ${
                        savedBankIds[item.id]
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-white dark:border-white dark:text-black'
                          : 'bg-white dark:bg-black border-slate-300 dark:border-white/35 text-slate-700 dark:text-white hover:text-emerald-900 dark:hover:bg-white/10'
                      }`}
                    >
                      <BookmarkPlus className="w-3 h-3" />
                      <span>{savedBankIds[item.id] ? 'ব্যাংকে আছে' : 'ব্যাংকে সেভ'}</span>
                    </button>
                  </div>
                </div>

                {/* Question */}
                <h3 className="text-[17px] sm:text-[18.5px] font-semibold text-slate-900 dark:text-white leading-[1.65]">
                  {item.question}
                </h3>

                {/* 4 Options with Shonar Bangla Font */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {item.options.map((opt, optIdx) => {
                    const isCorrect = item.correctIndex === optIdx;
                    const isPicked = picked === optIdx;

                    let optClass =
                      'bg-white dark:bg-black border-slate-300/90 dark:border-white/30 text-slate-900 dark:text-white hover:border-emerald-600 dark:hover:border-white hover:bg-emerald-50/40 dark:hover:bg-white/[0.07]';
                    if (isRevealed) {
                      if (isCorrect) {
                        optClass =
                          'bg-emerald-50 border-emerald-600 text-emerald-950 dark:bg-white dark:border-white dark:text-black font-medium';
                      } else if (isPicked && !isCorrect) {
                        optClass =
                          'bg-rose-50 border-rose-500 text-rose-950 dark:bg-black dark:border-white dark:border-2 dark:text-white';
                      } else {
                        optClass =
                          'bg-slate-100/80 border-slate-300/80 text-slate-700 dark:bg-black dark:border-white/25 dark:text-white/80';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setSelectedOptions((prev) => ({ ...prev, [item.id]: optIdx }))
                        }
                        className={`min-h-[54px] px-4 py-3 text-left border rounded-xl transition-all active:scale-[0.99] flex items-center justify-between gap-3 cursor-pointer ${optClass}`}
                      >
                        <div className="flex items-baseline gap-3 min-w-0">
                          <span
                            className={`font-mono-tabular text-sm font-semibold shrink-0 ${
                              isRevealed && isCorrect
                                ? 'text-emerald-800 dark:text-black/80'
                                : 'text-slate-600 dark:text-white/75'
                            }`}
                          >
                            ({OPTION_LABELS[optIdx]})
                          </span>
                          <span className="font-shonar-bangla text-[17px] sm:text-[18px] leading-[1.6]">
                            {opt}
                          </span>
                        </div>
                        {isRevealed && isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-black shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>সঠিক</span>
                          </span>
                        )}
                        {isRevealed && isPicked && !isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-white shrink-0">
                            <XCircle className="w-4 h-4" />
                            <span>ভুল</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation */}
                {isRevealed && item.explanation && (
                  <div className="p-4 bg-emerald-50/55 dark:bg-white/[0.06] border border-emerald-200/90 dark:border-white/30 rounded-xl text-[13.5px] sm:text-sm text-slate-800 dark:text-white/90 leading-[1.72]">
                    <span className="font-semibold text-slate-950 dark:text-white">
                      বিসিএস প্রেক্ষাপট ও ব্যাখ্যা:{' '}
                    </span>
                    <RichTextWithLinks text={item.explanation} kind="link" />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
