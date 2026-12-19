import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  User,
  Project,
  ConversationMessage,
  ProjectMemoryItem,
  Decision,
  Assumption,
  Evidence,
  Milestone,
  Task
} from '../src/types/index.ts';

export interface DatabaseSchema {
  users: (User & { passwordHash: string; salt: string })[];
  sessions: { token: string; userId: string; createdAt: string; expiresAt: string }[];
  projects: Project[];
  messages: ConversationMessage[];
  memories: ProjectMemoryItem[];
  decisions: Decision[];
  assumptions: Assumption[];
  evidence: Evidence[];
  milestones: Milestone[];
  tasks: Task[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'form_store.json');

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

class FormDatabase {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadDatabase();
    if (this.data.users.length === 0) {
      this.seedInitialData();
    }
  }

  private loadDatabase(): DatabaseSchema {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      } catch (err) {
        console.error('Failed to read db file, initializing fresh:', err);
      }
    }

    const initial: DatabaseSchema = {
      users: [],
      sessions: [],
      projects: [],
      messages: [],
      memories: [],
      decisions: [],
      assumptions: [],
      evidence: [],
      milestones: [],
      tasks: []
    };
    this.persist(initial);
    return initial;
  }

  private persist(dataToSave: DatabaseSchema = this.data) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tmp = `${DB_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(dataToSave, null, 2), 'utf-8');
      fs.renameSync(tmp, DB_FILE);
    } catch (err) {
      console.error('Failed to persist database:', err);
    }
  }

  private seedInitialData() {
    const demoSalt = crypto.randomBytes(16).toString('hex');
    const demoUser = {
      id: 'user_demo_001',
      email: 'demo@form.studio',
      name: 'Alex Chen',
      createdAt: '2026-10-20T10:00:00.000Z',
      passwordHash: hashPassword('form2026!', demoSalt),
      salt: demoSalt,
      preferences: { theme: 'light' as const, compactView: false }
    };

    const demoProjectId = 'proj_solaris_01';
    const demoProject: Project = {
      id: demoProjectId,
      ownerId: demoUser.id,
      title: 'Solaris Community Tool & Workshop Exchange',
      description: 'A neighborhood-owned lending library for power tools, gardening gear, and maker equipment with volunteer-guided maintenance workshops.',
      originalIntention: 'Provide our dense neighborhood with access to heavy tools and workspace without everyone needing to buy, store, and discard separate single-use items.',
      currentConcept: 'Cooperative membership hub housed in the community center basement. Tiered access: free basic hand tools, low-fee reservation for power tools with safety sign-off.',
      currentStage: 'examine',
      projectType: 'community',
      status: 'active',
      targetAudience: 'Urban apartment renters, hobbyists, and homeowners within a 15-minute walking radius.',
      successDefinition: '35+ weekly tool loans and at least 2 volunteer-led repair clinics per month with zero tool damage or loss disputes.',
      unresolvedQuestion: 'How will liability and tool damage replacement be funded if membership remains affordable?',
      nextRecommendedAction: 'Draft and review mutual indemnification agreement and tool deposit policy with local legal clinic.',
      createdAt: '2026-10-21T14:00:00.000Z',
      updatedAt: '2026-10-28T12:00:00.000Z'
    };

    const demoMessages: ConversationMessage[] = [
      {
        id: 'msg_01',
        projectId: demoProjectId,
        role: 'user',
        content: 'I want to build a tool sharing library in our neighborhood so people do not have to buy weed-whackers and tile saws they only use once.',
        stage: 'discover',
        createdAt: '2026-10-21T14:02:00.000Z'
      },
      {
        id: 'msg_02',
        projectId: demoProjectId,
        role: 'assistant',
        content: 'That addresses a very real inefficiency in urban neighborhoods where storage is scarce and consumer waste is high.\n\nTo understand your underlying intention: is your primary goal to reduce household expense for neighbors, cultivate community connection and DIY skills, or minimize environmental waste?',
        stage: 'discover',
        createdAt: '2026-10-21T14:03:00.000Z',
        metadata: {
          understanding: 'Neighborhood tool-sharing library to reduce individual purchases of infrequently used tools.',
          highlights: 'Direct response to urban density and storage constraints.',
          criticalQuestions: ['What is the driving motivation: cost reduction, skill-sharing community, or ecological waste reduction?'],
          recommendedAction: 'Clarify the core motivation to determine appropriate governance and pricing model.'
        }
      },
      {
        id: 'msg_03',
        projectId: demoProjectId,
        role: 'user',
        content: 'It is really about community skills and resource sharing. When people borrow tools, they also often need to know how to use them safely.',
        stage: 'clarify',
        createdAt: '2026-10-22T09:15:00.000Z'
      },
      {
        id: 'msg_04',
        projectId: demoProjectId,
        role: 'assistant',
        content: 'That shifts the project from a purely logistical vending depot into a learning workshop. That is a consequential distinction: pairing tools with hands-on orientation dramatically reduces tool abuse and increases community trust.\n\nNow looking at scope: should the physical hub also host workspace tables for people who cannot make dust in their apartments, or strictly handle tool checkouts?',
        stage: 'clarify',
        createdAt: '2026-10-22T09:17:00.000Z',
        metadata: {
          understanding: 'Tool exchange centered on peer skill-building and safe hands-on usage rather than pure rental.',
          highlights: 'Educational component protects assets and deepens social capital.',
          criticalQuestions: ['Should physical workspace tables be included in phase one, or strictly tool lending?'],
          recommendedAction: 'Define physical space constraints before committing to heavy stationary equipment.'
        }
      },
      {
        id: 'msg_05',
        projectId: demoProjectId,
        role: 'user',
        content: 'Let us stick to lending first, with weekend workbench hours only when volunteers are present.',
        stage: 'examine',
        createdAt: '2026-10-24T11:30:00.000Z'
      },
      {
        id: 'msg_06',
        projectId: demoProjectId,
        role: 'assistant',
        content: 'That keeps phase one overhead manageable. Now let us examine the critical vulnerability:\n\nIf an expensive borrowed tool breaks during normal wear, or worse, if an inexperienced user injures themselves, an ambiguous agreement could paralyze the project.\n\nHave you verified what insurance or municipal liability applies to community space usage?',
        stage: 'examine',
        createdAt: '2026-10-24T11:32:00.000Z',
        metadata: {
          understanding: 'Phased rollout: lending-first with supervised weekend workbench hours.',
          highlights: 'Clear boundary protects against unmanageable early facility costs.',
          criticalQuestions: ['How will liability insurance and replacement of worn tools be handled?'],
          recommendedAction: 'Examine liability waiver requirements and replacement fund mechanics.',
          proposedDecision: {
            statement: 'Require a signed liability waiver and a 15-minute tool safety check before high-torque power tools can be borrowed.',
            rationale: 'Protects both volunteer organizers and borrowers while keeping casual hand tools barrier-free.'
          }
        }
      }
    ];

    const demoDecisions: Decision[] = [
      {
        id: 'dec_01',
        projectId: demoProjectId,
        statement: 'Operate as a cooperative non-profit program rather than a commercial rental business.',
        rationale: 'Aligns with community skill-sharing goals and allows access to civic space at low cost.',
        status: 'confirmed',
        alternativesConsidered: ['Commercial rental business with deposit fees', 'Informal neighbor-to-neighbor spreadsheet'],
        createdAt: '2026-10-22T10:00:00.000Z',
        updatedAt: '2026-10-22T10:00:00.000Z',
        history: [{ timestamp: '2026-10-22T10:00:00.000Z', status: 'confirmed', note: 'Explicitly approved during Clarify stage' }]
      },
      {
        id: 'dec_02',
        projectId: demoProjectId,
        statement: 'Require a signed liability waiver and 15-minute tool safety check for high-torque power tools.',
        rationale: 'Minimizes injury risk and ensures borrowers know proper handling techniques before taking equipment offsite.',
        status: 'confirmed',
        alternativesConsidered: ['High monetary deposits', 'Restricting power tools to onsite use only'],
        createdAt: '2026-10-25T16:00:00.000Z',
        updatedAt: '2026-10-25T16:00:00.000Z',
        history: [{ timestamp: '2026-10-25T16:00:00.000Z', status: 'confirmed', note: 'Approved following Examine stage risk discussion' }]
      },
      {
        id: 'dec_03',
        projectId: demoProjectId,
        statement: 'Introduce a $35/year voluntary solidarity membership fee to cover drill bits, replacement blades, and lubricant.',
        rationale: 'Ensures consumables and maintenance are self-funding without locking out low-income neighbors.',
        status: 'proposed',
        alternativesConsidered: ['Pay-per-rental micro fees', '100% municipal grant reliance'],
        createdAt: '2026-10-26T14:00:00.000Z',
        updatedAt: '2026-10-26T14:00:00.000Z',
        history: [{ timestamp: '2026-10-26T14:00:00.000Z', status: 'proposed', note: 'Generated as recommendation, awaiting user review' }]
      }
    ];

    const demoAssumptions: Assumption[] = [
      {
        id: 'asm_01',
        projectId: demoProjectId,
        statement: 'Local neighbors will donate at least 30 working tools to populate the initial catalog.',
        importance: 'critical',
        status: 'supported',
        confidence: 85,
        verificationMethod: 'Flyer campaign and door-to-door survey on 4 local blocks',
        potentialImpact: 'Without initial donations, upfront capital requirement rises by $2,400.',
        createdAt: '2026-10-22T11:00:00.000Z',
        updatedAt: '2026-10-26T15:00:00.000Z'
      },
      {
        id: 'asm_02',
        projectId: demoProjectId,
        statement: 'Community center board will approve basement storage access rent-free for the first 6 months.',
        importance: 'critical',
        status: 'testing',
        confidence: 60,
        verificationMethod: 'Formal presentation at upcoming November board meeting',
        potentialImpact: 'If rejected, must locate alternative civic or garage storage space.',
        createdAt: '2026-10-23T14:00:00.000Z',
        updatedAt: '2026-10-27T09:00:00.000Z'
      },
      {
        id: 'asm_03',
        projectId: demoProjectId,
        statement: 'Volunteer repair leads will reliably commit to 4 hours per month for tool sharpening and triage.',
        importance: 'high',
        status: 'untested',
        confidence: 45,
        verificationMethod: 'Recruitment signup sheet at maker meetup',
        potentialImpact: 'Tool maintenance backlog could lead to broken or unsafe equipment circulating.',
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
        findings: '42 neighbors pledged a total of 56 tools (including 8 drills, 3 miter saws, 14 garden tools, and multiple socket sets).',
        limitations: 'Pledges are not yet physical drop-offs; expect 20-30% drop-off rate.',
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
        content: 'Fostering practical neighbor-to-neighbor self-reliance and community skill-sharing.',
        source: 'user',
        isConfirmed: true,
        createdAt: '2026-10-21T14:05:00.000Z',
        updatedAt: '2026-10-21T14:05:00.000Z'
      },
      {
        id: 'mem_02',
        projectId: demoProjectId,
        category: 'constraint',
        content: 'Phase 1 space is restricted to 200 sq ft basement room; no high-voltage 220V machinery.',
        source: 'ai_confirmed',
        isConfirmed: true,
        createdAt: '2026-10-24T11:35:00.000Z',
        updatedAt: '2026-10-24T11:35:00.000Z'
      },
      {
        id: 'mem_03',
        projectId: demoProjectId,
        category: 'priority',
        content: 'Safety and borrower education take precedence over maximizing rental transaction speed.',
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
        description: 'Include space usage sketch, cleaning schedule, and certificate of insurance proposal.',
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

    this.data.users.push(demoUser);
    this.data.projects.push(demoProject);
    this.data.messages.push(...demoMessages);
    this.data.decisions.push(...demoDecisions);
    this.data.assumptions.push(...demoAssumptions);
    this.data.evidence.push(...demoEvidence);
    this.data.memories.push(...demoMemories);
    this.data.milestones.push(...demoMilestones);
    this.data.tasks.push(...demoTasks);

    this.persist();
  }

  // --- Auth & Users ---
  findUserByEmail(email: string) {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id: string) {
    const user = this.data.users.find(u => u.id === id);
    if (!user) return null;
    const { passwordHash: _, salt: __, ...safeUser } = user;
    return safeUser;
  }

  createUser(email: string, password: string, name: string): User {
    const existing = this.findUserByEmail(email);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    const user = {
      id: `usr_${crypto.randomBytes(8).toString('hex')}`,
      email,
      name,
      createdAt: new Date().toISOString(),
      passwordHash,
      salt,
      preferences: { theme: 'light' as const, compactView: false }
    };
    this.data.users.push(user);
    this.persist();
    const { passwordHash: _, salt: __, ...safeUser } = user;
    return safeUser;
  }

  verifyUser(email: string, password: string): User | null {
    const user = this.findUserByEmail(email);
    if (!user) return null;
    const computed = hashPassword(password, user.salt);
    if (crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(user.passwordHash))) {
      const { passwordHash: _, salt: __, ...safeUser } = user;
      return safeUser;
    }
    return null;
  }

  createSession(userId: string): string {
    const token = crypto.randomBytes(32).toString('hex');
    const createdAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    this.data.sessions.push({ token, userId, createdAt, expiresAt });
    this.persist();
    return token;
  }

  getSessionUser(token: string): User | null {
    const session = this.data.sessions.find(s => s.token === token);
    if (!session) return null;
    if (new Date(session.expiresAt) < new Date()) {
      this.data.sessions = this.data.sessions.filter(s => s.token !== token);
      this.persist();
      return null;
    }
    return this.findUserById(session.userId);
  }

  deleteSession(token: string) {
    this.data.sessions = this.data.sessions.filter(s => s.token !== token);
    this.persist();
  }

  // --- Projects (Owner-Isolated) ---
  getUserProjects(userId: string): Project[] {
    return this.data.projects.filter(p => p.ownerId === userId);
  }

  getProject(projectId: string, userId: string): Project | null {
    const project = this.data.projects.find(p => p.id === projectId && p.ownerId === userId);
    return project || null;
  }

  createProject(userId: string, data: Partial<Project>): Project {
    const project: Project = {
      id: `proj_${crypto.randomBytes(8).toString('hex')}`,
      ownerId: userId,
      title: data.title?.trim() || 'Untitled Idea',
      description: data.description?.trim() || '',
      originalIntention: data.originalIntention?.trim() || data.description?.trim() || '',
      currentConcept: data.currentConcept?.trim() || data.description?.trim() || '',
      currentStage: data.currentStage || 'discover',
      projectType: data.projectType || 'general',
      status: 'active',
      targetAudience: data.targetAudience || '',
      successDefinition: data.successDefinition || '',
      unresolvedQuestion: data.unresolvedQuestion || 'What is the core problem and who does this serve?',
      nextRecommendedAction: data.nextRecommendedAction || 'Articulate the primary intention and what success means to you.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.projects.push(project);
    this.persist();
    return project;
  }

  updateProject(projectId: string, userId: string, updates: Partial<Project>): Project | null {
    const index = this.data.projects.findIndex(p => p.id === projectId && p.ownerId === userId);
    if (index === -1) return null;

    const existing = this.data.projects[index];
    const updated: Project = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.data.projects[index] = updated;
    this.persist();
    return updated;
  }

  deleteProject(projectId: string, userId: string): boolean {
    if (projectId === 'proj_solaris_01') {
      return false; // Protect baseline demo project from permanent deletion
    }
    const initialLen = this.data.projects.length;
    this.data.projects = this.data.projects.filter(p => !(p.id === projectId && p.ownerId === userId));
    if (this.data.projects.length === initialLen) return false;

    // Cascade delete related records
    this.data.messages = this.data.messages.filter(m => m.projectId !== projectId);
    this.data.memories = this.data.memories.filter(m => m.projectId !== projectId);
    this.data.decisions = this.data.decisions.filter(d => d.projectId !== projectId);
    this.data.assumptions = this.data.assumptions.filter(a => a.projectId !== projectId);
    this.data.evidence = this.data.evidence.filter(e => e.projectId !== projectId);
    this.data.milestones = this.data.milestones.filter(m => m.projectId !== projectId);
    this.data.tasks = this.data.tasks.filter(t => t.projectId !== projectId);
    this.persist();
    return true;
  }

  // --- Messages ---
  getMessages(projectId: string): ConversationMessage[] {
    return this.data.messages
      .filter(m => m.projectId === projectId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  addMessage(projectId: string, message: Omit<ConversationMessage, 'id' | 'createdAt'>): ConversationMessage {
    const newMessage: ConversationMessage = {
      ...message,
      id: `msg_${crypto.randomBytes(8).toString('hex')}`,
      createdAt: new Date().toISOString()
    };
    this.data.messages.push(newMessage);
    this.persist();
    return newMessage;
  }

  // --- Memories ---
  getMemories(projectId: string): ProjectMemoryItem[] {
    return this.data.memories.filter(m => m.projectId === projectId);
  }

  addMemory(projectId: string, memory: Omit<ProjectMemoryItem, 'id' | 'createdAt' | 'updatedAt'>): ProjectMemoryItem {
    const item: ProjectMemoryItem = {
      ...memory,
      id: `mem_${crypto.randomBytes(8).toString('hex')}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.memories.push(item);
    this.persist();
    return item;
  }

  updateMemory(projectId: string, memoryId: string, updates: Partial<ProjectMemoryItem>): ProjectMemoryItem | null {
    const index = this.data.memories.findIndex(m => m.id === memoryId && m.projectId === projectId);
    if (index === -1) return null;
    const updated = {
      ...this.data.memories[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.data.memories[index] = updated;
    this.persist();
    return updated;
  }

  // --- Decisions ---
  getDecisions(projectId: string): Decision[] {
    return this.data.decisions.filter(d => d.projectId === projectId);
  }

  addDecision(projectId: string, decision: Omit<Decision, 'id' | 'createdAt' | 'updatedAt' | 'history'>): Decision {
    const newDecision: Decision = {
      ...decision,
      id: `dec_${crypto.randomBytes(8).toString('hex')}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      history: [
        {
          timestamp: new Date().toISOString(),
          status: decision.status,
          note: 'Initial recording'
        }
      ]
    };
    this.data.decisions.push(newDecision);
    this.persist();
    return newDecision;
  }

  updateDecision(projectId: string, decisionId: string, updates: Partial<Decision>): Decision | null {
    const index = this.data.decisions.findIndex(d => d.id === decisionId && d.projectId === projectId);
    if (index === -1) return null;
    const existing = this.data.decisions[index];
    const newHistory = [...existing.history];

    if (updates.status && updates.status !== existing.status) {
      newHistory.push({
        timestamp: new Date().toISOString(),
        status: updates.status,
        note: `Status changed from ${existing.status} to ${updates.status}`
      });
    }

    const updated: Decision = {
      ...existing,
      ...updates,
      history: newHistory,
      updatedAt: new Date().toISOString()
    };
    this.data.decisions[index] = updated;
    this.persist();
    return updated;
  }

  // --- Assumptions ---
  getAssumptions(projectId: string): Assumption[] {
    return this.data.assumptions.filter(a => a.projectId === projectId);
  }

  addAssumption(projectId: string, assumption: Omit<Assumption, 'id' | 'createdAt' | 'updatedAt'>): Assumption {
    const item: Assumption = {
      ...assumption,
      id: `asm_${crypto.randomBytes(8).toString('hex')}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.assumptions.push(item);
    this.persist();
    return item;
  }

  updateAssumption(projectId: string, assumptionId: string, updates: Partial<Assumption>): Assumption | null {
    const index = this.data.assumptions.findIndex(a => a.id === assumptionId && a.projectId === projectId);
    if (index === -1) return null;
    const updated = {
      ...this.data.assumptions[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.data.assumptions[index] = updated;
    this.persist();
    return updated;
  }

  deleteAssumption(projectId: string, assumptionId: string): boolean {
    const prev = this.data.assumptions.length;
    this.data.assumptions = this.data.assumptions.filter(a => !(a.id === assumptionId && a.projectId === projectId));
    this.persist();
    return this.data.assumptions.length < prev;
  }

  // --- Evidence ---
  getEvidence(projectId: string): Evidence[] {
    return this.data.evidence.filter(e => e.projectId === projectId);
  }

  addEvidence(projectId: string, ev: Omit<Evidence, 'id' | 'createdAt'>): Evidence {
    const item: Evidence = {
      ...ev,
      id: `ev_${crypto.randomBytes(8).toString('hex')}`,
      createdAt: new Date().toISOString()
    };
    this.data.evidence.push(item);
    this.persist();
    return item;
  }

  deleteEvidence(projectId: string, evidenceId: string): boolean {
    const prev = this.data.evidence.length;
    this.data.evidence = this.data.evidence.filter(e => !(e.id === evidenceId && e.projectId === projectId));
    this.persist();
    return this.data.evidence.length < prev;
  }

  // --- Milestones & Tasks ---
  getMilestones(projectId: string): Milestone[] {
    return this.data.milestones
      .filter(m => m.projectId === projectId)
      .sort((a, b) => a.order - b.order);
  }

  addMilestone(projectId: string, milestone: Omit<Milestone, 'id'>): Milestone {
    const item: Milestone = {
      ...milestone,
      id: `mls_${crypto.randomBytes(8).toString('hex')}`
    };
    this.data.milestones.push(item);
    this.persist();
    return item;
  }

  updateMilestone(projectId: string, milestoneId: string, updates: Partial<Milestone>): Milestone | null {
    const index = this.data.milestones.findIndex(m => m.id === milestoneId && m.projectId === projectId);
    if (index === -1) return null;
    const updated = { ...this.data.milestones[index], ...updates };
    this.data.milestones[index] = updated;
    this.persist();
    return updated;
  }

  getTasks(projectId: string): Task[] {
    return this.data.tasks.filter(t => t.projectId === projectId);
  }

  addTask(projectId: string, task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const item: Task = {
      ...task,
      id: `tsk_${crypto.randomBytes(8).toString('hex')}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.data.tasks.push(item);
    this.persist();
    return item;
  }

  updateTask(projectId: string, taskId: string, updates: Partial<Task>): Task | null {
    const index = this.data.tasks.findIndex(t => t.id === taskId && t.projectId === projectId);
    if (index === -1) return null;
    const updated = {
      ...this.data.tasks[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.data.tasks[index] = updated;
    this.persist();
    return updated;
  }

  deleteTask(projectId: string, taskId: string): boolean {
    const prev = this.data.tasks.length;
    this.data.tasks = this.data.tasks.filter(t => !(t.id === taskId && t.projectId === projectId));
    this.persist();
    return this.data.tasks.length < prev;
  }
}

export const db = new FormDatabase();
