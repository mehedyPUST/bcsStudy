'use client';

import React, { useEffect, useState } from 'react';
import { OPTION_LABELS } from '@/src/components/ShonarBanglaText';
import {
  ModalShell,
  StatusBanner,
  UI_BTN_PRIMARY_CLS,
  UI_BTN_SECONDARY_CLS,
  UI_INPUT_CLS,
  UI_SELECT_CLS,
  UI_TEXTAREA_CLS,
} from '@/src/components/ui/WorkspacePrimitives';
import { BCS_SUBJECTS } from '@/src/data/bcsData';
import type { BcsBatchGroup, SubjectId } from '@/src/types/bcs';

export interface McqEditorInitialValues {
  id: string;
  subjectId: SubjectId;
  bcsBatch?: string;
  batchGroup?: BcsBatchGroup;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  source: string;
  updatedNote?: string;
  topicTag?: string;
  sourceUrl?: string;
}

export interface McqEditorSavePayload {
  subjectId: SubjectId;
  bcsBatch: string;
  batchGroup: BcsBatchGroup;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  source: string;
  updatedNote: string;
  topicTag?: string;
  sourceUrl?: string;
}

interface McqEditorModalProps {
  open: boolean;
  initialValues: McqEditorInitialValues | null;
  title?: string;
  recentMode?: boolean;
  hideBatchFields?: boolean;
  busy?: boolean;
  error?: string | null;
  onClose: () => void;
  onSave: (payload: McqEditorSavePayload) => Promise<void> | void;
}

