import type {
  User,
  Project,
  ConversationMessage,
  ProjectMemoryItem,
  Decision,
  Assumption,
  Evidence,
  Milestone,
  Task,
  ProjectReadiness,
  DevelopmentStage,
  MessageMetadata
} from '../types/index.ts';
import { evaluateProjectReadiness } from './readiness.ts';
import { generateProjectMarkdown } from './exportMarkdown.ts';

const DEMO_MODE_KEY = 'form_demo_mode';
const DEMO_DATA_KEY = 'form_demo_data_v1';
export const DEMO_TOKEN = 'demo-session-local';

interface DemoDatabaseSchema {
  projects: Project[];
  messages: ConversationMessage[];
  memories: ProjectMemoryItem[];
  decisions: Decision[];
  assumptions: Assumption[];
  evidence: Evidence[];
  milestones: Milestone[];
  tasks: Task[];
}

export const DEMO_USER: User = {
  id: 'user_demo_001',
  email: 'demo@form.studio',
  name: 'Alex Chen',
  createdAt: '2026-10-20T10:00:00.000Z',
  preferences: { theme: 'light', compactView: false }
};

let memoryDemoMode = false;
let memoryDemoData: DemoDatabaseSchema | null = null;

function hasSessionStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined';
  } catch {
    return false;
  }
}

function makeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`;
}

function createSeedData(): DemoDatabaseSchema {
  const demoProjectId = 'proj_solaris_01';

  const demoProject: Project = {
    id: demoProjectId,
    ownerId: DEMO_USER.id,
    title: 'Solaris Community Tool & Workshop Exchange',
    description:
      'A neighborhood-owned lending library for power tools, gardening gear, and maker equipment with volunteer-guided maintenance workshops.',
    originalIntention:
      'Provide our dense neighborhood with access to heavy tools and workspace without everyone needing to buy, store, and discard separate single-use items.',
    currentConcept:
      'Cooperative membership hub housed in the community center basement. Tiered access: free basic hand tools, low-fee reservation for power tools with safety sign-off.',
    currentStage: 'examine',
    projectType: 'community',
    status: 'active',
    targetAudience:
      'Urban apartment renters, hobbyists, and homeowners within a 15-minute walking radius.',
    successDefinition:
      '35+ weekly tool loans and at least 2 volunteer-led repair clinics per month with zero tool damage or loss disputes.',
    unresolvedQuestion:
      'How will liability and tool damage replacement be funded if membership remains affordable?',
    nextRecommendedAction:
      'Draft and review mutual indemnification agreement and tool deposit policy with local legal clinic.',
    createdAt: '2026-10-21T14:00:00.000Z',
    updatedAt: '2026-10-28T12:00:00.000Z'
  };

  const demoMessages: ConversationMessage[] = [
    {
      id: 'msg_01',
      projectId: demoProjectId,
      role: 'user',
      content:
        'I want to build a tool sharing library in our neighborhood so people do not have to buy weed-whackers and tile saws they only use once.',
      stage: 'discover',
      createdAt: '2026-10-21T14:02:00.000Z'
    },
    {
      id: 'msg_02',
      projectId: demoProjectId,
      role: 'assistant',
      content:
        'That addresses a very real inefficiency in urban neighborhoods where storage is scarce and consumer waste is high.\n\nTo understand your underlying intention: is your primary goal to reduce household expense for neighbors, cultivate community connection and DIY skills, or minimize environmental waste?',
      stage: 'discover',
      createdAt: '2026-10-21T14:03:00.000Z',
      metadata: {
        understanding:
          'Neighborhood tool-sharing library to reduce individual purchases of infrequently used tools.',
        highlights: 'Direct response to urban density and storage constraints.',
        criticalQuestions: [
          'What is the driving motivation: cost reduction, skill-sharing community, or ecological waste reduction?'
        ],
        recommendedAction:
          'Clarify the core motivation to determine appropriate governance and pricing model.'
      }
    },
    {
      id: 'msg_03',
      projectId: demoProjectId,
      role: 'user',
      content:
        'It is really about community skills and resource sharing. When people borrow tools, they also often need to know how to use them safely.',
      stage: 'clarify',
      createdAt: '2026-10-22T09:15:00.000Z'
    },
    {
      id: 'msg_04',
      projectId: demoProjectId,
      role: 'assistant',
      content:
        'That shifts the project from a purely logistical vending depot into a learning workshop. That is a consequential distinction: pairing tools with hands-on orientation dramatically reduces tool abuse and increases community trust.\n\nNow looking at scope: should the physical hub also host workspace tables for people who cannot make dust in their apartments, or strictly handle tool checkouts?',
      stage: 'clarify',
      createdAt: '2026-10-22T09:17:00.000Z',
      metadata: {
        understanding:
          'Tool exchange centered on peer skill-building and safe hands-on usage rather than pure rental.',
        highlights: 'Educational component protects assets and deepens social capital.',
        criticalQuestions: [
          'Should physical workspace tables be included in phase one, or strictly tool lending?'
        ],
        recommendedAction:
          'Define physical space constraints before committing to heavy stationary equipment.'
      }
    },
    {
      id: 'msg_05',
      projectId: demoProjectId,
      role: 'user',
      content:
        'Let us stick to lending first, with weekend workbench hours only when volunteers are present.',
      stage: 'examine',
      createdAt: '2026-10-24T11:30:00.000Z'
    },
    {
      id: 'msg_06',
      projectId: demoProjectId,
      role: 'assistant',
      content:
        'That keeps phase one overhead manageable. Now let us examine the critical vulnerability:\n\nIf an expensive borrowed tool breaks during normal wear, or worse, if an inexperienced user injures themselves, an ambiguous agreement could paralyze the project.\n\nHave you verified what insurance or municipal liability applies to community space usage?',
      stage: 'examine',
      createdAt: '2026-10-24T11:32:00.000Z',
      metadata: {
        understanding:
          'Phased rollout: lending-first with supervised weekend workbench hours.',
        highlights: 'Clear boundary protects against unmanageable early facility costs.',
        criticalQuestions: [
          'How will liability insurance and replacement of worn tools be handled?'
        ],
        recommendedAction:
          'Examine liability waiver requirements and replacement fund mechanics.',
        proposedDecision: {
          statement:
            'Require a signed liability waiver and a 15-minute tool safety check before high-torque power tools can be borrowed.',
          rationale:
            'Protects both volunteer organizers and borrowers while keeping casual hand tools barrier-free.'
        }
      }
    }
  ];

  const demoDecisions: Decision[] = [
    {
      id: 'dec_01',
      projectId: demoProjectId,
      statement:
        'Operate as a cooperative non-profit program rather than a commercial rental business.',
      rationale:
        'Aligns with community skill-sharing goals and allows access to civic space at low cost.',
      status: 'confirmed',
      alternativesConsidered: [
        'Commercial rental business with deposit fees',
        'Informal neighbor-to-neighbor spreadsheet'
      ],
      createdAt: '2026-10-22T10:00:00.000Z',
      updatedAt: '2026-10-22T10:00:00.000Z',
      history: [
        {
          timestamp: '2026-10-22T10:00:00.000Z',
          status: 'confirmed',
          note: 'Explicitly approved during Clarify stage'
        }
      ]
    },
    {
      id: 'dec_02',
      projectId: demoProjectId,
      statement:
        'Require a signed liability waiver and 15-minute tool safety check for high-torque power tools.',
      rationale:
        'Minimizes injury risk and ensures borrowers know proper handling techniques before taking equipment offsite.',
      status: 'confirmed',
      alternativesConsidered: [
        'High monetary deposits',
        'Restricting power tools to onsite use only'
      ],
      createdAt: '2026-10-25T16:00:00.000Z',
      updatedAt: '2026-10-25T16:00:00.000Z',
      history: [
        {
          timestamp: '2026-10-25T16:00:00.000Z',
          status: 'confirmed',
          note: 'Approved following Examine stage risk discussion'
        }
      ]
    },
    {
      id: 'dec_03',
      projectId: demoProjectId,
      statement:
        'Introduce a $35/year voluntary solidarity membership fee to cover drill bits, replacement blades, and lubricant.',
      rationale:
        'Ensures consumables and maintenance are self-funding without locking out low-income neighbors.',
      status: 'proposed',
      alternativesConsidered: [
        'Pay-per-rental micro fees',
        '100% municipal grant reliance'
      ],
      createdAt: '2026-10-26T14:00:00.000Z',
      updatedAt: '2026-10-26T14:00:00.000Z',
      history: [
        {
          timestamp: '2026-10-26T14:00:00.000Z',
          status: 'proposed',
          note: 'Generated as recommendation, awaiting user review'
        }
      ]
    }
  ];

  const demoAssumptions: Assumption[] = [
    {
      id: 'asm_01',
      projectId: demoProjectId,
      statement:
        'Local neighbors will donate at least 30 working tools to populate the initial catalog.',
      importance: 'critical',
      status: 'supported',
      confidence: 85,
      verificationMethod: 'Flyer campaign and door-to-door survey on 4 local blocks',
      potentialImpact:
        'Without initial donations, upfront capital requirement rises by $2,400.',
      createdAt: '2026-10-22T11:00:00.000Z',
      updatedAt: '2026-10-26T15:00:00.000Z'
    },
    {
      id: 'asm_02',
      projectId: demoProjectId,
      statement:
        'Community center board will approve basement storage access rent-free for the first 6 months.',
      importance: 'critical',
      status: 'testing',
      confidence: 60,
      verificationMethod: 'Formal presentation at upcoming November board meeting',
      potentialImpact:
        'If rejected, must locate alternative civic or garage storage space.',
      createdAt: '2026-10-23T14:00:00.000Z',
      updatedAt: '2026-10-27T09:00:00.000Z'
    },
    {
      id: 'asm_03',
      projectId: demoProjectId,
      statement:
        'Volunteer repair leads will reliably commit to 4 hours per month for tool sharpening and triage.',
      importance: 'high',
      status: 'untested',
      confidence: 45,
      verificationMethod: 'Recruitment signup sheet at maker meetup',
      potentialImpact:
        'Tool maintenance backlog could lead to broken or unsafe equipment circulating.',
      createdAt: '2026-10-25T11:00:00.000Z',
      updatedAt: '2026-10-25T11:00:00.000Z'
    }
  ];

  const demoEvidence: Evidence[] = [
    {
      id: 'ev_01',
      projectId: demoProjectId,
      description: 'Neighborhood pledge survey conducted across 4 residential blocks',
      sourceType: 'user_observation',
      findings:
        '42 neighbors pledged a total of 56 tools (including 8 drills, 3 miter saws, 14 garden tools, and multiple socket sets).',
      limitations:
        'Pledges are not yet physical drop-offs; expect 20-30% drop-off rate.',
      relatedAssumptionIds: ['asm_01'],
      dateRecorded: '2026-10-26',
      createdAt: '2026-10-26T15:10:00.000Z'
    }
  ];

  const demoMemories: ProjectMemoryItem[] = [
    {
      id: 'mem_01',
      projectId: demoProjectId,
      category: 'intent',
      content:
        'Fostering practical neighbor-to-neighbor self-reliance and community skill-sharing.',
      source: 'user',
      isConfirmed: true,
      createdAt: '2026-10-21T14:05:00.000Z',
      updatedAt: '2026-10-21T14:05:00.000Z'
    },
    {
      id: 'mem_02',
      projectId: demoProjectId,
      category: 'constraint',
      content:
        'Phase 1 space is restricted to 200 sq ft basement room; no high-voltage 220V machinery.',
      source: 'ai_confirmed',
      isConfirmed: true,
      createdAt: '2026-10-24T11:35:00.000Z',
      updatedAt: '2026-10-24T11:35:00.000Z'
    },
    {
      id: 'mem_03',
      projectId: demoProjectId,
      category: 'priority',
      content:
        'Safety and borrower education take precedence over maximizing rental transaction speed.',
      source: 'user',
      isConfirmed: true,
      createdAt: '2026-10-24T11:40:00.000Z',
      updatedAt: '2026-10-24T11:40:00.000Z'
    }
  ];

  const demoMilestones: Milestone[] = [
    {
      id: 'mls_01',
      projectId: demoProjectId,
      title: 'Charter & Safety Protocol Definition',
      description: 'Solidify cooperative bylaws, liability waiver, and safety curriculum.',
      status: 'in_progress',
      targetDate: '2026-11-15',
      order: 1
    },
    {
      id: 'mls_02',
      projectId: demoProjectId,
      title: 'Space Preparation & Initial Tool Intake',
      description: 'Secure community center basement room and catalog donated tools.',
      status: 'not_started',
      targetDate: '2026-12-01',
      order: 2
    },
    {
      id: 'mls_03',
      projectId: demoProjectId,
      title: '30-Day Pilot Lending Program',
      description: 'Launch checkouts to 25 charter members with weekend maintenance clinics.',
      status: 'not_started',
      targetDate: '2027-01-10',
      order: 3
    }
  ];

  const demoTasks: Task[] = [
    {
      id: 'tsk_01',
      projectId: demoProjectId,
      milestoneId: 'mls_01',
      title: 'Review template tool-library liability waiver with volunteer attorney',
      description: 'Ensure indemnification covers electrical equipment and blade sharpening.',
      priority: 'high',
      status: 'in_progress',
      estimatedEffort: '2-3 hours',
      isAiRecommended: false,
      isUserApproved: true,
      createdAt: '2026-10-25T16:30:00.000Z',
      updatedAt: '2026-10-28T10:00:00.000Z'
    },
    {
      id: 'tsk_02',
      projectId: demoProjectId,
      milestoneId: 'mls_01',
      title: 'Prepare 10-minute presentation for Community Center Board',
      description:
        'Include space usage sketch, cleaning schedule, and certificate of insurance proposal.',
      priority: 'high',
      status: 'not_started',
      estimatedEffort: '4 hours',
      isAiRecommended: true,
      isUserApproved: true,
      createdAt: '2026-10-25T16:35:00.000Z',
      updatedAt: '2026-10-25T16:35:00.000Z'
    },
    {
      id: 'tsk_03',
      projectId: demoProjectId,
      milestoneId: 'mls_02',
      title: 'Host Tool Intake Drop-Off Saturday',
      description: 'Set up station to test, clean, barcode, and photograph donated equipment.',
      priority: 'medium',
      status: 'not_started',
      estimatedEffort: '1 weekend day',
      isAiRecommended: true,
      isUserApproved: true,
      createdAt: '2026-10-26T11:00:00.000Z',
      updatedAt: '2026-10-26T11:00:00.000Z'
    }
  ];

  return {
    projects: [demoProject],
    messages: demoMessages,
    memories: demoMemories,
    decisions: demoDecisions,
    assumptions: demoAssumptions,
    evidence: demoEvidence,
    milestones: demoMilestones,
    tasks: demoTasks
  };
}

function loadDemoData(): DemoDatabaseSchema {
  if (hasSessionStorage()) {
    const raw = window.sessionStorage.getItem(DEMO_DATA_KEY);
    if (raw) {
      try {
        return JSON.parse(raw) as DemoDatabaseSchema;
      } catch {
        // Re-seed if corrupted
      }
    }
    const seed = createSeedData();
    window.sessionStorage.setItem(DEMO_DATA_KEY, JSON.stringify(seed));
    return seed;
  }

  if (!memoryDemoData) {
    memoryDemoData = createSeedData();
  }
  return memoryDemoData;
}

function saveDemoData(data: DemoDatabaseSchema): void {
  if (hasSessionStorage()) {
    window.sessionStorage.setItem(DEMO_DATA_KEY, JSON.stringify(data));
  } else {
    memoryDemoData = data;
  }
}

export function isDemoMode(): boolean {
  if (hasSessionStorage()) {
    return window.sessionStorage.getItem(DEMO_MODE_KEY) === '1';
  }
  return memoryDemoMode;
}

export function getDemoUser(): User {
  return DEMO_USER;
}

export function startDemoSession(): { user: User; token: string } {
  if (hasSessionStorage()) {
    window.sessionStorage.setItem(DEMO_MODE_KEY, '1');
  } else {
    memoryDemoMode = true;
  }
  loadDemoData();
  return { user: DEMO_USER, token: DEMO_TOKEN };
}

export function clearDemoSession(): void {
  if (hasSessionStorage()) {
    window.sessionStorage.removeItem(DEMO_MODE_KEY);
    window.sessionStorage.removeItem(DEMO_DATA_KEY);
  }
  memoryDemoMode = false;
  memoryDemoData = null;
}

function generateDemoResponse(
  stage: DevelopmentStage,
  project: Project,
  message: string,
  historyCount: number
): { content: string; metadata: MessageMetadata } {
  const trimmed = message.trim();

  switch (stage) {
    case 'discover': {
      if (historyCount <= 1) {
        return {
          content: `Thank you for sharing the foundation for "${project.title}".\n\nWhat you describe touches on something genuine: addressing a real need with thoughtful intentionality.\n\nBefore we begin designing structures or solutions, let's explore your underlying motivation: What prompted this idea now, and what would meaningful success look like for you personally?`,
          metadata: {
            understanding: `Initial exploration of "${project.title}" and the personal impetus behind it.`,
            highlights: 'Establishing the core motivation before prescribing structures.',
            criticalQuestions: ['What specific experience or observation prompted this idea now?'],
            recommendedAction:
              'Articulate the underlying motivation and why this specific outcome matters.'
          }
        };
      }
      return {
        content: `I understand that "${trimmed}" informs how you see the heart of this project.\n\nTo help preserve your authentic voice and purpose: who is the primary person or group this is intended to serve first, and what is their current alternative?`,
        metadata: {
          understanding:
            'Deepening understanding of the core audience and their current alternatives.',
          highlights: 'Focusing on the primary beneficiary before expanding scope.',
          criticalQuestions: [
            'Who is the single most important person or group this is meant to help first?'
          ],
          recommendedAction: 'Define the target beneficiary in precise terms.',
          stageRecommendation: historyCount > 3 ? 'clarify' : undefined,
          proposedMemory: {
            category: 'intent',
            content: `Core intention: ${trimmed.slice(0, 120)}`
          }
        }
      };
    }
    case 'clarify':
      return {
        content: `That gives sharper definition to your intent.\n\nOne common failure point in early projects is trying to do too many things at once. To establish your boundaries:\n\nWhat is one consequential thing you will deliberately EXCLUDE from the initial version of this initiative?`,
        metadata: {
          understanding: 'Clarifying scope boundaries and establishing explicit non-goals.',
          highlights: 'Boundary discipline prevents premature overextension.',
          criticalQuestions: [
            'What are you explicitly choosing NOT to build or include in phase one?'
          ],
          recommendedAction: 'Establish 2-3 firm scope boundaries.',
          proposedDecision: {
            statement:
              'Establish a focused phase-one scope centered strictly on core beneficiary value.',
            rationale:
              'Prevents resource dilution and keeps execution bounded to what is directly verifiable.'
          }
        }
      };
    case 'examine':
      return {
        content: `Examining this critically:\n\nEven with strong intention, every project relies on unverified assumptions that could derail it if false.\n\nLooking honestly at your current approach: what is the single biggest risk or practical constraint that could cause this project to stall or fail within the first six months?`,
        metadata: {
          understanding:
            'Stress-testing the concept against practical failure modes and hidden bottlenecks.',
          highlights: 'Surfacing the most consequential vulnerability early.',
          criticalQuestions: ['What single point of failure or friction could cause this to stall?'],
          recommendedAction:
            'Log this risk into the Assumptions register with an explicit verification method.',
          proposedMemory: {
            category: 'risk',
            content: `Key vulnerability to monitor: ${trimmed.slice(0, 100)}`
          }
        }
      };
    case 'develop':
      return {
        content: `Now that we have examined the risks and clarified boundaries, let us structure the operational approach.\n\nConsidering your available time and resources: what are the 2 or 3 core components or operational roles required to bring this to life in its simplest practical form?`,
        metadata: {
          understanding: 'Architecting modular components and workflow requirements.',
          highlights: 'Grounding the concept in realistic operational architecture.',
          criticalQuestions: [
            'What are the essential building blocks required to deliver the core value?'
          ],
          recommendedAction: 'Map out the basic workflow from initiation to outcome.'
        }
      };
    case 'validate':
      return {
        content: `Before making large financial or time commitments, let us design a small, reversible test.\n\nWhat is the smallest experiment you could run in the next 7 to 14 days that would provide tangible evidence whether your core assumption holds true?`,
        metadata: {
          understanding: 'Formulating empirical test criteria and evidence standards.',
          highlights: 'Reversible, low-cost validation before irreversible lock-in.',
          criticalQuestions: [
            'What test can be executed in under two weeks with zero financial risk?'
          ],
          recommendedAction:
            'Define the quantitative or qualitative threshold that proves or disproves the test.'
        }
      };
    case 'build':
    default:
      return {
        content: `Your project has reached substantial clarity across intentions, boundaries, and validation criteria.\n\nTo translate this into momentum: what is the single immediate action you can complete today or tomorrow that moves this from planning into reality?`,
        metadata: {
          understanding: 'Execution sequencing and immediate next best action.',
          highlights: 'Translating strategic clarity into tactical momentum.',
          criticalQuestions: ['What is the first concrete task you are prepared to commit to today?'],
          recommendedAction: 'Select and schedule your immediate Next Best Action in the Roadmap.'
        }
      };
  }
}

