import type { DevelopmentStage, StageInfo } from '../types/index.ts';

export const STAGES: StageInfo[] = [
  {
    id: 'discover',
    number: 1,
    name: 'Discover',
    tagline: 'Understand before developing',
    objective: 'Understand what you want to accomplish, why it matters, and who it serves. Explore constraints, motivations, and original intentions.',
    completionOutcome: 'A preliminary idea brief that captures your intention, motivation, intended outcome, and initial questions.'
  },
  {
    id: 'clarify',
    number: 2,
    name: 'Clarify',
    tagline: 'Turn ambiguity into precision',
    objective: 'Define the core concept, target beneficiaries, explicit scope boundaries (what is in and out), non-negotiables, and definitions of success.',
    completionOutcome: 'A clear, editable concept statement and preliminary definition of success.'
  },
  {
    id: 'examine',
    number: 3,
    name: 'Examine',
    tagline: 'Constructive critique & stress testing',
    objective: 'Evaluate the idea critically: uncover unverified assumptions, practical failure points, constraints, and contradictions without cynicism.',
    completionOutcome: 'An examination report containing strengths, weaknesses, risks, and priority assumptions.'
  },
  {
    id: 'develop',
    number: 4,
    name: 'Develop',
    tagline: 'Coherent and practical design',
    objective: 'Refine the solution approach, component architecture, required resources, key workflows, and tailored implementation paths.',
    completionOutcome: 'A developed project specification appropriate to the nature of your idea.'
  },
  {
    id: 'validate',
    number: 5,
    name: 'Validate',
    tagline: 'Evidence before commitments',
    objective: 'Design small, proportionate, reversible experiments. Determine what evidence exists, what is missing, and test high-risk assumptions.',
    completionOutcome: 'A validation plan, evidence register, test criteria, and decision threshold.'
  },
  {
    id: 'build',
    number: 6,
    name: 'Build',
    tagline: 'Translate clarity into action',
    objective: 'Translate established decisions into an actionable execution roadmap with milestones, priority tasks, and a clear immediate next step.',
    completionOutcome: 'A practical execution roadmap with clear priorities and a meaningful first action.'
  }
];

export function getStageInfo(stage: DevelopmentStage): StageInfo {
  const found = STAGES.find(s => s.id === stage);
  return found || STAGES[0];
}

export function getNextStage(current: DevelopmentStage): DevelopmentStage | null {
  const currentIndex = STAGES.findIndex(s => s.id === current);
  if (currentIndex >= 0 && currentIndex < STAGES.length - 1) {
    return STAGES[currentIndex + 1].id;
  }
  return null;
}

export function getPreviousStage(current: DevelopmentStage): DevelopmentStage | null {
  const currentIndex = STAGES.findIndex(s => s.id === current);
  if (currentIndex > 0) {
    return STAGES[currentIndex - 1].id;
  }
  return null;
}

export function getStageProgress(current: DevelopmentStage): number {
  const stage = getStageInfo(current);
  return Math.round((stage.number / STAGES.length) * 100);
}
