'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { BCS_SUBJECTS, BCS_SYLLABUS_TOPICS, SUBJECT_MAP } from '@/src/data/bcsData';
import { saveSyllabusProgress } from '@/src/lib/bcsStore';
import { useAuth } from '@/src/contexts/AuthContext';
import type { SubjectId, SyllabusProgressRecord, SyllabusStatus } from '@/src/types/bcs';

interface SyllabusViewProps {
  syllabusProgress: Record<string, SyllabusProgressRecord>;
  initialSubject?: SubjectId | 'all';
}

const STATUS_OPTIONS: { value: SyllabusStatus; label: string }[] = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'revised', label: 'Revised' },
  { value: 'mastered', label: 'Mastered' },
];

export function SyllabusView({
  syllabusProgress,
  initialSubject = 'all',
}: SyllabusViewProps) {
  const { user } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>(initialSubject);
  const [statusFilter, setStatusFilter] = useState<SyllabusStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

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
    try {
      await saveSyllabusProgress(user.uid, topicId, subjectId, nextStatus, currentConfidence);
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
    try {
      await saveSyllabusProgress(user.uid, topicId, subjectId, currentStatus, nextConfidence);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            BCS Preliminary Syllabus Tracker
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Update mastery stages and confidence levels across every PSC syllabus unit.
          </p>
        </div>
        <div className="text-xs font-mono-tabular text-slate-500">
          Showing {filteredTopics.length} of {BCS_SYLLABUS_TOPICS.length} topics
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value as SubjectId | 'all')}
            aria-label="Filter by subject"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
          >
            <option value="all">All 10 Subjects (200 Marks)</option>
            {BCS_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameBn} ({s.marks})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All
            </button>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === opt.value
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topic or keyword..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />
        </div>
      </div>

      {/* Topic List */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {filteredTopics.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No syllabus topics match your current filter. Try clearing the search or status filter.
          </div>
        ) : (
          filteredTopics.map((topic) => {
            const sub = SUBJECT_MAP[topic.subjectId];
            const progress = syllabusProgress[topic.id];
            const status: SyllabusStatus = progress?.status ?? 'not_started';
            const confidence = progress?.confidence ?? 3;
            const isSaving = savingId === topic.id;

            return (
              <div
                key={topic.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="max-w-2xl">
                  <div className="text-xs text-slate-500 mb-1">
                    <span>{sub.nameEn}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{topic.weightHint}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{topic.title}</h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">{topic.subtopics}</p>
                </div>

                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  {/* Confidence 1-5 */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500 mr-1">Confidence</span>
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleConfidenceChange(topic.id, topic.subjectId, lvl)}
                        className={`w-7 h-7 text-xs font-mono-tabular rounded-md border transition-colors cursor-pointer ${
                          confidence >= lvl
                            ? 'bg-emerald-800 border-emerald-800 text-white'
                            : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>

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
                    className={`px-3 py-2 text-xs font-medium rounded-lg border focus:outline-none focus:ring-2 focus:ring-emerald-700 cursor-pointer ${
                      status === 'mastered'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : status === 'revised'
                        ? 'bg-sky-50 border-sky-200 text-sky-900'
                        : status === 'in_progress'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