function getDemoProjectOrThrow(data: DemoDatabaseSchema, id: string): Project {
  const project = data.projects.find(p => p.id === id);
  if (!project) {
    throw new Error('Project not found');
  }
  return project;
}

function buildReadiness(data: DemoDatabaseSchema, projectId: string): ProjectReadiness {
  const project = getDemoProjectOrThrow(data, projectId);
  return evaluateProjectReadiness({
    project,
    decisions: data.decisions.filter(d => d.projectId === projectId),
    assumptions: data.assumptions.filter(a => a.projectId === projectId),
    evidence: data.evidence.filter(e => e.projectId === projectId),
    tasks: data.tasks.filter(t => t.projectId === projectId),
    milestones: data.milestones
      .filter(m => m.projectId === projectId)
      .sort((a, b) => a.order - b.order),
    memories: data.memories.filter(m => m.projectId === projectId)
  });
}

export const demoStore = {
  getProjects: async (): Promise<{ projects: Project[] }> => {
    const data = loadDemoData();
    return { projects: data.projects };
  },

  createProject: async (input: { title: string; description: string }): Promise<{ project: Project }> => {
    const data = loadDemoData();
    const now = new Date().toISOString();
    const title = input.title.trim() || 'Untitled Idea';
    const description = (input.description || '').trim();
    const project: Project = {
      id: makeId('proj'),
      ownerId: DEMO_USER.id,
      title,
      description,
      originalIntention: description,
      currentConcept: description,
      currentStage: 'discover',
      projectType: 'general',
      status: 'active',
      targetAudience: '',
      successDefinition: '',
      unresolvedQuestion: 'What is the core problem and who does this serve?',
      nextRecommendedAction: 'Articulate the primary intention and what success means to you.',
      createdAt: now,
      updatedAt: now
    };
    data.projects.push(project);

    const welcomeContent =
      description.length > 10
        ? `Welcome to Form. Let us begin by understanding "${project.title}" from its foundation.\n\nYou described: "${description}"\n\nTo help me understand your underlying intention before we design any structures: What prompted this idea now, and what would meaningful success look like for you?`
        : `Welcome to Form. You have initiated "${project.title}".\n\nBefore jumping into solutions, features, or business plans, let us understand what you want to achieve: In your own words, what inspired this idea and what problem or possibility are you hoping to address?`;

    data.messages.push({
      id: makeId('msg'),
      projectId: project.id,
      role: 'assistant',
      content: welcomeContent,
      stage: 'discover',
      createdAt: now,
      metadata: {
        understanding: `Initial exploration of "${project.title}".`,
        highlights: 'Starting at Stage 1 (Discover) with deep inquiry.',
        criticalQuestions: ['What prompted this idea now, and what does success mean to you?'],
        recommendedAction: 'Explain your personal motivation and the core problem in your own words.'
      }
    });

    saveDemoData(data);
    return { project };
  },

  getProject: async (id: string): Promise<{ project: Project }> => {
    const data = loadDemoData();
    return { project: getDemoProjectOrThrow(data, id) };
  },

  updateProject: async (id: string, updates: Partial<Project>): Promise<{ project: Project }> => {
    const data = loadDemoData();
    const index = data.projects.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Project not found');
    const updated: Project = {
      ...data.projects[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    data.projects[index] = updated;
    saveDemoData(data);
    return { project: updated };
  },

  deleteProject: async (id: string): Promise<{ success: boolean }> => {
    if (id === 'proj_solaris_01') {
      throw new Error('Project not found or unauthorized');
    }
    const data = loadDemoData();
    const prev = data.projects.length;
    data.projects = data.projects.filter(p => p.id !== id);
    if (data.projects.length === prev) {
      throw new Error('Project not found or unauthorized');
    }
    data.messages = data.messages.filter(m => m.projectId !== id);
    data.memories = data.memories.filter(m => m.projectId !== id);
    data.decisions = data.decisions.filter(d => d.projectId !== id);
    data.assumptions = data.assumptions.filter(a => a.projectId !== id);
    data.evidence = data.evidence.filter(e => e.projectId !== id);
    data.milestones = data.milestones.filter(m => m.projectId !== id);
    data.tasks = data.tasks.filter(t => t.projectId !== id);
    saveDemoData(data);
    return { success: true };
  },

  getMessages: async (projectId: string): Promise<{ messages: ConversationMessage[] }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    const messages = data.messages
      .filter(m => m.projectId === projectId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    return { messages };
  },

  sendMessage: async (
    projectId: string,
    content: string,
    stage?: string
  ): Promise<{
    userMessage: ConversationMessage;
    assistantMessage: ConversationMessage;
    updatedProject: Project;
  }> => {
    const data = loadDemoData();
    const project = getDemoProjectOrThrow(data, projectId);
    const targetStage = (stage as DevelopmentStage) || project.currentStage;
    const now = new Date().toISOString();

    const userMessage: ConversationMessage = {
      id: makeId('msg'),
      projectId,
      role: 'user',
      content: content.trim(),
      stage: targetStage,
      createdAt: now
    };
    data.messages.push(userMessage);

    const projectMessages = data.messages.filter(m => m.projectId === projectId);
    const reply = generateDemoResponse(targetStage, project, content, projectMessages.length);

    const assistantMessage: ConversationMessage = {
      id: makeId('msg'),
      projectId,
      role: 'assistant',
      content: reply.content,
      stage: targetStage,
      createdAt: new Date(Date.now() + 1).toISOString(),
      metadata: reply.metadata
    };
    data.messages.push(assistantMessage);

    const pIdx = data.projects.findIndex(p => p.id === projectId);
    const updatedProject: Project = {
      ...data.projects[pIdx],
      unresolvedQuestion:
        reply.metadata.criticalQuestions?.[0] || data.projects[pIdx].unresolvedQuestion,
      nextRecommendedAction:
        reply.metadata.recommendedAction || data.projects[pIdx].nextRecommendedAction,
      updatedAt: new Date().toISOString()
    };
    data.projects[pIdx] = updatedProject;

    if (reply.metadata.proposedDecision) {
      data.decisions.push({
        id: makeId('dec'),
        projectId,
        statement: reply.metadata.proposedDecision.statement,
        rationale: reply.metadata.proposedDecision.rationale,
        status: 'proposed',
        alternativesConsidered: reply.metadata.proposedDecision.alternatives,
        createdAt: now,
        updatedAt: now,
        history: [{ timestamp: now, status: 'proposed', note: 'Initial recording' }]
      });
    }

    if (reply.metadata.proposedMemory) {
      data.memories.push({
        id: makeId('mem'),
        projectId,
        category: reply.metadata.proposedMemory.category,
        content: reply.metadata.proposedMemory.content,
        source: 'ai_proposed',
        isConfirmed: false,
        createdAt: now,
        updatedAt: now
      });
    }

    saveDemoData(data);
    return { userMessage, assistantMessage, updatedProject };
  },

  getDecisions: async (projectId: string): Promise<{ decisions: Decision[] }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    return { decisions: data.decisions.filter(d => d.projectId === projectId) };
  },

  createDecision: async (
    projectId: string,
    input: Partial<Decision>
  ): Promise<{ decision: Decision }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    const now = new Date().toISOString();
    const status = input.status || 'confirmed';
    const decision: Decision = {
      id: makeId('dec'),
      projectId,
      statement: (input.statement || '').trim(),
      rationale: (input.rationale || '').trim(),
      status,
      alternativesConsidered: input.alternativesConsidered || [],
      createdAt: now,
      updatedAt: now,
      history: [{ timestamp: now, status, note: 'Initial recording' }]
    };
    data.decisions.push(decision);
    saveDemoData(data);
    return { decision };
  },

  updateDecision: async (
    projectId: string,
    decisionId: string,
    updates: Partial<Decision>
  ): Promise<{ decision: Decision }> => {
    const data = loadDemoData();
    const idx = data.decisions.findIndex(d => d.id === decisionId && d.projectId === projectId);
    if (idx === -1) throw new Error('Decision not found');
    const existing = data.decisions[idx];
    const history = [...existing.history];
    if (updates.status && updates.status !== existing.status) {
      history.push({
        timestamp: new Date().toISOString(),
        status: updates.status,
        note: `Status changed from ${existing.status} to ${updates.status}`
      });
    }
    const decision: Decision = {
      ...existing,
      ...updates,
      history,
      updatedAt: new Date().toISOString()
    };
    data.decisions[idx] = decision;
    saveDemoData(data);
    return { decision };
  },

  getAssumptions: async (projectId: string): Promise<{ assumptions: Assumption[] }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    return { assumptions: data.assumptions.filter(a => a.projectId === projectId) };
  },

  createAssumption: async (
    projectId: string,
    input: Partial<Assumption>
  ): Promise<{ assumption: Assumption }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    const now = new Date().toISOString();
    const assumption: Assumption = {
      id: makeId('asm'),
      projectId,
      statement: (input.statement || '').trim(),
      importance: input.importance || 'medium',
      status: input.status || 'untested',
      verificationMethod:
        input.verificationMethod || 'Direct customer interview or rapid prototype test',
      potentialImpact: input.potentialImpact,
      confidence: input.confidence ? Number(input.confidence) : 50,
      createdAt: now,
      updatedAt: now
    };
    data.assumptions.push(assumption);
    saveDemoData(data);
    return { assumption };
  },

  updateAssumption: async (
    projectId: string,
    assumptionId: string,
    updates: Partial<Assumption>
  ): Promise<{ assumption: Assumption }> => {
    const data = loadDemoData();
    const idx = data.assumptions.findIndex(
      a => a.id === assumptionId && a.projectId === projectId
    );
    if (idx === -1) throw new Error('Assumption not found');
    const assumption: Assumption = {
      ...data.assumptions[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    data.assumptions[idx] = assumption;
    saveDemoData(data);
    return { assumption };
  },

  deleteAssumption: async (projectId: string, assumptionId: string): Promise<{ success: boolean }> => {
    const data = loadDemoData();
    const prev = data.assumptions.length;
    data.assumptions = data.assumptions.filter(
      a => !(a.id === assumptionId && a.projectId === projectId)
    );
    saveDemoData(data);
    return { success: data.assumptions.length < prev };
  },

  getEvidence: async (projectId: string): Promise<{ evidence: Evidence[] }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    return { evidence: data.evidence.filter(e => e.projectId === projectId) };
  },

  createEvidence: async (
    projectId: string,
    input: Partial<Evidence>
  ): Promise<{ evidence: Evidence }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    const now = new Date().toISOString();
    const evidence: Evidence = {
      id: makeId('ev'),
      projectId,
      description: (input.description || '').trim(),
      sourceType: input.sourceType || 'user_observation',
      findings: (input.findings || '').trim(),
      limitations: input.limitations?.trim(),
      sourceUrl: input.sourceUrl?.trim(),
      relatedAssumptionIds: input.relatedAssumptionIds || [],
      dateRecorded: now.split('T')[0],
      createdAt: now
    };
    data.evidence.push(evidence);
    saveDemoData(data);
    return { evidence };
  },

  deleteEvidence: async (projectId: string, evidenceId: string): Promise<{ success: boolean }> => {
    const data = loadDemoData();
    const prev = data.evidence.length;
    data.evidence = data.evidence.filter(
      e => !(e.id === evidenceId && e.projectId === projectId)
    );
    saveDemoData(data);
    return { success: data.evidence.length < prev };
  },

  getMilestones: async (projectId: string): Promise<{ milestones: Milestone[] }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    return {
      milestones: data.milestones
        .filter(m => m.projectId === projectId)
        .sort((a, b) => a.order - b.order)
    };
  },

  createMilestone: async (
    projectId: string,
    input: Partial<Milestone>
  ): Promise<{ milestone: Milestone }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    const existingCount = data.milestones.filter(m => m.projectId === projectId).length;
    const milestone: Milestone = {
      id: makeId('mls'),
      projectId,
      title: (input.title || '').trim(),
      description: (input.description || '').trim(),
      status: 'not_started',
      targetDate: input.targetDate,
      order: input.order || existingCount + 1
    };
    data.milestones.push(milestone);
    saveDemoData(data);
    return { milestone };
  },

  updateMilestone: async (
    projectId: string,
    milestoneId: string,
    updates: Partial<Milestone>
  ): Promise<{ milestone: Milestone }> => {
    const data = loadDemoData();
    const idx = data.milestones.findIndex(
      m => m.id === milestoneId && m.projectId === projectId
    );
    if (idx === -1) throw new Error('Milestone not found');
    const milestone: Milestone = { ...data.milestones[idx], ...updates };
    data.milestones[idx] = milestone;
    saveDemoData(data);
    return { milestone };
  },

  getTasks: async (projectId: string): Promise<{ tasks: Task[] }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    return { tasks: data.tasks.filter(t => t.projectId === projectId) };
  },

  createTask: async (projectId: string, input: Partial<Task>): Promise<{ task: Task }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    const now = new Date().toISOString();
    const task: Task = {
      id: makeId('tsk'),
      projectId,
      milestoneId: input.milestoneId,
      title: (input.title || '').trim(),
      description: (input.description || '').trim(),
      priority: input.priority || 'medium',
      status: 'not_started',
      estimatedEffort: input.estimatedEffort,
      isAiRecommended: false,
      isUserApproved: true,
      createdAt: now,
      updatedAt: now
    };
    data.tasks.push(task);
    saveDemoData(data);
    return { task };
  },

  updateTask: async (
    projectId: string,
    taskId: string,
    updates: Partial<Task>
  ): Promise<{ task: Task }> => {
    const data = loadDemoData();
    const idx = data.tasks.findIndex(t => t.id === taskId && t.projectId === projectId);
    if (idx === -1) throw new Error('Task not found');
    const task: Task = {
      ...data.tasks[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    data.tasks[idx] = task;
    saveDemoData(data);
    return { task };
  },

  deleteTask: async (projectId: string, taskId: string): Promise<{ success: boolean }> => {
    const data = loadDemoData();
    const prev = data.tasks.length;
    data.tasks = data.tasks.filter(t => !(t.id === taskId && t.projectId === projectId));
    saveDemoData(data);
    return { success: data.tasks.length < prev };
  },

  getMemories: async (projectId: string): Promise<{ memories: ProjectMemoryItem[] }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    return { memories: data.memories.filter(m => m.projectId === projectId) };
  },

  createMemory: async (
    projectId: string,
    input: Partial<ProjectMemoryItem>
  ): Promise<{ memory: ProjectMemoryItem }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    const now = new Date().toISOString();
    const memory: ProjectMemoryItem = {
      id: makeId('mem'),
      projectId,
      category: input.category || 'intent',
      content: (input.content || '').trim(),
      source: 'user',
      isConfirmed: input.isConfirmed !== undefined ? input.isConfirmed : true,
      createdAt: now,
      updatedAt: now
    };
    data.memories.push(memory);
    saveDemoData(data);
    return { memory };
  },

  updateMemory: async (
    projectId: string,
    memoryId: string,
    updates: Partial<ProjectMemoryItem>
  ): Promise<{ memory: ProjectMemoryItem }> => {
    const data = loadDemoData();
    const idx = data.memories.findIndex(m => m.id === memoryId && m.projectId === projectId);
    if (idx === -1) throw new Error('Memory not found');
    const memory: ProjectMemoryItem = {
      ...data.memories[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    data.memories[idx] = memory;
    saveDemoData(data);
    return { memory };
  },

  getReadiness: async (projectId: string): Promise<{ readiness: ProjectReadiness }> => {
    const data = loadDemoData();
    return { readiness: buildReadiness(data, projectId) };
  },

  generateRoadmap: async (
    projectId: string
  ): Promise<{ milestones: Milestone[]; tasks: Task[] }> => {
    const data = loadDemoData();
    getDemoProjectOrThrow(data, projectId);
    const now = new Date().toISOString();

    const existingMilestones = data.milestones
      .filter(m => m.projectId === projectId)
      .sort((a, b) => a.order - b.order);

    const createdMilestones: Milestone[] = [];
    if (existingMilestones.length === 0) {
      const seedMilestones = [
        {
          title: 'Phase 1: Foundation & Boundary Setting',
          description:
            'Solidify confirmed decisions, complete risk audit, and establish initial core assets.',
          targetDate: 'Week 2'
        },
        {
          title: 'Phase 2: Validation & Low-Cost Pilot',
          description:
            'Conduct low-fidelity test with 5-10 primary users or beneficiaries to test critical assumptions.',
          targetDate: 'Week 4'
        },
        {
          title: 'Phase 3: Initial Release & Iteration Loop',
          description: 'Deploy the refined initiative to first public or community cohort.',
          targetDate: 'Week 8'
        }
      ];
      seedMilestones.forEach((m, i) => {
        const milestone: Milestone = {
          id: makeId('mls'),
          projectId,
          title: m.title,
          description: m.description,
          status: i === 0 ? 'in_progress' : 'not_started',
          targetDate: m.targetDate,
          order: i + 1
        };
        data.milestones.push(milestone);
        createdMilestones.push(milestone);
      });
    }

    const targetMilestone = createdMilestones[0] || existingMilestones[0];
    const seedTasks: {
      title: string;
      description: string;
      priority: 'high' | 'medium' | 'low';
      estimatedEffort: string;
    }[] = [
      {
        title: 'Document and ratify the non-negotiable scope constraints',
        description:
          'Review confirmed decisions and list explicit non-goals to protect against scope creep.',
        priority: 'high',
        estimatedEffort: '2 hours'
      },
      {
        title: 'Design a 7-day validation test for top-priority assumption',
        description:
          'Create an interview guide or lightweight test to gather firsthand evidence.',
        priority: 'high',
        estimatedEffort: '3 hours'
      },
      {
        title: 'Gather initial feedback from 3 trusted peers or domain practitioners',
        description:
          'Present the concept statement and request critical feedback on overlooked bottlenecks.',
        priority: 'medium',
        estimatedEffort: '4 hours'
      },
      {
        title: 'Draft minimal resource and budget estimate',
        description:
          'Catalog essential tools, services, and time allocation required for the pilot.',
        priority: 'medium',
        estimatedEffort: '2 hours'
      },
      {
        title: 'Review first pilot results against success definitions',
        description: 'Examine collected evidence before deciding to scale or pivot.',
        priority: 'high',
        estimatedEffort: '3 hours'
      }
    ];

    seedTasks.forEach(t => {
      data.tasks.push({
        id: makeId('tsk'),
        projectId,
        milestoneId: targetMilestone?.id,
        title: t.title,
        description: t.description,
        priority: t.priority,
        status: 'not_started',
        estimatedEffort: t.estimatedEffort,
        isAiRecommended: true,
        isUserApproved: false,
        createdAt: now,
        updatedAt: now
      });
    });

    saveDemoData(data);
    return {
      milestones: data.milestones
        .filter(m => m.projectId === projectId)
        .sort((a, b) => a.order - b.order),
      tasks: data.tasks.filter(t => t.projectId === projectId)
    };
  },

  getExport: async (
    projectId: string
  ): Promise<{ markdown: string; filename: string; project: Project; readiness: ProjectReadiness }> => {
    const data = loadDemoData();
    const project = getDemoProjectOrThrow(data, projectId);
    const readiness = buildReadiness(data, projectId);
    const markdown = generateProjectMarkdown({
      project,
      decisions: data.decisions.filter(d => d.projectId === projectId),
      assumptions: data.assumptions.filter(a => a.projectId === projectId),
      evidence: data.evidence.filter(e => e.projectId === projectId),
      tasks: data.tasks.filter(t => t.projectId === projectId),
      milestones: data.milestones
        .filter(m => m.projectId === projectId)
        .sort((a, b) => a.order - b.order),
      memories: data.memories.filter(m => m.projectId === projectId),
      readiness
    });
    const filename = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-dossier.md`;
    return { markdown, filename, project, readiness };
  }
};
