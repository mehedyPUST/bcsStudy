import assert from 'node:assert/strict';
import test from 'node:test';
import {
  sampleArraySparse,
  sortByDualKey,
} from '@/src/lib/mcqAlgorithms';
import {
  isBcsQuestion,
  isRecentAffairsQuestion,
  normalizeQuestionGroup,
} from '@/src/lib/questionClassification';
import {
  asPlainRecord,
  sanitizeBankQuestionFields,
  sanitizeMiscInfoFields,
} from '@/src/lib/server/mongodb';
import {
  buildRateLimitHeaders,
  clearRateLimitBucketsForTest,
  consumeRateLimit,
  createRateLimitedResponse,
} from '@/src/lib/server/rateLimit';
import {
  assertValidString,
  emailToDocId,
  isAdminEmail,
  isValidDateKey,
  isValidDocumentId,
  isValidGmailAddress,
  truncateUtf8,
  utf8ByteLength,
} from '@/src/lib/validation';
import {
  DEFAULT_UI_PREFERENCES,
  getMetaThemeColor,
  sanitizeUiPreferences,
} from '@/src/lib/uiPreferences';
import {
  HAPTIC_PATTERNS,
  getHapticsEnabled,
  hapticCorrect,
  hapticTap,
  resetHapticStateForTest,
  setHapticsEnabled,
  triggerHaptic,
} from '@/src/lib/haptics';
import {
  analyzeExamTimePerformance,
  buildWeeklyStudyMomentum,
  computeQuestionSchedule,
  sortQuestionsBySpacedReview,
} from '@/src/lib/spacedRepetition';
import {
  BACKUP_SCHEMA_VERSION,
  buildWorkspaceBackupEnvelope,
  escapeCsvCell,
  parseAndVerifyBackupEnvelope,
} from '@/src/lib/workspaceBackup';

test('validation: Gmail allowlist, ID safety, date keys, and UTF-8 Bangla truncation', () => {
  assert.equal(isValidGmailAddress('Candidate.BCS+47@gmail.com'), true);
  assert.equal(isValidGmailAddress('candidate@yahoo.com'), false);
  assert.equal(isValidGmailAddress('bad space@gmail.com'), false);
  assert.equal(isAdminEmail('MEHEDY.PUST@GMAIL.COM'), true);
  assert.equal(isAdminEmail('other@gmail.com'), false);

  assert.equal(
    emailToDocId('Mehedy.Pust+1@gmail.com'),
    'mehedy__dot__pust__plus__1__at__gmail__dot__com'
  );

  assert.equal(isValidDateKey('2026-12-10'), true);
  assert.equal(isValidDateKey('2026-13-01'), false);
  assert.equal(isValidDateKey('1999-05-01'), false);

  assert.equal(isValidDocumentId('q_bn_47_01'), true);
  assert.equal(isValidDocumentId('../secret'), false);
  assert.equal(isValidDocumentId('bad$id'), false);

  const bangla = 'বাংলাদেশ সরকারি কর্ম কমিশন বিসিএস প্রস্তুতি';
  const truncated = truncateUtf8(bangla, 24);
  assert.ok(utf8ByteLength(truncated) <= 24);
  assert.ok(truncated.length > 0);

  assert.throws(() => assertValidString('   ', 'Title', 1, 50), /cannot be empty/i);
});

test('questionClassification: enforces strict BCS vs Recent Affairs & Non-BCS boundaries', () => {
  const recentByPrefix = {
    id: 'recent_2026_01',
    bcsBatch: '47th BCS',
    batchGroup: '45th-50th' as const,
  };
  assert.equal(isRecentAffairsQuestion(recentByPrefix), true);
  assert.equal(isBcsQuestion(recentByPrefix), false);

  const normalized = normalizeQuestionGroup({
    id: 'q_custom_recent',
    subjectId: 'bangladesh',
    question: 'Sample?',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 0,
    explanation: '',
    source: 'Daily',
    bcsBatch: 'Recent (2026)',
    batchGroup: '45th-50th',
  });
  assert.equal(normalized.batchGroup, 'recent-affairs');

  assert.equal(
    isBcsQuestion({ id: 'q_46_1', bcsBatch: '46th BCS', batchGroup: '45th-50th' }),
    true
  );
  assert.equal(
    isBcsQuestion({ id: 'live_1', bcsBatch: 'Live MCQ', batchGroup: 'live-mcq' }),
    false
  );
  assert.equal(
    isBcsQuestion({ id: 'psc_1', bcsBatch: 'PSC Non-Cadre', batchGroup: 'psc-non-cadre' }),
    false
  );
});

