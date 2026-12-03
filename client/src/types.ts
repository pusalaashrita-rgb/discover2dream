export interface Student {
  id: string;
  name: string;
  email: string | null;
  education_level: string;
  interests: string;
  goals: string;
  selected_career: string | null;
  created_at: string;
}

export interface CareerRecommendation {
  title: string;
  matchScore: number;
  summary: string;
  whyItMatches: string;
  requiredSkills: string[];
  learningPath: string[];
  workEnvironment: string;
  growthOutlook: string;
}

export interface RoadmapTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface RoadmapStage {
  stageNumber: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  description: string;
  skills: string[];
  milestones: string[];
  suggestedProject: string;
  tasks: RoadmapTask[];
}

export interface RoadmapData {
  careerTitle: string;
  stages: RoadmapStage[];
  isAiLive: boolean;
  createdAt: string;
}

export interface LabReport {
  challengeCompleted: string;
  studentApproach: string;
  strengthsDemonstrated: string[];
  areasToImprove: string[];
  suggestedNextSteps: string[];
  recommendedCategoryNote: string;
}

export interface LabSubmission {
  id: string;
  category: string;
  challengeTitle: string;
  report: LabReport;
  isAiLive: boolean;
  createdAt: string;
}

export interface LearningResource {
  title: string;
  provider: string;
  url: string;
  stage: 'Beginner' | 'Intermediate' | 'Advanced';
  type: 'Documentation' | 'Course' | 'Interactive' | 'Guide';
  description: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  is_ai_live?: number;
  isAiLive?: boolean;
  created_at?: string;
}

export interface StudentDashboardData {
  student: Student;
  assessment: {
    recommendations: CareerRecommendation[];
    isAiLive: boolean;
    createdAt: string;
  } | null;
  roadmap: RoadmapData | null;
  labSubmissions: LabSubmission[];
}
