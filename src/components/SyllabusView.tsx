'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BookMarked, BookOpen, Search, Timer } from 'lucide-react';
import { BCS_SUBJECTS, BCS_SYLLABUS_TOPICS, SUBJECT_MAP } from '@/src/data/bcsData';
import { STUDY_INFOGRAPHICS } from '@/src/data/studyInfographics';
import { saveSyllabusProgress } from '@/src/lib/bcsStore';
import { getSyllabusDrillTarget } from '@/src/lib/examBlueprints';
import { useAuth } from '@/src/contexts/AuthContext';
import type { SyllabusRouteState } from '@/src/lib/workspaceRoutes';
import type {
  McqQuestion,
  QuestionProgressRecord,
  SubjectId,
  SyllabusProgressRecord,
  SyllabusStatus,
} from '@/src/types/bcs';

interface SyllabusViewProps {
  syllabusProgress: Record<string, SyllabusProgressRecord>;
  questionProgress?: Record<string, QuestionProgressRecord>;
  initialSubject?: SubjectId | 'all';
  initialStatus?: SyllabusStatus | 'all';
  initialQuery?: string;
  onUrlSync?: (next: SyllabusRouteState, options?: { replace?: boolean }) => void;
  allQuestions?: McqQuestion[];
  onPracticeSubject?: (subjectId: SubjectId) => void;
  onPracticeTopic?: (subjectId: SubjectId, query: string) => void;
  onOpenTopicChapter?: (topicModuleId: string) => void;
  onStartSubjectMock?: (subjectId: SubjectId) => void;
  onOpenInfographic?: () => void;
}

const STATUS_OPTIONS: { value: SyllabusStatus; label: string }[] = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'revised', label: 'Revised' },
  { value: 'mastered', label: 'Mastered' },
];