test('server/mongodb: rejects NoSQL operator keys & prototype pollution and sanitizes records', () => {
  assert.throws(
    () => asPlainRecord({ $where: '1 == 1', question: 'test' }),
    /Unsafe property key/i
  );
  assert.throws(
    () => asPlainRecord(JSON.parse('{"__proto__": {"admin": true}}')),
    /Unsafe property key/i
  );

  const sanitizedBank = sanitizeBankQuestionFields('user_1', 'recent_01', {
    subjectId: 'international',
    bcsBatch: 'Recent (2026)',
    batchGroup: '45th-50th',
    question: 'Which summit was held in Dhaka?',
    options: ['Opt 1', 'Opt 2', 'Opt 3', 'Opt 4'],
    correctIndex: 9,
    explanation: 'Verified explanation',
    source: 'Test',
    updatedNote: '',
    isCustom: true,
  });
  assert.equal(sanitizedBank.batchGroup, 'recent-affairs');
  assert.equal(sanitizedBank.correctIndex, 3);

  const sanitizedMisc = sanitizeMiscInfoFields('user_1', 'misc_1', {
    categoryId: 'international-orgs',
    subjectId: 'international',
    title: 'BIMSTEC Headquarters',
    subtitle: 'Dhaka',
    summary: 'Regional organization.',
    facts: [{ label: 'HQ', value: 'Dhaka, Bangladesh', recallHighlight: 'Dhaka' }],
    extraPoints: ['Founded 1997'],
    examTip: 'Often confused with SAARC',
    keywords: ['bimstec', 'dhaka'],
  });
  assert.equal(sanitizedMisc.facts.length, 1);
  assert.equal(sanitizedMisc.facts[0]?.recallHighlight, 'Dhaka');
});

test('server/rateLimit: enforces sliding-window quotas, headers, 429 responses, and resets', () => {
  clearRateLimitBucketsForTest();
  const cfg = { bucket: 'test-ai', limit: 3, windowMs: 10_000 };
  const t0 = 1_700_000_000_000;

  const d1 = consumeRateLimit('uid_1', cfg, t0);
  const d2 = consumeRateLimit('uid_1', cfg, t0 + 500);
  const d3 = consumeRateLimit('uid_1', cfg, t0 + 1000);
  const d4 = consumeRateLimit('uid_1', cfg, t0 + 1500);

  assert.equal(d1.allowed, true);
  assert.equal(d1.remaining, 2);
  assert.equal(d3.allowed, true);
  assert.equal(d3.remaining, 0);
  assert.equal(d4.allowed, false);
  assert.equal(d4.remaining, 0);
  assert.ok(d4.retryAfterSeconds >= 1);

  const headers = buildRateLimitHeaders(d4);
  assert.equal(headers['X-RateLimit-Limit'], '3');
  assert.equal(headers['X-RateLimit-Remaining'], '0');
  assert.ok(Number(headers['Retry-After']) >= 1);

  const res429 = createRateLimitedResponse(d4, 'req_test_123');
  assert.equal(res429.status, 429);
  assert.equal(res429.headers.get('X-Request-Id'), 'req_test_123');
  assert.equal(res429.headers.get('Cache-Control'), 'no-store, max-age=0');

  // Sliding window expires t0 and t0+500 at t0+10_500, keeping t0+1000 active -> remaining 1
  const dPartialDecay = consumeRateLimit('uid_1', cfg, t0 + 10_500);
  assert.equal(dPartialDecay.allowed, true);
  assert.equal(dPartialDecay.remaining, 1);

  // After full window passes past t0+10_500, capacity resets cleanly
  const dAfterFullWindow = consumeRateLimit('uid_1', cfg, t0 + 21_000);
  assert.equal(dAfterFullWindow.allowed, true);
  assert.equal(dAfterFullWindow.remaining, 2);
});

