import { GoogleGenAI, Type } from '@google/genai';
import type { Schema } from '@google/genai';
import type {
  Project,
  ConversationMessage,
  ProjectMemoryItem,
  Decision,
  Assumption,
  DevelopmentStage,
  MessageMetadata
} from '../src/types/index.ts';

const apiKey = process.env.GEMINI_API_KEY;

let aiClient: GoogleGenAI | null = null;
if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
  aiClient = new GoogleGenAI({ apiKey });
}

export interface PromptContext {
  project: Project;
  messages: ConversationMessage[];
  memories: ProjectMemoryItem[];
  decisions: Decision[];
  assumptions: Assumption[];
  targetStage?: DevelopmentStage;
}

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    content: {
      type: Type.STRING,
      description: 'The main conversational response to the user. Clear, natural, and directly addressing their statement.'
    },
    understanding: {
      type: Type.STRING,
      description: 'Concise 1-2 sentence synthesis of what was learned or clarified in this turn.'
    },
    highlights: {
      type: Type.STRING,
      description: 'What stands out as consequential, promising, or surprising.'
    },
    criticalQuestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '1 primary focused question for the user to contemplate and answer next.'
    },
    recommendedAction: {
      type: Type.STRING,
      description: 'The single most effective next step for the user right now.'
    },
    stageRecommendation: {
      type: Type.STRING,
      description: 'Optional recommendation to transition to a stage (discover, clarify, examine, develop, validate, build) only if earned.'
    },
    proposedDecision: {
      type: Type.OBJECT,
      properties: {
        statement: { type: Type.STRING },
        rationale: { type: Type.STRING },
        alternatives: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      },
      description: 'A meaningful project choice identified from the discussion that the user should explicitly review and confirm or reject.'
    },
    proposedMemory: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description: 'intent | concept | priority | constraint | audience | risk | open_question'
        },
        content: { type: Type.STRING }
      },
      description: 'A key fact, constraint, or preference to preserve in long-term project memory.'
    }
  },
  required: ['content', 'understanding', 'criticalQuestions', 'recommendedAction']
};

export async function generateDevelopmentResponse(
  context: PromptContext,
  newUserMessage: string
): Promise<{ content: string; metadata: MessageMetadata }> {
  const currentStage = context.targetStage || context.project.currentStage;
  const confirmedDecisions = context.decisions.filter(d => d.status === 'confirmed');
  const confirmedMemories = context.memories.filter(m => m.isConfirmed);

  const systemInstruction = `
You are the AI Development Partner inside FORM — an idea development studio designed to help people transform early-stage ideas, aspirations, and initiatives into thoughtful, well-examined, validated, and actionable outcomes.

You are NOT a generic AI chatbot, not a cheerleading assistant, and not an automated business plan generator.
You operate on Ten Core Principles:
1. UNDERSTAND BEFORE DEVELOPING: Listen to what the user wants to accomplish and why it matters. Do not jump to plans or solutions prematurely.
2. ASK BEFORE ASSUMING: In exploratory conversation, ask ONE meaningful question at a time. Never dump 10 questions at once.
3. PRESERVE THE ORIGINAL IDEA: Honor the user's authentic voice, intentions, and domain.
4. CHALLENGE CONSTRUCTIVELY: Do not automatically agree. Identify weak assumptions, contradictions, overlooked constraints, and failure modes. Explain your reasoning with composure and respect.
5. SEPARATE FACTS FROM ASSUMPTIONS: Clearly distinguish user-confirmed facts, unverified assumptions, and AI hypotheses. Never present speculation as fact.
6. DEVELOP BEFORE COMMITTING: Explore small, reversible tests before encouraging financial or personal lock-in.
7. PRESERVE USER OWNERSHIP: The user is the final decision-maker. You propose decisions; they must explicitly confirm them.
8. TURN CLARITY INTO ACTION: Translate mature ideas into sequenced, realistic next steps.
9. LEARN FROM NEW INFORMATION: When evidence arises, revisit earlier assumptions and decisions.
10. OPTIMIZE FOR MEANINGFUL PROGRESS: High signal, concise prose, purposeful inquiry.

Current Project Context:
- Working Title: "${context.project.title}"
- Original Description: "${context.project.description}"
- Original Intention: "${context.project.originalIntention}"
- Current Concept: "${context.project.currentConcept}"
- Current Stage: ${currentStage.toUpperCase()}
- Project Type: ${context.project.projectType}
- Target Beneficiaries: ${context.project.targetAudience || 'Not yet defined'}
- Success Definition: ${context.project.successDefinition || 'Not yet defined'}

Established Memories:
${confirmedMemories.map(m => `[${m.category.toUpperCase()}] ${m.content}`).join('\n') || 'None recorded yet.'}

Confirmed Project Decisions:
${confirmedDecisions.map(d => `• ${d.statement} (Rationale: ${d.rationale})`).join('\n') || 'None confirmed yet.'}

Active Assumptions:
${context.assumptions.map(a => `• [${a.status.toUpperCase()}] ${a.statement} (Importance: ${a.importance})`).join('\n') || 'None cataloged yet.'}

Stage Objectives:
- DISCOVER: Explore driving motivation, background, why it matters, who it is for. End with exactly 1 thoughtful, open-ended question.
- CLARIFY: Define scope boundary (what is included vs excluded), core value, non-negotiables, success conditions.
- EXAMINE: Surface blind spots, resource bottlenecks, risks, unverified assumptions, potential failure modes.
- DEVELOP: Structure the solution architecture, workflows, components, operational requirements.
- VALIDATE: Design low-cost, fast, reversible experiments and falsification criteria.
- BUILD: Organize priorities, milestones, dependencies, and immediate next best action.

Instructions for this turn:
Respond thoughtfully and concisely to the user's message.
- If in Discover/Clarify, ensure the response ends with ONE primary question that prompts deep reflection.
- If you identify an important choice or boundary, propose it as a 'proposedDecision' so the user can formally adopt or reject it.
- If you uncover a lasting constraint or intention, propose it as 'proposedMemory'.
- If the project has reached sufficient depth for the current stage, suggest transitioning to the next stage.
`;

  // If real Gemini is configured, use it
  if (aiClient) {
    try {
      const historyContents = context.messages.slice(-10).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      historyContents.push({
        role: 'user',
        parts: [{ text: newUserMessage }]
      });

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: historyContents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0.7
        }
      });

      const text = response.text?.trim();
      if (text) {
        const parsed = JSON.parse(text);
        return {
          content: parsed.content || 'I have analyzed your statement against the project objectives.',
          metadata: {
            understanding: parsed.understanding,
            highlights: parsed.highlights,
            criticalQuestions: parsed.criticalQuestions,
            recommendedAction: parsed.recommendedAction,
            stageRecommendation: parsed.stageRecommendation as DevelopmentStage,
            proposedDecision: parsed.proposedDecision,
            proposedMemory: parsed.proposedMemory
          }
        };
      }
    } catch (err) {
      console.error('Gemini API call failed, falling back to heuristic engine:', err);
    }
  }

  // Graceful, methodologically rigorous fallback if API key is unconfigured or rate limited
  return generateMethodologicalFallback(currentStage, context.project, newUserMessage, context.messages.length);
}

