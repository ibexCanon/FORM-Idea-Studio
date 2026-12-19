import type {
  Project,
  Decision,
  Assumption,
  Evidence,
  Task,
  Milestone,
  ProjectMemoryItem,
  ProjectReadiness,
  ReadinessDimension
} from '../types/index.ts';

export interface ReadinessEvaluationInput {
  project: Project;
  decisions: Decision[];
  assumptions: Assumption[];
  evidence: Evidence[];
  tasks: Task[];
  milestones: Milestone[];
  memories: ProjectMemoryItem[];
}

export function evaluateProjectReadiness(input: ReadinessEvaluationInput): ProjectReadiness {
  const { project, decisions, assumptions, evidence, tasks, milestones, memories } = input;

  const confirmedDecisions = decisions.filter(d => d.status === 'confirmed');
  const confirmedMemories = memories.filter(m => m.isConfirmed);
  const supportedAssumptions = assumptions.filter(a => a.status === 'supported');
  const testedAssumptions = assumptions.filter(a => a.status === 'supported' || a.status === 'contradicted');
  const highRiskAssumptions = assumptions.filter(a => a.importance === 'critical' || a.importance === 'high');

  // Dimension 1: Clarity of Purpose
  const hasIntention = Boolean(project.originalIntention && project.originalIntention.length > 20);
  const purposeMemories = confirmedMemories.filter(m => m.category === 'intent' || m.category === 'concept');
  let purposeScore = 20;
  if (hasIntention) purposeScore += 40;
  if (purposeMemories.length > 0) purposeScore += 30;
  if (project.title && project.title.length > 2) purposeScore += 10;
  purposeScore = Math.min(100, purposeScore);

  const dimPurpose: ReadinessDimension = {
    key: 'purpose',
    name: 'Clarity of Purpose',
    score: purposeScore,
    status: purposeScore >= 80 ? 'strong' : purposeScore >= 50 ? 'developing' : 'early',
    rationale: hasIntention
      ? 'The foundational motivation and desired outcome have been articulated clearly.'
      : 'Original motivation needs deeper exploration beyond surface ideas.',
    missingInfo: purposeScore >= 80 ? 'None' : 'Specific driving motivations and underlying why.',
    recommendedNextStep: purposeScore >= 80
      ? 'Maintain this core anchor as decisions evolve.'
      : 'Revisit the Discover stage to articulate what makes this meaningful to you.'
  };

  // Dimension 2: Definition of Success
  const hasSuccess = Boolean(project.successDefinition && project.successDefinition.length > 15);
  let successScore = hasSuccess ? 75 : 25;
  if (confirmedDecisions.length > 0 && hasSuccess) successScore += 20;
  successScore = Math.min(100, successScore);

  const dimSuccess: ReadinessDimension = {
    key: 'success',
    name: 'Definition of Success',
    score: successScore,
    status: successScore >= 75 ? 'strong' : successScore >= 45 ? 'developing' : 'early',
    rationale: hasSuccess
      ? 'Explicit success criteria have been identified.'
      : 'Vague definition of success makes it difficult to assess progress.',
    missingInfo: hasSuccess ? 'None' : 'Quantifiable or qualifiable conditions for success.',
    recommendedNextStep: hasSuccess
      ? 'Ensure upcoming milestones tie directly to these criteria.'
      : 'In the Clarify stage, define what success specifically looks like 3 to 6 months out.'
  };

  // Dimension 3: Scope Boundaries
  const constraintMemories = confirmedMemories.filter(m => m.category === 'constraint');
  let scopeScore = 20;
  if (project.currentConcept && project.currentConcept.length > 30) scopeScore += 35;
  if (constraintMemories.length > 0) scopeScore += 30;
  if (confirmedDecisions.length >= 2) scopeScore += 15;
  scopeScore = Math.min(100, scopeScore);

  const dimScope: ReadinessDimension = {
    key: 'scope',
    name: 'Scope & Boundary Discipline',
    score: scopeScore,
    status: scopeScore >= 75 ? 'strong' : scopeScore >= 50 ? 'developing' : 'early',
    rationale: constraintMemories.length > 0
      ? 'Explicit constraints and boundaries between included and excluded items are established.'
      : 'Scope risks expansion without explicit boundaries and non-negotiables.',
    missingInfo: constraintMemories.length > 0 ? 'None' : 'Clarified non-goals and explicit constraints.',
    recommendedNextStep: constraintMemories.length > 0
      ? 'Protect these boundaries against feature creep.'
      : 'Identify what you will deliberately NOT do in version one.'
  };

  // Dimension 4: Audience & Beneficiaries
  const hasAudience = Boolean(project.targetAudience && project.targetAudience.length > 10);
  const audienceMemories = confirmedMemories.filter(m => m.category === 'audience');
  let audienceScore = 20;
  if (hasAudience) audienceScore += 45;
  if (audienceMemories.length > 0) audienceScore += 30;
  audienceScore = Math.min(100, audienceScore);

  const dimAudience: ReadinessDimension = {
    key: 'audience',
    name: 'Audience & Beneficiary Understanding',
    score: audienceScore,
    status: audienceScore >= 70 ? 'strong' : audienceScore >= 45 ? 'developing' : 'early',
    rationale: hasAudience
      ? 'Target group or beneficiary has been explicitly identified.'
      : 'Needs sharper clarity on whose specific problem is being solved.',
    missingInfo: hasAudience ? 'Firsthand validation of their needs' : 'Specific profile of who benefits most.',
    recommendedNextStep: hasAudience
      ? 'Conduct exploratory interviews with 3-5 representative people.'
      : 'Identify the exact individual or group with the most urgent need.'
  };

  // Dimension 5: Assumption Rigor
  let assumptionScore = 15;
  if (assumptions.length >= 1) assumptionScore += 25;
  if (assumptions.length >= 3) assumptionScore += 25;
  if (highRiskAssumptions.length > 0) assumptionScore += 20;
  if (testedAssumptions.length > 0) assumptionScore += 15;
  assumptionScore = Math.min(100, assumptionScore);

  const dimAssumptions: ReadinessDimension = {
    key: 'assumptions',
    name: 'Assumption Rigor',
    score: assumptionScore,
    status: assumptionScore >= 75 ? 'strong' : assumptionScore >= 50 ? 'developing' : 'early',
    rationale: assumptions.length > 0
      ? `${assumptions.length} assumptions logged (${highRiskAssumptions.length} high-impact).`
      : 'Hidden assumptions remain unexamined.',
    missingInfo: assumptions.length > 0 ? 'Verification of untested items' : 'Catalog of critical leap-of-faith assumptions.',
    recommendedNextStep: assumptions.length > 0
      ? 'Prioritize testing untested critical assumptions before committing resources.'
      : 'Run the Examine stage to uncover underlying beliefs that could derail the project.'
  };

  // Dimension 6: Evidence Quality
  let evidenceScore = 10;
  if (evidence.length >= 1) evidenceScore += 30;
  if (evidence.length >= 3) evidenceScore += 30;
  if (supportedAssumptions.length >= 1) evidenceScore += 20;
  if (evidence.some(e => Boolean(e.sourceUrl || e.sourceType === 'experiment'))) evidenceScore += 10;
  evidenceScore = Math.min(100, evidenceScore);

  const dimEvidence: ReadinessDimension = {
    key: 'evidence',
    name: 'Evidence & Empirical Backing',
    score: evidenceScore,
    status: evidenceScore >= 70 ? 'strong' : evidenceScore >= 40 ? 'developing' : 'early',
    rationale: evidence.length > 0
      ? `${evidence.length} evidence records documented across verified sources.`
      : 'Claims currently rely primarily on intuition rather than recorded evidence.',
    missingInfo: evidence.length > 0 ? 'Broader sample size or field data' : 'Tangible evidence or small test results.',
    recommendedNextStep: evidence.length > 0
      ? 'Link evidence to pending decisions to support commitment thresholds.'
      : 'Design a low-cost, reversible test in the Validate stage.'
  };

  // Dimension 7: Practical Feasibility
  let feasibilityScore = 30;
  const riskMemories = memories.filter(m => m.category === 'risk');
  if (project.currentStage === 'develop' || project.currentStage === 'validate' || project.currentStage === 'build') {
    feasibilityScore += 25;
  }
  if (confirmedDecisions.length >= 2) feasibilityScore += 25;
  if (riskMemories.length > 0) feasibilityScore += 15;
  feasibilityScore = Math.min(100, feasibilityScore);

  const dimFeasibility: ReadinessDimension = {
    key: 'feasibility',
    name: 'Practical Feasibility',
    score: feasibilityScore,
    status: feasibilityScore >= 75 ? 'strong' : feasibilityScore >= 50 ? 'developing' : 'early',
    rationale: confirmedDecisions.length >= 2
      ? 'Key architectural and procedural choices have been confirmed.'
      : 'Technical or operational pathways remain unsolidified.',
    missingInfo: 'Full cost and resource dependency models.',
    recommendedNextStep: 'Break down complex workflows into simple modular steps.'
  };

  // Dimension 8: Resource Readiness
  const budgetOrTimeMemories = memories.filter(m => m.category === 'constraint');
  let resourceScore = 25;
  if (budgetOrTimeMemories.length > 0) resourceScore += 35;
  if (tasks.some(t => Boolean(t.estimatedEffort))) resourceScore += 25;
  if (confirmedDecisions.length >= 1) resourceScore += 15;
  resourceScore = Math.min(100, resourceScore);

  const dimResources: ReadinessDimension = {
    key: 'resources',
    name: 'Resource Readiness',
    score: resourceScore,
    status: resourceScore >= 70 ? 'strong' : resourceScore >= 40 ? 'developing' : 'early',
    rationale: budgetOrTimeMemories.length > 0
      ? 'Resource constraints have been acknowledged in project memory.'
      : 'Time commitment and budget allocations need explicit definition.',
    missingInfo: 'Weekly hours and financial ceiling.',
    recommendedNextStep: 'Define available weekly hours and financial ceiling before taking on commitments.'
  };

  // Dimension 9: Risk Awareness
  let riskScore = 20;
  const criticalAssumptionsCount = highRiskAssumptions.length;
  if (criticalAssumptionsCount > 0) riskScore += 30;
  if (confirmedMemories.some(m => m.category === 'risk')) riskScore += 30;
  if (assumptions.some(a => Boolean(a.potentialImpact))) riskScore += 20;
  riskScore = Math.min(100, riskScore);

  const dimRisk: ReadinessDimension = {
    key: 'risk',
    name: 'Risk Awareness & Contingencies',
    score: riskScore,
    status: riskScore >= 70 ? 'strong' : riskScore >= 40 ? 'developing' : 'early',
    rationale: riskScore >= 60
      ? 'Potential failure modes and critical dependencies have been surfaced.'
      : 'Blind spots remain regarding potential failure points.',
    missingInfo: 'Pre-mortem contingency options.',
    recommendedNextStep: 'Document the 2 most likely reasons this initiative could fail and how to mitigate them.'
  };

  // Dimension 10: Execution Planning
  let executionScore = 15;
  if (milestones.length >= 1) executionScore += 25;
  if (tasks.length >= 1) executionScore += 25;
  if (tasks.some(t => t.isUserApproved)) executionScore += 20;
  if (tasks.some(t => t.status === 'in_progress' || t.status === 'completed')) executionScore += 15;
  executionScore = Math.min(100, executionScore);

  const dimExecution: ReadinessDimension = {
    key: 'execution',
    name: 'Execution Planning',
    score: executionScore,
    status: executionScore >= 70 ? 'strong' : executionScore >= 40 ? 'developing' : 'early',
    rationale: tasks.length > 0
      ? `${tasks.length} roadmap tasks defined across ${milestones.length} milestones.`
      : 'No concrete action plan exists yet.',
    missingInfo: tasks.length > 0 ? 'None' : 'Sequenced tasks and milestones.',
    recommendedNextStep: tasks.length > 0
      ? 'Commit to the single next best action to build momentum.'
      : 'Generate an initial execution roadmap in the Build stage.'
  };

  const dimensions = [
    dimPurpose,
    dimSuccess,
    dimScope,
    dimAudience,
    dimAssumptions,
    dimEvidence,
    dimFeasibility,
    dimResources,
    dimRisk,
    dimExecution
  ];

  const overallScore = Math.round(
    dimensions.reduce((acc, curr) => acc + curr.score, 0) / dimensions.length
  );

  let summaryRationale = '';
  if (overallScore >= 75) {
    summaryRationale = 'Strong conceptual and empirical maturity. High clarity on intentions, assumptions are under active verification, and execution roadmap is well-anchored.';
  } else if (overallScore >= 50) {
    summaryRationale = 'Developing thoughtfully. Core objectives are clear, but critical assumptions require empirical testing before significant resource commitment.';
  } else {
    summaryRationale = 'Early exploratory stage. Focus on conversational clarification, separating facts from assumptions, and identifying the core driving purpose.';
  }

  return {
    overallScore,
    dimensions,
    summaryRationale,
    calculatedAt: new Date().toISOString()
  };
}
