import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Project,
  ConversationMessage,
  Decision,
  Assumption,
  Evidence,
  Milestone,
  Task,
  ProjectMemoryItem,
  ProjectReadiness,
  DevelopmentStage,
  DecisionStatus,
  AssumptionStatus
} from '../types/index.ts';
import { api } from '../lib/api.ts';
import { useAuth } from './AuthContext.tsx';

interface ProjectContextType {
  projects: Project[];
  currentProject: Project | null;
  loading: boolean;
  messages: ConversationMessage[];
  decisions: Decision[];
  assumptions: Assumption[];
  evidence: Evidence[];
  milestones: Milestone[];
  tasks: Task[];
  memories: ProjectMemoryItem[];
  readiness: ProjectReadiness | null;
  sendingMessage: boolean;
  generatingRoadmap: boolean;

  // Actions
  selectProject: (id: string) => Promise<void>;
  createProject: (title: string, description: string) => Promise<Project>;
  updateProjectStage: (stage: DevelopmentStage) => Promise<void>;
  updateProjectDetails: (updates: Partial<Project>) => Promise<void>;
  deleteCurrentProject: () => Promise<void>;
  sendMessage: (content: string, stageOverride?: DevelopmentStage) => Promise<void>;

  // Decisions
  confirmDecision: (decisionId: string) => Promise<void>;
  proposeDecision: (statement: string, rationale: string) => Promise<void>;
  updateDecisionStatus: (decisionId: string, status: DecisionStatus) => Promise<void>;

  // Assumptions & Evidence
  addAssumption: (data: Partial<Assumption>) => Promise<void>;
  updateAssumption: (id: string, updates: Partial<Assumption>) => Promise<void>;
  deleteAssumption: (id: string) => Promise<void>;
  addEvidence: (data: Partial<Evidence>) => Promise<void>;
  deleteEvidence: (id: string) => Promise<void>;

  // Milestones & Tasks
  addMilestone: (title: string, description: string) => Promise<void>;
  addTask: (title: string, priority: 'high' | 'medium' | 'low', milestoneId?: string) => Promise<void>;
  toggleTaskStatus: (taskId: string) => Promise<void>;
  approveAiTask: (taskId: string) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;

  // Memories
  confirmMemory: (memoryId: string) => Promise<void>;

  // AI Roadmap & Readiness
  generateRoadmap: () => Promise<void>;
  refreshReadiness: () => Promise<void>;
  reloadAll: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [assumptions, setAssumptions] = useState<Assumption[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [memories, setMemories] = useState<ProjectMemoryItem[]>([]);
  const [readiness, setReadiness] = useState<ProjectReadiness | null>(null);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);

  // Load project sub-entities
  const loadProjectArtifacts = useCallback(async (projectId: string) => {
    try {
      const [
        msgRes,
        decRes,
        asmRes,
        evRes,
        mlsRes,
        tskRes,
        memRes,
        readyRes
      ] = await Promise.all([
        api.getMessages(projectId),
        api.getDecisions(projectId),
        api.getAssumptions(projectId),
        api.getEvidence(projectId),
        api.getMilestones(projectId),
        api.getTasks(projectId),
        api.getMemories(projectId),
        api.getReadiness(projectId)
      ]);

      setMessages(msgRes.messages);
      setDecisions(decRes.decisions);
      setAssumptions(asmRes.assumptions);
      setEvidence(evRes.evidence);
      setMilestones(mlsRes.milestones);
      setTasks(tskRes.tasks);
      setMemories(memRes.memories);
      setReadiness(readyRes.readiness);
    } catch (err) {
      console.error('Failed to load project artifacts:', err);
    }
  }, []);

  const selectProject = useCallback(async (projectId: string) => {
    setLoading(true);
    try {
      const { project } = await api.getProject(projectId);
      setCurrentProject(project);
      await loadProjectArtifacts(projectId);
    } catch (err) {
      console.error('Failed to select project:', err);
    } finally {
      setLoading(false);
    }
  }, [loadProjectArtifacts]);