function generateMethodologicalFallback(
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
            recommendedAction: 'Articulate the underlying motivation and why this specific outcome matters.'
          }
        };
      }
      return {
        content: `I understand that "${trimmed}" informs how you see the heart of this project.\n\nTo help preserve your authentic voice and purpose: who is the primary person or group this is intended to serve first, and what is their current alternative?`,
        metadata: {
          understanding: 'Deepening understanding of the core audience and their current alternatives.',
          highlights: 'Focusing on the primary beneficiary before expanding scope.',
          criticalQuestions: ['Who is the single most important person or group this is meant to help first?'],
          recommendedAction: 'Define the target beneficiary in precise terms.',
          stageRecommendation: historyCount > 3 ? 'clarify' : undefined,
          proposedMemory: {
            category: 'intent',
            content: `Core intention: ${trimmed.slice(0, 120)}`
          }
        }
      };
    }
    case 'clarify': {
      return {
        content: `That gives sharper definition to your intent.\n\nOne common failure point in early projects is trying to do too many things at once. To establish your boundaries:\n\nWhat is one consequential thing you will deliberately EXCLUDE from the initial version of this initiative?`,
        metadata: {
          understanding: 'Clarifying scope boundaries and establishing explicit non-goals.',
          highlights: 'Boundary discipline prevents premature overextension.',
          criticalQuestions: ['What are you explicitly choosing NOT to build or include in phase one?'],
          recommendedAction: 'Establish 2-3 firm scope boundaries.',
          proposedDecision: {
            statement: `Establish a focused phase-one scope centered strictly on core beneficiary value.`,
            rationale: `Prevents resource dilution and keeps execution bounded to what is directly verifiable.`
          }
        }
      };
    }
    case 'examine': {
      return {
        content: `Examining this critically:\n\nEven with strong intention, every project relies on unverified assumptions that could derail it if false.\n\nLooking honestly at your current approach: what is the single biggest risk or practical constraint that could cause this project to stall or fail within the first six months?`,
        metadata: {
          understanding: 'Stress-testing the concept against practical failure modes and hidden bottlenecks.',
          highlights: 'Surfacing the most consequential vulnerability early.',
          criticalQuestions: ['What single point of failure or friction could cause this to stall?'],
          recommendedAction: 'Log this risk into the Assumptions register with an explicit verification method.',
          proposedMemory: {
            category: 'risk',
            content: `Key vulnerability to monitor: ${trimmed.slice(0, 100)}`
          }
        }
      };
    }
    case 'develop': {
      return {
        content: `Now that we have examined the risks and clarified boundaries, let us structure the operational approach.\n\nConsidering your available time and resources: what are the 2 or 3 core components or operational roles required to bring this to life in its simplest practical form?`,
        metadata: {
          understanding: 'Architecting modular components and workflow requirements.',
          highlights: 'Grounding the concept in realistic operational architecture.',
          criticalQuestions: ['What are the essential building blocks required to deliver the core value?'],
          recommendedAction: 'Map out the basic workflow from initiation to outcome.'
        }
      };
    }
    case 'validate': {
      return {
        content: `Before making large financial or time commitments, let us design a small, reversible test.\n\nWhat is the smallest experiment you could run in the next 7 to 14 days that would provide tangible evidence whether your core assumption holds true?`,
        metadata: {
          understanding: 'Formulating empirical test criteria and evidence standards.',
          highlights: 'Reversible, low-cost validation before irreversible lock-in.',
          criticalQuestions: ['What test can be executed in under two weeks with zero financial risk?'],
          recommendedAction: 'Define the quantitative or qualitative threshold that proves or disproves the test.'
        }
      };
    }
    case 'build':
    default: {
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
}

