'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FilePlus2,
  Play,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { RichTextWithLinks } from '@/src/components/RichTextWithLinks';
import { SUBJECT_MAP } from '@/src/data/bcsData';
import type { StudyInfographic } from '@/src/data/studyInfographics';
import { saveStudyNote } from '@/src/lib/bcsStore';
import { useAuth } from '@/src/contexts/AuthContext';
import type { McqQuestion } from '@/src/types/bcs';

interface StudyInfographicPanelProps {
  infographics: StudyInfographic[];
  focusedId?: string | null;
  onFocusInfographic?: (id: string | null) => void;
  onLaunchPracticeSet?: (questions: McqQuestion[], label: string) => void;
}

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

export function StudyInfographicPanel({
  infographics,
  focusedId = null,
  onFocusInfographic,
  onLaunchPracticeSet,
}: StudyInfographicPanelProps) {
  const { user } = useAuth();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [savedNotesMap, setSavedNotesMap] = useState<Record<string, boolean>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const [faqOpen, setFaqOpen] = useState<Record<string, boolean>>({});
  const [sheetNotice, setSheetNotice] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSaveSheetToNotes = async (info: StudyInfographic) => {
    if (!user || savingId === info.id) return;
    setSavingId(info.id);
    setSheetNotice(null);
    try {
      const factsBlock = info.quickFacts.map((r) => `- ${r.label}: ${r.value}`).join('\n');
      const highlightsBlock = info.examHighlights.map((h) => `- ${h}`).join('\n');
      const content = [
        info.summary,
        'একনজরে গুরুত্বপূর্ণ তথ্য:',
        factsBlock,
        'পরীক্ষায় আসা গুরুত্বপূর্ণ তথ্য:',
        highlightsBlock,
        `উৎস: ${info.sourceName} (${info.sourceUrl})`,
      ].join('\n\n');

      await saveStudyNote(user.uid, {
        subjectId: info.subjectId,
        title: info.titleBn,
        content,
        pinned: true,
      });
      setSavedNotesMap((prev) => ({ ...prev, [info.id]: true }));
      setSheetNotice({
        kind: 'success',
        text: 'Saved infographic fact sheet to Revision Notes.',
      });
    } catch (err) {
      setSheetNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not save fact sheet to Revision Notes.',
      });
    } finally {
      setSavingId(null);
    }
  };

  if (infographics.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#1C3442] rounded-xl p-10 text-center">
        <p className="text-sm font-semibold text-slate-950 dark:text-[#E8EDEB]">
          No study infographics match this subject or search filter
        </p>
        <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-1.5">
          Try selecting All Subjects or Bangladesh Affairs to browse high-yield visual guides.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {sheetNotice && (
        <div
          role={sheetNotice.kind === 'error' ? 'alert' : 'status'}
          className={`px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            sheetNotice.kind === 'error'
              ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-[#2D1419] dark:border-[#FB7185]/70 dark:text-[#FFE4E6]'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-[#023430] dark:border-[#00684A] dark:text-[#E3FCF7]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {sheetNotice.kind === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 dark:text-[#FB7185]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 dark:text-[#00ED64]" />
            )}
            <span>{sheetNotice.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setSheetNotice(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-[#18384A] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      {infographics.map((info) => {
        const subject = SUBJECT_MAP[info.subjectId];
        const answeredCount = info.mcqs.filter((q) => selectedAnswers[q.id] !== undefined).length;
        const correctCount = info.mcqs.filter(
          (q) => selectedAnswers[q.id] === q.correctIndex
        ).length;

        return (
          <article
            key={info.id}
            className="bg-white dark:bg-[#0B2230] border border-slate-300/90 dark:border-[#1C3442] rounded-2xl overflow-hidden shadow-[0_2px_10px_-6px_rgba(15,23,42,0.06)] dark:shadow-none"
          >
            {/* Header & Primary Study Actions */}
            <header className="px-4 py-4 sm:px-6 sm:py-5 border-b border-slate-200 dark:border-[#1C3442] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-[#B8C7CC] font-medium">
                  <span className="font-semibold text-emerald-800 dark:text-[#00ED64]">
                    {subject?.nameBn ?? info.subjectId}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{info.sourceName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{info.publishedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{info.mcqs.length} MCQs</span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-950 dark:text-[#E8EDEB] leading-snug">
                  {onFocusInfographic ? (
                    <button
                      type="button"
                      onClick={() =>
                        onFocusInfographic(focusedId === info.id ? null : info.id)
                      }
                      className="text-left hover:underline cursor-pointer"
                    >
                      {info.titleBn}
                    </button>
                  ) : (
                    info.titleBn
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-[#B8C7CC]">
                  {info.subtitleBn}
                </p>
              </div>

              <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                {focusedId && onFocusInfographic && (
                  <button
                    type="button"
                    onClick={() => onFocusInfographic(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-slate-100 dark:bg-[#112733] border border-slate-300 dark:border-[#244252] hover:bg-slate-200 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>All Guides</span>
                  </button>
                )}
                {onLaunchPracticeSet && info.mcqs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onLaunchPracticeSet(info.mcqs, info.titleEn)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white dark:text-[#001E2B] bg-emerald-800 hover:bg-emerald-900 dark:bg-[#00ED64] dark:hover:bg-[#19F576] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Practice {info.mcqs.length} MCQs</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={savingId === info.id || savedNotesMap[info.id]}
                  onClick={() => void handleSaveSheetToNotes(info)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default ${
                    savedNotesMap[info.id]
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold dark:bg-[#023430] dark:border-[#00684A] dark:text-[#00ED64]'
                      : 'bg-white dark:bg-[#112733] border-slate-300 dark:border-[#244252] text-slate-800 dark:text-[#E8EDEB] hover:bg-slate-100 dark:hover:bg-[#18384A]'
                  }`}
                >
                  <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {savedNotesMap[info.id]
                      ? 'Saved to Notes'
                      : savingId === info.id
                        ? 'Saving...'
                        : 'Save Fact Sheet'}
                  </span>
                </button>

                <a
                  href={info.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Original Post</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </header>

            {/* Infographic Visual + Summary Split */}
            <div className="p-4 sm:p-6 space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Left Column: Infographic Poster + Quick Facts Table */}
                <div className="xl:col-span-5 space-y-5">
                  <div className="rounded-xl border border-slate-200 dark:border-[#1C3442] overflow-hidden bg-slate-50 dark:bg-[#001E2B]">
                    {!imgFailed[info.id] ? (
                      <img
                        src={info.imageUrl}
                        alt={info.titleBn}
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed((prev) => ({ ...prev, [info.id]: true }))}
                        className="w-full h-auto object-cover block"
                      />
                    ) : (
                      <div className="aspect-video p-6 flex flex-col items-center justify-center text-center bg-slate-100 dark:bg-[#112733]">
                        <BookOpen
                          className="w-8 h-8 text-emerald-700 dark:text-[#00ED64] mb-2"
                          aria-hidden="true"
                        />
                        <p className="text-sm font-semibold text-slate-900 dark:text-[#E8EDEB]">
                          {info.titleBn}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-[#8899A0] mt-1">
                          {info.sourceName}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* At-a-Glance Fact Sheet Table */}
                  <div className="rounded-xl border border-slate-300 dark:border-[#1C3442] overflow-hidden">
                    <div className="px-4 py-3 bg-slate-100/75 dark:bg-[#112733] border-b border-slate-200 dark:border-[#1C3442]">
                      <h4 className="text-sm font-semibold text-slate-950 dark:text-[#E8EDEB]">
                        একনজরে জিয়াউর রহমান
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-[#1C3442] text-xs text-slate-600 dark:text-[#8899A0] bg-slate-50 dark:bg-[#112733]/70">
                            <th className="py-2 px-4 font-semibold w-[36%]">বিষয়</th>
                            <th className="py-2 px-4 font-semibold">তথ্য</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 dark:divide-[#1C3442]">
                          {info.quickFacts.map((row) => (
                            <tr
                              key={row.label}
                              className="hover:bg-slate-50/80 dark:hover:bg-[#112733]/60"
                            >
                              <td className="py-2.5 px-4 font-semibold text-slate-800 dark:text-[#B8C7CC] align-top">
                                {row.label}
                              </td>
                              <td className="py-2.5 px-4 text-slate-950 dark:text-[#E8EDEB] align-top leading-relaxed">
                                {row.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Right Column: Structured Revision Guide & Timeline */}
                <div className="xl:col-span-7 space-y-6">
                  <p className="text-[15px] text-slate-800 dark:text-[#E8EDEB] leading-[1.8]">
                    {info.summary}
                  </p>

                  <div className="divide-y divide-slate-200 dark:divide-[#1C3442] border-t border-b border-slate-200 dark:border-[#1C3442]">
                    {info.sections.map((section, idx) => (
                      <section key={section.id} className="py-4 space-y-2.5">
                        <h4 className="font-display text-base font-bold text-slate-950 dark:text-[#E8EDEB]">
                          0{idx + 1}. {section.title}
                        </h4>
                        {section.body && (
                          <p className="text-[14.5px] text-slate-800 dark:text-[#B8C7CC] leading-[1.8]">
                            {section.body}
                          </p>
                        )}
                        {section.timeline && (
                          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            {section.timeline.map((step) => (
                              <div
                                key={step.period}
                                className="p-3 rounded-lg border border-slate-300 dark:border-[#244252] bg-slate-50 dark:bg-[#112733]"
                              >
                                <dt className="text-xs font-semibold font-mono-tabular text-emerald-900 dark:text-[#00ED64]">
                                  {step.period}
                                </dt>
                                <dd className="text-[13.5px] text-slate-800 dark:text-[#E8EDEB] mt-1 leading-relaxed">
                                  {step.event}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        {section.bullets && (
                          <ul className="space-y-1.5 text-[14.5px] text-slate-800 dark:text-[#B8C7CC] leading-[1.75] list-disc pl-5">
                            {section.bullets.map((bullet) => (
                              <li key={bullet}>{bullet}</li>
                            ))}
                          </ul>
                        )}
                      </section>
                    ))}
                  </div>

                  {/* Exam Highlights */}
                  <div className="rounded-xl border border-emerald-300 dark:border-[#00684A] bg-emerald-50/70 dark:bg-[#023430]/75 p-4 sm:p-5 space-y-2.5">
                    <h4 className="font-display text-sm sm:text-base font-bold text-emerald-950 dark:text-[#00ED64]">
                      পরীক্ষায় আসা গুরুত্বপূর্ণ তথ্য
                    </h4>
                    <ul className="space-y-1.5 text-[14px] text-slate-900 dark:text-[#E3FCF7] leading-[1.7] list-disc pl-5">
                      {info.examHighlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Quick FAQ Accordion */}
              {info.faqs.length > 0 && (
                <section className="pt-2 border-t border-slate-200 dark:border-[#1C3442] space-y-3">
                  <h4 className="font-display text-base font-bold text-slate-950 dark:text-[#E8EDEB]">
                    দ্রুত রিভিশন প্রশ্নোত্তর (FAQ)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {info.faqs.map((faq, idx) => {
                      const key = `${info.id}-faq-${idx}`;
                      const isOpen = faqOpen[key] ?? true;
                      return (
                        <div
                          key={key}
                          className="rounded-xl border border-slate-300 dark:border-[#244252] bg-white dark:bg-[#112733] overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => setFaqOpen((prev) => ({ ...prev, [key]: !isOpen }))}
                            className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 text-sm font-semibold text-slate-950 dark:text-[#E8EDEB] hover:bg-slate-50 dark:hover:bg-[#18384A] cursor-pointer"
                          >
                            <span>{faq.question}</span>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 shrink-0 text-slate-600 dark:text-[#8899A0]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 shrink-0 text-slate-600 dark:text-[#8899A0]" />
                            )}
                          </button>
                          {isOpen && (
                            <p className="px-4 pb-3.5 text-[13.5px] text-slate-800 dark:text-[#B8C7CC] leading-relaxed">
                              {faq.answer}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Interactive Self-Test MCQs */}
              <section className="pt-4 border-t border-slate-200 dark:border-[#1C3442] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display text-base font-bold text-slate-950 dark:text-[#E8EDEB]">
                      জিয়াউর রহমান সম্পর্কে MCQ অনুশীলন ({info.mcqs.length}টি প্রশ্ন)
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-[#8899A0] mt-0.5 font-mono-tabular">
                      Answered {answeredCount}/{info.mcqs.length} · Score {correctCount}/
                      {info.mcqs.length}
                    </p>
                  </div>

                  <div className="no-print flex items-center gap-2">
                    {answeredCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAnswers((prev) => {
                            const next = { ...prev };
                            info.mcqs.forEach((q) => {
                              delete next[q.id];
                            });
                            return next;
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-[#E8EDEB] bg-white dark:bg-[#112733] border border-slate-300 dark:border-[#244252] hover:bg-slate-100 dark:hover:bg-[#18384A] rounded-lg cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reset Quiz</span>
                      </button>
                    )}
                    {onLaunchPracticeSet && (
                      <button
                        type="button"
                        onClick={() => onLaunchPracticeSet(info.mcqs, info.titleEn)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-950 dark:text-[#001E2B] bg-emerald-50 dark:bg-[#00ED64] border border-emerald-300 dark:border-[#00ED64] hover:bg-emerald-100 dark:hover:bg-[#19F576] rounded-lg cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Open in Practice Desk</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {info.mcqs.map((q, qIdx) => {
                    const picked = selectedAnswers[q.id];
                    const isAnswered = picked !== undefined;
                    const isCorrect = picked === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className="p-4 sm:p-5 rounded-xl border border-slate-300/90 dark:border-[#1C3442] bg-white dark:bg-[#001E2B]/55 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="text-[15px] sm:text-base font-semibold text-slate-950 dark:text-[#E8EDEB] leading-relaxed">
                            <span className="font-mono-tabular text-slate-600 dark:text-[#8899A0] mr-1.5">
                              {qIdx + 1}.
                            </span>
                            {q.question}
                          </h5>
                          {isAnswered && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                                isCorrect
                                  ? 'text-emerald-800 dark:text-[#00ED64]'
                                  : 'text-rose-700 dark:text-[#FB7185]'
                              }`}
                            >
                              {isCorrect ? (
                                <>
                                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                  <span>সঠিক</span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-4 h-4" aria-hidden="true" />
                                  <span>ভুল</span>
                                </>
                              )}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const selectedThis = picked === optIdx;
                            const correctThis = q.correctIndex === optIdx;

                            let optionCls =
                              'bg-white dark:bg-[#112733] border-slate-300 dark:border-[#244252] text-slate-900 dark:text-[#E8EDEB] hover:border-emerald-600 dark:hover:border-[#00ED64] dark:hover:bg-[#18384A]';
                            if (isAnswered) {
                              if (correctThis) {
                                optionCls =
                                  'bg-emerald-50 border-emerald-600 text-emerald-950 dark:bg-[#023430] dark:border-[#00ED64] dark:text-[#E3FCF7] font-semibold';
                              } else if (selectedThis) {
                                optionCls =
                                  'bg-rose-50 border-rose-500 text-rose-950 dark:bg-[#2D1419] dark:border-2 dark:border-[#FB7185] dark:text-[#FFE4E6]';
                              } else {
                                optionCls =
                                  'bg-slate-100/80 dark:bg-[#0B2230] border-slate-300/80 dark:border-[#1C3442] text-slate-700 dark:text-[#8899A0]';
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={isAnswered}
                                onClick={() =>
                                  setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className={`min-h-[42px] px-3 py-2 rounded-lg border text-left text-sm flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-default ${optionCls}`}
                              >
                                <span className="font-semibold shrink-0">
                                  {OPTION_LABELS[optIdx]})
                                </span>
                                <span className="font-shonar-bangla text-[16px] leading-snug">
                                  {opt}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {isAnswered && (
                          <p className="text-xs sm:text-[13.5px] text-slate-800 dark:text-[#E3FCF7] pt-2 border-t border-slate-200 dark:border-[#1C3442] leading-relaxed">
                            <span className="font-semibold text-slate-950 dark:text-[#00ED64]">
                              ব্যাখ্যা:{' '}
                            </span>
                            <RichTextWithLinks text={q.explanation} kind="link" />
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </article>
        );
      })}
    </div>
  );
}
