'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Clock,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Timer,
  X,
} from 'lucide-react';
import { AuthGate } from '@/src/components/AuthGate';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { ModelTestView } from '@/src/components/ModelTestView';
import { NotesView } from '@/src/components/NotesView';
import { OverviewView } from '@/src/components/OverviewView';
import { PracticeView } from '@/src/components/PracticeView';
import { StudyLogView } from '@/src/components/StudyLogView';
import { SyllabusView } from '@/src/components/SyllabusView';
import { AuthProvider, useAuth } from '@/src/contexts/AuthContext';
import { CURATED_MCQ_BANK } from '@/src/data/bcsData';
import {
  subscribeUserCollection,
  type CustomQuestionRecord,
  type ModelTestResultRecord,
  type StudyNoteRecord,
  type StudySessionRecord,
  type StudyTaskRecord,
} from '@/src/lib/bcsStore';
import type {
  AppView,
  McqQuestion,
  QuestionProgressRecord,
  SubjectId,
  SyllabusProgressRecord,
} from '@/src/types/bcs';

const NAV_ITEMS: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] =
  [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'syllabus', label: 'Syllabus Tracker', icon: CheckSquare },
    { id: 'practice', label: 'MCQ Practice', icon: BookOpen },
    { id: 'model-test', label: 'Model Test', icon: Timer },
    { id: 'notes', label: 'Notes & Mistakes', icon: FileText },
    { id: 'study-log', label: 'Focus & Study Log', icon: Clock },
  ];

function WorkspaceContent() {
  const { user, profile, authLoading, profileReady, signOutUser } = useAuth();
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [practiceSubject, setPracticeSubject] = useState<SubjectId | 'all'>('all');
  const [practiceMode, setPracticeMode] = useState<'all' | 'bookmarked' | 'mistakes' | 'custom'>(
    'all'
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [syllabusItems, setSyllabusItems] = useState<
    (SyllabusProgressRecord & { id: string })[]
  >([]);
  const [questionProgItems, setQuestionProgItems] = useState<
    (QuestionProgressRecord & { id: string })[]
  >([]);
  const [customQuestions, setCustomQuestions] = useState<CustomQuestionRecord[]>([]);
  const [modelTests, setModelTests] = useState<ModelTestResultRecord[]>([]);
  const [notes, setNotes] = useState<StudyNoteRecord[]>([]);
  const [tasks, setTasks] = useState<StudyTaskRecord[]>([]);
  const [sessions, setSessions] = useState<StudySessionRecord[]>([]);

  useEffect(() => {
    if (!user || !profileReady) {
      setSyllabusItems([]);
      setQuestionProgItems([]);
      setCustomQuestions([]);
      setModelTests([]);
      setNotes([]);
      setTasks([]);
      setSessions([]);
      return;
    }

    const unsubs = [
      subscribeUserCollection<SyllabusProgressRecord & { id: string }>(
        user.uid,
        'syllabusProgress',
        setSyllabusItems
      ),
      subscribeUserCollection<QuestionProgressRecord & { id: string }>(
        user.uid,
        'questionProgress',
        setQuestionProgItems
      ),
      subscribeUserCollection<CustomQuestionRecord>(
        user.uid,
        'customQuestions',
        setCustomQuestions,
        'createdAt'
      ),
      subscribeUserCollection<ModelTestResultRecord>(
        user.uid,
        'modelTestResults',
        setModelTests,
        'createdAt'
      ),
      subscribeUserCollection<StudyNoteRecord>(
        user.uid,
        'studyNotes',
        setNotes,
        'updatedAt'
      ),
      subscribeUserCollection<StudyTaskRecord>(
        user.uid,
        'studyTasks',
        setTasks,
        'createdAt'
      ),
      subscribeUserCollection<StudySessionRecord>(
        user.uid,
        'studySessions',
        setSessions,
        'createdAt'
      ),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [user, profileReady]);

  const syllabusMap = useMemo(() => {
    const map: Record<string, SyllabusProgressRecord> = {};
    syllabusItems.forEach((item) => {
      map[item.topicId] = item;
    });
    return map;
  }, [syllabusItems]);

  const questionProgressMap = useMemo(() => {
    const map: Record<string, QuestionProgressRecord> = {};
    questionProgItems.forEach((item) => {
      map[item.questionId] = item;
    });
    return map;
  }, [questionProgItems]);

  const allQuestions: McqQuestion[] = useMemo(() => {
    const customMapped: McqQuestion[] = customQuestions.map((cq) => ({
      id: cq.id,
      subjectId: cq.subjectId,
      question: cq.question,
      options: cq.options,
      correctIndex: cq.correctIndex,
      explanation: cq.explanation,
      source: cq.source,
      bcsBatch: 'My Bank',
      batchGroup: 'custom',
      isCustom: true,
    }));
    return [...customMapped, ...CURATED_MCQ_BANK];
  }, [customQuestions]);

  const handleNavigate = (
    view: AppView,
    subjectFilter: SubjectId | 'all' = 'all',
    mode: 'all' | 'bookmarked' | 'mistakes' | 'custom' = 'all'
  ) => {
    setPracticeSubject(subjectFilter);
    setPracticeMode(mode);
    setActiveView(view);
    setMobileNavOpen(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="text-sm text-slate-600">Loading your BCS study workspace...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate />;
  }

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeView)?.label ?? 'Overview';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-5 h-5 text-emerald-800 shrink-0" />
              <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
                BCS Prep Desk
              </span>
            </div>
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Primary Workspace Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-emerald-800' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="px-2">
            <div className="text-sm font-medium text-slate-900 truncate">
              {profile?.displayName ?? user.displayName ?? 'Aspirant'}
            </div>
            <div className="text-xs text-slate-500 truncate">
              {profile?.targetBcs ?? '47th BCS'}
            </div>
          </div>
          <button
            type="button"
            onClick={signOutUser}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span>Workspace</span>
              <span className="mx-2" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900">{activeNavLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleNavigate('model-test')}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Model Test
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8">
          {activeView === 'overview' && (
            <OverviewView
              syllabusProgress={syllabusMap}
              questionProgress={questionProgressMap}
              modelTests={modelTests}
              tasks={tasks}
              sessions={sessions}
              onNavigate={handleNavigate}
            />
          )}
          {activeView === 'syllabus' && (
            <SyllabusView
              syllabusProgress={syllabusMap}
              initialSubject={practiceSubject}
            />
          )}
          {activeView === 'practice' && (
            <PracticeView
              allQuestions={allQuestions}
              questionProgress={questionProgressMap}
              initialSubject={practiceSubject}
              initialMode={practiceMode}
            />
          )}
          {activeView === 'model-test' && (
            <ModelTestView
              allQuestions={allQuestions}
              questionProgress={questionProgressMap}
              modelTests={modelTests}
            />
          )}
          {activeView === 'notes' && (
            <NotesView
              notes={notes}
              allQuestions={allQuestions}
              questionProgress={questionProgressMap}
              onNavigatePractice={handleNavigate}
            />
          )}
          {activeView === 'study-log' && <StudyLogView sessions={sessions} />}
        </main>
      </div>
    </div>
  );
}

export function WorkspaceApp() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <WorkspaceContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
