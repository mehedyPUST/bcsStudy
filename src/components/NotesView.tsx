'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FilePlus2,
  Pin,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AnswerFreshnessPanel } from '@/src/components/AnswerFreshnessPanel';
import {
  McqEditorModal,
  type McqEditorSavePayload,
} from '@/src/components/McqEditorModal';
import { McqTrashConfirmModal } from '@/src/components/McqTrashConfirmModal';
import { RichTextWithLinks } from '@/src/components/RichTextWithLinks';
import {
  OPTION_LABELS,
  ShonarBanglaText,
} from '@/src/components/ShonarBanglaText';
import { StudyInfographicPanel } from '@/src/components/StudyInfographicPanel';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import { STUDY_INFOGRAPHICS } from '@/src/data/studyInfographics';
import {
  deleteStudyNote,
  mergeVerificationIntoExplanation,
  mergeVerificationResult,
  moveQuestionToTrash,
  saveBankQuestion,
  saveStudyNote,
  toggleStudyNotePin,
} from '@/src/lib/bcsStore';
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
import type { NotesRouteState } from '@/src/lib/workspaceRoutes';
import type {
  AnswerVerificationResult,
  AppView,
  McqQuestion,
  QuestionProgressRecord,
  StudyNoteRecord,
  SubjectId,
  VerificationMode,
} from '@/src/types/bcs';

interface NotesViewProps {
  notes: StudyNoteRecord[];
  allQuestions: McqQuestion[];
  questionProgress: Record<string, QuestionProgressRecord>;
  questionOverrides?: Record<string, McqQuestion>;
  initialTab?: 'notes' | 'mistakes' | 'infographics';
  initialSubject?: SubjectId | 'all';
  initialQuery?: string;
  initialInfographicId?: string | null;
  onUrlSync?: (next: NotesRouteState, options?: { replace?: boolean }) => void;
  onNavigatePractice: (view: AppView, subjectFilter?: SubjectId | 'all', mode?: 'mistakes') => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
}

