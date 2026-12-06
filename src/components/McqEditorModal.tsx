'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { OPTION_LABELS } from '@/src/components/ShonarBanglaText';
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

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !busy) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onClose]);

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
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 dark:bg-[#121C20]/80 backdrop-blur-[2px]"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mcq-editor-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#F2F3ED] dark:bg-[#18252B] border border-slate-300 dark:border-[#324753] shadow-2xl dark:shadow-none"
      >
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#CFD4C9] dark:border-[#2A3E48]">
            <div>
              <h3
                id="mcq-editor-modal-title"
                className="text-base sm:text-lg font-bold text-[#242B26] dark:text-[#D5DFDA]"
              >
                {title}
              </h3>
              <p className="text-xs text-[#525D56] dark:text-[#83948E] mt-0.5">
                {recentMode
                  ? 'এই দিনের সাম্প্রতিক প্রশ্ন, অপশন, ব্যাখ্যা বা সূত্র আপডেট করুন।'
                  : 'Edit question text, options, correct answer, or detailed explanation. Changes sync to your question bank.'}
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              aria-label="Close editor"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#68736C] dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#D5DFDA] hover:bg-[#E2E5DC] dark:hover:bg-[#273C46] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {error && (
            <div className="p-3 text-xs text-rose-800 dark:text-[#FFE4E6] bg-rose-50 dark:bg-[#2E2024] border border-rose-200 dark:border-[#D2838E]/40 rounded-lg">
              {error}
            </div>
          )}

          <div
            className={`grid grid-cols-1 ${
              recentMode || !hideBatchFields ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
            } gap-3`}
          >
            <div>
              <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                Subject
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value as SubjectId)}
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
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
                <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                  Topic Tag
                </label>
                <input
                  type="text"
                  value={topicTag}
                  onChange={(e) => setTopicTag(e.target.value)}
                  maxLength={100}
                  placeholder="যেমন: অর্থনীতি, জলবায়ু কূটনীতি, সংবিধান"
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                />
              </div>
            ) : !hideBatchFields ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                    Exam / Cycle Label
                  </label>
                  <input
                    type="text"
                    value={bcsBatch}
                    onChange={(e) => setBcsBatch(e.target.value)}
                    maxLength={80}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                    Stream Group
                  </label>
                  <select
                    value={batchGroup}
                    onChange={(e) => setBatchGroup(e.target.value as BcsBatchGroup)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                  >
                    <option value="psc-non-cadre">PSC Non-BCS Exams</option>
                    <option value="other-exams">Other Exams</option>
                    <option value="live-mcq">Live MCQ Bank</option>
                    <option value="recent-affairs">Recent Affairs (সাম্প্রতিক)</option>
                    <option value="45th-50th">45th–50th BCS</option>
                    <option value="35th-44th">35th–44th BCS</option>
                    <option value="10th-34th">10th–34th BCS</option>
                    <option value="custom">Personal Bank / Topic</option>
                  </select>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                  Source / Exam Reference
                </label>
                <input
                  type="text"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  maxLength={300}
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
              Question
            </label>
            <textarea
              required
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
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
                <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                  Option{' '}
                  <span className="font-baloo-da text-sm">
                    ({OPTION_LABELS[item.idx]})
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={item.val}
                  onChange={(e) => item.setter(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-baloo-da border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                Correct Option
              </label>
              <select
                value={correctIndex}
                onChange={(e) => setCorrectIndex(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-baloo-da border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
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
                <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                  Source Title
                </label>
                <input
                  type="text"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  maxLength={300}
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                />
              </div>
            ) : !hideBatchFields ? (
              <div>
                <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                  Source / Reference
                </label>
                <input
                  type="text"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  maxLength={300}
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
                />
              </div>
            ) : null}
          </div>

          {recentMode && (
            <div>
              <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                Source URL (optional)
              </label>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                maxLength={600}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
              ব্যাখ্যা (Explanation &amp; Context)
            </label>
            <textarea
              rows={3}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className="w-full px-3 py-2 text-sm font-baloo-da border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
            />
          </div>

          {!recentMode && (
            <div>
              <label className="block text-xs font-semibold text-[#3E4841] dark:text-[#AABAB3] mb-1">
                Updated Answer Note (optional)
              </label>
              <textarea
                rows={2}
                value={updatedNote}
                onChange={(e) => setUpdatedNote(e.target.value)}
                placeholder="যেমন: সর্বশেষ সংশোধনী বা নতুন তথ্য নোট"
                className="w-full px-3 py-2 text-sm font-baloo-da border border-slate-300 dark:border-[#324753] rounded-lg bg-[#F2F3ED] dark:bg-[#1E2E36] text-[#242B26] dark:text-[#D5DFDA] focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-[#68BC95]"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#CFD4C9] dark:border-[#2A3E48]">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#3E4841] dark:text-[#AABAB3] hover:text-[#242B26] dark:hover:text-[#D5DFDA] bg-[#E2E5DC] dark:bg-[#1E2E36] hover:bg-slate-200 dark:hover:bg-[#273C46] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 text-xs font-semibold text-white dark:text-[#0F191C] bg-[#2C684C] hover:bg-[#23543D] dark:bg-[#4FA67F] dark:hover:bg-[#5EB58E] rounded-lg disabled:opacity-60 cursor-pointer"
            >
              {busy ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
