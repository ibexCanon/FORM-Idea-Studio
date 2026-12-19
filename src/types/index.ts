export type DevelopmentStage =
  | 'discover'
  | 'clarify'
  | 'examine'
  | 'develop'
  | 'validate'
  | 'build';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  preferences?: {
    theme?: 'light' | 'dark';
    compactView?: boolean;
  };
}

export interface Project {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  originalIntention: string;
  currentConcept: string;
  currentStage: DevelopmentStage;
  projectType: string;
  status: 'active' | 'archived' | 'completed';
  targetAudience?: string;
  successDefinition?: string;
  unresolvedQuestion?: string;
  nextRecommendedAction?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MessageMetadata {
  understanding?: string;
  highlights?: string;
  criticalQuestions?: string[];
  recommendedAction?: string;
  stageRecommendation?: DevelopmentStage;
  proposedDecision?: {
    statement: string;
    rationale: string;
    alternatives?: string[];
  };
  proposedMemory?: {
    category: ProjectMemoryCategory;
    content: string;
  };
}

export interface ConversationMessage {
  id: string;
  projectId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  stage: DevelopmentStage;
  createdAt: string;
  metadata?: MessageMetadata;
}

export type ProjectMemoryCategory =
  | 'intent'
  | 'concept'
  | 'priority'
  | 'constraint'
  | 'audience'
  | 'risk'
  | 'open_question';

export interface ProjectMemoryItem {
  id: string;
  projectId: string;
  category: ProjectMemoryCategory;
  content: string;
  source: 'user' | 'ai_proposed' | 'ai_confirmed';
  isConfirmed: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DecisionStatus = 'proposed' | 'confirmed' | 'reconsider' | 'superseded';

export interface DecisionHistoryEntry {
  timestamp: string;
  status: DecisionStatus;
  note?: string;
}

export interface Decision {
  id: string;
  projectId: string;
  statement: string;
  rationale: string;
  status: DecisionStatus;
  alternativesConsidered?: string[];
  supportingEvidenceIds?: string[];
  relatedAssumptionIds?: string[];
  createdAt: string;
  updatedAt: string;
  history: DecisionHistoryEntry[];
}

export type AssumptionStatus = 'untested' | 'testing' | 'supported' | 'contradicted' | 'inconclusive';
export type AssumptionImportance = 'critical' | 'high' | 'medium' | 'low';

export interface Assumption {
  id: string;
  projectId: string;
  statement: string;
  importance: AssumptionImportance;
  status: AssumptionStatus;
  confidence?: number; // 0-100 qualitative judgment
  verificationMethod: string;
  potentialImpact?: string;
  relatedDecisionIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export type EvidenceSourceType =
  | 'user_observation'
  | 'user_interview'
  | 'prototype_test'
  | 'experiment'
  | 'external_research'
  | 'quantitative_data';

export interface Evidence {
  id: string;
  projectId: string;
  description: string;
  sourceType: EvidenceSourceType;
  sourceUrl?: string;
  findings: string;
  limitations?: string;
  relatedAssumptionIds?: string[];
  dateRecorded: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: 'not_started' | 'in_progress' | 'completed';
  targetDate?: string;
  order: number;
}

export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskStatus = 'not_started' | 'in_progress' | 'blocked' | 'completed';

export interface Task {
  id: string;
  projectId: string;
  milestoneId?: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dependencies?: string[];
  estimatedEffort?: string;
  isAiRecommended: boolean;
  isUserApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReadinessDimension {
  key: string;
  name: string;
  score: number; // 0-100
  status: 'strong' | 'developing' | 'early' | 'unaddressed';
  rationale: string;
  missingInfo: string;
  recommendedNextStep: string;
}

export interface ProjectReadiness {
  overallScore: number;
  dimensions: ReadinessDimension[];
  summaryRationale: string;
  calculatedAt: string;
}

export interface StageInfo {
  id: DevelopmentStage;
  number: number;
  name: string;
  tagline: string;
  objective: string;
  completionOutcome: string;
}
