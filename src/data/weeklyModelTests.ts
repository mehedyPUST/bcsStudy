import type { SubjectId } from '@/src/types/bcs';

export interface WeeklyModelTestSection {
  subjectId: SubjectId;
  questionRange: string;
  page: number;
}

export interface WeeklyModelTestPaper {
  id: string;
  title: string;
  shortLabel: string;
  examDateLabel: string;
  provider: string;
  totalPages: number;
  totalQuestions: number;
  fileSizeLabel: string;
  localPdfUrl: string;
  sourceUrl: string;
  highlights: string;
  sections: WeeklyModelTestSection[];
}

export const WEEKLY_MODEL_TESTS: WeeklyModelTestPaper[] = [
  {
    id: '11-nov-2022',
    title: 'BCS Weekly Full Model Test — 11 November 2022',
    shortLabel: '11 Nov 2022',
    examDateLabel: '11 November 2022',
    provider: 'Live MCQ',
    totalPages: 45,
    totalQuestions: 200,
    fileSizeLabel: '1.0 MB',
    localPdfUrl: '/pdfs/bcs-weekly-model-test-11-nov-2022.pdf',
    sourceUrl:
      'https://elasticbeanstalk-ap-southeast-1-051040323559.s3.amazonaws.com/livemcq-files/media/uploads/BCS_Weekly_Full_Model_Test_by_Live_MCQ_11_November_2022.pdf',
    highlights: 'Full 200-mark BCS Preliminary model test with detailed solutions and textbook references.',
    sections: [
      { subjectId: 'bangla', questionRange: 'Q1–35', page: 2 },
      { subjectId: 'english', questionRange: 'Q36–70', page: 8 },
      { subjectId: 'bangladesh', questionRange: 'Q71–100', page: 16 },
      { subjectId: 'international', questionRange: 'Q101–120', page: 22 },
      { subjectId: 'geography', questionRange: 'Q121–130', page: 27 },
      { subjectId: 'science', questionRange: 'Q131–145', page: 29 },
      { subjectId: 'ict', questionRange: 'Q146–160', page: 32 },
      { subjectId: 'math', questionRange: 'Q161–175', page: 36 },
      { subjectId: 'mental', questionRange: 'Q176–190', page: 40 },
      { subjectId: 'ethics', questionRange: 'Q191–200', page: 43 },
    ],
  },
  {
    id: '18-nov-2022',
    title: 'BCS Weekly Full Model Test — 18 November 2022',
    shortLabel: '18 Nov 2022',
    examDateLabel: '18 November 2022',
    provider: 'Live MCQ',
    totalPages: 46,
    totalQuestions: 200,
    fileSizeLabel: '979 KB',
    localPdfUrl: '/pdfs/bcs-weekly-model-test-18-nov-2022.pdf',
    sourceUrl:
      'https://elasticbeanstalk-ap-southeast-1-051040323559.s3.amazonaws.com/livemcq-files/media/uploads/BCS_Weekly_Full_Model_Test_by_Live_MCQ_18_November_2022.pdf',
    highlights: 'Full 200-mark BCS Preliminary model test with detailed solutions and authentic references.',
    sections: [
      { subjectId: 'bangla', questionRange: 'Q1–35', page: 2 },
      { subjectId: 'english', questionRange: 'Q36–70', page: 9 },
      { subjectId: 'bangladesh', questionRange: 'Q71–100', page: 17 },
      { subjectId: 'international', questionRange: 'Q101–120', page: 23 },
      { subjectId: 'geography', questionRange: 'Q121–130', page: 28 },
      { subjectId: 'science', questionRange: 'Q131–145', page: 30 },
      { subjectId: 'ict', questionRange: 'Q146–160', page: 33 },
      { subjectId: 'math', questionRange: 'Q161–175', page: 37 },
      { subjectId: 'mental', questionRange: 'Q176–190', page: 40 },
      { subjectId: 'ethics', questionRange: 'Q191–200', page: 44 },
    ],
  },
  {
    id: '25-nov-2022',
    title: 'BCS Weekly Full Model Test — 25 November 2022',
    shortLabel: '25 Nov 2022',
    examDateLabel: '25 November 2022',
    provider: 'Live MCQ',
    totalPages: 46,
    totalQuestions: 200,
    fileSizeLabel: '1.0 MB',
    localPdfUrl: '/pdfs/bcs-weekly-model-test-25-nov-2022.pdf',
    sourceUrl:
      'https://elasticbeanstalk-ap-southeast-1-051040323559.s3.amazonaws.com/livemcq-files/media/uploads/BCS_Weekly_Full_Model_Test_by_Live_MCQ_25_November_2022.pdf',
    highlights: 'Full 200-mark BCS Preliminary model test with complete answer explanations and notes.',
    sections: [
      { subjectId: 'bangla', questionRange: 'Q1–35', page: 2 },
      { subjectId: 'english', questionRange: 'Q36–70', page: 9 },
      { subjectId: 'bangladesh', questionRange: 'Q71–100', page: 17 },
      { subjectId: 'international', questionRange: 'Q101–120', page: 24 },
      { subjectId: 'geography', questionRange: 'Q121–130', page: 28 },
      { subjectId: 'science', questionRange: 'Q131–145', page: 30 },
      { subjectId: 'ict', questionRange: 'Q146–160', page: 33 },
      { subjectId: 'math', questionRange: 'Q161–175', page: 36 },
      { subjectId: 'mental', questionRange: 'Q176–190', page: 40 },
      { subjectId: 'ethics', questionRange: 'Q191–200', page: 44 },
    ],
  },
];

export const WEEKLY_MODEL_TEST_MAP: Record<string, WeeklyModelTestPaper> = Object.fromEntries(
  WEEKLY_MODEL_TESTS.map((paper) => [paper.id, paper])
);
