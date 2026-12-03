import type {
  Student,
  StudentDashboardData,
  CareerRecommendation,
  RoadmapData,
  LearningResource,
  LabReport,
  ChatMessage,
} from './types';

const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export const api = {
  createStudent: (payload: {
    name: string;
    email?: string;
    educationLevel: string;
    interests: string;
    goals: string;
  }) => request<{ student: Student }>('/students', { method: 'POST', body: JSON.stringify(payload) }),

  getStudentData: (id: string) => request<StudentDashboardData>(`/students/${id}`),

  updateStudent: (
    id: string,
    payload: { name?: string; email?: string; educationLevel?: string; interests?: string; goals?: string }
  ) => request<{ student: Student }>(`/students/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  submitAssessment: (studentId: string, answers: Record<string, string>) =>
    request<{ id: string; recommendations: CareerRecommendation[]; isAiLive: boolean; createdAt: string }>(
      '/assessments',
      { method: 'POST', body: JSON.stringify({ studentId, answers }) }
    ),

  selectCareer: (studentId: string, careerTitle: string) =>
    request<{ selectedCareer: string; roadmap: RoadmapData }>(`/students/${studentId}/select-career`, {
      method: 'POST',
      body: JSON.stringify({ careerTitle }),
    }),

  toggleRoadmapTask: (studentId: string, taskId: string, completed: boolean) =>
    request<RoadmapData>(`/roadmaps/${studentId}/tasks`, {
      method: 'PATCH',
      body: JSON.stringify({ taskId, completed }),
    }),

  getResources: (careerTitle: string) =>
    request<{ resources: LearningResource[] }>(`/resources/${encodeURIComponent(careerTitle)}`),

  submitLabChallenge: (payload: {
    studentId: string;
    category: string;
    challengeTitle: string;
    submission: string;
  }) =>
    request<{ id: string; category: string; challengeTitle: string; report: LabReport; isAiLive: boolean; createdAt: string }>(
      '/lab/submit',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  getChatHistory: (studentId: string) => request<{ messages: ChatMessage[] }>(`/agent/${studentId}`),

  sendChatMessage: (studentId: string, message: string) =>
    request<ChatMessage>('/agent/chat', { method: 'POST', body: JSON.stringify({ studentId, message }) }),
};
