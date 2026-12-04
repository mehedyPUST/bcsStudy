'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Calendar,
  CheckCircle2,
  FilePlus2,
  Globe,
  Loader2,
  Play,
  RefreshCw,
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

function toMcqQuestion(item: DailyDigestItemRecord): McqQuestion {
  return {
    id: `recent_${item.digestDate}_${item.id}`,
    subjectId: item.subjectId,
    question: item.question,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.explanation,
    source: item.sourceTitle || 'Daily AI Current Affairs',
    bcsBatch: `Recent (${item.digestDate})`,
    batchGroup: '45th-50th',
    updatedNote: item.topicTag ? `Topic: ${item.topicTag}` : undefined,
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
    () => (resolvedInitialDate === todayKey ? getCachedDailyDigestSync(todayKey) : null),
    [resolvedInitialDate, todayKey]
  );

  const [selectedDate, setSelectedDate] = useState<string>(resolvedInitialDate);
  const [recentDigests, setRecentDigests] = useState<DailyDigestRecord[]>([]);
  const [digest, setDigest] = useState<DailyDigestRecord | null>(
    initialCachedToday?.digest ?? null
  );
  const [items, setItems] = useState<DailyDigestItemRecord[]>(initialCachedToday?.items ?? []);
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);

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
    async (dateKey: string, manualReload = false) => {
      if (!user) return;
      setError(null);
      setStatusNotice(null);

      if (dateKey === todayKey) {
        if (!manualReload) {
          const cachedSync = getCachedDailyDigestSync(dateKey);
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
            { forceReload: manualReload, isAdmin }
          );
          setDigest(result.digest);
          setItems(result.items);
          setRulesNotice(Boolean(result.rulesPendingDeploy));
          if (manualReload) {
            setStatusNotice(`Reloaded fresh BCS current affairs questions for ${dateKey}.`);
          } else if (result.collectedNow) {
            setStatusNotice(
              `Collected today's (${dateKey}) BCS current affairs MCQs — saved for the rest of today.`
            );
          }
          if (result.firestoreSynced) {
            await loadHistory();
          }
        } catch (err) {
          setError(
            err instanceof Error ? err.message : 'Could not collect today’s BCS current affairs.'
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
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to load archived daily digest.');
        } finally {
          setLoading(false);
        }
      }
    },
    [user, todayKey, loadHistory]
  );

  useEffect(() => {
    void loadForDate(selectedDate, false);
  }, [selectedDate, loadForDate]);

  const availableSubjects = useMemo(() => {
    const ids = new Set<SubjectId>();
    items.forEach((item) => ids.add(item.subjectId));
    return Array.from(ids);
  }, [items]);

  const filteredItems = useMemo(() => {
    if (subjectFilter === 'all') return items;
    return items.filter((item) => item.subjectId === subjectFilter);
  }, [items, subjectFilter]);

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
        source: item.sourceTitle || 'Daily Current Affairs',
        updatedNote: `Collected ${item.digestDate} · ${item.topicTag}`,
        isCustom: true,
        existsInDb: Boolean(savedBankIds[item.id]),
      });
      setSavedBankIds((prev) => ({ ...prev, [item.id]: true }));
      setStatusNotice('Saved current affairs MCQ to your personal Question Bank.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save question to bank.');
    }
  };

  const handleSaveToNote = async (item: DailyDigestItemRecord) => {
    if (!user || savingNoteId === item.id) return;
    setSavingNoteId(item.id);
    setError(null);
    try {
      await saveStudyNote(user.uid, {
        subjectId: item.subjectId,
        title: `[Recent ${item.digestDate}] ${item.question.slice(0, 75)}`,
        content: [
          `Question: ${item.question}`,
          `Answer: (${OPTION_LABELS[item.correctIndex]}) ${item.options[item.correctIndex]}`,
          `Explanation: ${item.explanation || 'N/A'}`,
          `Source: ${item.sourceTitle}${item.sourceUrl ? ` (${item.sourceUrl})` : ''}`,
        ].join('\n'),
        pinned: true,
      });
      setSavedNoteIds((prev) => ({ ...prev, [item.id]: true }));
      setStatusNotice('Saved MCQ & explanation to Revision Notes.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save revision note.');
    } finally {
      setSavingNoteId(null);
    }
  };

  const dateChoices = useMemo(() => {
    const keys = new Set<string>([todayKey, ...recentDigests.map((d) => d.dateKey)]);
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [todayKey, recentDigests]);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="bg-white dark:bg-black border border-slate-300/90 dark:border-white/30 rounded-2xl p-4 sm:p-6 space-y-4 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.06)] dark:shadow-none">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-amber-800 dark:text-white font-semibold">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-50 dark:bg-black border border-amber-300/80 dark:border-white/35">
                <Globe className="w-3.5 h-3.5" />
                <span>Daily Internet Analysis · Once Per Day</span>
              </span>
              <span className="font-mono-tabular text-slate-600 dark:text-white/75 font-medium">
                Dhaka Date: {selectedDate}
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {digest?.title || `Recent BCS Current Affairs (${selectedDate})`}
            </h2>
            <p className="text-sm text-slate-700 dark:text-white/85 leading-relaxed max-w-3xl">
              {digest?.summary ||
                'High-yield Bangladesh and international news analyzed once daily into BCS Preliminary MCQ format.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto shrink-0">
            {mcqPool.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onLaunchPracticeSet(mcqPool, `Recent Affairs (${selectedDate})`)
                  }
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl border border-slate-300 dark:border-white/35 bg-white dark:bg-black hover:bg-slate-50 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-white transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-700 dark:text-white" />
                  <span>Practice Set</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onLaunchModelTest(mcqPool, `Recent Affairs Test (${selectedDate})`)
                  }
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 dark:bg-white dark:hover:bg-white/90 text-xs font-semibold text-white dark:text-black transition-colors cursor-pointer"
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>Mock Test</span>
                </button>
              </>
            )}

            {selectedDate === todayKey && (
              <button
                type="button"
                disabled={collecting}
                onClick={() => void loadForDate(todayKey, true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-3.5 rounded-xl border border-amber-300 dark:border-white/35 bg-amber-50 dark:bg-black hover:bg-amber-100 dark:hover:bg-white/10 disabled:opacity-50 text-xs font-semibold text-amber-900 dark:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${collecting ? 'animate-spin' : ''}`} />
                <span>{collecting ? 'Reloading...' : 'Reload Questions'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Date Selector & Quick Score */}
        <div className="pt-3 border-t border-slate-200 dark:border-white/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-white/75 mr-1 shrink-0">
              <Calendar className="w-3.5 h-3.5" />
              <span>Archive:</span>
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
                  {dateKey === todayKey ? `Today (${dateKey})` : dateKey}
                </button>
              );
            })}
          </div>

          {items.length > 0 && (
            <div className="text-xs font-mono-tabular text-slate-700 dark:text-white/80 shrink-0">
              Attempted: <strong className="dark:text-white">{answeredCount}/{items.length}</strong> · Right:{' '}
              <strong className="text-emerald-800 dark:text-white">{correctCount}</strong>
            </div>
          )}
        </div>

        {/* Subject Filter Tabs */}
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
              All Topics ({items.length})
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
      </section>

      {/* Notices & Errors */}
      {rulesNotice && (
        <div className="px-4 py-3 rounded-xl bg-amber-50 dark:bg-black border border-amber-200 dark:border-white/30 text-xs text-amber-950 dark:text-white space-y-1">
          <div className="font-semibold">
            Showing live daily MCQs (Firestore <code>/dailyDigests</code> rules not published yet)
          </div>
          <p className="text-amber-900 dark:text-white/75 leading-relaxed">
            Today&apos;s MCQs are cached on the server once per day. To persist multi-day digests in
            Firestore, publish the updated <code>firestore.rules</code> file in Firebase Console →
            Firestore Database → Rules.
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
            <p className="font-semibold">Unable to load daily current affairs</p>
            <p className="text-rose-800 dark:text-white/80">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void loadForDate(selectedDate, false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-white text-rose-800 dark:text-black border border-rose-200 dark:border-white font-semibold hover:bg-rose-100/60 dark:hover:bg-white/90 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try Again
          </button>
        </div>
      )}

      {/* Loading / Collecting State */}
      {loading ? (
        <div className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-2xl p-10 text-center space-y-3">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-700 dark:text-white mx-auto" />
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            {collecting
              ? 'Analyzing today’s live Bangladesh & Global news for BCS...'
              : 'Loading daily BCS current affairs digest...'}
          </div>
          <p className="text-xs text-slate-500 dark:text-white/65 max-w-md mx-auto">
            {collecting
              ? 'This runs once per day and saves the generated MCQs to Firestore for instant access throughout the day.'
              : 'Fetching cached daily MCQs.'}
          </p>
        </div>
      ) : filteredItems.length === 0 && !error ? (
        <div className="bg-white dark:bg-black border border-slate-200 dark:border-white/25 rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            No daily current affairs MCQs recorded for {selectedDate}
          </p>
          <p className="text-xs text-slate-500 dark:text-white/65">
            Select Today ({todayKey}) to view or collect today’s BCS digest.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item, idx) => {
            const picked = selectedOptions[item.id];
            const isRevealed = Boolean(revealedIds[item.id]) || picked !== undefined;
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
                    <span className="font-medium text-slate-700 dark:text-white/85">{item.topicTag}</span>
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
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="min-h-[34px] sm:min-h-0 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-slate-700 dark:text-white bg-white dark:bg-black hover:text-slate-950 dark:hover:bg-white/10 border border-slate-300 dark:border-white/35 rounded-lg cursor-pointer"
                    >
                      {isRevealed ? 'Hide' : 'Answer'}
                    </button>

                    <button
                      type="button"
                      disabled={savingNoteId === item.id}
                      onClick={() => void handleSaveToNote(item)}
                      className={`min-h-[34px] sm:min-h-0 inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium border rounded-lg cursor-pointer disabled:opacity-60 ${
                        savedNoteIds[item.id]
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-white dark:border-white dark:text-black'
                          : 'bg-white dark:bg-black border-slate-300 dark:border-white/35 text-slate-700 dark:text-white hover:text-emerald-900 dark:hover:bg-white/10'
                      }`}
                    >
                      <FilePlus2 className="w-3 h-3" />
                      <span>
                        {savingNoteId === item.id
                          ? 'Saving...'
                          : savedNoteIds[item.id]
                            ? 'Noted'
                            : 'Note'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSaveToBank(item)}
                      className={`min-h-[34px] sm:min-h-0 inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium border rounded-lg cursor-pointer ${
                        savedBankIds[item.id]
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-white dark:border-white dark:text-black'
                          : 'bg-white dark:bg-black border-slate-300 dark:border-white/35 text-slate-700 dark:text-white hover:text-emerald-900 dark:hover:bg-white/10'
                      }`}
                    >
                      <BookmarkPlus className="w-3 h-3" />
                      <span>{savedBankIds[item.id] ? 'In Bank' : 'Save to Bank'}</span>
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
                            <span>Correct</span>
                          </span>
                        )}
                        {isRevealed && isPicked && !isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-white shrink-0">
                            <XCircle className="w-4 h-4" />
                            <span>Wrong</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation */}
                {isRevealed && item.explanation && (
                  <div className="p-4 bg-emerald-50/55 dark:bg-white/[0.06] border border-emerald-200/90 dark:border-white/30 rounded-xl text-[13.5px] sm:text-sm text-slate-800 dark:text-white/90 leading-[1.7]">
                    <span className="font-semibold text-slate-950 dark:text-white">BCS Context: </span>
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