test('workspaceBackup: SHA-256 verification catches tampering and CSV escaping prevents formula injection', async () => {
  const envelope = await buildWorkspaceBackupEnvelope({
    profile: {
      uid: 'uid_1',
      displayName: 'Mehedy Hasan',
      targetBcs: '47th BCS',
      dailyGoalMinutes: 240,
      examDate: '2026-12-30',
    },
    syllabusMap: {
      bn_01: {
        userId: 'uid_1',
        topicId: 'bn_01',
        subjectId: 'bangla',
        status: 'mastered',
        confidence: 5,
      },
    },
    notes: [
      {
        id: 'note_1',
        userId: 'uid_1',
        subjectId: 'bangla',
        title: 'চর্যাপদ',
        content: 'আদি নিদর্শন',
        pinned: true,
      },
    ],
    tasks: [],
    sessions: [{ id: 'ses_1', userId: 'uid_1', subjectId: 'bangla', minutes: 45, note: 'Revision' }],
    modelTests: [],
    customQuestions: [],
    miscInfo: [],
  });

  assert.equal(envelope.schema, BACKUP_SCHEMA_VERSION);
  assert.match(envelope.sha256, /^[a-f0-9]{64}$/);
  assert.equal(envelope.stats.notes, 1);
  assert.equal(envelope.stats.syllabusTopics, 1);

  const raw = JSON.stringify(envelope);
  const verified = await parseAndVerifyBackupEnvelope(raw);
  assert.equal(verified.data.notes[0]?.title, 'চর্যাপদ');
  assert.equal(verified.sha256, envelope.sha256);

  // Tamper with payload after signing
  const tampered = JSON.parse(raw) as typeof envelope;
  tampered.data.notes[0].title = 'Tampered Note';
  await assert.rejects(
    () => parseAndVerifyBackupEnvelope(JSON.stringify(tampered)),
    /SHA-256 mismatch/i
  );

  // CSV formula neutralization
  assert.equal(escapeCsvCell('=HYPERLINK("http://evil")'), `"'=HYPERLINK(""http://evil"")"`);
  assert.equal(escapeCsvCell('+1+1'), "'+1+1");
  assert.equal(escapeCsvCell('normal, value'), '"normal, value"');
});

test('mcqAlgorithms: sparse sampler and dual-key sort behave deterministically without mutation', () => {
  const input = Array.from({ length: 100 }, (_, i) => i + 1);
  const sparse = sampleArraySparse(input, 10);
  assert.equal(sparse.length, 10);
  assert.equal(new Set(sparse).size, 10);
  assert.equal(input.length, 100);

  const dense = sampleArraySparse(input, 80);
  assert.equal(dense.length, 80);
  assert.equal(new Set(dense).size, 80);

  const sorted = sortByDualKey(
    [
      { id: 'b', score: 10, idx: 2 },
      { id: 'a', score: 10, idx: 1 },
      { id: 'c', score: 20, idx: 3 },
    ],
    (item) => [item.score, item.idx]
  );
  assert.deepEqual(
    sorted.map((x) => x.id),
    ['c', 'a', 'b']
  );
});

test('uiPreferences: defaults to Enterprise Standard, migrates legacy eyeShield flag, and validates bounds', () => {
  assert.equal(DEFAULT_UI_PREFERENCES.colorProfile, 'standard');
  assert.equal(DEFAULT_UI_PREFERENCES.theme, 'light');
  assert.equal(getMetaThemeColor('light', 'standard'), '#2563EB');
  assert.equal(getMetaThemeColor('dark', 'standard'), '#090D16');
  assert.equal(getMetaThemeColor('light', 'eye-comfort'), '#276347');
  assert.equal(getMetaThemeColor('dark', 'eye-comfort'), '#11100D');
  assert.equal(getMetaThemeColor('light', 'daraz'), '#F85606');
  assert.equal(getMetaThemeColor('dark', 'daraz'), '#151210');

  const legacyEyeShield = sanitizeUiPreferences({
    theme: 'dark',
    eyeShield: true,
    readingScale: 'large',
    readingMeasure: 'wide',
    reducedMotion: true,
    hapticFeedback: false,
  });
  assert.deepEqual(legacyEyeShield, {
    theme: 'dark',
    colorProfile: 'eye-comfort',
    readingScale: 'large',
    readingMeasure: 'wide',
    reducedMotion: true,
    hapticFeedback: false,
  });

  const darazPrefs = sanitizeUiPreferences({
    theme: 'light',
    colorProfile: 'daraz',
  });
  assert.equal(darazPrefs.colorProfile, 'daraz');
  assert.equal(darazPrefs.hapticFeedback, true);

  const malformed = sanitizeUiPreferences({
    theme: 'neon',
    colorProfile: 'invalid',
    readingScale: 'huge',
    readingMeasure: 'narrow',
    reducedMotion: 'yes',
    hapticFeedback: 'sometimes',
  });
  assert.deepEqual(malformed, DEFAULT_UI_PREFERENCES);
});

