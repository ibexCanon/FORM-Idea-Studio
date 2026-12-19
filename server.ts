import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.ts';
import { generateDevelopmentResponse, generateRoadmapFromContext } from './server/gemini.ts';
import { evaluateProjectReadiness } from './src/lib/readiness.ts';
import { generateProjectMarkdown } from './src/lib/exportMarkdown.ts';
import type { User } from './src/types/index.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Auth helper interface
interface AuthenticatedRequest extends Request {
  user?: User;
}

// Authentication middleware
function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  const user = db.getSessionUser(token);
  if (!user) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }

  req.user = user;
  next();
}

// --- Auth Routes ---
app.post('/api/auth/register', (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const user = db.createUser(email, password, name);
    const token = db.createSession(user.id);
    return res.json({ user, token });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || 'Registration failed' });
  }
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.verifyUser(email, password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = db.createSession(user.id);
  return res.json({ user, token });
});

app.post('/api/auth/demo', (_req: Request, res: Response) => {
  const demo = db.findUserByEmail('demo@form.studio');
  if (!demo) {
    return res.status(500).json({ error: 'Demo user not initialized' });
  }
  const token = db.createSession(demo.id);
  const { passwordHash: _, salt: __, ...safeUser } = demo;
  return res.json({ user: safeUser, token });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  return res.json({ user: req.user });
});

app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    db.deleteSession(token);
  }
  return res.json({ success: true });
});

// --- Projects Routes ---
app.get('/api/projects', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const projects = db.getUserProjects(req.user!.id);
  return res.json({ projects });
});

app.post('/api/projects', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { title, description } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Project title is required' });
  }

  const project = db.createProject(req.user!.id, {
    title: title.trim(),
    description: (description || '').trim(),
    originalIntention: (description || '').trim(),
    currentConcept: (description || '').trim(),
    currentStage: 'discover',
    status: 'active'
  });

  // Seed first welcome message in Discover stage
  const welcomeContent = description && description.trim().length > 10
    ? `Welcome to Form. Let us begin by understanding "${project.title}" from its foundation.\n\nYou described: "${description.trim()}"\n\nTo help me understand your underlying intention before we design any structures: What prompted this idea now, and what would meaningful success look like for you?`
    : `Welcome to Form. You have initiated "${project.title}".\n\nBefore jumping into solutions, features, or business plans, let us understand what you want to achieve: In your own words, what inspired this idea and what problem or possibility are you hoping to address?`;

  db.addMessage(project.id, {
    projectId: project.id,
    role: 'assistant',
    content: welcomeContent,
    stage: 'discover',
    metadata: {
      understanding: `Initial exploration of "${project.title}".`,
      highlights: 'Starting at Stage 1 (Discover) with deep inquiry.',
      criticalQuestions: ['What prompted this idea now, and what does success mean to you?'],
      recommendedAction: 'Explain your personal motivation and the core problem in your own words.'
    }
  });

  return res.json({ project });
});

app.get('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  return res.json({ project });
});

app.put('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const updated = db.updateProject(req.params.id, req.user!.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Project not found or unauthorized' });
  }
  return res.json({ project: updated });
});

app.delete('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const success = db.deleteProject(req.params.id, req.user!.id);
  if (!success) {
    return res.status(404).json({ error: 'Project not found or unauthorized' });
  }
  return res.json({ success: true });
});

// --- Conversation Messages ---
app.get('/api/projects/:id/messages', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const messages = db.getMessages(project.id);
  return res.json({ messages });
});

app.post('/api/projects/:id/messages', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const { content, stage } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Message content is required' });
  }

  const currentStage = stage || project.currentStage;

  // Add user message
  const userMsg = db.addMessage(project.id, {
    projectId: project.id,
    role: 'user',
    content: content.trim(),
    stage: currentStage
  });

  // Fetch full project context
  const messages = db.getMessages(project.id);
  const memories = db.getMemories(project.id);
  const decisions = db.getDecisions(project.id);
  const assumptions = db.getAssumptions(project.id);

  // Generate AI partner response
  const aiResult = await generateDevelopmentResponse(
    {
      project,
      messages,
      memories,
      decisions,
      assumptions,
      targetStage: currentStage
    },
    content.trim()
  );

  // Save AI response
  const aiMsg = db.addMessage(project.id, {
    projectId: project.id,
    role: 'assistant',
    content: aiResult.content,
    stage: currentStage,
    metadata: aiResult.metadata
  });

  // Automatically update project unresolvedQuestion & recommended action
  if (aiResult.metadata?.criticalQuestions?.[0]) {
    db.updateProject(project.id, req.user!.id, {
      unresolvedQuestion: aiResult.metadata.criticalQuestions[0],
      nextRecommendedAction: aiResult.metadata.recommendedAction || project.nextRecommendedAction
    });
  }

  // If AI proposed a decision, store it as 'proposed' in decision log
  if (aiResult.metadata?.proposedDecision) {
    db.addDecision(project.id, {
      projectId: project.id,
      statement: aiResult.metadata.proposedDecision.statement,
      rationale: aiResult.metadata.proposedDecision.rationale,
      status: 'proposed',
      alternativesConsidered: aiResult.metadata.proposedDecision.alternatives
    });
  }

  // If AI proposed a memory, store it as unconfirmed
  if (aiResult.metadata?.proposedMemory) {
    db.addMemory(project.id, {
      projectId: project.id,
      category: aiResult.metadata.proposedMemory.category,
      content: aiResult.metadata.proposedMemory.content,
      source: 'ai_proposed',
      isConfirmed: false
    });
  }

  return res.json({
    userMessage: userMsg,
    assistantMessage: aiMsg,
    updatedProject: db.getProject(project.id, req.user!.id)
  });
});

