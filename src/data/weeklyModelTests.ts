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
  sourceUrl: string;
  highlights: string;
  sections: WeeklyModelTestSection[];
}

export const WEEKLY_MODEL_TESTS: WeeklyModelTestPaper[] = [
  {
    id: '04-nov-2022',
    title: 'BCS Weekly Full Model Test — 04 November 2022',
    shortLabel: '04 Nov 2022',
    examDateLabel: '04 November 2022',
    provider: 'Live MCQ',
    totalPages: 51,
    totalQuestions: 200,
    fileSizeLabel: '820 KB',
    sourceUrl: '/assets/aistudio/mm2_1d38e33c.pdf',
    highlights: 'Full 200-mark BCS Preliminary model test with detailed solutions and authentic references.',
    sections: [
      { subjectId: 'bangla', questionRange: 'Q1–35', page: 2 },
      { subjectId: 'english', questionRange: 'Q36–70', page: 10 },
      { subjectId: 'math', questionRange: 'Q71–85', page: 17 },
      { subjectId: 'science', questionRange: 'Q86–100', page: 21 },
      { subjectId: 'ict', questionRange: 'Q101–115', page: 25 },
      { subjectId: 'mental', questionRange: 'Q116–130', page: 30 },
      { subjectId: 'bangladesh', questionRange: 'Q131–160', page: 34 },
      { subjectId: 'international', questionRange: 'Q161–180', page: 41 },
      { subjectId: 'geography', questionRange: 'Q181–190', page: 46 },
      { subjectId: 'ethics', questionRange: 'Q191–200', page: 49 },
    ],
  },
  {
    id: '11-nov-2022',
    title: 'BCS Weekly Full Model Test — 11 November 2022',
    shortLabel: '11 Nov 2022',
    examDateLabel: '11 November 2022',
    provider: 'Live MCQ',
    totalPages: 45,
    totalQuestions: 200,
    fileSizeLabel: '1.0 MB',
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
    sourceUrl: '/assets/aistudio/kk_87204c36.pdf',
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
  {
    id: '28-oct-2022',
    title: 'BCS Weekly Full Model Test — 28 October 2022',
    shortLabel: '28 Oct 2022',
    examDateLabel: '28 October 2022',
    provider: 'Live MCQ',
    totalPages: 47,
    totalQuestions: 200,
    fileSizeLabel: '1.1 MB',
    sourceUrl:
      'https://elasticbeanstalk-ap-southeast-1-051040323559.s3.amazonaws.com/livemcq-files/media/uploads/BCS_Weekly_Full_Model_Test_by_Live_MCQ_28_October_2022.pdf',
    highlights: 'Full 200-mark BCS Preliminary model test with detailed solutions and textbook references.',
    sections: [
      { subjectId: 'bangla', questionRange: 'Q1–35', page: 2 },
      { subjectId: 'english', questionRange: 'Q36–70', page: 9 },
      { subjectId: 'bangladesh', questionRange: 'Q71–100', page: 17 },
      { subjectId: 'international', questionRange: 'Q101–120', page: 23 },
      { subjectId: 'geography', questionRange: 'Q121–130', page: 29 },
      { subjectId: 'science', questionRange: 'Q131–145', page: 31 },
      { subjectId: 'ict', questionRange: 'Q146–160', page: 35 },
      { subjectId: 'math', questionRange: 'Q161–175', page: 38 },
      { subjectId: 'mental', questionRange: 'Q176–190', page: 41 },
      { subjectId: 'ethics', questionRange: 'Q191–200', page: 45 },
    ],
  },
  {
    id: '21-oct-2022',
    title: 'BCS Weekly Full Model Test — 21 October 2022',
    shortLabel: '21 Oct 2022',
    examDateLabel: '21 October 2022',
    provider: 'Live MCQ',
    totalPages: 45,
    totalQuestions: 200,
    fileSizeLabel: '952 KB',
    sourceUrl:
      'https://elasticbeanstalk-ap-southeast-1-051040323559.s3.amazonaws.com/livemcq-files/media/uploads/BCS_Weekly_Full_Model_Test_by_Live_MCQ_21_October_2022.pdf',
    highlights: 'Full 200-mark BCS Preliminary model test with complete answer explanations and notes.',
    sections: [
      { subjectId: 'bangla', questionRange: 'Q1–35', page: 2 },
      { subjectId: 'english', questionRange: 'Q36–70', page: 8 },
      { subjectId: 'bangladesh', questionRange: 'Q71–100', page: 16 },
      { subjectId: 'international', questionRange: 'Q101–120', page: 22 },
      { subjectId: 'geography', questionRange: 'Q121–130', page: 27 },
      { subjectId: 'science', questionRange: 'Q131–145', page: 29 },
      { subjectId: 'ict', questionRange: 'Q146–160', page: 32 },
      { subjectId: 'math', questionRange: 'Q161–175', page: 35 },
      { subjectId: 'mental', questionRange: 'Q176–190', page: 38 },
      { subjectId: 'ethics', questionRange: 'Q191–200', page: 42 },
    ],
  },
  {
    id: '14-oct-2022',
    title: 'BCS Weekly Full Model Test — 14 October 2022',
    shortLabel: '14 Oct 2022',
    examDateLabel: '14 October 2022',
    provider: 'Live MCQ',
    totalPages: 45,
    totalQuestions: 200,
    fileSizeLabel: '945 KB',
    sourceUrl:
      'https://elasticbeanstalk-ap-southeast-1-051040323559.s3.amazonaws.com/livemcq-files/media/uploads/BCS_Weekly_Full_Model_Test_by_Live_MCQ_14_October_2022.pdf',
    highlights: 'Full 200-mark BCS Preliminary model test with detailed solutions and authentic references.',
    sections: [
      { subjectId: 'bangla', questionRange: 'Q1–35', page: 2 },
      { subjectId: 'english', questionRange: 'Q36–70', page: 9 },
      { subjectId: 'bangladesh', questionRange: 'Q71–100', page: 16 },
      { subjectId: 'international', questionRange: 'Q101–120', page: 23 },
      { subjectId: 'geography', questionRange: 'Q121–130', page: 27 },
      { subjectId: 'science', questionRange: 'Q131–145', page: 29 },
      { subjectId: 'ict', questionRange: 'Q146–160', page: 32 },
      { subjectId: 'math', questionRange: 'Q161–175', page: 35 },
      { subjectId: 'mental', questionRange: 'Q176–190', page: 39 },
      { subjectId: 'ethics', questionRange: 'Q191–200', page: 43 },
    ],
  },
  {
    id: '07-oct-2022',
    title: 'BCS Weekly Full Model Test — 07 October 2022',
    shortLabel: '07 Oct 2022',
    examDateLabel: '07 October 2022',
    provider: 'Live MCQ',
    totalPages: 46,
    totalQuestions: 200,
    fileSizeLabel: '972 KB',
    sourceUrl: '/assets/aistudio/ll_529f7936.pdf',
    highlights: 'Full 200-mark BCS Preliminary model test with detailed solutions and textbook references.',
    sections: [
      { subjectId: 'bangla', questionRange: 'Q1–35', page: 2 },
      { subjectId: 'english', questionRange: 'Q36–70', page: 9 },
      { subjectId: 'bangladesh', questionRange: 'Q71–100', page: 18 },
      { subjectId: 'international', questionRange: 'Q101–120', page: 24 },
      { subjectId: 'geography', questionRange: 'Q121–130', page: 29 },
      { subjectId: 'science', questionRange: 'Q131–145', page: 31 },
      { subjectId: 'ict', questionRange: 'Q146–160', page: 34 },
      { subjectId: 'math', questionRange: 'Q161–175', page: 38 },
      { subjectId: 'mental', questionRange: 'Q176–190', page: 41 },
      { subjectId: 'ethics', questionRange: 'Q191–200', page: 44 },
    ],
  },
];

export const WEEKLY_MODEL_TEST_MAP: Record<string, WeeklyModelTestPaper> = Object.fromEntries(
  WEEKLY_MODEL_TESTS.map((paper) => [paper.id, paper])
);