  // Load all user projects
  const loadProjects = useCallback(async () => {
    if (!user) {
      setProjects([]);
      setCurrentProject(null);
      return;
    }
    setLoading(true);
    try {
      const { projects: list } = await api.getProjects();
      setProjects(list);
      if (list.length > 0) {
        // If current project still exists in list, keep it, else select first
        const match = list.find(p => p.id === currentProject?.id);
        const target = match || list[0];
        setCurrentProject(target);
        await loadProjectArtifacts(target.id);
      } else {
        setCurrentProject(null);
      }
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  }, [user, currentProject?.id, loadProjectArtifacts]);

  useEffect(() => {
    loadProjects();
  }, [user]);

  const createProject = async (title: string, description: string): Promise<Project> => {
    setLoading(true);
    try {
      const res = await api.createProject({ title, description });
      const newProj = res.project;
      setProjects(prev => [newProj, ...prev]);
      setCurrentProject(newProj);
      await loadProjectArtifacts(newProj.id);
      return newProj;
    } finally {
      setLoading(false);
    }
  };

  const updateProjectStage = async (stage: DevelopmentStage) => {
    if (!currentProject) return;
    try {
      const { project } = await api.updateProject(currentProject.id, { currentStage: stage });
      setCurrentProject(project);
      setProjects(prev => prev.map(p => (p.id === project.id ? project : p)));
    } catch (err) {
      console.error('Failed to update stage:', err);
    }
  };

  const updateProjectDetails = async (updates: Partial<Project>) => {
    if (!currentProject) return;
    try {
      const { project } = await api.updateProject(currentProject.id, updates);
      setCurrentProject(project);
      setProjects(prev => prev.map(p => (p.id === project.id ? project : p)));
    } catch (err) {
      console.error('Failed to update project details:', err);
    }
  };

  const deleteCurrentProject = async () => {
    if (!currentProject) return;
    const targetId = currentProject.id;
    try {
      await api.deleteProject(targetId);
      const remaining = projects.filter(p => p.id !== targetId);
      setProjects(remaining);
      if (remaining.length > 0) {
        await selectProject(remaining[0].id);
      } else {
        setCurrentProject(null);
        setMessages([]);
        setDecisions([]);
        setAssumptions([]);
        setEvidence([]);
        setMilestones([]);
        setTasks([]);
        setMemories([]);
        setReadiness(null);
      }
    } catch (err) {
      console.error('Failed to delete project:', err);
      throw err;
    }
  };

  const sendMessage = async (content: string, stageOverride?: DevelopmentStage) => {
    if (!currentProject || !content.trim()) return;
    setSendingMessage(true);
    try {
      const stage = stageOverride || currentProject.currentStage;
      const res = await api.sendMessage(currentProject.id, content, stage);
      setMessages(prev => [...prev, res.userMessage, res.assistantMessage]);
      if (res.updatedProject) {
        setCurrentProject(res.updatedProject);
      }
      // Reload decisions and memories in case AI proposed one
      const [decRes, memRes, readyRes] = await Promise.all([
        api.getDecisions(currentProject.id),
        api.getMemories(currentProject.id),
        api.getReadiness(currentProject.id)
      ]);
      setDecisions(decRes.decisions);
      setMemories(memRes.memories);
      setReadiness(readyRes.readiness);
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSendingMessage(false);
    }
  };

  // Decisions
  const confirmDecision = async (decisionId: string) => {
    if (!currentProject) return;
    try {
      const { decision } = await api.updateDecision(currentProject.id, decisionId, { status: 'confirmed' });
      setDecisions(prev => prev.map(d => (d.id === decision.id ? decision : d)));
      refreshReadiness();
    } catch (err) {
      console.error('Failed to confirm decision:', err);
    }
  };

  const proposeDecision = async (statement: string, rationale: string) => {
    if (!currentProject) return;
    try {
      const { decision } = await api.createDecision(currentProject.id, {
        statement,
        rationale,
        status: 'confirmed'
      });
      setDecisions(prev => [decision, ...prev]);
      refreshReadiness();
    } catch (err) {
      console.error('Failed to create decision:', err);
    }
  };

  const updateDecisionStatus = async (decisionId: string, status: DecisionStatus) => {
    if (!currentProject) return;
    try {
      const { decision } = await api.updateDecision(currentProject.id, decisionId, { status });
      setDecisions(prev => prev.map(d => (d.id === decision.id ? decision : d)));
      refreshReadiness();
    } catch (err) {
      console.error('Failed to update decision status:', err);
    }
  };

  // Assumptions
  const addAssumption = async (data: Partial<Assumption>) => {
    if (!currentProject) return;
    try {
      const { assumption } = await api.createAssumption(currentProject.id, data);
      setAssumptions(prev => [assumption, ...prev]);
      refreshReadiness();
    } catch (err) {
      console.error('Failed to add assumption:', err);
    }
  };

  const updateAssumption = async (id: string, updates: Partial<Assumption>) => {
    if (!currentProject) return;
    try {
      const { assumption } = await api.updateAssumption(currentProject.id, id, updates);
      setAssumptions(prev => prev.map(a => (a.id === assumption.id ? assumption : a)));
      refreshReadiness();
    } catch (err) {
      console.error('Failed to update assumption:', err);
    }
  };

  const deleteAssumption = async (id: string) => {
    if (!currentProject) return;
    try {
      await api.deleteAssumption(currentProject.id, id);
      setAssumptions(prev => prev.filter(a => a.id !== id));
      refreshReadiness();
    } catch (err) {
      console.error('Failed to delete assumption:', err);
    }
  };

  // Evidence
  const addEvidence = async (data: Partial<Evidence>) => {
    if (!currentProject) return;
    try {
      const { evidence: newEv } = await api.createEvidence(currentProject.id, data);
      setEvidence(prev => [newEv, ...prev]);
      refreshReadiness();
    } catch (err) {
      console.error('Failed to add evidence:', err);
    }
  };

  const deleteEvidence = async (id: string) => {
    if (!currentProject) return;
    try {
      await api.deleteEvidence(currentProject.id, id);
      setEvidence(prev => prev.filter(e => e.id !== id));
      refreshReadiness();
    } catch (err) {
      console.error('Failed to delete evidence:', err);
    }
  };

  // Milestones & Tasks
  const addMilestone = async (title: string, description: string) => {
    if (!currentProject) return;
    try {
      const { milestone } = await api.createMilestone(currentProject.id, { title, description });
      setMilestones(prev => [...prev, milestone]);
    } catch (err) {
      console.error('Failed to add milestone:', err);
    }
  };

  const addTask = async (title: string, priority: 'high' | 'medium' | 'low', milestoneId?: string) => {
    if (!currentProject) return;
    try {
      const { task } = await api.createTask(currentProject.id, { title, priority, milestoneId });
      setTasks(prev => [...prev, task]);
      refreshReadiness();
    } catch (err) {
      console.error('Failed to add task:', err);
    }
  };

  const toggleTaskStatus = async (taskId: string) => {
    if (!currentProject) return;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const newStatus = task.status === 'completed' ? 'in_progress' : 'completed';
    try {
      const { task: updated } = await api.updateTask(currentProject.id, taskId, { status: newStatus });
      setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
      refreshReadiness();
    } catch (err) {
      console.error('Failed to toggle task:', err);
    }
  };

  const approveAiTask = async (taskId: string) => {
    if (!currentProject) return;
    try {
      const { task: updated } = await api.updateTask(currentProject.id, taskId, { isUserApproved: true });
      setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
      refreshReadiness();
    } catch (err) {
      console.error('Failed to approve task:', err);
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!currentProject) return;
    try {
      await api.deleteTask(currentProject.id, taskId);
      setTasks(prev => prev.filter(t => t.id !== taskId));
      refreshReadiness();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  // Memories
  const confirmMemory = async (memoryId: string) => {
    if (!currentProject) return;
    try {
      const { memory } = await api.updateMemory(currentProject.id, memoryId, { isConfirmed: true });
      setMemories(prev => prev.map(m => (m.id === memory.id ? memory : m)));
      refreshReadiness();
    } catch (err) {
      console.error('Failed to confirm memory:', err);
    }
  };

  // Roadmap & Readiness
  const generateRoadmap = async () => {
    if (!currentProject) return;
    setGeneratingRoadmap(true);
    try {
      const res = await api.generateRoadmap(currentProject.id);
      setMilestones(res.milestones);
      setTasks(res.tasks);
      refreshReadiness();
    } catch (err) {
      console.error('Failed to generate roadmap:', err);
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  const refreshReadiness = async () => {
    if (!currentProject) return;
    try {
      const res = await api.getReadiness(currentProject.id);
      setReadiness(res.readiness);
    } catch (err) {
      console.error('Failed to refresh readiness:', err);
    }
  };

  const reloadAll = async () => {
    if (currentProject) {
      await loadProjectArtifacts(currentProject.id);
    }
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        currentProject,
        loading,
        messages,
        decisions,
        assumptions,
        evidence,
        milestones,
        tasks,
        memories,
        readiness,
        sendingMessage,
        generatingRoadmap,
        selectProject,
        createProject,
        updateProjectStage,
        updateProjectDetails,
        deleteCurrentProject,
        sendMessage,
        confirmDecision,
        proposeDecision,
        updateDecisionStatus,
        addAssumption,
        updateAssumption,
        deleteAssumption,
        addEvidence,
        deleteEvidence,
        addMilestone,
        addTask,
        toggleTaskStatus,
        approveAiTask,
        deleteTask,
        confirmMemory,
        generateRoadmap,
        refreshReadiness,
        reloadAll
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}
