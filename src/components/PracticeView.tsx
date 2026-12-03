'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  XCircle,
} from 'lucide-react';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import {
  createCustomQuestion,
  deleteCustomQuestion,
  recordQuestionAttempt,
  toggleQuestionBookmark,
} from '@/src/lib/bcsStore';
import { useAuth } from '@/src/contexts/AuthContext';
import type {
  BcsBatchGroup,
  McqQuestion,
  QuestionProgressRecord,
  SubjectId,
} from '@/src/types/bcs';

interface PracticeViewProps {
  allQuestions: McqQuestion[];
  questionProgress: Record<string, QuestionProgressRecord>;
  initialSubject?: SubjectId | 'all';
  initialMode?: 'all' | 'bookmarked' | 'mistakes' | 'custom';
}

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

export function PracticeView({
  allQuestions,
  questionProgress,
  initialSubject = 'all',
  initialMode = 'all',
}: PracticeViewProps) {
  const { user } = useAuth();
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [batchFilter, setBatchFilter] = useState<'all' | BcsBatchGroup>('all');
  const [bankFilter, setBankFilter] = useState<'all' | 'bookmarked' | 'mistakes' | 'custom'>(
    initialMode
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [savingAttempt, setSavingAttempt] = useState(false);

  // Add Custom Question Modal state
  const [showAddForm, setShowAddForm] = useState(false);
  const [cSubject, setCSubject] = useState<SubjectId>('bangla');
  const [cQuestion, setCQuestion] = useState('');
  const [cOpt0, setCOpt0] = useState('');
  const [cOpt1, setCOpt1] = useState('');
  const [cOpt2, setCOpt2] = useState('');
  const [cOpt3, setCOpt3] = useState('');
  const [cCorrect, setCCorrect] = useState(0);
  const [cExplanation, setCExplanation] = useState('');
  const [cSource, setCSource] = useState('Personal Digest Note');
  const [formBusy, setFormBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setSubjectFilter(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    setBankFilter(initialMode);
  }, [initialMode]);

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (batchFilter !== 'all' && q.batchGroup !== batchFilter) return false;
      const prog = questionProgress[q.id];
      if (bankFilter === 'bookmarked' && !prog?.bookmarked) return false;
      if (bankFilter === 'mistakes' && !prog?.lastWrong) return false;
      if (bankFilter === 'custom' && !q.isCustom) return false;
      return true;
    });
  }, [allQuestions, subjectFilter, batchFilter, bankFilter, questionProgress]);

  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
  }, [subjectFilter, batchFilter, bankFilter]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));
  const activeQuestion = filteredQuestions[safeIndex];
  const activeProgress = activeQuestion ? questionProgress[activeQuestion.id] : undefined;

  const handleSelectOption = async (optionIdx: number) => {
    if (!user || !activeQuestion || selectedOption !== null || savingAttempt) return;
    setSelectedOption(optionIdx);
    setSavingAttempt(true);
    try {
      await recordQuestionAttempt(
        user.uid,
        activeQuestion.id,
        activeQuestion.subjectId,
        optionIdx === activeQuestion.correctIndex,
        activeProgress
      );
    } finally {
      setSavingAttempt(false);
    }
  };

  const handleBookmark = async () => {
    if (!user || !activeQuestion) return;
    await toggleQuestionBookmark(
      user.uid,
      activeQuestion.id,
      activeQuestion.subjectId,
      !(activeProgress?.bookmarked ?? false),
      activeProgress
    );
  };

  const handleNext = () => {
    if (safeIndex < filteredQuestions.length - 1) {
      setCurrentIndex(safeIndex + 1);
      setSelectedOption(null);
    }
  };

  const handlePrev = () => {
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
      setSelectedOption(null);
    }
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormBusy(true);
    setFormError(null);
    try {
      await createCustomQuestion(user.uid, {
        subjectId: cSubject,
        question: cQuestion,
        options: [cOpt0, cOpt1, cOpt2, cOpt3],
        correctIndex: cCorrect,
        explanation: cExplanation,
        source: cSource,
      });
      setCQuestion('');
      setCOpt0('');
      setCOpt1('');
      setCOpt2('');
      setCOpt3('');
      setCExplanation('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save custom MCQ.');
    } finally {
      setFormBusy(false);
    }
  };

  const handleDeleteCustom = async (questionId: string) => {
    if (!user) return;
    await deleteCustomQuestion(user.uid, questionId);
    setSelectedOption(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            BCS MCQ Practice Bank
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Practice subject-wise questions, review mistakes, or save your own MCQs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Close Form' : 'Add Custom MCQ'}
        </button>
      </div>

      {/* Add Custom MCQ Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateQuestion}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h3 className="text-base font-semibold text-slate-900">
            Save Personal MCQ to Your Bank
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Subject</span>
              <select
                value={cSubject}
                onChange={(e) => setCSubject(e.target.value as SubjectId)}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.nameEn})
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600">Source Reference</span>
              <input
                type="text"
                value={cSource}
                onChange={(e) => setCSource(e.target.value)}
                placeholder="e.g. 44th BCS / MP3 Digest"
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-600">Question Text</span>
            <textarea
              required
              rows={2}
              value={cQuestion}
              onChange={(e) => setCQuestion(e.target.value)}
              placeholder="Write the MCQ question in Bangla or English..."
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { val: cOpt0, set: setCOpt0, label: 'Option ক (A)' },
              { val: cOpt1, set: setCOpt1, label: 'Option খ (B)' },
              { val: cOpt2, set: setCOpt2, label: 'Option গ (C)' },
              { val: cOpt3, set: setCOpt3, label: 'Option ঘ (D)' },
            ].map((opt, idx) => (
              <label key={opt.label} className="block">
                <span className="text-xs font-medium text-slate-600">{opt.label}</span>
                <input
                  type="text"
                  required
                  value={opt.val}
                  onChange={(e) => opt.set(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <span className="sr-only">Index {idx}</span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">Correct Answer</span>
              <select
                value={cCorrect}
                onChange={(e) => setCCorrect(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value={0}>Option ক (A)</option>
                <option value={1}>Option খ (B)</option>
                <option value={2}>Option গ (C)</option>
                <option value={3}>Option ঘ (D)</option>
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-slate-600">
                Explanation / Short Note
              </span>
              <input
                type="text"
                value={cExplanation}
                onChange={(e) => setCExplanation(e.target.value)}
                placeholder="Key fact or mnemonic to remember..."
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </label>
          </div>

          {formError && <p className="text-xs text-rose-700">{formError}</p>}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formBusy}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
            >
              {formBusy ? 'Saving...' : 'Save Question'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as SubjectId | 'all')}
            aria-label="Filter questions by subject"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
          >
            <option value="all">All Subjects</option>
            {BCS_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameBn} ({s.marks})
              </option>
            ))}
          </select>

          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value as 'all' | BcsBatchGroup)}
            aria-label="Filter questions by BCS cycle"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
          >
            <option value="all">All Cycles (10th–50th BCS)</option>
            <option value="45th-50th">45th–50th BCS (Latest & Updated)</option>
            <option value="35th-44th">35th–44th BCS (New Syllabus)</option>
            <option value="10th-34th">10th–34th BCS (Classic Archive)</option>
          </select>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All Questions' },
                { id: 'bookmarked', label: 'Bookmarked' },
                { id: 'mistakes', label: 'Mistakes' },
                { id: 'custom', label: 'My Bank' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBankFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  bankFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs font-mono-tabular text-slate-500">
          {filteredQuestions.length > 0
            ? `Question ${safeIndex + 1} of ${filteredQuestions.length}`
            : '0 questions'}
        </div>
      </div>

      {/* Question Card */}
      {!activeQuestion ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            No questions found in this filter
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Switch to All Questions or add your own custom MCQ above.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          {/* Unboxed Metadata Line */}
          <div className="flex items-start justify-between gap-4">
            <div className="text-xs text-slate-500">
              <span>{SUBJECT_MAP[activeQuestion.subjectId]?.nameBn}</span>
              {activeQuestion.bcsBatch && (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700">{activeQuestion.bcsBatch}</span>
                </>
              )}
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{activeQuestion.source}</span>
              {activeProgress && activeProgress.attempts > 0 && (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {activeProgress.correctCount}/{activeProgress.attempts} right
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleBookmark}
                aria-label="Bookmark question"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  activeProgress?.bookmarked
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {activeProgress?.bookmarked ? 'Saved' : 'Save'}
              </button>
              {activeQuestion.isCustom && (
                <button
                  type="button"
                  onClick={() => handleDeleteCustom(activeQuestion.id)}
                  aria-label="Delete custom question"
                  className="p-1.5 text-slate-400 hover:text-rose-600 border border-slate-200 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Prompt */}
          <h3 className="text-lg font-semibold text-slate-900 leading-relaxed">
            {activeQuestion.question}
          </h3>

          {/* Options */}
          <div className="grid grid-cols-1 gap-3">
            {activeQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = activeQuestion.correctIndex === idx;
              const revealed = selectedOption !== null;

              let styleClass =
                'bg-white border-slate-200 text-slate-800 hover:border-emerald-600 hover:bg-emerald-50/40';
              if (revealed) {
                if (isCorrect) {
                  styleClass = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                } else if (isSelected && !isCorrect) {
                  styleClass = 'bg-rose-50 border-rose-500 text-rose-950';
                } else {
                  styleClass = 'bg-slate-50 border-slate-200 text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full px-4 py-3.5 text-left text-sm border rounded-lg transition-colors flex items-center justify-between gap-4 cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                      ({OPTION_LABELS[idx]})
                    </span>
                    <span className="leading-relaxed">{opt}</span>
                  </div>
                  {revealed && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Correct (+1)
                    </span>
                  )}
                  {revealed && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0">
                      <XCircle className="w-4 h-4" />
                      Wrong (-0.50)
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {selectedOption !== null && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
              <div>
                <div className="text-xs font-semibold text-slate-700 mb-1">
                  Explanation & Context
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeQuestion.explanation || 'No explanation provided for this custom question.'}
                </p>
              </div>
              {activeQuestion.updatedNote && (
                <div className="pt-2.5 border-t border-slate-200">
                  <div className="text-xs font-semibold text-emerald-800 mb-0.5">
                    Updated Answer Note
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {activeQuestion.updatedNote}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrev}
              disabled={safeIndex === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={safeIndex >= filteredQuestions.length - 1}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            >
              Next Question
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