export function NotesView({
  notes,
  allQuestions,
  questionProgress,
  questionOverrides = {},
  initialTab = 'notes',
  initialSubject = 'all',
  initialQuery = '',
  initialInfographicId = null,
  onUrlSync,
  onNavigatePractice,
  onLaunchPracticeSet,
}: NotesViewProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'notes' | 'mistakes' | 'infographics'>(initialTab);
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubject);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [focusedInfographicId, setFocusedInfographicId] = useState<string | null>(
    initialInfographicId
  );
  const [savedFromMistake, setSavedFromMistake] = useState<Record<string, boolean>>({});
  const [savingMistakeId, setSavingMistakeId] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  // Mistake Vault explanation toggle, verification, edit, and delete state
  const [mistakeHiddenExplanations, setMistakeHiddenExplanations] = useState<
    Record<string, boolean>
  >({});
  const [verifyResults, setVerifyResults] = useState<Record<string, AnswerVerificationResult>>({});
  const [verifyLoading, setVerifyLoading] = useState<Record<string, VerificationMode | undefined>>(
    {}
  );
  const [verifyLastMode, setVerifyLastMode] = useState<Record<string, VerificationMode>>({});
  const [verifyErrors, setVerifyErrors] = useState<Record<string, string | null>>({});
  const [applyingVerifyId, setApplyingVerifyId] = useState<string | null>(null);
  const [appliedVerifyIds, setAppliedVerifyIds] = useState<Record<string, boolean>>({});
  const [addingExplanationId, setAddingExplanationId] = useState<string | null>(null);
  const [addedExplanationIds, setAddedExplanationIds] = useState<Record<string, boolean>>({});
  const [editingMistake, setEditingMistake] = useState<McqQuestion | null>(null);
  const [editMistakeBusy, setEditMistakeBusy] = useState(false);
  const [editMistakeError, setEditMistakeError] = useState<string | null>(null);
  const [deletingMistake, setDeletingMistake] = useState<McqQuestion | null>(null);
  const [deleteMistakeBusy, setDeleteMistakeBusy] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setSubjectFilter(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setFocusedInfographicId(initialInfographicId);
  }, [initialInfographicId]);

  const emitNotesUrlSync = (
    partial: Partial<NotesRouteState>,
    options?: { replace?: boolean }
  ) => {
    if (!onUrlSync) return;
    const nextTab = partial.tab ?? activeTab;
    onUrlSync(
      {
        tab: nextTab,
        subject: partial.subject ?? subjectFilter,
        query: partial.query ?? searchQuery,
        infographicId:
          nextTab === 'infographics'
            ? partial.infographicId !== undefined
              ? partial.infographicId
              : focusedInfographicId
            : null,
      },
      options
    );
  };

  // Note Editor Modal state
  const [editingNoteId, setEditingNoteId] = useState<string | undefined>(undefined);
  const [showEditor, setShowEditor] = useState(false);
  const [noteSubject, setNoteSubject] = useState<SubjectId>('bangla');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [notePinned, setNotePinned] = useState(false);
  const [saving, setSaving] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  useEffect(() => {
    if (!actionFeedback) return;
    const timer = window.setTimeout(() => setActionFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionFeedback]);

  useEffect(() => {
    if (!showEditor) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        setShowEditor(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showEditor, saving]);

  const openNewNote = () => {
    setEditingNoteId(undefined);
    setNoteSubject(subjectFilter === 'all' ? 'bangla' : subjectFilter);
    setNoteTitle('');
    setNoteContent('');
    setNotePinned(false);
    setNoteError(null);
    setShowEditor(true);
  };

  const openEditNote = (note: StudyNoteRecord) => {
    setEditingNoteId(note.id);
    setNoteSubject(note.subjectId);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setNotePinned(note.pinned);
    setNoteError(null);
    setShowEditor(true);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || saving) return;
    setSaving(true);
    setNoteError(null);
    const wasEdit = Boolean(editingNoteId);
    try {
      await saveStudyNote(user.uid, {
        id: editingNoteId,
        subjectId: noteSubject,
        title: noteTitle,
        content: noteContent,
        pinned: notePinned,
      });
      setShowEditor(false);
      setEditingNoteId(undefined);
      setActiveTab('notes');
      setActionFeedback({
        kind: 'success',
        text: wasEdit ? 'Revision note updated.' : 'New revision note saved.',
      });
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not save study note.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (note: StudyNoteRecord) => {
    if (!user || actionBusyId) return;
    setActionBusyId(note.id);
    try {
      await toggleStudyNotePin(user.uid, note.id, !note.pinned, note);
      setActionFeedback({
        kind: 'success',
        text: !note.pinned ? 'Pinned note to top.' : 'Unpinned note.',
      });
    } catch (err) {
      setActionFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not update pin state.',
      });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDeleteNote = async (note: StudyNoteRecord) => {
    if (!user || actionBusyId) return;
    setActionBusyId(note.id);
    try {
      await deleteStudyNote(user.uid, note.id);
      setActionFeedback({
        kind: 'success',
        text: 'Revision note deleted.',
      });
    } catch (err) {
      setActionFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not delete note.',
      });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleSaveMistakeAsNote = async (q: McqQuestion) => {
    if (!user || savedFromMistake[q.id] || savingMistakeId === q.id) return;
    setSavingMistakeId(q.id);
    try {
      const label = OPTION_LABELS[q.correctIndex] ?? 'A';
      const content = [
        `Question (${q.bcsBatch ?? q.source}): ${q.question}`,
        `Correct Answer: (${label}) ${q.options[q.correctIndex]}`,
        q.explanation ? `Explanation: ${q.explanation}` : '',
        q.updatedNote ? `Updated Note: ${q.updatedNote}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      await saveStudyNote(user.uid, {
        subjectId: q.subjectId,
        title: q.question.slice(0, 90),
        content,
        pinned: false,
      });
      setSavedFromMistake((prev) => ({ ...prev, [q.id]: true }));
      setActionFeedback({
        kind: 'success',
        text: 'Saved mistake question & explanation to Personal Notes.',
      });
    } catch (err) {
      setActionFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not save mistake as note.',
      });
    } finally {
      setSavingMistakeId(null);
    }
  };

  const handleCheckLatest = async (q: McqQuestion, mode: VerificationMode = 'verify') => {
    if (!user || verifyLoading[q.id]) return;
    setVerifyLoading((prev) => ({ ...prev, [q.id]: mode }));
    setVerifyLastMode((prev) => ({ ...prev, [q.id]: mode }));
    setVerifyErrors((prev) => ({ ...prev, [q.id]: null }));
    if (mode !== 'short_note') {
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: false }));
    }
    setAddedExplanationIds((prev) => ({ ...prev, [q.id]: false }));
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/groq/verify-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode,
          question: q.question,
          options: q.options,
          currentCorrectIndex: q.correctIndex,
          explanation: q.explanation,
          bcsBatch: q.bcsBatch,
          source: q.source,
          updatedNote: q.updatedNote,
          subjectId: q.subjectId,
        }),
      });
      const data = (await res.json()) as AnswerVerificationResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Verification failed (HTTP ${res.status}).`);
      }
      setVerifyResults((prev) => ({
        ...prev,
        [q.id]: mergeVerificationResult(prev[q.id], data),
      }));
    } catch (err) {
      setVerifyErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'Could not verify answer.',
      }));
    } finally {
      setVerifyLoading((prev) => ({ ...prev, [q.id]: undefined }));
    }
  };

  const handleApplyVerification = async (q: McqQuestion) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict) return;
    setApplyingVerifyId(q.id);
    try {
      const updatedNote = `[সর্বশেষ যাচাইকৃত ${getDhakaDateKey()}] ${verdict.latestFacts}`;
      await saveBankQuestion(user.uid, {
        id: q.id,
        subjectId: q.subjectId,
        bcsBatch: (q.bcsBatch || 'BCS Archive').slice(0, 80),
        batchGroup: q.batchGroup ?? 'custom',
        question: q.question,
        options: q.options,
        correctIndex: verdict.suggestedCorrectIndex,
        explanation: q.explanation,
        source: q.source || 'Question Bank',
        updatedNote,
        isCustom: q.isCustom ?? false,
        existsInDb: Boolean(q.inDatabase),
      });
      setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: true }));
      setActionFeedback({
        kind: 'success',
        text: 'Updated answer & latest note saved to Question Bank.',
      });
    } catch (err) {
      setActionFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not save verified update.',
      });
    } finally {
      setApplyingVerifyId(null);
    }
  };

  const handleAddVerificationToExplanation = async (q: McqQuestion) => {
    const verdict = verifyResults[q.id];
    if (!user || !verdict) return;
    setAddingExplanationId(q.id);
    try {
      const mergedExplanation = mergeVerificationIntoExplanation(
        q.explanation,
        verdict,
        getDhakaDateKey()
      );
      await saveBankQuestion(user.uid, {
        id: q.id,
        subjectId: q.subjectId,
        bcsBatch: (q.bcsBatch || 'BCS Archive').slice(0, 80),
        batchGroup: q.batchGroup ?? 'custom',
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: mergedExplanation,
        source: q.source || 'Question Bank',
        updatedNote: q.updatedNote ?? '',
        isCustom: q.isCustom ?? false,
        existsInDb: Boolean(q.inDatabase),
      });
      setAddedExplanationIds((prev) => ({ ...prev, [q.id]: true }));
      setMistakeHiddenExplanations((prev) => ({ ...prev, [q.id]: false }));
      setActionFeedback({
        kind: 'success',
        text: 'Latest facts appended to question explanation.',
      });
    } catch (err) {
      setActionFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not append to explanation.',
      });
    } finally {
      setAddingExplanationId(null);
    }
  };

  const handleSaveMistakeEdit = async (payload: McqEditorSavePayload) => {
    if (!user || !editingMistake) return;
    setEditMistakeBusy(true);
    setEditMistakeError(null);
    try {
      await saveBankQuestion(user.uid, {
        id: editingMistake.id,
        subjectId: payload.subjectId,
        bcsBatch: payload.bcsBatch,
        batchGroup: payload.batchGroup,
        question: payload.question,
        options: payload.options,
        correctIndex: payload.correctIndex,
        explanation: payload.explanation,
        source: payload.source,
        updatedNote: payload.updatedNote,
        isCustom: editingMistake.isCustom ?? false,
        existsInDb: Boolean(editingMistake.inDatabase),
      });
      setEditingMistake(null);
      setActionFeedback({
        kind: 'success',
        text: 'Question updated and synced to your Question Bank.',
      });
    } catch (err) {
      setEditMistakeError(
        err instanceof Error ? err.message : 'Could not save question changes.'
      );
    } finally {
      setEditMistakeBusy(false);
    }
  };

  const handleConfirmDeleteMistake = async () => {
    if (!user || !deletingMistake) return;
    setDeleteMistakeBusy(true);
    try {
      await moveQuestionToTrash(
        user.uid,
        deletingMistake.id,
        deletingMistake.subjectId,
        questionProgress[deletingMistake.id]
      );
      setDeletingMistake(null);
      setActionFeedback({
        kind: 'success',
        text: 'Question moved to Trash.',
      });
    } catch (err) {
      setActionFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not move question to Trash.',
      });
    } finally {
      setDeleteMistakeBusy(false);
    }
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (subjectFilter !== 'all' && n.subjectId !== subjectFilter) return false;
        if (q) {
          const hay = `${n.title} ${n.content}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, subjectFilter, searchQuery]);

  const mistakeQuestions = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return allQuestions
      .map((q) => questionOverrides[q.id] ?? q)
      .filter((q) => {
        const prog = questionProgress[q.id];
        if (!prog?.lastWrong || prog.trashed || prog.purged) return false;
        if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
        if (needle) {
          const hay = `${q.question} ${q.explanation} ${q.updatedNote ?? ''}`.toLowerCase();
          if (!hay.includes(needle)) return false;
        }
        return true;
      });
  }, [allQuestions, questionOverrides, questionProgress, subjectFilter, searchQuery]);

  const filteredInfographics = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return STUDY_INFOGRAPHICS.filter((info) => {
      if (focusedInfographicId && info.id !== focusedInfographicId) return false;
      if (subjectFilter !== 'all' && info.subjectId !== subjectFilter) return false;
      if (needle) {
        const hay = [
          info.titleBn,
          info.titleEn,
          info.subtitleBn,
          info.summary,
          ...info.quickFacts.map((r) => `${r.label} ${r.value}`),
          ...info.examHighlights,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [focusedInfographicId, subjectFilter, searchQuery]);

  const handleExportMarkdown = () => {
    const lines: string[] = [
      '# BCS Prep Desk — Revision Notes',
      `Exported: ${new Date().toISOString().slice(0, 10)}`,
      '',
    ];
    filteredNotes.forEach((n, i) => {
      const sub = SUBJECT_MAP[n.subjectId];
      lines.push(`## ${i + 1}. ${n.title}`);
      lines.push(`Subject: ${sub?.nameBn ?? n.subjectId}${n.pinned ? ' (Pinned)' : ''}`);
      lines.push('');
      lines.push(n.content);
      lines.push('');
      lines.push('---');
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bcs-revision-notes-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
        <div className="hidden lg:block">
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-[#E8EDEB]">
            Revision Notes &amp; Mistake Vault
          </h2>
          <p className="text-sm text-slate-700 dark:text-[#B8C7CC] mt-1">
            Store concise BCS mnemonics, constitutional notes, convert mistakes into permanent notes,
            and export or print revision sheets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:self-auto">
          {filteredNotes.length > 0 && activeTab === 'notes' && (
            <>
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export .md</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={openNewNote}
            className="flex-1 sm:flex-initial min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Study Note
          </button>
        </div>
      </div>

      {/* Inline Feedback Banner */}
      {actionFeedback && (
        <div
          role={actionFeedback.kind === 'error' ? 'alert' : 'status'}
          className={`no-print px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            actionFeedback.kind === 'error'
              ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-[#2D1419] dark:border-[#FB7185]/70 dark:text-[#FFE4E6]'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#E3FCF7]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {actionFeedback.kind === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#FB7185]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 dark:text-[#00ED64]" />
            )}
            <span>{actionFeedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-[#18384A] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Tabs & Filters */}
      <div className="no-print bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="bcs-slide-bar w-full sm:w-auto gap-1 p-1 bg-slate-200/85 dark:bg-[#001E2B] border border-slate-300/70 dark:border-[#1C3442] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setActiveTab('notes');
                setFocusedInfographicId(null);
                emitNotesUrlSync({ tab: 'notes', infographicId: null });
              }}
              className={`px-3 py-2 sm:py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'notes'
                  ? 'bg-white text-slate-950 font-semibold shadow-sm dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] dark:shadow-none'
                  : 'text-slate-700 font-medium dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
              }`}
            >
              Personal Notes ({notes.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('mistakes');
                setFocusedInfographicId(null);
                emitNotesUrlSync({ tab: 'mistakes', infographicId: null });
              }}
              className={`px-3 py-2 sm:py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'mistakes'
                  ? 'bg-white text-slate-950 font-semibold shadow-sm dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] dark:shadow-none'
                  : 'text-slate-700 font-medium dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
              }`}
            >
              Mistake Vault ({mistakeQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('infographics');
                emitNotesUrlSync({ tab: 'infographics' });
              }}
              className={`px-3 py-2 sm:py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'infographics'
                  ? 'bg-white text-slate-950 font-semibold shadow-sm dark:bg-[#023430] dark:border dark:border-[#00684A] dark:text-[#00ED64] dark:shadow-none'
                  : 'text-slate-700 font-medium dark:text-[#B8C7CC] hover:text-slate-950 dark:hover:text-[#E8EDEB]'
              }`}
            >
              Study Infographics ({STUDY_INFOGRAPHICS.length})
            </button>
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => {
              const next = e.target.value as SubjectId | 'all';
              setSubjectFilter(next);
              emitNotesUrlSync({ subject: next });
            }}
            aria-label="Filter notes by subject"
            className="w-full sm:w-auto max-w-full min-w-0 px-3 py-2.5 sm:py-2 text-sm border border-slate-300 dark:border-[#244252] rounded-lg bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
          >
            <option value="all">All Subjects</option>
            {BCS_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameBn}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full lg:w-64 min-w-0">
          <Search className="w-4 h-4 text-slate-500 dark:text-[#8899A0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              const next = e.target.value;
              setSearchQuery(next);
              emitNotesUrlSync({ query: next }, { replace: true });
            }}
            placeholder={
              activeTab === 'notes'
                ? 'Search notes...'
                : activeTab === 'mistakes'
                  ? 'Search mistakes...'
                  : 'Search infographics...'
            }
            className="w-full pl-9 pr-3 py-2.5 sm:py-2 text-sm border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-500 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
          />
        </div>
      </div>

      {/* Content View */}
      {activeTab === 'infographics' ? (
        <StudyInfographicPanel
          infographics={filteredInfographics}
          focusedId={focusedInfographicId}
          questionOverrides={questionOverrides}
          questionProgress={questionProgress}
          onFocusInfographic={(id) => {
            setFocusedInfographicId(id);
            emitNotesUrlSync({ tab: 'infographics', infographicId: id });
          }}
          onLaunchPracticeSet={onLaunchPracticeSet}
        />
      ) : activeTab === 'notes' ? (
        filteredNotes.length === 0 ? (
          <div className="bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-slate-950 dark:text-[#E8EDEB]">No revision notes yet</p>
            <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-1.5 max-w-md mx-auto leading-relaxed">
              Capture high-yield Bangla literature facts, English idioms, or save tricky MCQs from
              the Question Bank.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {filteredNotes.map((note) => {
              const isBusy = actionBusyId === note.id;
              return (
                <article
                  key={note.id}
                  className="bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-4 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="text-xs text-slate-600 dark:text-[#B8C7CC] font-medium">
                        <span className="text-emerald-800 dark:text-[#00ED64] font-semibold">
                          {SUBJECT_MAP[note.subjectId]?.nameBn}
                        </span>
                        {note.pinned && (
                          <>
                            <span className="mx-2 text-slate-400 dark:text-[#8899A0]" aria-hidden="true">·</span>
                            <span className="text-emerald-900 dark:text-[#FFC010] font-semibold">Pinned</span>
                          </>
                        )}
                      </div>
                      <div className="no-print flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                          onClick={() => void handleTogglePin(note)}
                          className={`min-h-[40px] min-w-[40px] sm:min-h-[32px] sm:min-w-0 px-2.5 py-1 inline-flex items-center justify-center gap-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                            note.pinned
                              ? 'bg-emerald-100 border-emerald-400 text-emerald-950 dark:text-[#FEF3C7] dark:bg-[#29200A] dark:border-[#FFC010]'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-[#112733] dark:border-[#244252] dark:text-[#B8C7CC] dark:hover:bg-[#18384A]'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Edit note"
                          onClick={() => openEditNote(note)}
                          className="min-h-[40px] sm:min-h-[32px] px-2.5 py-1 inline-flex items-center justify-center gap-1 text-xs font-medium bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] hover:text-slate-950 dark:hover:text-[#00ED64] rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label="Delete note"
                          onClick={() => void handleDeleteNote(note)}
                          className="min-h-[40px] min-w-[40px] sm:min-h-[32px] sm:min-w-0 px-2.5 py-1 inline-flex items-center justify-center text-xs font-medium bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] text-slate-700 dark:text-[#B8C7CC] hover:text-rose-700 hover:border-rose-300 hover:bg-rose-50 dark:hover:text-[#FB7185] dark:hover:border-[#FB7185]/60 dark:hover:bg-[#2D1419] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-base font-semibold text-slate-950 dark:text-[#E8EDEB] mb-2 leading-snug">
                      <ShonarBanglaText text={note.title} />
                    </h3>
                    <p className="text-[14px] text-slate-800 dark:text-[#B8C7CC] whitespace-pre-line leading-relaxed">
                      <RichTextWithLinks text={note.content} kind="link" />
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : mistakeQuestions.length === 0 ? (
        <div className="bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-950 dark:text-[#E8EDEB]">Your Mistake Vault is clear</p>
          <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-1.5">
            Any MCQ you answer incorrectly during Practice or Model Tests will appear here for
            focused revision.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="no-print flex justify-end">
            <button
              type="button"
              onClick={() => onNavigatePractice('practice', subjectFilter, 'mistakes')}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-xl sm:rounded-lg cursor-pointer"
            >
              <span>Practice Mistake Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="bg-white dark:bg-[#0B2230] border border-slate-200 dark:border-[#1C3442] rounded-xl divide-y divide-slate-200 dark:divide-[#1C3442]">
            {mistakeQuestions.map((q) => {
              const isSavingMistake = savingMistakeId === q.id;
              const isSaved = Boolean(savedFromMistake[q.id]);
              const isExplanationOpen = !mistakeHiddenExplanations[q.id];
              return (
                <div key={q.id} className="p-4 sm:p-6 flex flex-col gap-3">
                  <div className="text-xs text-slate-600 dark:text-[#B8C7CC] font-medium">
                    <span className="text-emerald-800 dark:text-[#00ED64] font-semibold">
                      {SUBJECT_MAP[q.subjectId]?.nameBn}
                    </span>
                    {q.bcsBatch && (
                      <>
                        <span className="mx-2 text-slate-400 dark:text-[#8899A0]" aria-hidden="true">·</span>
                        <span>{q.bcsBatch}</span>
                      </>
                    )}
                    <span className="mx-2 text-slate-400 dark:text-[#8899A0]" aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {questionProgress[q.id]?.correctCount ?? 0}/
                      {questionProgress[q.id]?.attempts ?? 0} attempts right
                    </span>
                  </div>

                  <h4 className="text-base sm:text-[17px] font-semibold text-slate-950 dark:text-[#E8EDEB] leading-[1.65]">
                    <ShonarBanglaText text={q.question} />
                  </h4>

                  <div className="no-print bcs-slide-bar sm:flex-wrap sm:justify-end gap-1.5 w-full pt-2 border-t border-slate-100 dark:border-[#1C3442]/80">
                    <button
                      type="button"
                      onClick={() =>
                        setMistakeHiddenExplanations((prev) => ({
                          ...prev,
                          [q.id]: isExplanationOpen,
                        }))
                      }
                      className="min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] cursor-pointer whitespace-nowrap"
                    >
                      {isExplanationOpen ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      <span>{isExplanationOpen ? 'Hide' : 'ব্যাখ্যা'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(verifyLoading[q.id])}
                      onClick={() => void handleCheckLatest(q, 'verify')}
                      title="Verify latest accuracy against web sources"
                      className="min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-emerald-300/80 dark:border-[#00684A] bg-emerald-50/90 dark:bg-[#023430] text-emerald-900 dark:text-[#00ED64] hover:bg-emerald-100 dark:hover:bg-[#03473F] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{verifyLoading[q.id] === 'verify' ? 'যাচাই...' : 'Verify'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(verifyLoading[q.id])}
                      onClick={() => void handleCheckLatest(q, 'short_note')}
                      title="Generate job-exam short note and related topics"
                      className="min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] hover:bg-emerald-50/70 hover:text-emerald-950 hover:border-emerald-300 dark:hover:bg-[#18384A] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-emerald-700 dark:text-[#00ED64]" />
                      <span>
                        {verifyLoading[q.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditMistakeError(null);
                        setEditingMistake(q);
                      }}
                      className="min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] cursor-pointer whitespace-nowrap"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingMistake(q)}
                      className="min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-700 dark:text-[#B8C7CC] hover:text-rose-700 hover:border-rose-300 hover:bg-rose-50 dark:hover:text-[#FB7185] dark:hover:border-[#FB7185]/60 dark:hover:bg-[#2D1419] cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSavingMistake || isSaved}
                      onClick={() => void handleSaveMistakeAsNote(q)}
                      className={`min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer disabled:cursor-default whitespace-nowrap ${
                        isSaved
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64] font-semibold'
                          : 'bg-white dark:bg-[#112733] border-slate-300 dark:border-[#244252] text-slate-700 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] hover:text-emerald-950 dark:hover:text-[#00ED64]'
                      }`}
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      <span>
                        {isSavingMistake ? 'Saving...' : isSaved ? 'Saved to Notes' : 'Save as Note'}
                      </span>
                    </button>
                  </div>

                  <div className="space-y-3 empty:hidden">
                    {isExplanationOpen && (
                      <div className="p-3.5 rounded-xl bg-emerald-50/65 dark:bg-[#023430]/75 border border-emerald-200/90 dark:border-[#00684A] space-y-2">
                        <p className="text-sm text-emerald-950 dark:text-[#E3FCF7]">
                          <span className="font-semibold dark:text-[#00ED64]">Correct Answer:</span>{' '}
                          <span className="font-shonar-bangla text-[16px] sm:text-[17px] font-semibold">
                            ({OPTION_LABELS[q.correctIndex] ?? 'ক'}){' '}
                            <ShonarBanglaText text={q.options[q.correctIndex]} />
                          </span>
                        </p>
                        {q.explanation && (
                          <p className="text-[13.5px] sm:text-sm text-slate-800 dark:text-[#E3FCF7] leading-[1.7]">
                            <RichTextWithLinks text={q.explanation} kind="link" />
                          </p>
                        )}
                        {q.updatedNote && (
                          <p className="text-xs sm:text-[13.5px] text-emerald-950 dark:text-[#E3FCF7] leading-relaxed pt-1 border-t border-emerald-200/80 dark:border-[#00684A]">
                            <span className="font-semibold dark:text-[#00ED64]">Updated Answer Note:</span>{' '}
                            <RichTextWithLinks text={q.updatedNote} kind="link" />
                          </p>
                        )}
                      </div>
                    )}

                    <AnswerFreshnessPanel
                      question={q}
                      result={verifyResults[q.id]}
                      loading={Boolean(verifyLoading[q.id])}
                      loadingMode={verifyLoading[q.id] ?? null}
                      error={verifyErrors[q.id] ?? null}
                      applying={applyingVerifyId === q.id}
                      applied={Boolean(appliedVerifyIds[q.id])}
                      addingToExplanation={addingExplanationId === q.id}
                      addedToExplanation={Boolean(addedExplanationIds[q.id])}
                      onRetry={() => void handleCheckLatest(q, verifyLastMode[q.id] ?? 'verify')}
                      onApplyUpdate={() => void handleApplyVerification(q)}
                      onAddToExplanation={() => void handleAddVerificationToExplanation(q)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Note Create / Edit Modal Dialog */}
      {showEditor && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 dark:bg-[#001E2B]/80 backdrop-blur-[2px]"
          onClick={() => !saving && setShowEditor(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-editor-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0B2230] border border-slate-300 dark:border-[#244252] shadow-2xl dark:shadow-none"
          >
            <form onSubmit={handleSaveNote} className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-[#1C3442]">
                <h3
                  id="note-editor-title"
                  className="text-base sm:text-lg font-bold text-slate-950 dark:text-[#E8EDEB]"
                >
                  {editingNoteId ? 'Edit Revision Note' : 'Create Revision Note'}
                </h3>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowEditor(false)}
                  aria-label="Close note editor"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-[#B8C7CC] hover:text-slate-900 dark:hover:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Subject</span>
                  <select
                    value={noteSubject}
                    onChange={(e) => setNoteSubject(e.target.value as SubjectId)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#244252] rounded-lg bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
                  >
                    {BCS_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameBn} ({s.nameEn})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Title</span>
                  <input
                    type="text"
                    required
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="e.g. Important Constitutional Amendments (1st to 17th)"
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-500 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-[#B8C7CC]">Note Content</span>
                <textarea
                  required
                  rows={7}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write bullet points, dates, formulas, or Bangla grammar rules..."
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] text-slate-900 dark:text-[#E8EDEB] placeholder:text-slate-500 dark:placeholder:text-[#8899A0] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#00ED64] leading-relaxed"
                />
              </label>

              {noteError && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-[#2D1419] border border-rose-300 dark:border-[#FB7185]/70 text-xs text-rose-900 dark:text-[#FFE4E6] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#FB7185]" />
                  <span>{noteError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-[#1C3442]">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notePinned}
                    onChange={(e) => setNotePinned(e.target.checked)}
                    className="rounded border-slate-400 dark:border-[#244252] text-emerald-700 dark:accent-[#00ED64] focus:ring-emerald-700 dark:focus:ring-[#00ED64]"
                  />
                  Pin this note to top
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setShowEditor(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    {saving ? 'Saving...' : editingNoteId ? 'Save Changes' : 'Save Note'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <McqEditorModal
        open={Boolean(editingMistake)}
        initialValues={
          editingMistake
            ? {
                id: editingMistake.id,
                subjectId: editingMistake.subjectId,
                bcsBatch: editingMistake.bcsBatch,
                batchGroup: editingMistake.batchGroup,
                question: editingMistake.question,
                options: editingMistake.options,
                correctIndex: editingMistake.correctIndex,
                explanation: editingMistake.explanation,
                source: editingMistake.source,
                updatedNote: editingMistake.updatedNote ?? '',
              }
            : null
        }
        busy={editMistakeBusy}
        error={editMistakeError}
        onClose={() => !editMistakeBusy && setEditingMistake(null)}
        onSave={handleSaveMistakeEdit}
      />

      <McqTrashConfirmModal
        open={Boolean(deletingMistake)}
        mode="trash"
        questionText={deletingMistake?.question}
        busy={deleteMistakeBusy}
        onClose={() => !deleteMistakeBusy && setDeletingMistake(null)}
        onConfirm={handleConfirmDeleteMistake}
      />

      {/* Bottom Floating Toast */}
      {actionFeedback && (
        <div
          role={actionFeedback.kind === 'error' ? 'alert' : 'status'}
          className={`no-print fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 max-w-sm px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2.5 ${
            actionFeedback.kind === 'error'
              ? 'bg-rose-900 border-rose-700 text-white dark:bg-[#2D1419] dark:border-[#FB7185] dark:text-[#FFE4E6]'
              : 'bg-slate-900 border-slate-700 text-white dark:bg-[#023430] dark:border-[#00684A] dark:text-[#E3FCF7]'
          }`}
        >
          {actionFeedback.kind === 'error' ? (
            <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#FB7185]" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 dark:text-[#00ED64]" />
          )}
          <span className="leading-snug">{actionFeedback.text}</span>
        </div>
      )}
    </div>
  );
}
