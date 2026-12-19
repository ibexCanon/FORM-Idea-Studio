import type {
  Project,
  Decision,
  Assumption,
  Evidence,
  Task,
  Milestone,
  ProjectMemoryItem,
  ProjectReadiness
} from '../types/index.ts';
import { getStageInfo } from './stages.ts';

export interface ExportData {
  project: Project;
  decisions: Decision[];
  assumptions: Assumption[];
  evidence: Evidence[];
  tasks: Task[];
  milestones: Milestone[];
  memories: ProjectMemoryItem[];
  readiness?: ProjectReadiness;
}

export function generateProjectMarkdown(data: ExportData): string {
  const { project, decisions, assumptions, evidence, tasks, milestones, memories, readiness } = data;
  const stageInfo = getStageInfo(project.currentStage);
  const now = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const confirmedDecisions = decisions.filter(d => d.status === 'confirmed');
  const proposedDecisions = decisions.filter(d => d.status === 'proposed');
  const reconsiderDecisions = decisions.filter(d => d.status === 'reconsider');

  let md = `# ${project.title || 'Untitled Project'} — Project Development Dossier\n\n`;
  md += `> **Generated on:** ${now}  \n`;
  md += `> **Studio Stage:** Stage ${stageInfo.number}: ${stageInfo.name} — *${stageInfo.tagline}*  \n`;
  md += `> **Status:** ${project.status.toUpperCase()}  \n\n`;

  md += `---\n\n`;

  // 1. Executive Summary & Core Concept
  md += `## 1. Core Concept & Original Intention\n\n`;
  md += `### Original Intention\n${project.originalIntention || 'Not yet recorded in depth.'}\n\n`;
  md += `### Refined Concept Statement\n${project.currentConcept || project.description || 'Pending clarification.'}\n\n`;
  if (project.targetAudience) {
    md += `### Target Beneficiaries & Audience\n${project.targetAudience}\n\n`;
  }
  if (project.successDefinition) {
    md += `### Definition of Success\n${project.successDefinition}\n\n`;
  }

  // 2. Project Memory & Boundaries
  md += `## 2. Established Project Memory & Principles\n\n`;
  const confirmedMemories = memories.filter(m => m.isConfirmed);
  if (confirmedMemories.length === 0) {
    md += `*No project memory items have been formally confirmed yet.*\n\n`;
  } else {
    const categories: Record<string, string> = {
      intent: 'Driving Intentions',
      concept: 'Concept Pillars',
      priority: 'Non-Negotiable Priorities',
      constraint: 'Identified Constraints & Boundaries',
      audience: 'Audience Criteria',
      risk: 'Known Risks & Blindspots',
      open_question: 'Persistent Questions'
    };
    for (const [catKey, catLabel] of Object.entries(categories)) {
      const items = confirmedMemories.filter(m => m.category === catKey);
      if (items.length > 0) {
        md += `#### ${catLabel}\n`;
        items.forEach(item => {
          md += `- ${item.content} *(Source: ${item.source})*\n`;
        });
        md += `\n`;
      }
    }
  }

  // 3. Decision History
  md += `## 3. Decision History & Rationale\n\n`;
  if (confirmedDecisions.length === 0 && proposedDecisions.length === 0) {
    md += `*No decisions recorded yet. Decisions remain in exploratory phase.*\n\n`;
  } else {
    if (confirmedDecisions.length > 0) {
      md += `### Confirmed Decisions\n`;
      confirmedDecisions.forEach((d, idx) => {
        md += `#### ${idx + 1}. ${d.statement}\n`;
        md += `**Rationale:** ${d.rationale}\n\n`;
        if (d.alternativesConsidered && d.alternativesConsidered.length > 0) {
          md += `*Alternatives considered:* ${d.alternativesConsidered.join(', ')}\n\n`;
        }
        md += `*Recorded:* ${new Date(d.createdAt).toLocaleDateString()} | *Status:* Confirmed\n\n`;
      });
    }

    if (proposedDecisions.length > 0) {
      md += `### Proposed Decisions (Pending User Confirmation)\n`;
      proposedDecisions.forEach((d, idx) => {
        md += `#### Proposal ${idx + 1}: ${d.statement}\n`;
        md += `**Proposed Rationale:** ${d.rationale}\n\n`;
        md += `*(Status: Under evaluation — not yet committed)*\n\n`;
      });
    }

    if (reconsiderDecisions.length > 0) {
      md += `### Decisions Flagged for Reconsideration\n`;
      reconsiderDecisions.forEach(d => {
        md += `- **${d.statement}**: Flagged due to incoming evidence or shifting constraints.\n`;
      });
      md += `\n`;
    }
  }

  // 4. Assumptions & Evidence
  md += `## 4. Assumptions & Evidence Register\n\n`;
  if (assumptions.length === 0) {
    md += `*No formal assumptions cataloged yet.*\n\n`;
  } else {
    md += `| Assumption | Importance | Status | Verification Method |\n`;
    md += `| :--- | :---: | :---: | :--- |\n`;
    assumptions.forEach(a => {
      md += `| ${a.statement} | ${a.importance.toUpperCase()} | ${a.status.toUpperCase()} | ${a.verificationMethod || 'TBD'} |\n`;
    });
    md += `\n`;

    if (evidence.length > 0) {
      md += `### Documented Evidence & Findings\n\n`;
      evidence.forEach((e, idx) => {
        md += `**Evidence ${idx + 1}: ${e.description}**  \n`;
        md += `- **Type:** ${e.sourceType.replace('_', ' ')}  \n`;
        if (e.sourceUrl) md += `- **Source Reference:** ${e.sourceUrl}  \n`;
        md += `- **Key Findings:** ${e.findings}  \n`;
        if (e.limitations) md += `- **Caveats & Limitations:** ${e.limitations}  \n`;
        md += `\n`;
      });
    }
  }

  // 5. Readiness Assessment
  if (readiness) {
    md += `## 5. Multidimensional Readiness Assessment\n\n`;
    md += `**Overall Studio Readiness Score:** ${readiness.overallScore}/100  \n`;
    md += `*Note: This score is a structured evaluation of conceptual clarity, verified assumptions, and execution preparedness. It is not an objective guarantee of outcome.*\n\n`;
    md += `**Assessment Overview:** ${readiness.summaryRationale}\n\n`;

    md += `| Dimension | Score | Status | Primary Recommendation |\n`;
    md += `| :--- | :---: | :---: | :--- |\n`;
    readiness.dimensions.forEach(dim => {
      md += `| ${dim.name} | ${dim.score}% | ${dim.status.toUpperCase()} | ${dim.recommendedNextStep} |\n`;
    });
    md += `\n`;
  }

  // 6. Actionable Roadmap
  md += `## 6. Execution Roadmap & Next Actions\n\n`;
  if (tasks.length === 0) {
    md += `*Roadmap has not been generated yet. Progress through Examine & Develop stages to establish priorities.*\n\n`;
  } else {
    if (project.nextRecommendedAction) {
      md += `> **Immediate Next Best Action:** ${project.nextRecommendedAction}\n\n`;
    }

    if (milestones.length > 0) {
      milestones.forEach((m, mIdx) => {
        md += `### Milestone ${mIdx + 1}: ${m.title} (${m.status.replace('_', ' ').toUpperCase()})\n`;
        if (m.description) md += `${m.description}\n\n`;
        const milestoneTasks = tasks.filter(t => t.milestoneId === m.id);
        if (milestoneTasks.length > 0) {
          milestoneTasks.forEach(t => {
            const check = t.status === 'completed' ? '[x]' : '[ ]';
            const effort = t.estimatedEffort ? ` (${t.estimatedEffort})` : '';
            md += `- ${check} **${t.title}**${effort} — *Priority: ${t.priority}*  \n`;
            if (t.description) md += `  ${t.description}\n`;
          });
        }
        md += `\n`;
      });
    }

    const unassignedTasks = tasks.filter(t => !t.milestoneId);
    if (unassignedTasks.length > 0) {
      md += `### Additional Action Items\n`;
      unassignedTasks.forEach(t => {
        const check = t.status === 'completed' ? '[x]' : '[ ]';
        md += `- ${check} **${t.title}** — Priority: ${t.priority} (${t.status})\n`;
      });
      md += `\n`;
    }
  }

  // 7. Governance Disclaimer
  md += `---\n\n`;
  md += `### Integrity & Methodology Note\n`;
  md += `This document was developed in **Form Studio** adhering to the *Preserve User Ownership* and *Separate Facts from Assumptions* principles. Decisions and commitments represent the user's explicit authorization. Speculative or AI-generated suggestions are flagged accordingly.\n`;

  return md;
}