export function McqEditorModal({
  open,
  initialValues,
  title = 'Edit Question',
  recentMode = false,
  hideBatchFields = false,
  busy = false,
  error = null,
  onClose,
  onSave,
}: McqEditorModalProps) {
  const [subjectId, setSubjectId] = useState<SubjectId>('bangladesh');
  const [bcsBatch, setBcsBatch] = useState('');
  const [batchGroup, setBatchGroup] = useState<BcsBatchGroup>('custom');
  const [question, setQuestion] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [source, setSource] = useState('');
  const [updatedNote, setUpdatedNote] = useState('');
  const [topicTag, setTopicTag] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  useEffect(() => {
    if (!open || !initialValues) return;
    setSubjectId(initialValues.subjectId);
    setBcsBatch(initialValues.bcsBatch ?? '');
    setBatchGroup(initialValues.batchGroup ?? 'custom');
    setQuestion(initialValues.question);
    setOpt0(initialValues.options[0] ?? '');
    setOpt1(initialValues.options[1] ?? '');
    setOpt2(initialValues.options[2] ?? '');
    setOpt3(initialValues.options[3] ?? '');
    setCorrectIndex(initialValues.correctIndex);
    setExplanation(initialValues.explanation ?? '');
    setSource(initialValues.source ?? '');
    setUpdatedNote(initialValues.updatedNote ?? '');
    setTopicTag(initialValues.topicTag ?? '');
    setSourceUrl(initialValues.sourceUrl ?? '');
  }, [open, initialValues]);

  if (!open || !initialValues) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    await onSave({
      subjectId,
      bcsBatch: bcsBatch.trim() || 'BCS Archive',
      batchGroup,
      question: question.trim(),
      options: [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()],
      correctIndex,
      explanation: explanation.trim(),
      source: source.trim(),
      updatedNote: updatedNote.trim(),
      topicTag: recentMode ? topicTag.trim() : undefined,
      sourceUrl: recentMode ? sourceUrl.trim() : undefined,
    });
  };

  return (
    <ModalShell
      open={open && Boolean(initialValues)}
      onClose={onClose}
      closeDisabled={busy}
      maxWidthClass="max-w-2xl"
      title={title}
      subtitle={
        recentMode
          ? 'এই দিনের সাম্প্রতিক প্রশ্ন, অপশন, ব্যাখ্যা বা সূত্র আপডেট করুন।'
          : 'Edit question text, options, correct answer, or detailed explanation. Changes sync to your question bank.'
      }
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className={UI_BTN_SECONDARY_CLS}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="mcq-editor-modal-form"
            disabled={busy}
            className={UI_BTN_PRIMARY_CLS}
          >
            {busy ? 'Saving...' : 'Save Changes'}
          </button>
        </>
      }
    >
      <form id="mcq-editor-modal-form" onSubmit={handleSubmit} className="space-y-4">
        {error ? <StatusBanner tone="danger" message={error} /> : null}

        <div
          className={`grid grid-cols-1 ${
            recentMode || !hideBatchFields ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
          } gap-3`}
        >
          <div>
            <label htmlFor="mcq-editor-subject" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
              Subject
            </label>
            <select
              id="mcq-editor-subject"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value as SubjectId)}
              className={`w-full ${UI_SELECT_CLS}`}
            >
              {BCS_SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameBn}
                </option>
              ))}
            </select>
          </div>

          {recentMode ? (
            <div className="sm:col-span-2">
              <label htmlFor="mcq-editor-topic-tag" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                Topic Tag
              </label>
              <input
                id="mcq-editor-topic-tag"
                type="text"
                value={topicTag}
                onChange={(e) => setTopicTag(e.target.value)}
                maxLength={100}
                placeholder="যেমন: অর্থনীতি, জলবায়ু কূটনীতি, সংবিধান"
                className={UI_INPUT_CLS}
              />
            </div>
          ) : !hideBatchFields ? (
            <>
              <div>
                <label htmlFor="mcq-editor-bcs-batch" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Exam / Cycle Label
                </label>
                <input
                  id="mcq-editor-bcs-batch"
                  type="text"
                  value={bcsBatch}
                  onChange={(e) => setBcsBatch(e.target.value)}
                  maxLength={80}
                  required
                  className={UI_INPUT_CLS}
                />
              </div>
              <div>
                <label htmlFor="mcq-editor-batch-group" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Stream Group
                </label>
                <select
                  id="mcq-editor-batch-group"
                  value={batchGroup}
                  onChange={(e) => setBatchGroup(e.target.value as BcsBatchGroup)}
                  className={`w-full ${UI_SELECT_CLS}`}
                >
                  <option value="psc-non-cadre">PSC Non-BCS Exams</option>
                  <option value="other-exams">Other Exams</option>
                  <option value="live-mcq">Live MCQ Bank</option>
                  <option value="recent-affairs">Recent Affairs (সাম্প্রতিক)</option>
                  <option value="45th-50th">45th–51st BCS</option>
                  <option value="35th-44th">35th–44th BCS</option>
                  <option value="10th-34th">10th–34th BCS</option>
                  <option value="custom">Personal Bank / Topic</option>
                </select>
              </div>
            </>
          ) : (
            <div>
              <label htmlFor="mcq-editor-source-inline" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                Source / Exam Reference
              </label>
              <input
                id="mcq-editor-source-inline"
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                maxLength={300}
                className={UI_INPUT_CLS}
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="mcq-editor-question" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
            Question
          </label>
          <textarea
            id="mcq-editor-question"
            required
            rows={2}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className={UI_TEXTAREA_CLS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { val: opt0, setter: setOpt0, idx: 0 },
            { val: opt1, setter: setOpt1, idx: 1 },
            { val: opt2, setter: setOpt2, idx: 2 },
            { val: opt3, setter: setOpt3, idx: 3 },
          ].map((item) => (
            <div key={item.idx}>
              <label
                htmlFor={`mcq-editor-option-${item.idx}`}
                className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1"
              >
                Option{' '}
                <span className="text-sm">
                  ({OPTION_LABELS[item.idx]})
                </span>
              </label>
              <input
                id={`mcq-editor-option-${item.idx}`}
                type="text"
                required
                value={item.val}
                onChange={(e) => item.setter(e.target.value)}
                className={UI_INPUT_CLS}
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="mcq-editor-correct-index" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
              Correct Option
            </label>
            <select
              id="mcq-editor-correct-index"
              value={correctIndex}
              onChange={(e) => setCorrectIndex(Number(e.target.value))}
              className={`w-full ${UI_SELECT_CLS}`}
            >
              {OPTION_LABELS.map((label, idx) => (
                <option key={label} value={idx}>
                  ({label}) অপশন {idx + 1}
                </option>
              ))}
            </select>
          </div>

          {recentMode ? (
            <div>
              <label htmlFor="mcq-editor-source" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                Source Title
              </label>
              <input
                id="mcq-editor-source"
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                maxLength={300}
                className={UI_INPUT_CLS}
              />
            </div>
          ) : !hideBatchFields ? (
            <div>
              <label htmlFor="mcq-editor-source" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                Source / Reference
              </label>
              <input
                id="mcq-editor-source"
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                maxLength={300}
                className={UI_INPUT_CLS}
              />
            </div>
          ) : null}
        </div>

        {recentMode && (
          <div>
            <label htmlFor="mcq-editor-source-url" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
              Source URL (optional)
            </label>
            <input
              id="mcq-editor-source-url"
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              maxLength={600}
              placeholder="https://..."
              className={UI_INPUT_CLS}
            />
          </div>
        )}

        <div>
          <label htmlFor="mcq-editor-explanation" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
            ব্যাখ্যা (Explanation &amp; Context)
          </label>
          <textarea
            id="mcq-editor-explanation"
            rows={3}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            className={UI_TEXTAREA_CLS}
          />
        </div>

        {!recentMode && (
          <div>
            <label htmlFor="mcq-editor-updated-note" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
              Updated Answer Note (optional)
            </label>
            <textarea
              id="mcq-editor-updated-note"
              rows={2}
              value={updatedNote}
              onChange={(e) => setUpdatedNote(e.target.value)}
              placeholder="যেমন: সর্বশেষ সংশোধনী বা নতুন তথ্য নোট"
              className={UI_TEXTAREA_CLS}
            />
          </div>
        )}
      </form>
    </ModalShell>
  );
}