// --- Decisions Routes ---
app.get('/api/projects/:id/decisions', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  return res.json({ decisions: db.getDecisions(project.id) });
});

app.post('/api/projects/:id/decisions', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const { statement, rationale, status, alternativesConsidered } = req.body;
  if (!statement || !rationale) {
    return res.status(400).json({ error: 'Decision statement and rationale are required' });
  }

  const decision = db.addDecision(project.id, {
    projectId: project.id,
    statement: statement.trim(),
    rationale: rationale.trim(),
    status: status || 'confirmed',
    alternativesConsidered: alternativesConsidered || []
  });

  return res.json({ decision });
});

app.put('/api/projects/:id/decisions/:decisionId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const updated = db.updateDecision(project.id, req.params.decisionId, req.body);
  if (!updated) return res.status(404).json({ error: 'Decision not found' });
  return res.json({ decision: updated });
});

// --- Assumptions & Evidence Routes ---
app.get('/api/projects/:id/assumptions', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  return res.json({ assumptions: db.getAssumptions(project.id) });
});

app.post('/api/projects/:id/assumptions', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const { statement, importance, verificationMethod, status, potentialImpact, confidence } = req.body;
  if (!statement) return res.status(400).json({ error: 'Statement is required' });

  const assumption = db.addAssumption(project.id, {
    projectId: project.id,
    statement: statement.trim(),
    importance: importance || 'medium',
    status: status || 'untested',
    verificationMethod: verificationMethod || 'Direct customer interview or rapid prototype test',
    potentialImpact,
    confidence: confidence ? Number(confidence) : 50
  });

  return res.json({ assumption });
});

app.put('/api/projects/:id/assumptions/:assumptionId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const updated = db.updateAssumption(project.id, req.params.assumptionId, req.body);
  if (!updated) return res.status(404).json({ error: 'Assumption not found' });
  return res.json({ assumption: updated });
});

app.delete('/api/projects/:id/assumptions/:assumptionId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const deleted = db.deleteAssumption(project.id, req.params.assumptionId);
  return res.json({ success: deleted });
});

app.get('/api/projects/:id/evidence', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  return res.json({ evidence: db.getEvidence(project.id) });
});

app.post('/api/projects/:id/evidence', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const { description, sourceType, findings, limitations, sourceUrl, relatedAssumptionIds } = req.body;
  if (!description || !findings) {
    return res.status(400).json({ error: 'Description and findings are required' });
  }

  const ev = db.addEvidence(project.id, {
    projectId: project.id,
    description: description.trim(),
    sourceType: sourceType || 'user_observation',
    findings: findings.trim(),
    limitations: limitations?.trim(),
    sourceUrl: sourceUrl?.trim(),
    relatedAssumptionIds: relatedAssumptionIds || [],
    dateRecorded: new Date().toISOString().split('T')[0]
  });

  return res.json({ evidence: ev });
});

app.delete('/api/projects/:id/evidence/:evidenceId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const deleted = db.deleteEvidence(project.id, req.params.evidenceId);
  return res.json({ success: deleted });
});

// --- Milestones & Tasks Routes ---
app.get('/api/projects/:id/milestones', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  return res.json({ milestones: db.getMilestones(project.id) });
});

app.post('/api/projects/:id/milestones', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const { title, description, targetDate, order } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });

  const milestone = db.addMilestone(project.id, {
    projectId: project.id,
    title: title.trim(),
    description: (description || '').trim(),
    status: 'not_started',
    targetDate,
    order: order || db.getMilestones(project.id).length + 1
  });

  return res.json({ milestone });
});

app.put('/api/projects/:id/milestones/:milestoneId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const updated = db.updateMilestone(project.id, req.params.milestoneId, req.body);
  if (!updated) return res.status(404).json({ error: 'Milestone not found' });
  return res.json({ milestone: updated });
});

app.get('/api/projects/:id/tasks', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  return res.json({ tasks: db.getTasks(project.id) });
});

