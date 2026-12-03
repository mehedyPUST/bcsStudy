'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Clock,
  Database,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Timer,
  X,
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { AuthGate } from '@/src/components/AuthGate';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { ModelTestView } from '@/src/components/ModelTestView';
import { NotesView } from '@/src/components/NotesView';
import { OverviewView } from '@/src/components/OverviewView';
import { PracticeView } from '@/src/components/PracticeView';
import { QuestionBankPanel } from '@/src/components/QuestionBankPanel';
import { StudyLogView } from '@/src/components/StudyLogView';
import { SyllabusView } from '@/src/components/SyllabusView';
import { AuthProvider, useAuth } from '@/src/contexts/AuthContext';
import { CURATED_MCQ_BANK } from '@/src/data/bcsData';
import {
  seedQuestionBankToFirestore,
  subscribeUserCollection,
  type BankQuestionRecord,
  type CustomQuestionRecord,
  type ModelTestResultRecord,
  type StudyNoteRecord,
  type StudySessionRecord,
  type StudyTaskRecord,
} from '@/src/lib/bcsStore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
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
    { id: 'question-bank', label: 'Question Bank', icon: Database },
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
  const [practiceLaunch, setPracticeLaunch] = useState<{
    questions: McqQuestion[];
    label: string;
  } | null>(null);
  const [modelTestLaunch, setModelTestLaunch] = useState<{
    questions: McqQuestion[];
    label: string;
  } | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [syllabusItems, setSyllabusItems] = useState<
    (SyllabusProgressRecord & { id: string })[]
  >([]);
  const [questionProgItems, setQuestionProgItems] = useState<
    (QuestionProgressRecord & { id: string })[]
  >([]);
  const [bankQuestions, setBankQuestions] = useState<BankQuestionRecord[]>([]);
  const [bankLoaded, setBankLoaded] = useState(false);
  const [archiveQuestions, setArchiveQuestions] = useState<McqQuestion[]>([]);
  const [customQuestions, setCustomQuestions] = useState<CustomQuestionRecord[]>([]);
  const [modelTests, setModelTests] = useState<ModelTestResultRecord[]>([]);
  const [notes, setNotes] = useState<StudyNoteRecord[]>([]);
  const [tasks, setTasks] = useState<StudyTaskRecord[]>([]);
  const [sessions, setSessions] = useState<StudySessionRecord[]>([]);

  const seededForUidRef = useRef<string | null>(null);

  // Load the full 10th–50th BCS static archive lazily so Firestore Spark reads stay minimal
  useEffect(() => {
    let cancelled = false;
    fetch('/data/bcs_archive.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data: McqQuestion[]) => {
        if (!cancelled && Array.isArray(data)) {
          setArchiveQuestions(data);
        }
      })
      .catch(() => {
        // Keep curated highlights available even if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user || !profileReady) {
      setSyllabusItems([]);
      setQuestionProgItems([]);
      setBankQuestions([]);
      setBankLoaded(false);
      setCustomQuestions([]);
      setModelTests([]);
      setNotes([]);
      setTasks([]);
      setSessions([]);
      seededForUidRef.current = null;
      return;
    }

    const bankPath = `users/${user.uid}/questionBank`;
    const bankQuery = query(
      collection(db, 'users', user.uid, 'questionBank'),
      where('userId', '==', user.uid)
    );
    const unsubBank = onSnapshot(
      bankQuery,
      (snapshot) => {
        const rows = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<BankQuestionRecord, 'id'>),
        }));
        setBankQuestions(rows);
        setBankLoaded(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, bankPath);
      }
    );

    const unsubs = [
      unsubBank,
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

  // Automatically hydrate the user's Firestore questionBank with the 10th-50th BCS archive once
  useEffect(() => {
    if (!user || !profileReady || !bankLoaded) return;
    if (seededForUidRef.current === user.uid) return;
    seededForUidRef.current = user.uid;

    const existingIds = new Set(bankQuestions.map((q) => q.id));
    const missingCount = CURATED_MCQ_BANK.filter((q) => !existingIds.has(q.id)).length;
    if (missingCount > 0) {
      void seedQuestionBankToFirestore(user.uid, CURATED_MCQ_BANK, existingIds);
    }
  }, [user, profileReady, bankLoaded, bankQuestions]);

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
    const dbById = new Map<string, McqQuestion>();
    const customFromDb: McqQuestion[] = [];

    bankQuestions.forEach((bq) => {
      const mapped: McqQuestion = {
        id: bq.id,
        subjectId: bq.subjectId,
        question: bq.question,
        options: bq.options,
        correctIndex: bq.correctIndex,
        explanation: bq.explanation,
        source: bq.source,
        bcsBatch: bq.bcsBatch,
        batchGroup: bq.batchGroup,
        updatedNote: bq.updatedNote || undefined,
        isCustom: bq.isCustom,
        inDatabase: true,
      };
      dbById.set(bq.id, mapped);
      if (bq.isCustom) {
        customFromDb.push(mapped);
      }
    });

    const legacyCustom: McqQuestion[] = customQuestions
      .filter((cq) => !dbById.has(cq.id))
      .map((cq) => ({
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
        inDatabase: true,
      }));

    const curatedMerged: McqQuestion[] = CURATED_MCQ_BANK.map(
      (q) => dbById.get(q.id) ?? { ...q, inDatabase: false }
    );

    const curatedIds = new Set(CURATED_MCQ_BANK.map((q) => q.id));
    const extraCustomDb = customFromDb.filter((q) => !curatedIds.has(q.id));
    const customAndCuratedIds = new Set<string>([
      ...curatedIds,
      ...extraCustomDb.map((q) => q.id),
      ...legacyCustom.map((q) => q.id),
    ]);
    const archiveMerged: McqQuestion[] = archiveQuestions
      .filter((q) => !customAndCuratedIds.has(q.id))
      .map((q) => dbById.get(q.id) ?? { ...q, inDatabase: false });

    return [...extraCustomDb, ...legacyCustom, ...curatedMerged, ...archiveMerged];
  }, [bankQuestions, customQuestions, archiveQuestions]);

  const handleNavigate = (
    view: AppView,
    subjectFilter: SubjectId | 'all' = 'all',
    mode: 'all' | 'bookmarked' | 'mistakes' | 'custom' = 'all'
  ) => {
    setPracticeLaunch(null);
    setModelTestLaunch(null);
    setPracticeSubject(subjectFilter);
    setPracticeMode(mode);
    setActiveView(view);
    setMobileNavOpen(false);
  };

  const handleLaunchPracticeSet = (questions: McqQuestion[], label: string) => {
    setPracticeLaunch({ questions, label });
    setActiveView('practice');
    setMobileNavOpen(false);
  };

  const handleLaunchModelTest = (questions: McqQuestion[], label: string) => {
    setModelTestLaunch({ questions, label });
    setActiveView('model-test');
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
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-150 lg:static lg:translate-x-0 ${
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
        <header className="no-print bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-4">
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
              allQuestions={allQuestions}
              dbSyncedCount={bankQuestions.length}
              syllabusProgress={syllabusMap}
              questionProgress={questionProgressMap}
              modelTests={modelTests}
              tasks={tasks}
              sessions={sessions}
              onNavigate={handleNavigate}
              onLaunchPracticeSet={handleLaunchPracticeSet}
              onLaunchModelTest={handleLaunchModelTest}
            />
          )}
          {activeView === 'question-bank' && (
            <div className="space-y-6">
              <div className="no-print">
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Real BCS Question Bank &amp; Archive
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Search 10th–50th BCS questions, review updated statutory answers, edit records,
                  or import and export JSON backups from your Firestore database.
                </p>
              </div>
              <QuestionBankPanel
                allQuestions={allQuestions}
                questionProgress={questionProgressMap}
                dbSyncedCount={bankQuestions.length}
                onNavigate={handleNavigate}
                onLaunchPracticeSet={handleLaunchPracticeSet}
                onLaunchModelTest={handleLaunchModelTest}
              />
            </div>
          )}
          {activeView === 'syllabus' && (
            <SyllabusView
              syllabusProgress={syllabusMap}
              initialSubject={practiceSubject}
              allQuestions={allQuestions}
              onPracticeSubject={(subId) => handleNavigate('practice', subId, 'all')}
            />
          )}
          {activeView === 'practice' && (
            <PracticeView
              allQuestions={allQuestions}
              questionProgress={questionProgressMap}
              initialSubject={practiceSubject}
              initialMode={practiceMode}
              launchQuestions={practiceLaunch?.questions ?? null}
              launchLabel={practiceLaunch?.label ?? null}
              onClearLaunch={() => setPracticeLaunch(null)}
            />
          )}
          {activeView === 'model-test' && (
            <ModelTestView
              allQuestions={allQuestions}
              questionProgress={questionProgressMap}
              modelTests={modelTests}
              launchQuestions={modelTestLaunch?.questions ?? null}
              launchLabel={modelTestLaunch?.label ?? null}
              onClearLaunch={() => setModelTestLaunch(null)}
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