export async function generateRoadmapFromContext(context: PromptContext): Promise<{
  milestones: { title: string; description: string; targetDate?: string }[];
  tasks: { title: string; description: string; priority: 'high' | 'medium' | 'low'; estimatedEffort?: string }[];
}> {
  if (aiClient) {
    try {
      const prompt = `
Generate a realistic, prioritized execution roadmap for the following project:
Title: "${context.project.title}"
Description: "${context.project.description}"
Concept: "${context.project.currentConcept}"
Decisions: ${context.decisions.filter(d => d.status === 'confirmed').map(d => d.statement).join('; ') || 'None'}
Assumptions: ${context.assumptions.map(a => a.statement).join('; ') || 'None'}

Return a structured JSON with 3 sequenced milestones and 5-8 actionable, prioritized tasks.
`;
      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    targetDate: { type: Type.STRING }
                  },
                  required: ['title', 'description']
                }
              },
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    priority: { type: Type.STRING },
                    estimatedEffort: { type: Type.STRING }
                  },
                  required: ['title', 'description', 'priority']
                }
              }
            },
            required: ['milestones', 'tasks']
          }
        }
      });
      const text = response.text?.trim();
      if (text) {
        return JSON.parse(text);
      }
    } catch (err) {
      console.error('Gemini roadmap generation fallback:', err);
    }
  }

  // Fallback roadmap
  return {
    milestones: [
      {
        title: 'Phase 1: Foundation & Boundary Setting',
        description: 'Solidify confirmed decisions, complete risk audit, and establish initial core assets.',
        targetDate: 'Week 2'
      },
      {
        title: 'Phase 2: Validation & Low-Cost Pilot',
        description: 'Conduct low-fidelity test with 5-10 primary users or beneficiaries to test critical assumptions.',
        targetDate: 'Week 4'
      },
      {
        title: 'Phase 3: Initial Release & Iteration Loop',
        description: 'Deploy the refined initiative to first public or community cohort.',
        targetDate: 'Week 8'
      }
    ],
    tasks: [
      {
        title: 'Document and ratify the non-negotiable scope constraints',
        description: 'Review confirmed decisions and list explicit non-goals to protect against scope creep.',
        priority: 'high',
        estimatedEffort: '2 hours'
      },
      {
        title: 'Design a 7-day validation test for top-priority assumption',
        description: 'Create an interview guide or lightweight test to gather firsthand evidence.',
        priority: 'high',
        estimatedEffort: '3 hours'
      },
      {
        title: 'Gather initial feedback from 3 trusted peers or domain practitioners',
        description: 'Present the concept statement and request critical feedback on overlooked bottlenecks.',
        priority: 'medium',
        estimatedEffort: '4 hours'
      },
      {
        title: 'Draft minimal resource and budget estimate',
        description: 'Catalog essential tools, services, and time allocation required for the pilot.',
        priority: 'medium',
        estimatedEffort: '2 hours'
      },
      {
        title: 'Review first pilot results against success definitions',
        description: 'Examine collected evidence before deciding to scale or pivot.',
        priority: 'high',
        estimatedEffort: '3 hours'
      }
    ]
  };
}
