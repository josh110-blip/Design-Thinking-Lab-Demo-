export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'student' | 'admin';
  collegeName: string;
  department: string;
  yearOfStudy: string;
  studentRegNo: string;
  careerGoal?: string | null;
  onboardingCompleted?: boolean;
  skillLevel?: 'beginner' | 'intermediate' | 'advanced';
  currentStreak?: number;
}

export interface RoadmapResource {
  title: string;
  url: string;
  type: 'doc' | 'video' | 'article' | 'tutorial';
}

export interface RoadmapTopic {
  topicId: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prerequisites: string[];
  resources: RoadmapResource[];
}

export interface RoadmapStage {
  stageId: string;
  title: string;
  order: number;
  topics: RoadmapTopic[];
}

export interface CareerRoadmap {
  _id: string;
  careerTrackId: string;
  title: string;
  description: string;
  estimatedWeeks: number;
  stages: RoadmapStage[];
}

export interface RoadmapProgress {
  completedTopics: string[];
  inProgressTopics: string[];
  completionPercentage: number;
  lastActivityAt?: string;
}

export interface DailyAssignment {
  _id: string;
  careerTrackId: string;
  relatedTopicId: string;
  title: string;
  description: string;
  type: 'mcq' | 'coding' | 'theory' | 'debugging';
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedMinutes: number;
  totalMarks: number;
  content: {
    mcqOptions?: { text: string; isCorrect: boolean }[];
    starterCode?: string;
    testCases?: { input: string; expectedOutput: string; isHidden: boolean }[];
    referenceAnswer?: string;
  };
  scheduledDate: string;
}

export interface Exam {
  _id: string;
  title: string;
  careerTrackId: string;
  category: 'mcq' | 'coding' | 'comprehensive';
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  negativeMarkingPerWrong: number;
  instructions: string[];
  proctoringConfig: {
    cameraRequired: boolean;
    microphoneRequired: boolean;
    tabSwitchLimit: number;
  };
  questions: ExamQuestion[];
}

export interface ExamQuestion {
  _id: string;
  type: 'mcq' | 'coding' | 'theory';
  category: string;
  title: string;
  problemStatement: string;
  marks: number;
  difficulty: 'easy' | 'medium' | 'hard';
  mcqData?: {
    options: { id: number; text: string }[];
  };
  codingData?: {
    supportedLanguages: string[];
    starterCode: Record<string, string>;
    testCases?: { input: string; expectedOutput: string }[];
  };
}

export interface ExamResult {
  _id: string;
  attemptId: string;
  examId: {
    _id: string;
    title: string;
    category: string;
    totalMarks: number;
    passingMarks: number;
  };
  totalScore: number;
  maxMarks: number;
  percentage: number;
  isPassed: boolean;
  questionBreakdown: {
    questionId: {
      _id: string;
      title: string;
      problemStatement: string;
      type: string;
      marks: number;
    };
    marksAwarded: number;
    maxMarks: number;
    isCorrect: boolean;
    feedback: string;
  }[];
  proctoringSummary: {
    totalFlags: number;
    flagSummary: { eventType: string; count: number }[];
  };
  evaluatedAt: string;
}

export interface AIDiagnosticReport {
  executiveSummary: string;
  skillProficiency: { skillName: string; scoreOutOf100: number }[];
  strengths: string[];
  weaknesses: string[];
  suggestedActionItems: string[];
  recommendedRoadmapTopics: { topicId: string; reason: string }[];
  providerUsed: 'gemini' | 'fallback-rubric';
}

export type ModuleStatus = 'LOCKED' | 'UNLOCKED' | 'IN_PROGRESS' | 'COMPLETED';

export type ResourceType = 'WEBSITE' | 'YOUTUBE' | 'TUTORIAL' | 'GIT_REPO' | 'DOCUMENTATION';

export interface CuratedResource {
  _id?: string;
  title: string;
  url: string;
  type: ResourceType;
  relevanceTag: string;
  relevanceScore: number;
  careerAlignmentNote: string;
  estimatedTimeMinutes: number;
}

export interface RoadmapModule {
  _id: string;
  orderIndex: number;
  title: string;
  description: string;
  topics: string[];
  status: ModuleStatus;
  assessmentId?: string;
  resources: CuratedResource[];
  bestScore?: number;
  completedAt?: string;
}

export interface UserRoadmap {
  _id: string;
  userId: string;
  careerPath: string;
  skillLevel: string;
  title: string;
  modules: RoadmapModule[];
  createdAt: string;
  updatedAt: string;
}

export interface ModuleAssessment {
  assessmentId: string;
  moduleId: string;
  title: string;
  durationMinutes: number;
  passingScore: number;
  questions: {
    _id: string;
    type: 'MCQ_SINGLE' | 'MCQ_MULTI' | 'CODING';
    prompt: string;
    options?: { id: string; text: string }[];
    starterCode?: Record<string, string>;
    testCases?: { input: string; expectedOutput: string; isHidden?: boolean }[];
    marks: number;
    negativeMarks: number;
  }[];
  moduleTitle: string;
  careerPath: string;
}