test('haptics: validates semantic patterns, enable toggle, priority cooldown, and safe fallback', () => {
  resetHapticStateForTest();
  assert.equal(getHapticsEnabled(), true);
  assert.deepEqual(HAPTIC_PATTERNS.correct, [12, 32, 18]);
  assert.deepEqual(HAPTIC_PATTERNS.wrong, [26, 36, 26]);

  const originalNavigator = globalThis.navigator;
  const calls: Array<number | number[]> = [];
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      vibrate: (pattern: number | number[]) => {
        calls.push(pattern);
        return true;
      },
    },
  });

  try {
    assert.equal(hapticCorrect(), true);
    // Trailing generic tap immediately after priority feedback should be suppressed
    assert.equal(hapticTap(), false);
    assert.equal(calls.length, 1);

    setHapticsEnabled(false);
    assert.equal(getHapticsEnabled(), false);
    assert.equal(hapticCorrect(), false);
    assert.equal(triggerHaptic('correct', { force: true }), true);
    assert.equal(calls.length, 3); // vibrate(0) on disable + forced pulse
  } finally {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: originalNavigator,
    });
    resetHapticStateForTest();
  }
});

test('spacedRepetition: Leitner schedule, review ordering, 7-day momentum, and exam timing diagnostics', () => {
  const nowMs = Date.parse('2026-12-10T10:00:00Z');
  const dayMs = 24 * 60 * 60 * 1000;
  const mockTs = (ms: number) =>
    ({
      seconds: Math.floor(ms / 1000),
      nanoseconds: 0,
      toDate: () => new Date(ms),
      toMillis: () => ms,
    }) as unknown as NonNullable<Parameters<typeof computeQuestionSchedule>[0]>['updatedAt'];

  assert.equal(computeQuestionSchedule(undefined, nowMs).stage, 'new');
  assert.equal(computeQuestionSchedule(undefined, nowMs).isDue, false);

  const wrongProg = {
    userId: 'u1',
    questionId: 'q_wrong',
    subjectId: 'bangla' as const,
    attempts: 2,
    correctCount: 1,
    lastWrong: true,
    bookmarked: false,
    updatedAt: mockTs(nowMs - 2 * dayMs),
  };
  const wrongSched = computeQuestionSchedule(wrongProg, nowMs);
  assert.equal(wrongSched.stage, 'relearn');
  assert.equal(wrongSched.isDue, true);
  assert.equal(wrongSched.badgeLabel, 'Re-learn');

  const dueProg = {
    userId: 'u1',
    questionId: 'q_due',
    subjectId: 'english' as const,
    attempts: 2,
    correctCount: 2,
    lastWrong: false,
    bookmarked: false,
    updatedAt: mockTs(nowMs - 5 * dayMs),
  };
  const dueSched = computeQuestionSchedule(dueProg, nowMs);
  assert.equal(dueSched.intervalDays, 3);
  assert.equal(dueSched.isDue, true);
  assert.equal(dueSched.overdueDays, 2);

  const futureProg = {
    userId: 'u1',
    questionId: 'q_future',
    subjectId: 'math' as const,
    attempts: 4,
    correctCount: 4,
    lastWrong: false,
    bookmarked: false,
    updatedAt: mockTs(nowMs - 2 * dayMs),
  };
  const futureSched = computeQuestionSchedule(futureProg, nowMs);
  assert.equal(futureSched.stage, 'mastered');
  assert.equal(futureSched.intervalDays, 14);
  assert.equal(futureSched.isDue, false);
  assert.equal(futureSched.badgeLabel, '+14d');

  const makeQ = (id: string) => ({
    id,
    subjectId: 'bangla' as const,
    bcsBatch: '46th BCS',
    question: `Q ${id}`,
    options: ['A', 'B', 'C', 'D'] as [string, string, string, string],
    correctIndex: 0,
    explanation: '',
    source: 'PSC',
  });
  const sorted = sortQuestionsBySpacedReview(
    [makeQ('q_future'), makeQ('q_new'), makeQ('q_due'), makeQ('q_wrong')],
    { q_wrong: wrongProg, q_due: dueProg, q_future: futureProg },
    nowMs
  );
  assert.deepEqual(
    sorted.map((q) => q.id),
    ['q_wrong', 'q_due', 'q_new', 'q_future']
  );

  const momentum = buildWeeklyStudyMomentum(
    [
      { id: 's1', userId: 'u1', subjectId: 'bangla', minutes: 45, note: '', createdAt: mockTs(nowMs) },
      { id: 's2', userId: 'u1', subjectId: 'english', minutes: 60, note: '', createdAt: mockTs(nowMs - 2 * dayMs) },
    ],
    [
      {
        id: 'm1',
        userId: 'u1',
        mode: 'full_mock',
        subjectFilter: 'all',
        title: '47th BCS Mock',
        score: 140,
        totalQuestions: 200,
        answeredCount: 170,
        correctCount: 150,
        wrongCount: 20,
        durationSeconds: 3600,
        createdAt: mockTs(nowMs - 2 * dayMs),
      },
    ],
    nowMs
  );
  assert.equal(momentum.days.length, 7);
  assert.equal(momentum.totalMinutes, 105);
  assert.equal(momentum.totalMocks, 1);
  assert.equal(momentum.activeDays, 2);
  assert.equal(momentum.days[6]?.isToday, true);
  assert.equal(momentum.days[6]?.minutes, 45);

  const diag = analyzeExamTimePerformance(
    [makeQ('q1'), makeQ('q2'), makeQ('q3')],
    { q1: 0, q2: 1, q3: 2 },
    { q1: 24, q2: 7, q3: 75 }
  );
  assert.equal(diag.avgCorrectSec, 24);
  assert.equal(diag.avgWrongSec, 41);
  assert.deepEqual(diag.rushedErrors.map((q) => q.id), ['q2']);
  assert.deepEqual(diag.timeSinkErrors.map((q) => q.id), ['q3']);
  assert.equal(diag.slowestQuestion?.question.id, 'q3');
});

