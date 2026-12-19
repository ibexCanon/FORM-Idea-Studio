import {
  User,
  Project,
  ConversationMessage,
  ProjectMemoryItem,
  Decision,
  Assumption,
  Evidence,
  Milestone,
  Task,
  ProjectReadiness
} from '../types/index.ts';

const TOKEN_KEY = 'form_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(endpoint, {
    ...options,
    headers
  });

  if (!res.ok) {
    let errorMsg = `Request failed: ${res.status}`;
    try {
      const data = await res.json();
      if (data.error) errorMsg = data.error;
    } catch {
      // noop
    }
    throw new Error(errorMsg);
  }

  return res.json();
}

export const api = {
  // Auth
  register: (body: { email: string; password: string; name: string }) =>
    request<{ user: User; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  login: (body: { email: string; password: string }) =>
    request<{ user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body)
    }),

  loginDemo: () =>
    request<{ user: User; token: string }>('/api/auth/demo', {
      method: 'POST'
    }),

  getMe: () => request<{ user: User }>('/api/auth/me'),

  logout: () =>
    request<{ success: boolean }>('/api/auth/logout', {
      method: 'POST'
    }),

  // Projects
  getProjects: () => request<{ projects: Project[] }>('/api/projects'),

  createProject: (data: { title: string; description: string }) =>
    request<{ project: Project }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  getProject: (id: string) => request<{ project: Project }>(`/api/projects/${id}`),

  updateProject: (id: string, updates: Partial<Project>) =>
    request<{ project: Project }>(`/api/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  deleteProject: (id: string) =>
    request<{ success: boolean }>(`/api/projects/${id}`, {
      method: 'DELETE'
    }),

  // Messages
  getMessages: (projectId: string) =>
    request<{ messages: ConversationMessage[] }>(`/api/projects/${projectId}/messages`),

  sendMessage: (projectId: string, content: string, stage?: string) =>
    request<{
      userMessage: ConversationMessage;
      assistantMessage: ConversationMessage;
      updatedProject: Project;
    }>(`/api/projects/${projectId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content, stage })
    }),

  // Decisions
  getDecisions: (projectId: string) =>
    request<{ decisions: Decision[] }>(`/api/projects/${projectId}/decisions`),

  createDecision: (projectId: string, data: Partial<Decision>) =>
    request<{ decision: Decision }>(`/api/projects/${projectId}/decisions`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateDecision: (projectId: string, decisionId: string, updates: Partial<Decision>) =>
    request<{ decision: Decision }>(`/api/projects/${projectId}/decisions/${decisionId}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  // Assumptions & Evidence
  getAssumptions: (projectId: string) =>
    request<{ assumptions: Assumption[] }>(`/api/projects/${projectId}/assumptions`),

  createAssumption: (projectId: string, data: Partial<Assumption>) =>
    request<{ assumption: Assumption }>(`/api/projects/${projectId}/assumptions`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateAssumption: (projectId: string, assumptionId: string, updates: Partial<Assumption>) =>
    request<{ assumption: Assumption }>(`/api/projects/${projectId}/assumptions/${assumptionId}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  deleteAssumption: (projectId: string, assumptionId: string) =>
    request<{ success: boolean }>(`/api/projects/${projectId}/assumptions/${assumptionId}`, {
      method: 'DELETE'
    }),

  getEvidence: (projectId: string) =>
    request<{ evidence: Evidence[] }>(`/api/projects/${projectId}/evidence`),

  createEvidence: (projectId: string, data: Partial<Evidence>) =>
    request<{ evidence: Evidence }>(`/api/projects/${projectId}/evidence`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  deleteEvidence: (projectId: string, evidenceId: string) =>
    request<{ success: boolean }>(`/api/projects/${projectId}/evidence/${evidenceId}`, {
      method: 'DELETE'
    }),

  // Milestones & Tasks
  getMilestones: (projectId: string) =>
    request<{ milestones: Milestone[] }>(`/api/projects/${projectId}/milestones`),

  createMilestone: (projectId: string, data: Partial<Milestone>) =>
    request<{ milestone: Milestone }>(`/api/projects/${projectId}/milestones`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateMilestone: (projectId: string, milestoneId: string, updates: Partial<Milestone>) =>
    request<{ milestone: Milestone }>(`/api/projects/${projectId}/milestones/${milestoneId}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  getTasks: (projectId: string) =>
    request<{ tasks: Task[] }>(`/api/projects/${projectId}/tasks`),

  createTask: (projectId: string, data: Partial<Task>) =>
    request<{ task: Task }>(`/api/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateTask: (projectId: string, taskId: string, updates: Partial<Task>) =>
    request<{ task: Task }>(`/api/projects/${projectId}/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  deleteTask: (projectId: string, taskId: string) =>
    request<{ success: boolean }>(`/api/projects/${projectId}/tasks/${taskId}`, {
      method: 'DELETE'
    }),

  // Memories
  getMemories: (projectId: string) =>
    request<{ memories: ProjectMemoryItem[] }>(`/api/projects/${projectId}/memories`),

  createMemory: (projectId: string, data: Partial<ProjectMemoryItem>) =>
    request<{ memory: ProjectMemoryItem }>(`/api/projects/${projectId}/memories`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateMemory: (projectId: string, memoryId: string, updates: Partial<ProjectMemoryItem>) =>
    request<{ memory: ProjectMemoryItem }>(`/api/projects/${projectId}/memories/${memoryId}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  // Readiness
  getReadiness: (projectId: string) =>
    request<{ readiness: ProjectReadiness }>(`/api/projects/${projectId}/readiness`),

  // Roadmap generation
  generateRoadmap: (projectId: string) =>
    request<{ milestones: Milestone[]; tasks: Task[] }>(
      `/api/projects/${projectId}/generate-roadmap`,
      { method: 'POST' }
    ),

  // Export
  getExport: (projectId: string) =>
    request<{ markdown: string; filename: string; project: Project; readiness: ProjectReadiness }>(
      `/api/projects/${projectId}/export`
    )
};
