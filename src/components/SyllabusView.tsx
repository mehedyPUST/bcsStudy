'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BookMarked, BookOpen, CheckSquare, Search, Timer } from 'lucide-react';
import {
  EmptyState,
  PageHeader,
  StatusBanner,
  UI_BTN_SECONDARY_CLS,
  UI_SELECT_CLS,
} from '@/src/components/ui/WorkspacePrimitives';
import { BCS_SUBJECTS, BCS_SYLLABUS_TOPICS, SUBJECT_MAP } from '@/src/data/bcsData';
import { STUDY_INFOGRAPHICS } from '@/src/data/studyInfographics';
import { saveSyllabusProgress } from '@/src/lib/bcsStore';
import { getSyllabusDrillTarget } from '@/src/lib/examBlueprints';
import { isRecentAffairsQuestion } from '@/src/lib/questionClassification';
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
      if (isRecentAffairsQuestion(q)) return;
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
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        className="hidden lg:flex"
        title="BCS Preliminary Syllabus Tracker"
        subtitle="Track topic status, confidence levels, and subject-level drills across all 10 BCS subjects."
        actions={
          <span className="text-xs font-mono-tabular text-[var(--ink-muted)]">
            Showing {filteredTopics.length} of {BCS_SYLLABUS_TOPICS.length} topics
          </span>
        }
      />

      <div className="lg:hidden flex items-center justify-between gap-2 text-xs font-mono-tabular text-[var(--ink-muted)]">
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
            className="text-[var(--accent-ink)] font-semibold underline cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {syllabusError ? <StatusBanner tone="danger" message={syllabusError} /> : null}

      {/* 10-Subject Quick Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {subjectSummary.map(({ sub, total, done, pct, accPct }) => {
          const active = selectedSubject === sub.id;
          return (
            <button
              key={sub.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                const next = selectedSubject === sub.id ? 'all' : sub.id;
                setSelectedSubject(next);
                emitSyllabusUrlSync({ subject: next });
              }}
              className={`p-3 text-left rounded-2xl border shadow-[var(--shadow-card)] transition-all cursor-pointer ${
                active
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-ink)] shadow-2xs'
                  : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-soft)] hover:shadow-[var(--shadow-elevated)]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className={`font-semibold ${active ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-primary)]'}`}>
                  {sub.shortCode}
                </span>
                <span className={`font-mono-tabular ${active ? 'text-[var(--ink-secondary)]' : 'text-[var(--ink-muted)]'}`}>
                  {sub.marks}m
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between font-mono-tabular text-xs">
                <span className="font-semibold text-[var(--accent-ink)]">
                  {pct}%
                </span>
                <span className={active ? 'text-[var(--ink-secondary)]' : 'text-[var(--ink-muted)]'}>
                  {done}/{total}{accPct !== null ? ` · ${accPct}% acc` : ''}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full overflow-hidden bg-[var(--bg-canvas)]">
                <div
                  className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Subject Quick Exam Launch */}
      {selectedSubject !== 'all' && onStartSubjectMock && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[var(--ink-secondary)]">
            <span className="font-semibold text-[var(--ink-primary)]">
              {SUBJECT_MAP[selectedSubject]?.nameBn}
            </span>
            <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {(bankCountsBySubject[selectedSubject] ?? 0).toLocaleString()} MCQs in bank
            </span>
          </div>
          <button
            type="button"
            onClick={() => onStartSubjectMock(selectedSubject)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--accent-on-primary)] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Timer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Timed {SUBJECT_MAP[selectedSubject]?.shortCode} Mock Test</span>
          </button>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-2 min-w-0">
          <select
            value={selectedSubject}
            onChange={(e) => {
              const next = e.target.value as SubjectId | 'all';
              setSelectedSubject(next);
              emitSyllabusUrlSync({ subject: next });
            }}
            aria-label="Filter by subject"
            className={`w-full sm:w-auto max-w-full min-w-0 ${UI_SELECT_CLS}`}
          >
            <option value="all">All 10 Subjects (200 Marks)</option>
            {BCS_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameBn} ({s.marks})
              </option>
            ))}
          </select>

          <div className="bcs-slide-bar w-full sm:w-auto gap-1 p-1 bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl">
            <button
              type="button"
              aria-pressed={statusFilter === 'all'}
              onClick={() => {
                setStatusFilter('all');
                emitSyllabusUrlSync({ status: 'all' });
              }}
              className={`min-h-[38px] sm:min-h-[32px] px-3 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-[var(--bg-surface-elevated)] border border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold shadow-2xs'
                  : 'border border-transparent font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              All
            </button>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={statusFilter === opt.value}
                onClick={() => {
                  setStatusFilter(opt.value);
                  emitSyllabusUrlSync({ status: opt.value });
                }}
                className={`min-h-[38px] sm:min-h-[32px] px-3 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === opt.value
                    ? 'bg-[var(--bg-surface-elevated)] border border-[var(--accent-border)] text-[var(--accent-ink)] font-semibold shadow-2xs'
                    : 'border border-transparent font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full lg:w-64 min-w-0">
          <Search
            className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search syllabus topics"
            value={searchQuery}
            onChange={(e) => {
              const next = e.target.value;
              setSearchQuery(next);
              emitSyllabusUrlSync({ query: next }, { replace: true });
            }}
            placeholder="Search topic or keyword..."
            className="w-full min-h-[42px] sm:h-10 pl-9 pr-3 text-sm border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 focus:border-[var(--accent-primary)]"
          />
        </div>
      </div>

      {/* Contextual Visual Infographic Link for Bangladesh Affairs */}
      {onOpenInfographic && (selectedSubject === 'all' || selectedSubject === 'bangladesh') && (
        <div className="border bcs-card-sky rounded-2xl shadow-[var(--shadow-card)] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-[var(--ink-muted)]">
              <span>বাংলাদেশ বিষয়াবলি</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Study Infographic</span>
            </div>
            <p className="text-sm font-semibold text-[var(--ink-primary)] mt-0.5 truncate">
              {STUDY_INFOGRAPHICS[0].titleBn}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenInfographic}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] bg-[var(--accent-soft)] border border-[var(--accent-border)] hover:opacity-90 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open Infographic &amp; 8 MCQs</span>
          </button>
        </div>
      )}

      {/* Topic List */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] divide-y divide-[var(--border-hairline)] overflow-hidden">
        {filteredTopics.length === 0 ? (
          <EmptyState
            className="border-0 rounded-none"
            icon={<CheckSquare className="w-5 h-5" aria-hidden="true" />}
            title="No syllabus topics match"
            description="No syllabus units match your current subject, status, or keyword filters."
            action={
              <button
                type="button"
                onClick={() => {
                  setSelectedSubject('all');
                  setStatusFilter('all');
                  setSearchQuery('');
                  emitSyllabusUrlSync({ subject: 'all', status: 'all', query: '' });
                }}
                className={UI_BTN_SECONDARY_CLS}
              >
                Clear All Filters
              </button>
            }
          />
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
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--bg-surface-soft)]/70 transition-colors"
              >
                <div className="max-w-2xl min-w-0">
                  <div className="text-xs text-[var(--ink-muted)] mb-1">
                    <span className="text-[var(--accent-ink)] font-medium">{sub.nameEn}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{topic.weightHint}</span>
                    {bankCount > 0 && (
                      <>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{bankCount} subject MCQs</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-[var(--ink-primary)]">{topic.title}</h3>
                  <p className="text-sm text-[var(--ink-secondary)] mt-1 leading-relaxed">{topic.subtopics}</p>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 shrink-0">
                  {/* Confidence 1-5 */}
                  <div className="flex items-center justify-between sm:justify-start gap-1.5">
                    <span className="text-xs text-[var(--ink-muted)] mr-1">Confidence</span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          disabled={isSaving}
                          aria-label={`Set confidence to ${lvl} of 5 for ${topic.title}`}
                          aria-pressed={confidence === lvl}
                          onClick={() => handleConfidenceChange(topic.id, topic.subjectId, lvl)}
                          className={`w-10 h-10 sm:w-7 sm:h-7 text-xs font-mono-tabular rounded-lg sm:rounded-md border transition-colors cursor-pointer ${
                            confidence >= lvl
                              ? 'bg-[var(--accent-primary)] border-[var(--accent-border)] text-[var(--accent-on-primary)] font-semibold'
                              : 'bg-[var(--bg-surface-soft)] border-[var(--border-strong)] text-[var(--ink-secondary)] hover:border-[var(--accent-border)]'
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
                      className={`flex-1 sm:flex-initial min-w-0 max-w-full min-h-[42px] sm:min-h-[34px] px-3 py-1.5 text-xs font-semibold rounded-xl border focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35 cursor-pointer ${
                        status === 'mastered'
                          ? 'bg-[var(--success-bg)] border-[var(--success-border)]/65 text-[var(--success-ink)]'
                          : status === 'revised'
                          ? 'bg-[var(--info-bg)] border-[var(--info-border)]/65 text-[var(--info-ink)]'
                          : status === 'in_progress'
                          ? 'bg-[var(--warning-bg)] border-[var(--warning-border)]/65 text-[var(--warning-ink)]'
                          : 'bg-[var(--bg-surface-elevated)] border-[var(--border-strong)] text-[var(--ink-primary)]'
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
                          className="min-h-[42px] sm:min-h-[34px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:border-[var(--border-strong)] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Infographic</span>
                        </button>
                      )}

                    {onOpenTopicChapter && drillTarget.topicModuleId && (
                      <button
                        type="button"
                        onClick={() => onOpenTopicChapter(drillTarget.topicModuleId!)}
                        className="min-h-[42px] sm:min-h-[34px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] hover:bg-[var(--bg-surface-soft)] hover:border-[var(--border-strong)] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <BookMarked className="w-3.5 h-3.5 text-[var(--info-ink)]" aria-hidden="true" />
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
                        className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-[var(--accent-ink)] bg-[var(--accent-soft)] border border-[var(--accent-border)] hover:opacity-90 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Practice</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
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
