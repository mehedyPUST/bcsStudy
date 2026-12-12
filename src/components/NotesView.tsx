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
import {
  EmptyState,
  ModalShell,
  PageHeader,
  StatusBanner,
  UI_BTN_DANGER_CLS,
  UI_BTN_PRIMARY_CLS,
  UI_BTN_SECONDARY_CLS,
  UI_INPUT_CLS,
  UI_SELECT_CLS,
  UI_TEXTAREA_CLS,
} from '@/src/components/ui/WorkspacePrimitives';
import { BCS_SUBJECTS, SUBJECT_MAP } from '@/src/data/bcsData';
import { STUDY_INFOGRAPHICS } from '@/src/data/studyInfographics';
import {
  deleteStudyNote,
  mergeVerificationResult,
  moveQuestionToTrash,
  saveBankQuestion,
  saveStudyNote,
  toggleStudyNotePin,
} from '@/src/lib/bcsStore';
import {
  appendMcqVerificationExplanation,
  applyMcqVerificationToBank,
  requestMcqAiVerification,
} from '@/src/lib/mcqAiVerification';
import { formatMcqAsStudyNote } from '@/src/lib/noteFormatters';
import { getDhakaDateKey } from '@/src/lib/validation';
import { useAuth } from '@/src/contexts/AuthContext';
import { MCQ_ACTION_THEME } from '@/src/lib/mcqActionButtonClasses';
import { resolveBatchGroup } from '@/src/lib/questionClassification';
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
  const [confirmDeleteNoteId, setConfirmDeleteNoteId] = useState<string | null>(null);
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
    setConfirmDeleteNoteId(null);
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
      const formatted = formatMcqAsStudyNote(q, 'BCS Mistake Vault');
      await saveStudyNote(user.uid, {
        ...formatted,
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
      const data = await requestMcqAiVerification({
        user,
        question: q,
        mode,
      });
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
      await applyMcqVerificationToBank(user.uid, q, verdict, {
        fallbackBatchGroup: 'custom',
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
      await appendMcqVerificationExplanation(user.uid, q, verdict, {
        fallbackBatchGroup: 'custom',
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
        batchGroup: resolveBatchGroup(
          { id: editingMistake.id, bcsBatch: payload.bcsBatch, batchGroup: payload.batchGroup },
          'custom'
        ),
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
      '# Job Assistant — Revision Notes',
      `Exported: ${getDhakaDateKey()}`,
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
    link.download = `bcs-revision-notes-${getDhakaDateKey()}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        className="no-print"
        title="Revision Notes & Mistake Vault"
        subtitle="Organize personal revision summaries, pinned concepts, and missed MCQs in one place."
        icon={<BookOpen className="w-4.5 h-4.5" aria-hidden="true" />}
        actions={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {filteredNotes.length > 0 && activeTab === 'notes' && (
              <>
                <button
                  type="button"
                  onClick={handleExportMarkdown}
                  className={UI_BTN_SECONDARY_CLS}
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export .md</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className={UI_BTN_SECONDARY_CLS}
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Print</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={openNewNote}
              className={`flex-1 sm:flex-initial ${UI_BTN_PRIMARY_CLS}`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Study Note</span>
            </button>
          </div>
        }
      />

      {/* Inline Feedback Banner */}
      {actionFeedback && (
        <StatusBanner
          className="no-print"
          tone={actionFeedback.kind === 'error' ? 'danger' : 'success'}
          message={actionFeedback.text}
          onDismiss={() => setActionFeedback(null)}
        />
      )}

      {/* Tabs & Filters */}
      <div className="no-print bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 min-w-0">
          <div
            role="tablist"
            aria-label="Notes and revision sections"
            className="bcs-slide-bar w-full sm:w-auto gap-1 p-1 bg-[var(--bg-surface-soft)] border border-[var(--border-hairline)] rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'notes'}
              onClick={() => {
                setActiveTab('notes');
                setFocusedInfographicId(null);
                emitNotesUrlSync({ tab: 'notes', infographicId: null });
              }}
              className={`px-3 py-2 sm:py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'notes'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                  : 'text-[var(--ink-secondary)] font-medium hover:text-[var(--ink-primary)] border border-transparent'
              }`}
            >
              Personal Notes ({notes.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'mistakes'}
              onClick={() => {
                setActiveTab('mistakes');
                setFocusedInfographicId(null);
                emitNotesUrlSync({ tab: 'mistakes', infographicId: null });
              }}
              className={`px-3 py-2 sm:py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'mistakes'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                  : 'text-[var(--ink-secondary)] font-medium hover:text-[var(--ink-primary)] border border-transparent'
              }`}
            >
              Mistake Vault ({mistakeQuestions.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'infographics'}
              onClick={() => {
                setActiveTab('infographics');
                emitNotesUrlSync({ tab: 'infographics' });
              }}
              className={`px-3 py-2 sm:py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'infographics'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-semibold border border-[var(--accent-border)]'
                  : 'text-[var(--ink-secondary)] font-medium hover:text-[var(--ink-primary)] border border-transparent'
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
            className={`w-full sm:w-auto max-w-full min-w-0 ${UI_SELECT_CLS}`}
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
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              const next = e.target.value;
              setSearchQuery(next);
              emitNotesUrlSync({ query: next }, { replace: true });
            }}
            aria-label={
              activeTab === 'notes'
                ? 'Search revision notes'
                : activeTab === 'mistakes'
                  ? 'Search mistake vault'
                  : 'Search study infographics'
            }
            placeholder={
              activeTab === 'notes'
                ? 'Search notes...'
                : activeTab === 'mistakes'
                  ? 'Search mistakes...'
                  : 'Search infographics...'
            }
            className={`${UI_INPUT_CLS} pl-9`}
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
          <EmptyState
            icon={<BookOpen className="w-5 h-5" aria-hidden="true" />}
            title="No revision notes yet"
            description="Add personal study notes or save explanations directly from the Question Bank."
            action={
              <button type="button" onClick={openNewNote} className={UI_BTN_PRIMARY_CLS}>
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Create First Note</span>
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {filteredNotes.map((note) => {
              const isBusy = actionBusyId === note.id;
              return (
                <article
                  key={note.id}
                  className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-elevated)] rounded-2xl shadow-[var(--shadow-card)] p-4 sm:p-6 flex flex-col justify-between gap-4 transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="text-xs text-[var(--ink-muted)] font-medium">
                        <span className="text-[var(--accent-ink)] font-semibold">
                          {SUBJECT_MAP[note.subjectId]?.nameBn}
                        </span>
                        {note.pinned && (
                          <>
                            <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                            <span className="text-[var(--warning-ink)] font-semibold">Pinned</span>
                          </>
                        )}
                      </div>
                      <div className="no-print flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                          aria-pressed={note.pinned}
                          onClick={() => void handleTogglePin(note)}
                          className={`min-h-[40px] min-w-[40px] sm:min-h-[32px] sm:min-w-0 px-2.5 py-1 inline-flex items-center justify-center gap-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                            note.pinned
                              ? 'bg-[var(--warning-bg)] border-[var(--warning-border)]/60 text-[var(--warning-ink)]'
                              : 'bg-[var(--bg-surface-soft)] border-[var(--border-strong)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)]'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Edit note"
                          onClick={() => openEditNote(note)}
                          className="min-h-[40px] sm:min-h-[32px] px-2.5 py-1 inline-flex items-center justify-center gap-1 text-xs font-medium bg-[var(--bg-surface-soft)] border border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--accent-ink)] rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        {confirmDeleteNoteId === note.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleDeleteNote(note)}
                              className="min-h-[40px] sm:min-h-[32px] px-2.5 py-1 text-xs font-semibold rounded-lg bg-[var(--danger-solid)] hover:brightness-95 text-[var(--danger-on-solid)] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {isBusy ? 'Deleting...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteNoteId(null)}
                              className="min-h-[40px] sm:min-h-[32px] px-2.5 py-1 text-xs font-medium rounded-lg bg-[var(--bg-surface-soft)] border border-[var(--border-strong)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            aria-label="Delete note"
                            onClick={() => setConfirmDeleteNoteId(note.id)}
                            className="min-h-[40px] min-w-[40px] sm:min-h-[32px] sm:min-w-0 px-2.5 py-1 inline-flex items-center justify-center text-xs font-medium bg-[var(--bg-surface-soft)] border border-[var(--border-strong)] text-[var(--ink-secondary)] hover:text-[var(--danger-ink)] hover:border-[var(--danger-border)] hover:bg-[var(--danger-bg)] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="text-base font-semibold text-[var(--ink-primary)] mb-2 leading-snug">
                      <ShonarBanglaText text={note.title} />
                    </h3>
                    <p className="text-[14px] text-[var(--ink-secondary)] whitespace-pre-line leading-relaxed">
                      <RichTextWithLinks text={note.content} kind="link" />
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : mistakeQuestions.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-5 h-5" aria-hidden="true" />}
          title="Your Mistake Vault is clear"
          description="Missed MCQs from Practice and Model Tests appear here automatically for targeted revision."
          action={
            <button
              type="button"
              onClick={() => onNavigatePractice('practice', subjectFilter)}
              className={UI_BTN_SECONDARY_CLS}
            >
              <span>Go to Practice Desk</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-mono-tabular text-[var(--ink-secondary)]">
              <span className="font-semibold text-[var(--ink-primary)]">
                {mistakeQuestions.length}
              </span>{' '}
              missed {mistakeQuestions.length === 1 ? 'MCQ' : 'MCQs'} in active queue
            </div>
            <button
              type="button"
              onClick={() => onNavigatePractice('practice', subjectFilter, 'mistakes')}
              className={`w-full sm:w-auto ${UI_BTN_PRIMARY_CLS}`}
            >
              <span>Practice Mistake Queue</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-card)] divide-y divide-[var(--border-hairline)] overflow-hidden">
            {mistakeQuestions.map((q) => {
              const isSavingMistake = savingMistakeId === q.id;
              const isSaved = Boolean(savedFromMistake[q.id]);
              const isExplanationOpen = !mistakeHiddenExplanations[q.id];
              return (
                <div key={q.id} className="p-4 sm:p-6 flex flex-col gap-3">
                  <div className="text-xs text-[var(--ink-muted)] font-medium">
                    <span className="text-[var(--accent-ink)] font-semibold">
                      {SUBJECT_MAP[q.subjectId]?.nameBn}
                    </span>
                    {q.bcsBatch && (
                      <>
                        <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                        <span>{q.bcsBatch}</span>
                      </>
                    )}
                    <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {questionProgress[q.id]?.correctCount ?? 0}/
                      {questionProgress[q.id]?.attempts ?? 0} attempts right
                    </span>
                  </div>

                  <h4 className="text-base sm:text-[17px] font-semibold text-[var(--ink-primary)] leading-[1.65]">
                    <ShonarBanglaText text={q.question} />
                  </h4>

                  <div className="no-print bcs-slide-bar sm:flex-wrap sm:justify-end gap-1.5 w-full pt-2 border-t border-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={() =>
                        setMistakeHiddenExplanations((prev) => ({
                          ...prev,
                          [q.id]: isExplanationOpen,
                        }))
                      }
                      className={`min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.neutral}`}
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
                      className={`min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.verify}`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{verifyLoading[q.id] === 'verify' ? 'যাচাই...' : 'Verify'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(verifyLoading[q.id])}
                      onClick={() => void handleCheckLatest(q, 'short_note')}
                      title="Generate job-exam short note and related topics"
                      className={`min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.emeraldHover}`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                      <span>
                        {verifyLoading[q.id] === 'short_note' ? 'নোট তৈরি...' : 'Short Note'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isSavingMistake || isSaved}
                      onClick={() => void handleSaveMistakeAsNote(q)}
                      className={`min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium border rounded-lg transition-colors cursor-pointer disabled:cursor-default whitespace-nowrap ${
                        isSaved
                          ? MCQ_ACTION_THEME.activeEmerald
                          : MCQ_ACTION_THEME.emeraldHover
                      }`}
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      <span>
                        {isSavingMistake ? 'Saving...' : isSaved ? 'Saved to Notes' : 'Save as Note'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditMistakeError(null);
                        setEditingMistake(q);
                      }}
                      className={`min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.neutral}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingMistake(q)}
                      className={`min-h-[38px] sm:min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${MCQ_ACTION_THEME.dangerHover}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>

                  <div className="space-y-3 empty:hidden">
                    {isExplanationOpen && (
                      <div className="p-3.5 rounded-xl bg-[var(--accent-soft)]/45 border border-[var(--accent-border)]/70 space-y-2">
                        <p className="text-sm text-[var(--accent-ink)]">
                          <span className="font-semibold">Correct Answer:</span>{' '}
                          <span className="font-bangla-ui text-[15px] sm:text-[16px] font-semibold">
                            ({OPTION_LABELS[q.correctIndex] ?? 'ক'}){' '}
                            <ShonarBanglaText text={q.options[q.correctIndex]} />
                          </span>
                        </p>
                        {q.explanation && (
                          <p className="reading-explanation text-[13.5px] sm:text-sm text-[var(--ink-secondary)] leading-[1.7]">
                            <RichTextWithLinks text={q.explanation} kind="link" />
                          </p>
                        )}
                        {q.updatedNote && (
                          <p className="reading-explanation text-xs sm:text-[13.5px] text-[var(--accent-ink)] leading-relaxed pt-1 border-t border-[var(--accent-border)]">
                            <span className="font-semibold">Updated Answer Note:</span>{' '}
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
                      onResultUpdated={(updated) => {
                        setVerifyResults((prev) => ({
                          ...prev,
                          [q.id]: mergeVerificationResult(prev[q.id], updated),
                        }));
                        setAppliedVerifyIds((prev) => ({ ...prev, [q.id]: false }));
                        setAddedExplanationIds((prev) => ({ ...prev, [q.id]: false }));
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Note Create / Edit Modal Dialog */}
      <ModalShell
        open={showEditor}
        onClose={() => !saving && setShowEditor(false)}
        closeDisabled={saving}
        maxWidthClass="max-w-2xl"
        icon={<BookOpen className="w-4.5 h-4.5" aria-hidden="true" />}
        title={editingNoteId ? 'Edit Revision Note' : 'Create Revision Note'}
        subtitle="Capture concise exam points, dates, and grammar rules."
        footer={
          <>
            <button
              type="button"
              disabled={saving}
              onClick={() => setShowEditor(false)}
              className={UI_BTN_SECONDARY_CLS}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="note-editor-form"
              disabled={saving}
              className={UI_BTN_PRIMARY_CLS}
            >
              {saving ? 'Saving...' : editingNoteId ? 'Save Changes' : 'Save Note'}
            </button>
          </>
        }
      >
        <form id="note-editor-form" onSubmit={handleSaveNote} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="note-editor-subject" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Subject
              </label>
              <select
                id="note-editor-subject"
                value={noteSubject}
                onChange={(e) => setNoteSubject(e.target.value as SubjectId)}
                className={`mt-1 w-full ${UI_SELECT_CLS}`}
              >
                {BCS_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.nameEn})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="note-editor-input-title" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Title
              </label>
              <input
                id="note-editor-input-title"
                type="text"
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="e.g. Important Constitutional Amendments (1st to 17th)"
                className={`mt-1 ${UI_INPUT_CLS}`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="note-editor-content" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Note Content
            </label>
            <textarea
              id="note-editor-content"
              required
              rows={7}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write bullet points, dates, formulas, or Bangla grammar rules..."
              className={`mt-1 leading-relaxed ${UI_TEXTAREA_CLS}`}
            />
          </div>

          {noteError && (
            <StatusBanner
              tone="danger"
              message={noteError}
              onDismiss={() => setNoteError(null)}
            />
          )}

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-primary)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={notePinned}
              onChange={(e) => setNotePinned(e.target.checked)}
              className="rounded border-[var(--border-strong)] text-[var(--accent-primary)] accent-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
            />
            <span>Pin this note to top</span>
          </label>
        </form>
      </ModalShell>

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
          className={`no-print fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-6 right-4 sm:right-6 z-40 max-w-sm px-4 py-3 rounded-xl shadow-[var(--shadow-elevated)] border text-xs font-semibold flex items-center gap-2.5 ${
            actionFeedback.kind === 'error'
              ? 'bg-[var(--danger-bg)] border-[var(--danger-border)] text-[var(--danger-ink)]'
              : 'bg-[var(--bg-surface-elevated)] border-[var(--accent-border)] text-[var(--ink-primary)]'
          }`}
        >
          {actionFeedback.kind === 'error' ? (
            <AlertTriangle className="w-4 h-4 shrink-0 text-[var(--danger-ink)]" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--success-ink)]" />
          )}
          <span className="leading-snug">{actionFeedback.text}</span>
        </div>
      )}
    </div>
  );
}