export function SyllabusView({
  syllabusProgress,
  questionProgress = {},
  initialSubject = 'all',
  initialStatus = 'all',
  initialQuery = '',
  onUrlSync,
  allQuestions = [],
  onPracticeSubject,
  onPracticeTopic,
  onOpenTopicChapter,
  onStartSubjectMock,
  onOpenInfographic,
}: SyllabusViewProps) {
  const { user } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>(initialSubject);
  const [statusFilter, setStatusFilter] = useState<SyllabusStatus | 'all'>(initialStatus);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [syllabusError, setSyllabusError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSubject(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    setStatusFilter(initialStatus);
  }, [initialStatus]);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  const emitSyllabusUrlSync = (
    partial: Partial<SyllabusRouteState>,
    options?: { replace?: boolean }
  ) => {
    if (!onUrlSync) return;
    onUrlSync(
      {
        subject: partial.subject ?? selectedSubject,
        status: partial.status ?? statusFilter,
        query: partial.query ?? searchQuery,
      },
      options
    );
  };

  const bankCountsBySubject = useMemo(() => {
    const map: Partial<Record<SubjectId, number>> = {};
    allQuestions.forEach((q) => {
      map[q.subjectId] = (map[q.subjectId] ?? 0) + 1;
    });
    return map;
  }, [allQuestions]);

  const subjectSummary = useMemo(() => {
    return BCS_SUBJECTS.map((sub) => {
      const topics = BCS_SYLLABUS_TOPICS.filter((t) => t.subjectId === sub.id);
      const done = topics.filter((t) => {
        const st = syllabusProgress[t.id]?.status;
        return st === 'mastered' || st === 'revised';
      }).length;
      const pct = topics.length > 0 ? Math.round((done / topics.length) * 100) : 0;

      const subProg = Object.values(questionProgress).filter((q) => q.subjectId === sub.id);
      const attempts = subProg.reduce((a, b) => a + b.attempts, 0);
      const correct = subProg.reduce((a, b) => a + b.correctCount, 0);
      const accPct = attempts > 0 ? Math.round((correct / attempts) * 100) : null;

      return { sub, total: topics.length, done, pct, accPct };
    });
  }, [syllabusProgress, questionProgress]);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BCS_SYLLABUS_TOPICS.filter((topic) => {
      if (selectedSubject !== 'all' && topic.subjectId !== selectedSubject) {
        return false;
      }
      const currentStatus = syllabusProgress[topic.id]?.status ?? 'not_started';
      if (statusFilter !== 'all' && currentStatus !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = `${topic.title} ${topic.subtopics}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedSubject, statusFilter, searchQuery, syllabusProgress]);

  const handleStatusChange = async (
    topicId: string,
    subjectId: SubjectId,
    nextStatus: SyllabusStatus
  ) => {
    if (!user) return;
    const currentConfidence = syllabusProgress[topicId]?.confidence ?? 3;
    setSavingId(topicId);
    setSyllabusError(null);
    try {
      await saveSyllabusProgress(user.uid, topicId, subjectId, nextStatus, currentConfidence);
    } catch (err) {
      setSyllabusError(err instanceof Error ? err.message : 'Could not update syllabus status.');
    } finally {
      setSavingId(null);
    }
  };

  const handleConfidenceChange = async (
    topicId: string,
    subjectId: SubjectId,
    nextConfidence: number
  ) => {
    if (!user) return;
    const currentStatus = syllabusProgress[topicId]?.status ?? 'in_progress';
    setSavingId(topicId);
    setSyllabusError(null);
    try {
      await saveSyllabusProgress(user.uid, topicId, subjectId, currentStatus, nextConfidence);
    } catch (err) {
      setSyllabusError(
        err instanceof Error ? err.message : 'Could not update syllabus confidence.'
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
        <div className="hidden lg:block">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#E8EDEB]">
            BCS Preliminary Syllabus Tracker
          </h2>
          <p className="text-sm text-slate-700 dark:text-[#B8C7CC] mt-1">
            Update mastery stages and confidence levels across every PSC syllabus unit, or jump into
            subject MCQs directly.
          </p>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-2 text-xs font-mono-tabular text-slate-600 dark:text-[#8899A0]">
          <span>
            Showing {filteredTopics.length} of {BCS_SYLLABUS_TOPICS.length} topics
          </span>
          {(selectedSubject !== 'all' || statusFilter !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedSubject('all');
                setStatusFilter('all');
                setSearchQuery('');
                emitSyllabusUrlSync({ subject: 'all', status: 'all', query: '' });
              }}
              className="lg:hidden text-emerald-800 dark:text-[#00ED64] font-semibold underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {syllabusError && (
        <div className="px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-[#2D1419] border border-rose-200 dark:border-[#FB7185]/60 text-xs text-rose-800 dark:text-[#FFE4E6]">
          {syllabusError}
        </div>
      )}

      {/* 10-Subject Quick Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {subjectSummary.map(({ sub, total, done, pct, accPct }) => {
          const active = selectedSubject === sub.id;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => {
                const next = selectedSubject === sub.id ? 'all' : sub.id;
                setSelectedSubject(next);
                emitSyllabusUrlSync({ subject: next });
              }}
              className={`p-3 text-left rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-50 border-emerald-700 dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#E3FCF7]'
                  : 'bg-[#EFF3EE] dark:bg-[#0B2230] border-[#CBD4CC] dark:border-[#1C3442] hover:bg-[#E2E8E3] dark:hover:bg-[#112733]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className={`font-semibold ${active ? 'text-slate-950 dark:text-[#00ED64]' : 'text-slate-900 dark:text-[#E8EDEB]'}`}>
                  {sub.shortCode}
                </span>
                <span className={`font-mono-tabular ${active ? 'text-slate-700 dark:text-[#E3FCF7]/80' : 'text-slate-600 dark:text-[#8899A0]'}`}>
                  {sub.marks}m
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between font-mono-tabular text-xs">
                <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">
                  {pct}%
                </span>
                <span className={active ? 'text-slate-700 dark:text-[#E3FCF7]/80' : 'text-slate-600 dark:text-[#8899A0]'}>
                  {done}/{total}{accPct !== null ? ` · ${accPct}% acc` : ''}
                </span>
              </div>
              <div className={`mt-1.5 h-1.5 w-full rounded-full overflow-hidden ${active ? 'bg-slate-200 dark:bg-[#001E2B]/60' : 'bg-slate-200 dark:bg-[#112733]'}`}>
                <div
                  className="h-full bg-emerald-700 dark:bg-[#00ED64]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Subject Quick Exam Launch */}
      {selectedSubject !== 'all' && onStartSubjectMock && (
        <div className="bg-[#EFF3EE] dark:bg-[#0B2230] border border-[#CBD4CC] dark:border-[#1C3442] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-700 dark:text-[#B8C7CC]">
            <span className="font-semibold text-slate-950 dark:text-[#E8EDEB]">
              {SUBJECT_MAP[selectedSubject]?.nameBn}
            </span>
            <span className="mx-2 text-slate-400 dark:text-[#8899A0]" aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {(bankCountsBySubject[selectedSubject] ?? 0).toLocaleString()} MCQs in bank
            </span>
          </div>
          <button
            type="button"
            onClick={() => onStartSubjectMock(selectedSubject)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Timer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Timed {SUBJECT_MAP[selectedSubject]?.shortCode} Mock Test</span>
          </button>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="bg-[#EFF3EE] dark:bg-[#0B2230] border border-[#CBD4CC] dark:border-[#1C3442] rounded-xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-2 min-w-0">
          <select
            value={selectedSubject}
            onChange={(e) => {
              const next = e.target.value as SubjectId | 'all';
              setSelectedSubject(next);
              emitSyllabusUrlSync({ subject: next });
            }}
            aria-label="Filter by subject"
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2.5 sm:py-2 text-sm border border-slate-300 dark:border-[#244252] rounded-lg bg-[#EFF3EE] dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
          >
            <option value="all">All 10 Subjects (200 Marks)</option>
            {BCS_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameBn} ({s.marks})
              </option>
            ))}
          </select>

          <div className="bcs-slide-bar w-full sm:w-auto gap-1 p-1 bg-slate-200/85 dark:bg-[#001E2B] border border-[#CBD4CC] dark:border-[#1C3442] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                emitSyllabusUrlSync({ status: 'all' });
              }}
              className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-[#EFF3EE] dark:bg-[#023430] dark:border dark:border-[#00684A] text-slate-950 font-semibold shadow-sm dark:shadow-none dark:text-[#00ED64]'
                  : 'font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
              }`}
            >
              All
            </button>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setStatusFilter(opt.value);
                  emitSyllabusUrlSync({ status: opt.value });
                }}
                className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === opt.value
                    ? 'bg-[#EFF3EE] dark:bg-[#023430] dark:border dark:border-[#00684A] text-slate-950 font-semibold shadow-sm dark:shadow-none dark:text-[#00ED64]'
                    : 'font-medium text-slate-700 dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full lg:w-64 min-w-0">
          <Search className="w-4 h-4 text-slate-500 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              const next = e.target.value;
              setSearchQuery(next);
              emitSyllabusUrlSync({ query: next }, { replace: true });
            }}
            placeholder="Search topic or keyword..."
            className="w-full pl-9 pr-3 py-2.5 sm:py-2 text-sm border border-slate-300 dark:border-[#244252] bg-[#EFF3EE] dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-400 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
          />
        </div>
      </div>

      {/* Contextual Visual Infographic Link for Bangladesh Affairs */}
      {onOpenInfographic && (selectedSubject === 'all' || selectedSubject === 'bangladesh') && (
        <div className="bg-[#EFF3EE] dark:bg-[#0B2230] border border-[#CBD4CC] dark:border-[#1C3442] rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-slate-600 dark:text-[#8899A0]">
              <span>বাংলাদেশ বিষয়াবলি</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Study Infographic</span>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB] mt-0.5 truncate">
              {STUDY_INFOGRAPHICS[0].titleBn}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenInfographic}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-900 dark:text-[#001E2B] bg-emerald-50 dark:bg-[#00ED64] border border-emerald-300 dark:border-[#00ED64] hover:bg-emerald-100 dark:hover:bg-[#19F576] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open Infographic &amp; 8 MCQs</span>
          </button>
        </div>
      )}

      {/* Topic List */}
      <div className="bg-[#EFF3EE] dark:bg-[#0B2230] border border-[#CBD4CC] dark:border-[#1C3442] rounded-xl divide-y divide-slate-200 dark:divide-[#1C3442]">
        {filteredTopics.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600 dark:text-[#8899A0]">
            No syllabus topics match your current filter. Try clearing the search or status filter.
          </div>
        ) : (
          filteredTopics.map((topic) => {
            const sub = SUBJECT_MAP[topic.subjectId];
            const progress = syllabusProgress[topic.id];
            const status: SyllabusStatus = progress?.status ?? 'not_started';
            const confidence = progress?.confidence ?? 3;
            const isSaving = savingId === topic.id;
            const bankCount = bankCountsBySubject[topic.subjectId] ?? 0;
            const drillTarget = getSyllabusDrillTarget(topic.id);

            return (
              <div
                key={topic.id}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#E2E8E3]/85 dark:hover:bg-[#112733]/70 transition-colors"
              >
                <div className="max-w-2xl min-w-0">
                  <div className="text-xs text-slate-600 dark:text-[#8899A0] mb-1">
                    <span className="dark:text-[#00ED64] font-medium">{sub.nameEn}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{topic.weightHint}</span>
                    {bankCount > 0 && (
                      <>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{bankCount} subject MCQs</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-[#E8EDEB]">{topic.title}</h3>
                  <p className="text-sm text-slate-700 dark:text-[#B8C7CC] mt-1 leading-relaxed">{topic.subtopics}</p>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 shrink-0">
                  {/* Confidence 1-5 */}
                  <div className="flex items-center justify-between sm:justify-start gap-1.5">
                    <span className="text-xs text-slate-600 dark:text-[#8899A0] mr-1">Confidence</span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          disabled={isSaving}
                          onClick={() => handleConfidenceChange(topic.id, topic.subjectId, lvl)}
                          className={`w-10 h-10 sm:w-7 sm:h-7 text-xs font-mono-tabular rounded-lg sm:rounded-md border transition-colors cursor-pointer ${
                            confidence >= lvl
                              ? 'bg-emerald-800 border-emerald-800 text-white dark:bg-[#00ED64] dark:border-[#00ED64] dark:text-[#001E2B] font-semibold'
                              : 'bg-[#EFF3EE] dark:bg-[#112733] border-slate-300 dark:border-[#244252] text-slate-700 dark:text-[#8899A0] hover:border-slate-400 dark:hover:border-[#00ED64]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto min-w-0">
                    {/* Status Dropdown */}
                    <select
                      value={status}
                      disabled={isSaving}
                      onChange={(e) =>
                        handleStatusChange(
                          topic.id,
                          topic.subjectId,
                          e.target.value as SyllabusStatus
                        )
                      }
                      aria-label={`Status for ${topic.title}`}
                      className={`flex-1 sm:flex-initial min-w-0 max-w-full min-h-[42px] sm:min-h-0 px-3 py-2 text-xs font-medium rounded-lg border focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] cursor-pointer ${
                        status === 'mastered'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#00ED64]'
                          : status === 'revised'
                          ? 'bg-sky-50 border-sky-300 text-sky-950 dark:bg-[#0A273B] dark:border-[#38BDF8]/60 dark:text-[#38BDF8]'
                          : status === 'in_progress'
                          ? 'bg-amber-50 border-amber-300 text-amber-950 dark:bg-[#29200A] dark:border-[#FFC010]/60 dark:text-[#FFC010]'
                          : 'bg-[#EFF3EE] border-slate-300 text-slate-800 dark:bg-[#112733] dark:border-[#244252] dark:text-[#B8C7CC]'
                      }`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    {onOpenInfographic &&
                      STUDY_INFOGRAPHICS.some((info) => info.syllabusTopicIds.includes(topic.id)) && (
                        <button
                          type="button"
                          onClick={onOpenInfographic}
                          className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-[#EFF3EE] dark:bg-[#112733] border border-slate-300 dark:border-[#244252] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Infographic</span>
                        </button>
                      )}

                    {onOpenTopicChapter && drillTarget.topicModuleId && (
                      <button
                        type="button"
                        onClick={() => onOpenTopicChapter(drillTarget.topicModuleId!)}
                        className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-[#EFF3EE] dark:bg-[#112733] border border-slate-300 dark:border-[#244252] hover:bg-[#E2E8E3] dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <BookMarked className="w-3.5 h-3.5 text-sky-600 dark:text-[#38BDF8]" aria-hidden="true" />
                        <span>Chapters</span>
                      </button>
                    )}

                    {(onPracticeTopic || onPracticeSubject) && (
                      <button
                        type="button"
                        onClick={() => {
                          if (onPracticeTopic && drillTarget.practiceQuery) {
                            onPracticeTopic(topic.subjectId, drillTarget.practiceQuery);
                          } else if (onPracticeSubject) {
                            onPracticeSubject(topic.subjectId);
                          }
                        }}
                        className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-emerald-800 dark:text-[#00ED64] bg-[#EFF3EE] dark:bg-[#023430] border border-slate-300 dark:border-[#00684A] hover:bg-emerald-50 dark:hover:bg-[#034640] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Practice</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
