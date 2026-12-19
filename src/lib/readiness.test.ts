import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateProjectReadiness } from './readiness.ts';
import { Project, Decision, Assumption, Evidence, Task, Milestone, ProjectMemoryItem } from '../types/index.ts';

const mockProject: Project = {
  id: 'proj_1',
  ownerId: 'user_1',
  title: 'Community Tool Library',
  description: 'A shared lending library for neighborhood tools and maker equipment',
  originalIntention: 'Help neighbors repair and create things without buying expensive single-use tools.',
  currentConcept: 'Neighborhood lending cooperative with tiered tool reservations and volunteer maintenance.',
  currentStage: 'discover',
  projectType: 'community',
  status: 'active',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

test('evaluateProjectReadiness returns a baseline score for an early stage project', () => {
  const result = evaluateProjectReadiness({
    project: mockProject,
    decisions: [],
    assumptions: [],
    evidence: [],
    tasks: [],
    milestones: [],
    memories: []
  });

  assert.ok(result.overallScore > 0 && result.overallScore <= 100);
  assert.equal(result.dimensions.length, 10);
  assert.ok(result.summaryRationale.length > 10);
});

test('evaluateProjectReadiness increases score as assumptions and decisions are confirmed', () => {
  const baseResult = evaluateProjectReadiness({
    project: mockProject,
    decisions: [],
    assumptions: [],
    evidence: [],
    tasks: [],
    milestones: [],
    memories: []
  });

  const confirmedDecision: Decision = {
    id: 'dec_1',
    projectId: 'proj_1',
    statement: 'Operate as a non-profit cooperative instead of commercial tool rental',
    rationale: 'Aligns with community values and lowers tax/regulatory friction',
    status: 'confirmed',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    history: []
  };

  const assumption: Assumption = {
    id: 'asm_1',
    projectId: 'proj_1',
    statement: 'At least 50 local households are willing to donate unused tools to kickstart inventory',
    importance: 'critical',
    status: 'supported',
    verificationMethod: 'Survey 100 neighbors at block party',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const evidence: Evidence = {
    id: 'ev_1',
    projectId: 'proj_1',
    description: 'Block party survey results',
    sourceType: 'user_interview',
    findings: '68 households offered to donate power drills, saws, and gardening tools.',
    dateRecorded: '2026-10-20',
    createdAt: new Date().toISOString()
  };

  const task: Task = {
    id: 'task_1',
    projectId: 'proj_1',
    title: 'Secure physical storage space in church basement or community center',
    priority: 'high',
    status: 'in_progress',
    isAiRecommended: false,
    isUserApproved: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const advancedResult = evaluateProjectReadiness({
    project: {
      ...mockProject,
      currentStage: 'validate',
      targetAudience: 'Local urban renters and DIY hobbyists',
      successDefinition: '50 active tool loans per month and 0 lost tools'
    },
    decisions: [confirmedDecision],
    assumptions: [assumption],
    evidence: [evidence],
    tasks: [task],
    milestones: [{
      id: 'm_1',
      projectId: 'proj_1',
      title: 'Phase 1: Pilot Launch',
      description: 'Run 30-day pilot with initial 40 tools',
      status: 'in_progress',
      order: 1
    }],
    memories: [{
      id: 'mem_1',
      projectId: 'proj_1',
      category: 'intent',
      content: 'Promote resource sharing over consumerism',
      source: 'user',
      isConfirmed: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }]
  });

  assert.ok(advancedResult.overallScore > baseResult.overallScore);
});