test('recentAffairsArchive: 2026 compressed dataset contains 830 clean Q&As and no PDFs exist in repo', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const zlib = await import('node:zlib');

  const gzPath = path.resolve(process.cwd(), 'public/data/recent_affairs_2026.json.gz');
  assert.equal(fs.existsSync(gzPath), true);

  const rawJson = zlib.gunzipSync(fs.readFileSync(gzPath)).toString('utf8');
  const payload = JSON.parse(rawJson) as {
    version: number;
    total: number;
    collections: Array<{ id: string; count: number }>;
    items: Array<{
      id: string;
      collectionId: string;
      serial: number;
      monthId: string;
      monthLabelBn: string;
      subjectId: string;
      question: string;
      answer: string;
    }>;
  };

  assert.equal(payload.total, 830);
  assert.equal(payload.items.length, 830);
  assert.equal(new Set(payload.items.map((x) => x.id)).size, 830);

  const special51Count = payload.items.filter(
    (x) => x.collectionId === 'special-bcs-51-2026'
  ).length;
  const julSepCount = payload.items.filter(
    (x) => x.collectionId === 'bcs-jul-sep-2026'
  ).length;
  assert.equal(special51Count, 630);
  assert.equal(julSepCount, 200);

  for (const item of payload.items) {
    assert.ok(item.question.trim().length > 0);
    assert.ok(item.answer.trim().length > 0);
  }

  const walkForPdfs = (dir: string): string[] => {
    if (!fs.existsSync(dir)) return [];
    const found: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        found.push(...walkForPdfs(full));
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) {
        found.push(full);
      }
    }
    return found;
  };

  assert.deepEqual(walkForPdfs(path.resolve(process.cwd(), 'public')), []);
  assert.deepEqual(walkForPdfs(path.resolve(process.cwd(), 'src')), []);
});