app.post('/api/projects/:id/tasks', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const { title, description, priority, milestoneId, estimatedEffort } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });

  const task = db.addTask(project.id, {
    projectId: project.id,
    milestoneId,
    title: title.trim(),
    description: (description || '').trim(),
    priority: priority || 'medium',
    status: 'not_started',
    estimatedEffort,
    isAiRecommended: false,
    isUserApproved: true
  });

  return res.json({ task });
});

app.put('/api/projects/:id/tasks/:taskId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const updated = db.updateTask(project.id, req.params.taskId, req.body);
  if (!updated) return res.status(404).json({ error: 'Task not found' });
  return res.json({ task: updated });
});

app.delete('/api/projects/:id/tasks/:taskId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const deleted = db.deleteTask(project.id, req.params.taskId);
  return res.json({ success: deleted });
});

// --- Project Memories Routes ---
app.get('/api/projects/:id/memories', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  return res.json({ memories: db.getMemories(project.id) });
});

app.post('/api/projects/:id/memories', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const { category, content, isConfirmed } = req.body;
  if (!category || !content) {
    return res.status(400).json({ error: 'Category and content are required' });
  }

  const memory = db.addMemory(project.id, {
    projectId: project.id,
    category,
    content: content.trim(),
    source: 'user',
    isConfirmed: isConfirmed !== undefined ? isConfirmed : true
  });

  return res.json({ memory });
});

app.put('/api/projects/:id/memories/:memoryId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const updated = db.updateMemory(project.id, req.params.memoryId, req.body);
  if (!updated) return res.status(404).json({ error: 'Memory not found' });
  return res.json({ memory: updated });
});

// --- Readiness Evaluation ---
app.get('/api/projects/:id/readiness', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const decisions = db.getDecisions(project.id);
  const assumptions = db.getAssumptions(project.id);
  const evidence = db.getEvidence(project.id);
  const tasks = db.getTasks(project.id);
  const milestones = db.getMilestones(project.id);
  const memories = db.getMemories(project.id);

  const readiness = evaluateProjectReadiness({
    project,
    decisions,
    assumptions,
    evidence,
    tasks,
    milestones,
    memories
  });

  return res.json({ readiness });
});

// --- Roadmap Generation ---
app.post('/api/projects/:id/generate-roadmap', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const messages = db.getMessages(project.id);
  const memories = db.getMemories(project.id);
  const decisions = db.getDecisions(project.id);
  const assumptions = db.getAssumptions(project.id);

  const generated = await generateRoadmapFromContext({
    project,
    messages,
    memories,
    decisions,
    assumptions
  });

  // Save generated milestones if empty
  const existingMilestones = db.getMilestones(project.id);
  const createdMilestones = [];
  if (existingMilestones.length === 0) {
    for (let i = 0; i < generated.milestones.length; i++) {
      const m = generated.milestones[i];
      const created = db.addMilestone(project.id, {
        projectId: project.id,
        title: m.title,
        description: m.description,
        status: i === 0 ? 'in_progress' : 'not_started',
        targetDate: m.targetDate,
        order: i + 1
      });
      createdMilestones.push(created);
    }
  }

  // Save generated tasks
  const createdTasks = [];
  const targetMilestone = createdMilestones[0] || existingMilestones[0];
  for (const t of generated.tasks) {
    const created = db.addTask(project.id, {
      projectId: project.id,
      milestoneId: targetMilestone?.id,
      title: t.title,
      description: t.description,
      priority: t.priority as any,
      status: 'not_started',
      estimatedEffort: t.estimatedEffort,
      isAiRecommended: true,
      isUserApproved: false
    });
    createdTasks.push(created);
  }

  return res.json({
    milestones: db.getMilestones(project.id),
    tasks: db.getTasks(project.id)
  });
});

// --- Export Project ---
app.get('/api/projects/:id/export', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const project = db.getProject(req.params.id, req.user!.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const decisions = db.getDecisions(project.id);
  const assumptions = db.getAssumptions(project.id);
  const evidence = db.getEvidence(project.id);
  const tasks = db.getTasks(project.id);
  const milestones = db.getMilestones(project.id);
  const memories = db.getMemories(project.id);

  const readiness = evaluateProjectReadiness({
    project,
    decisions,
    assumptions,
    evidence,
    tasks,
    milestones,
    memories
  });

  const markdown = generateProjectMarkdown({
    project,
    decisions,
    assumptions,
    evidence,
    tasks,
    milestones,
    memories,
    readiness
  });

  const filename = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-dossier.md`;

  if (req.query.download === '1') {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(markdown);
  }

  return res.json({
    markdown,
    filename,
    project,
    readiness
  });
});

// API 404 catch-all
app.all('/api/*', (_req: Request, res: Response) => {
  return res.status(404).json({ error: 'API endpoint not found' });
});

// Setup Vite or static serving
async function setupServer() {
  if (process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve('dist'))) {
    app.use(express.static(path.resolve('dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve('dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Form Studio] Server active on http://0.0.0.0:${PORT}`);
  });
}

setupServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
