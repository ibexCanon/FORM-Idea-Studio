import { DevelopmentStage } from '../types/index.ts';

export interface GuideWorkedExample {
  title: string;
  scenario: string;
  rawThought: string;
  developedOutcome: string;
  breakdown: string[];
}

export interface GuideChecklistItem {
  id: string;
  label: string;
  hint?: string;
}

export interface GuideInteractiveExercise {
  id: string;
  title: string;
  instructions: string;
  promptLabel: string;
  placeholder: string;
  checklist: GuideChecklistItem[];
  deliverableType: string;
}

export interface GuideCommonPitfall {
  pitfall: string;
  whyItMatters: string;
  howToAvoid: string;
}

export interface GuideModule {
  id: string;
  stage: DevelopmentStage;
  number: number;
  title: string;
  subtitle: string;
  tagline: string;
  purpose: string;
  whenToUse: string[];
  howToApproach: string[];
  questionsToConsider: string[];
  workedExample: GuideWorkedExample;
  interactiveExercise: GuideInteractiveExercise;
  commonPitfalls: GuideCommonPitfall[];
  signsOfProgress: string[];
  continueAction: {
    label: string;
    targetStage: DevelopmentStage;
    actionText: string;
  };
  relatedTopicIds: string[];
}

export interface GuideReferenceTopic {
  id: string;
  title: string;
  category: 'foundations' | 'evaluation' | 'governance' | 'execution';
  tagline: string;
  summary: string;
  content: string[];
  keyTakeaways: string[];
  relatedStageIds: string[];
  relatedTopicIds: string[];
}

export const GUIDE_MODULES: GuideModule[] = [
  {
    id: 'discover',
    stage: 'discover',
    number: 1,
    title: 'Discover',
    subtitle: 'Understand the Idea and the Person Behind It',
    tagline: 'Understand before developing',
    purpose:
      'The objective of Discover is to understand what you want to create or accomplish, why it matters to you personally, who or what it is intended to serve, and what prompted the thought now. It preserves your authentic voice and prevents the common trap of rushing into prefabricated business plans, tech stacks, or features before understanding the real human motivation.',
    whenToUse: [
      'You have a fresh, half-formed spark of an idea or personal aspiration.',
      'You feel a recurring frustration and want to create a constructive solution.',
      'You are unsure whether an idea is a creative project, a business, a community resource, or a personal experiment.',
      'You need space to explain your thoughts in free-form language without being judged by generic startup templates.'
    ],
    howToApproach: [
      'Begin by writing without self-censorship. Use your own casual language rather than buzzwords.',
      'Distinguish your raw intuition from established facts. Acknowledge what you do not yet know.',
      'Resist the temptation to define features, monetization, or marketing channels in this opening conversation.',
      'Answer one question at a time. The Form AI partner will prompt you with targeted reflections.'
    ],
    questionsToConsider: [
      'What specific experience, observation, or frustration triggered this idea now?',
      'If this initiative succeeds beyond expectation, what does meaningful success look like for you personally?',
      'Who is the single most important person or group this is meant to help first, and what do they do today instead?',
      'What are you willing to invest in exploring this (e.g. 5 hours a week), and what are your non-negotiable boundaries?'
    ],
    workedExample: {
      title: 'From Vague Frustration to Clear Intention',
      scenario: 'A ceramic artist and community member tired of expensive, gatekept studio access in their neighborhood.',
      rawThought:
        '"I want to start an affordable ceramic co-op or maybe buy a warehouse with kilns and rent shelving, or build an app for booking kiln firings because classes around here cost $400/month and nobody can afford that."',
      developedOutcome:
        'A clearly framed intention to create a cooperative clay guild centered on shared kiln firings and sliding-scale bench access for urban hobbyists, rather than an expensive commercial rental studio.',
      breakdown: [
        'Isolated the core driving motivation: democratizing kiln access for local hobbyists, not running a luxury class factory.',
        'Preserved the founder’s authentic community values before calculating rent or software development.',
        'Captured critical initial unknown: whether the neighborhood has suitable 220V electrical space permitted for kilns.'
      ]
    },
    interactiveExercise: {
      id: 'exercise-discover-01',
      title: 'The Intention & Motivation Canvas',
      instructions:
        'Describe your idea in raw, honest words without attempting to sound like a business pitch. Answer the three foundational prompts below.',
      promptLabel: 'Your Raw Idea Statement & Core Motivation',
      placeholder:
        '1. In plain words, what I want to bring into reality is...\n2. What prompted this now and why it matters to me is...\n3. If this works, the specific person or group who benefits most is...',
      checklist: [
        { id: 'disc-chk-1', label: 'I described what I want to accomplish without using generic buzzwords' },
        { id: 'disc-chk-2', label: 'I identified why this matters to me personally, not just logically' },
        { id: 'disc-chk-3', label: 'I named the specific group or individual this is meant to serve' },
        { id: 'disc-chk-4', label: 'I explicitly acknowledged at least one major thing I do not know yet' }
      ],
      deliverableType: 'Preliminary Idea Brief'
    },
    commonPitfalls: [
      {
        pitfall: 'Jumping straight into solution mechanics and feature lists',
        whyItMatters:
          'Premature solution design locks you into software or hardware architectures before you understand the fundamental need.',
        howToAvoid:
          'Spend the first 3-5 exchanges exploring the human context and personal motivation. Ask yourself "Why does this matter?" three times.'
      },
      {
        pitfall: 'Assuming every project must be a scalable venture-backed startup',
        whyItMatters:
          'Forcing creative, civic, educational, or personal projects into tech-startup moulds distorts your goals and creates artificial pressure.',
        howToAvoid:
          'Explicitly state whether your intention is a creative work, community asset, service, or personal initiative.'
      }
    ],
    signsOfProgress: [
      'You can explain what you want to do in two plain sentences that an intelligent friend immediately grasps.',
      'You feel a sense of clarity about your personal "why" without needing to justify it commercially.',
      'You have cataloged your initial knowns versus unknowns without anxiety.'
    ],
    continueAction: {
      label: 'Open Stage 1: Discover in Studio',
      targetStage: 'discover',
      actionText: 'Apply your reflections to your project in the Form Studio dialogue.'
    },
    relatedTopicIds: ['working-with-form-ai', 'understanding-assumptions']
  },
  {
    id: 'clarify',
    stage: 'clarify',
    number: 2,
    title: 'Clarify',
    subtitle: 'Turn Ambiguity into a Defined Concept',
    tagline: 'Turn ambiguity into precision',
    purpose:
      'The objective of Clarify is to turn a broad aspiration into a defined, coherent concept statement. It helps you establish scope boundaries—specifically declaring what is included and what is deliberately excluded—and formulate an initial definition of success without forcing false precision.',
    whenToUse: [
      'You have articulated your motivation in Discover, but the project’s boundaries remain fuzzy.',
      'The project risks ballooning into an overwhelming multi-sided ecosystem.',
      'You need to define what you will explicitly NOT do in version one.',
      'You need a clear definition of success to guide decisions.'
    ],
    howToApproach: [
      'Identify vague adjectives (e.g. "seamless", "innovative", "community-driven") and replace them with observable outcomes.',
      'Establish explicit non-goals: writing down 2-3 things you refuse to build in phase one protects your cognitive focus.',
      'Define success not just by vanity metrics, but by meaningful qualitative or operational conditions.'
    ],
    questionsToConsider: [
      'What is the single most essential promise this initiative makes to its beneficiaries?',
      'What are 2 or 3 things that are explicitly OUT OF SCOPE for the initial release?',
      'What are your non-negotiables regarding time, finances, ethics, or personal bandwidth?',
      'If you revisit this project in 6 months, what verifiable evidence will indicate that it succeeded?'
    ],
    workedExample: {
      title: 'Boundary Discipline in Action',
      scenario: 'Refining a community tool-sharing initiative.',
      rawThought:
        '"We should lend tools, teach woodworking classes, build a mobile app, have 3D printers, host weekend markets, and deliver tools to people’s houses."',
      developedOutcome:
        'Phase 1 Concept Statement: A neighborhood-owned physical lending library for power and garden tools housed in a community center basement, with weekend volunteer-guided safety clinics. Delivery, mobile app, and stationary machinery are explicitly deferred.',
      breakdown: [
        'Established firm boundary: lending hand/power tools only; no heavy stationary CNC mills.',
        'Established non-goal: no custom mobile app; simple catalog spreadsheet suffices for the first 50 members.',
        'Definition of success: 35 active monthly loans with zero safety incidents or lost tools.'
      ]
    },
    interactiveExercise: {
      id: 'exercise-clarify-02',
      title: 'The Scope & Non-Goals Clarifier',
      instructions:
        'Write out your core concept statement and list at least two explicit non-goals that you will deliberately avoid in phase one.',
      promptLabel: 'Refined Concept Statement & Boundary Definition',
      placeholder:
        'CORE CONCEPT STATEMENT:\nForm is/provides [what] for [who] so that [primary outcome].\n\nEXPLICIT NON-GOALS (What we will NOT do in Phase 1):\n1. We will NOT...\n2. We will NOT...\n\nSUCCESS DEFINITION:\nWe know this succeeded if in 90 days...',
      checklist: [
        { id: 'clar-chk-1', label: 'My concept statement describes an observable outcome, not just vague virtues' },
        { id: 'clar-chk-2', label: 'I identified at least two clear non-goals to protect against scope creep' },
        { id: 'clar-chk-3', label: 'My definition of success is verifiable (I will know if it happened)' },
        { id: 'clar-chk-4', label: 'My non-negotiables (time, budget, ethics) are explicitly stated' }
      ],
      deliverableType: 'Concept Statement & Scope Boundaries'
    },
    commonPitfalls: [
      {
        pitfall: 'Feature creep masquerading as "thoroughness"',
        whyItMatters:
          'Trying to solve every adjacent problem guarantees that the core problem remains unsolved.',
        howToAvoid:
          'Adopt the "one core loop" rule: identify the single interaction that delivers 80% of the value, and strip everything else for version one.'
      },
      {
        pitfall: 'Confusing clarity with artificial precision',
        whyItMatters:
          'Inventing exact 5-year revenue forecasts for an idea that has not talked to a single person creates a comforting illusion of control.',
        howToAvoid:
          'Be precise about your intentions, constraints, and boundaries; remain honest and comfortable with uncertainty regarding future metrics.'
      }
    ],
    signsOfProgress: [
      'You can articulate what is NOT included in your project just as clearly as what is included.',
      'You have an agreed-upon concept statement that fits on an index card.',
      'You have a concrete, measurable or observable definition of success for the first 90 days.'
    ],
    continueAction: {
      label: 'Open Stage 2: Clarify in Studio',
      targetStage: 'clarify',
      actionText: 'Review and refine your Concept Statement in the Studio Overview.'
    },
    relatedTopicIds: ['making-revisiting-decisions', 'understanding-readiness']
  },
  {
    id: 'examine',
    stage: 'examine',
    number: 3,
    title: 'Examine',
    subtitle: 'Think Critically and Stress-Test the Idea',
    tagline: 'Constructive critique & stress testing',
    purpose:
      'The objective of Examine is to evaluate the idea critically before committing substantial financial, professional, or emotional resources. It investigates unverified assumptions, practical constraints, internal contradictions, and potential failure points with constructive honesty rather than blanket cynicism.',
    whenToUse: [
      'You have a promising concept statement and feel eager to spend money or announce it publicly.',
      'You want to identify your single biggest blind spot or point of failure early.',
      'You need to separate established user facts from unverified assumptions.',
      'You want the AI partner to constructively challenge your thinking.'
    ],
    howToApproach: [
      'Conduct a structured "pre-mortem": imagine it is 12 months from now and the project has quietly folded. What was the most likely reason?',
      'Categorize assumptions by impact: what assumption, if proven completely false, would be fatal to the project?',
      'Welcome constructive critique from your AI partner. Remember: critique is respect for your idea’s potential, not cynicism.'
    ],
    questionsToConsider: [
      'What single unverified assumption is this entire initiative resting upon?',
      'What practical, regulatory, technical, or financial bottleneck could paralyze this project in month three?',
      'Are there hidden contradictions between what you want to achieve and the resources you have allocated?',
      'What evidence exists right now that supports your core belief, versus what is hopeful intuition?'
    ],
    workedExample: {
      title: 'Uncovering the Fatal Liability Bottleneck',
      scenario: 'Solaris Community Tool & Workshop Exchange during Examine stage.',
      rawThought:
        '"Everyone loves sharing tools! We will just rent a church basement, put up shelves, and let neighbors borrow chainsaws and tile cutters for $25/year."',
      developedOutcome:
        'Examination surfaced that an injury from a borrowed high-torque power tool without a signed legal indemnification waiver and volunteer supervision could personally bankrupt the organizers. The project logged liability as a CRITICAL assumption, requiring legal consultation before any tools are acquired.',
      breakdown: [
        'Separated enthusiasm from legal reality.',
        'Logged critical assumption: "Municipal/community space insurance will permit unsupervised power tool rentals."',
        'Resulting decision: Require signed waiver, tool safety checks, and supervised workbench hours.'
      ]
    },
    interactiveExercise: {
      id: 'exercise-examine-03',
      title: 'The Critical Pre-Mortem & Assumption Audit',
      instructions:
        'Identify the 2 most dangerous assumptions in your project and assess their impact if they turn out to be completely false.',
      promptLabel: 'Pre-Mortem Failure Modes & Assumption Audit',
      placeholder:
        'ASSUMPTION 1 (Highest Impact):\nStatement: [What must be true?]\nIf False: [What happens to the project?]\nVerification Method: [How can we test this in 7 days?]\n\nASSUMPTION 2 (Operational / Resource):\nStatement: [What must be true?]\nIf False: [What happens to the project?]\nVerification Method: [How can we test this in 7 days?]',
      checklist: [
        { id: 'exam-chk-1', label: 'I identified at least one critical assumption whose failure would stop the project' },
        { id: 'exam-chk-2', label: 'I honestly considered potential failure modes without defensive rationalization' },
        { id: 'exam-chk-3', label: 'I distinguished my firsthand observations from external rumors or AI suggestions' },
        { id: 'exam-chk-4', label: 'I thought of a fast, low-cost way to test the top assumption' }
      ],
      deliverableType: 'Examination & Assumption Audit'
    },
    commonPitfalls: [
      {
        pitfall: 'Treating AI agreement as empirical validation',
        whyItMatters:
          'Large language models naturally generate plausible, agreeable responses. Just because an AI calls your idea "disruptive and brilliant" does not mean real humans will use it.',
        howToAvoid:
          'Principle 5: AI-generated statements are hypotheses, never empirical facts. Real validation requires evidence from real humans or real environments.'
      },
      {
        pitfall: 'Defensive rationalization against valid critique',
        whyItMatters:
          'Ignoring obvious operational or economic friction in the planning phase causes painful, costly failure later.',
        howToAvoid:
          'Treat discovering a flaw as a victory that saved you hundreds of hours and thousands of dollars.'
      }
    ],
    signsOfProgress: [
      'You have cataloged 3-5 specific assumptions in your project register with clear importance ratings.',
      'You feel calmer because you know where the real risks lie instead of harboring vague anxiety.',
      'You have framed a direct question for your beneficiaries that could prove your approach wrong.'
    ],
    continueAction: {
      label: 'Open Stage 3: Examine in Studio',
      targetStage: 'examine',
      actionText: 'Review your logged Assumptions and Decisions in the Studio.'
    },
    relatedTopicIds: ['understanding-assumptions', 'evaluating-evidence']
  },
  {
    id: 'develop',
    stage: 'develop',
    number: 4,
    title: 'Develop',
    subtitle: 'Refine the Concept into a Coherent Design',
    tagline: 'Coherent and practical design',
    purpose:
      'The objective of Develop is to refine the concept into a coherent, practical operational design tailored to the specific nature of your project. Whether you are building a physical workshop, an open-source tool, an artistic publication, or a business, Develop structures your workflows, required resources, roles, and components.',
    whenToUse: [
      'Your critical assumptions have been audited in Examine and no immediate fatal flaws block progress.',
      'You need to design the practical architecture: who does what, with what resources, and in what sequence.',
      'You are choosing between 2 or 3 distinct operational approaches or technical pathways.',
      'You need to translate strategic intent into functional building blocks.'
    ],
    howToApproach: [
      'Break the initiative into 3-4 modular components rather than one monolithic puzzle.',
      'Map the beneficiary’s journey step-by-step from discovery to value delivery.',
      'Identify required resources honestly: physical space, tools, software, volunteer time, or capital.',
      'Design tailored workflows rather than blindly copying standard corporate org-charts.'
    ],
    questionsToConsider: [
      'What are the 3 essential components or subsystems that make this project function?',
      'What is the end-to-end journey of a single beneficiary from first hearing about this to reaching their goal?',
      'What roles or specialized skills are required, and who will fulfill them in the pilot?',
      'What are the primary operational costs and how will they be sustained?'
    ],
    workedExample: {
      title: 'Modular Workflow Architecture for a Craft Guild',
      scenario: 'Structuring the operational flow for a shared ceramic space.',
      rawThought:
        '"We will just open the doors and let people come make pottery whenever they want."',
      developedOutcome:
        'A three-part operational architecture: 1) Member Intake & Safety Orientation (15-min sign-off); 2) Digital Reservation Schedule (prevents wheel crowding); 3) Kiln Firing Master Protocol (lead volunteer fires kilns on Tuesdays and Saturdays).',
      breakdown: [
        'Prevented overcrowding through scheduled slots.',
        'Prevented kiln damage by assigning firing strictly to certified leads.',
        'Established predictable weekly operating rhythm.'
      ]
    },
    interactiveExercise: {
      id: 'exercise-develop-04',
      title: 'The Component & Workflow Blueprint',
      instructions:
        'Outline the 3 core operational components of your project and map the primary beneficiary workflow.',
      promptLabel: 'Operational Components & Primary User Journey',
      placeholder:
        'COMPONENT 1 (Intake / Initiation):\n[How do people enter or sign up?]\n\nCOMPONENT 2 (Core Value Delivery / Activity):\n[What is the primary activity or transaction?]\n\nCOMPONENT 3 (Maintenance / Governance / Support):\n[How is quality, safety, or continuity maintained?]\n\nPRIMARY USER WORKFLOW:\nStep 1: Discover -> Step 2: Onboard -> Step 3: Participate -> Step 4: Outcome',
      checklist: [
        { id: 'dev-chk-1', label: 'I identified the 3 core operational components of my project' },
        { id: 'dev-chk-2', label: 'I mapped the end-to-end journey of a beneficiary from first contact to outcome' },
        { id: 'dev-chk-3', label: 'I listed required tools, equipment, or software dependencies' },
        { id: 'dev-chk-4', label: 'I accounted for realistic time commitments from everyone involved' }
      ],
      deliverableType: 'Project Specification Outline'
    },
    commonPitfalls: [
      {
        pitfall: 'Assuming unlimited volunteer or user goodwill',
        whyItMatters:
          'Projects that depend on dozens of hours of unmanaged volunteer labor quickly collapse into burnout.',
        howToAvoid:
          'Design workflows that require minimal coordination overhead. Give volunteers narrow, bounded, rewarding tasks.'
      },
      {
        pitfall: 'Premature optimization and heavy tooling',
        whyItMatters:
          'Setting up enterprise software, custom database backends, and complex payment tiers for an initiative with 10 users wastes precious energy.',
        howToAvoid:
          'Use the simplest off-the-shelf tools that can sustain the first cohort.'
      }
    ],
    signsOfProgress: [
      'You have defined the 3-4 building blocks of your operational system.',
      'A stranger could read your workflow and understand how someone uses the service.',
      'Your required resource estimates are tied to reality rather than wishful thinking.'
    ],
    continueAction: {
      label: 'Open Stage 4: Develop in Studio',
      targetStage: 'develop',
      actionText: 'Deep-dive into operational architecture in the Studio Dialogue.'
    },
    relatedTopicIds: ['creating-useful-roadmap', 'making-revisiting-decisions']
  },
  {
    id: 'validate',
    stage: 'validate',
    number: 5,
    title: 'Validate',
    subtitle: 'Reduce Uncertainty with Proportionate Evidence',
    tagline: 'Evidence before commitments',
    purpose:
      'The objective of Validate is to reduce uncertainty through evidence and appropriately scaled, reversible tests. It helps you design experiments that test high-impact assumptions before you make costly financial, professional, or personal commitments.',
    whenToUse: [
      'Your project specification is developed, but you have not yet gathered empirical proof that people want it.',
      'You are about to sign a lease, purchase equipment, or invest months of labor.',
      'You need to know what results would justify proceeding, revising, or stopping.',
      'You want to record real evidence in the Evidence Register.'
    ],
    howToApproach: [
      'Rank your assumptions: test the riskiest assumption that is easiest to test first.',
      'Design a test that takes days, not months. Use flyers, direct interviews, landing pages, or manual pilots.',
      'Define falsification criteria in advance: write down what outcome will convince you that your approach is flawed.',
      'Distinguish qualitative signal (deep conversations with 5 people) from quantitative noise (clicking likes on social media).'
    ],
    questionsToConsider: [
      'What is the smallest, fastest experiment that could provide tangible evidence about your core assumption?',
      'What result would cause you to celebrate and proceed with confidence?',
      'What result would cause you to stop or fundamentally rethink the approach?',
      'Are you speaking directly to prospective users, or only asking friends who will cheerlead you?'
    ],
    workedExample: {
      title: 'Testing Community Tool Donations Before Buying Any Inventory',
      scenario: 'Validating inventory sourcing for Solaris Tool Exchange.',
      rawThought:
        '"Let’s spend $5,000 on brand-new power drills and lawnmowers so our shelves look full on opening day."',
      developedOutcome:
        'Instead of spending $5,000, the founder created a 1-page paper pledge form and surveyed 40 neighbors on their block. 32 neighbors pledged 54 unused tools in working condition, proving the inventory could be seeded for $0 before a lease was signed.',
      breakdown: [
        'Hypothesis: Neighbors have surplus working tools they are willing to donate.',
        'Test method: Door-to-door paper pledge sheet across 2 residential blocks.',
        'Evidence recorded: 32 pledges documented in Evidence Register with 80% positive response rate.',
        'Commitment unlocked: Confirmed confidence to proceed to basement space negotiation.'
      ]
    },
    interactiveExercise: {
      id: 'exercise-validate-05',
      title: 'The Reversible Validation Experiment Worksheet',
      instructions:
        'Design a 7-to-14-day test for your single most critical untested assumption.',
      promptLabel: 'Experiment Design & Falsification Threshold',
      placeholder:
        'ASSUMPTION UNDER TEST:\n[State the exact assumption]\n\nTEST DESIGN (Smallest possible experiment):\n[What will you do? e.g. Interview 5 target users, publish 1-page pledge form]\n\nTIMEFRAME & SAMPLE SIZE:\n[e.g. 7 days, 15 conversations]\n\nSUCCESS THRESHOLD (Proceed):\n[What result justifies moving forward?]\n\nFALSIFICATION THRESHOLD (Revise or Stop):\n[What result indicates the idea needs fundamental revision?]',
      checklist: [
        { id: 'val-chk-1', label: 'The test can be completed in less than 14 days without financial risk' },
        { id: 'val-chk-2', label: 'I defined explicit success and failure thresholds before gathering data' },
        { id: 'val-chk-3', label: 'I am talking to actual prospective beneficiaries, not just friends or family' },
        { id: 'val-chk-4', label: 'I will record findings in the Project Evidence register' }
      ],
      deliverableType: 'Validation Experiment Protocol'
    },
    commonPitfalls: [
      {
        pitfall: 'Asking hypothetical questions ("Would you use this?")',
        whyItMatters:
          'People want to be polite and will almost always say "Yes, that sounds amazing!" But hypothetical approval rarely predicts real commitment.',
        howToAvoid:
          'Ask about past behavior: "When was the last time you tried to solve this? How much time and money did you spend?" or ask for an immediate micro-commitment (e.g. a deposit, a signed pledge, or an hour of their time).'
      },
      {
        pitfall: 'Moving the goalposts when evidence is negative',
        whyItMatters:
          'Explaining away disconfirming evidence defeats the entire purpose of validation and leads to building things nobody wants.',
        howToAvoid:
          'Honor your pre-defined falsification threshold. If 10 target users do not care about the problem, celebrate saving yourself from a hollow build.'
      }
    ],
    signsOfProgress: [
      'You have documented empirical evidence records with real dates and source references.',
      'Your confidence ratings in the Assumptions tracker reflect real findings rather than intuition.',
      'You have clear answers about whether to proceed, pivot, or stop.'
    ],
    continueAction: {
      label: 'Open Stage 5: Validate in Studio',
      targetStage: 'validate',
      actionText: 'Review your Assumptions & Evidence Register in the Studio.'
    },
    relatedTopicIds: ['evaluating-evidence', 'understanding-assumptions']
  },
  {
    id: 'build',
    stage: 'build',
    number: 6,
    title: 'Build',
    subtitle: 'Translate Clarity into an Actionable Roadmap',
    tagline: 'Translate clarity into action',
    purpose:
      'The objective of Build is to translate a sufficiently developed and validated idea into an execution roadmap with prioritized milestones, realistic effort estimates, clear dependencies, and an immediate next best action.',
    whenToUse: [
      'You have validated core assumptions and established key decisions.',
      'You need a clear, sequenced execution roadmap to create momentum.',
      'You want to track milestones and tasks without getting lost in complicated project management tools.',
      'You are ready to work on the immediate next best action today.'
    ],
    howToApproach: [
      'Structure your work into 2-3 chronological milestones (e.g. Foundation, Pilot Cohort, Public Release).',
      'For each milestone, define 3-5 high-leverage tasks with honest effort estimates.',
      'Identify the single Next Best Action that unlocks momentum and commit to completing it today or tomorrow.',
      'Remember: new information discovered during execution can always trigger a return to an earlier stage.'
    ],
    questionsToConsider: [
      'What is the single task you can complete in the next 24 hours that creates meaningful forward momentum?',
      'What are the hard dependencies: what must happen before anything else can start?',
      'Who is accountable for each deliverable, and what resources do they need?',
      'How will you know when Milestone 1 is genuinely complete?'
    ],
    workedExample: {
      title: 'Sequencing the Solaris Launch Roadmap',
      scenario: 'Turning verified plans into a 3-milestone launch plan.',
      rawThought:
        '"We have a lease and tools pledged. Now we need to buy computers, write software, print banners, launch social media, and hire a manager."',
      developedOutcome:
        'A lean execution roadmap: Milestone 1: Charter & Safety Protocols (Waiver review with attorney, board pitch); Milestone 2: Space Intake & Cataloging (Drop-off Saturday, barcoding); Milestone 3: 30-Day Charter Pilot (25 members max). Immediate Next Action: Schedule 15-minute attorney review of waiver.',
      breakdown: [
        'Separated nice-to-haves from critical path dependencies.',
        'Set hard cap of 25 charter members for the pilot to ensure safety.',
        'Established single immediate next action to prevent paralysis.'
      ]
    },
    interactiveExercise: {
      id: 'exercise-build-06',
      title: 'The Momentum Roadmap & Next Best Action',
      instructions:
        'Define your first execution milestone and identify the single immediate task you will complete within the next 48 hours.',
      promptLabel: 'Milestone 1 Deliverables & Immediate Next Action',
      placeholder:
        'MILESTONE 1 TITLE: [e.g. Charter Pilot Setup]\nTARGET DATE: [Realistic timeframe]\n\nCORE DELIVERABLES:\n1. [Deliverable A]\n2. [Deliverable B]\n3. [Deliverable C]\n\nIMMEDIATE NEXT BEST ACTION (Next 48 Hours):\n[The single concrete task you can finish to unlock momentum]:\nEstimated effort: [e.g. 2 hours]\nWhy it matters: [How it unlocks the next step]',
      checklist: [
        { id: 'bld-chk-1', label: 'Milestone 1 contains no more than 3-5 high-priority deliverables' },
        { id: 'bld-chk-2', label: 'I identified a single immediate task that can be completed in under 48 hours' },
        { id: 'bld-chk-3', label: 'Dependencies are sequenced realistically (no cart before the horse)' },
        { id: 'bld-chk-4', label: 'I know how to export my full project dossier when ready' }
      ],
      deliverableType: 'Execution Roadmap & Task Plan'
    },
    commonPitfalls: [
      {
        pitfall: 'Endless planning as procrastination',
        whyItMatters:
          'Polishing roadmaps, reorganizing boards, and re-estimating tasks gives an illusion of progress while avoiding real action in the world.',
        howToAvoid:
          'Stop planning once Milestone 1 is clear. Shift your cognitive energy from organizing to executing your Next Best Action.'
      },
      {
        pitfall: 'Rigid attachment to an initial plan when facts change',
        whyItMatters:
          'Refusing to adjust milestones when new evidence appears leads to building the wrong thing efficiently.',
        howToAvoid:
          'Principle 9: Learn from new information. Revisit earlier stages and decisions whenever surprising evidence surfaces.'
      }
    ],
    signsOfProgress: [
      'You have checked off your first real-world task in the roadmap.',
      'Your project has an active Next Best Action highlighted and understood.',
      'You have exported your project dossier as Markdown to share or archive.'
    ],
    continueAction: {
      label: 'Open Stage 6: Build in Studio',
      targetStage: 'build',
      actionText: 'Review your Milestones, Tasks, and Next Best Action in the Roadmap view.'
    },
    relatedTopicIds: ['creating-useful-roadmap', 'when-to-revisit-stages']
  }
];

export const GUIDE_REFERENCE_TOPICS: GuideReferenceTopic[] = [
  {
    id: 'understanding-assumptions',
    title: 'Understanding Assumptions vs. Facts',
    category: 'evaluation',
    tagline: 'Principle 5: Separate facts from assumptions',
    summary:
      'How to distinguish unverified beliefs, hypotheses, and user observations from established evidence.',
    content: [
      'Every project begins with assumptions. An assumption is simply a belief about the world, your beneficiaries, or your capabilities that has not yet been empirically verified.',
      'Distinguish these four distinct categories in your thinking:\n1. Firsthand Observation: What you personally saw, heard, or measured in reality.\n2. Confirmed Decision: A commitment you explicitly approved.\n3. Untested Assumption: A critical belief that might be true, but lacks proof.\n4. AI Hypothesis: A speculative pattern or recommendation generated by an AI model.',
      'Never treat a reasonable AI argument as a verified real-world finding. True verification requires evidence from external reality.'
    ],
    keyTakeaways: [
      'High-impact assumptions must be tested before large financial or emotional commitments.',
      'Confidence ratings in Form are qualitative human judgments, not automated statistical guarantees.',
      'Categorize assumptions by severity: What would happen to the project if this belief is 100% false?'
    ],
    relatedStageIds: ['examine', 'validate'],
    relatedTopicIds: ['evaluating-evidence', 'working-with-form-ai']
  },
  {
    id: 'evaluating-evidence',
    title: 'Evaluating Evidence Quality & Limitations',
    category: 'evaluation',
    tagline: 'Sound judgment over superficial data points',
    summary:
      'Learn how to assess source quality, recognize sampling biases, and document meaningful evidence.',
    content: [
      'Not all evidence is created equal. A casual chat with an agreeable family member is fundamentally different from observing 10 strangers struggle with a real workflow.',
      'When recording evidence in Form, always note:\n• Source Type: Direct user interview, live prototype test, field observation, or external research.\n• Source Reference: A link, interview date, or document citation.\n• Key Findings: The observable facts.\n• Limitations & Caveats: What might skew or bias this finding?',
      'Watch out for confirmation bias: looking only for quotes that flatter your idea while dismissing hesitation, confusion, or indifference.'
    ],
    keyTakeaways: [
      'Document caveats and sample size limitations alongside every key finding.',
      'Prioritize observed actions over verbal promises or polite enthusiasm.',
      'Link evidence directly to related assumptions in Form to track your conviction.'
    ],
    relatedStageIds: ['examine', 'validate'],
    relatedTopicIds: ['understanding-assumptions', 'understanding-readiness']
  },
  {
    id: 'making-revisiting-decisions',
    title: 'Making & Revisiting Decisions with Integrity',
    category: 'governance',
    tagline: 'Principle 7: Preserve user ownership',
    summary:
      'How Form preserves your decision-making authority and handles decision revisions without overwriting history.',
    content: [
      'In Form, the AI development partner is an advisor, not the executive. An AI proposal—no matter how persuasive—never silently converts into a settled project decision without your explicit confirmation.',
      'Decisions progress through clear lifecycle states:\n• PROPOSED: Identified during discussion; awaiting your deliberate review.\n• CONFIRMED: Formally adopted by you with a documented rationale and alternatives considered.\n• RECONSIDER: Flagged because new evidence or shifting constraints call the choice into question.\n• SUPERSEDED: Replaced by a more mature decision while preserving the historical audit trail.',
      'Revisiting a decision is a hallmark of intelligent development, not a failure. When the environment shifts, updating your decisions preserves integrity.'
    ],
    keyTakeaways: [
      'AI suggestions remain proposed until you explicitly click "Confirm".',
      'Preserve the rationale behind why you chose an option and what alternatives you rejected.',
      'Revisiting a decision creates an audit record rather than erasing the past.'
    ],
    relatedStageIds: ['clarify', 'examine', 'develop'],
    relatedTopicIds: ['working-with-form-ai', 'when-to-revisit-stages']
  },
  {
    id: 'working-with-form-ai',
    title: 'Working Effectively with the Form AI Partner',
    category: 'foundations',
    tagline: 'Collaborative development rather than automated slop',
    summary:
      'How to get the highest signal from Gemini: providing context, expressing uncertainty, and challenging recommendations.',
    content: [
      'Form does not use a generic chatbot. The AI operates within the Six-Stage Methodology and references your persistent project memory (intentions, constraints, decisions, and assumptions).',
      'Best practices for working with the AI partner:\n1. Express uncertainty freely: It is far better to say "I do not know how we will fund this yet" than to make up an unrealistic number.\n2. Challenge back: If an AI suggestion feels overly corporate or misaligned with your values, say so directly. The AI will adapt while explaining its reasoning.\n3. Protect your authentic voice: Do not let the AI rewrite your personal motivation into generic marketing prose.\n4. Take one question at a time: Reflect on the primary question posed before rushing into the next topic.'
    ],
    keyTakeaways: [
      'The AI is engineered to ask one meaningful question at a time during discovery.',
      'Honest uncertainty produces far better strategic outcomes than fake confidence.',
      'You are in command of your goals, ethics, and non-negotiables.'
    ],
    relatedStageIds: ['discover', 'clarify', 'examine'],
    relatedTopicIds: ['making-revisiting-decisions', 'understanding-assumptions']
  },
  {
    id: 'understanding-readiness',
    title: 'Understanding Project Readiness Diagnostics',
    category: 'evaluation',
    tagline: 'Transparent diagnostic criteria, not a magic score',
    summary:
      'How Form’s 10-dimension readiness assessment works and why it is decision support, not an absolute guarantee.',
    content: [
      'Form refuses to reduce project maturity to an unexplained black-box AI score. Instead, the studio computes readiness across 10 transparent dimensions based on actual project artifacts:\n1. Clarity of Purpose (anchored in your original intention)\n2. Definition of Success (verifiable criteria)\n3. Scope Boundary Discipline (explicit non-goals and constraints)\n4. Audience Understanding (firsthand beneficiary insight)\n5. Assumption Rigor (cataloged and prioritized risks)\n6. Evidence Quality (documented findings with sources)\n7. Practical Feasibility (operational workflows established)\n8. Resource Readiness (time and financial boundaries acknowledged)\n9. Risk Awareness (pre-mortem failure modes surfaced)\n10. Execution Planning (milestones and actionable tasks)',
      'A high readiness score indicates structural completeness and empirical grounding. It is an indicative guide, not a guarantee that the outside world will respond favorably.'
    ],
    keyTakeaways: [
      'Readiness reflects how thoroughly you have examined and grounded your thinking.',
      'Each dimension provides explicit missing context and recommended next steps.',
      'Different project types (creative, community, business) emphasize different dimensions.'
    ],
    relatedStageIds: ['clarify', 'examine', 'validate', 'build'],
    relatedTopicIds: ['evaluating-evidence', 'creating-useful-roadmap']
  },
  {
    id: 'creating-useful-roadmap',
    title: 'Creating a Realistic, Adaptable Roadmap',
    category: 'execution',
    tagline: 'Principle 8: Turn clarity into action',
    summary:
      'How to sequence milestones, prioritize high-leverage tasks, and maintain focus on your Next Best Action.',
    content: [
      'A great roadmap is not a 200-item spreadsheet that takes three weeks to maintain. A great roadmap is an honest, sequenced path to your first real milestone.',
      'Principles of the Form Roadmap:\n• Phased Milestones: Break your initiative into 2-3 chronological chapters.\n• High-Leverage Tasks: Limit each milestone to 3-5 consequential deliverables.\n• Immediate Next Best Action: Always keep one concrete, executable task front and center.\n• Distinction of Status: Differentiate between AI-suggested tasks and user-approved commitments.'
    ],
    keyTakeaways: [
      'Identify the single task you can complete today to create real-world momentum.',
      'Do not mark tasks complete merely because an AI generated them.',
      'Sequence hard dependencies before secondary enhancements.'
    ],
    relatedStageIds: ['develop', 'build'],
    relatedTopicIds: ['when-to-revisit-stages', 'making-revisiting-decisions']
  },
  {
    id: 'when-to-revisit-stages',
    title: 'When and How to Revisit an Earlier Stage',
    category: 'governance',
    tagline: 'Principle 9: Learn from new information',
    summary:
      'Why development is iterative and how to gracefully cycle back to earlier stages when new evidence appears.',
    content: [
      'The six stages of Form are not a rigid one-way conveyor belt. Real-world learning is cyclical. When you test an assumption in Validate and discover that people do not want what you expected, you do not force the project forward—you return to Clarify or Examine.',
      'Common triggers to revisit an earlier stage:\n• A critical assumption is contradicted by real evidence in Validate -> Return to Clarify or Examine.\n• Operational resource constraints prove unworkable in Develop -> Return to Clarify to narrow scope.\n• An execution bottleneck blocks progress in Build -> Return to Develop to restructure workflows.\n• Your personal motivation or life circumstances shift -> Return to Discover to realign purpose.',
      'Revisiting a stage in Form preserves all your history, messages, and records. It is a sign of strategic agility.'
    ],
    keyTakeaways: [
      'The stages are a mental framework for clarity, not a bureaucratic waterfall.',
      'Returning to an earlier stage with fresh evidence saves time, money, and heartache.',
      'All conversation history and confirmed decisions remain intact when switching stages.'
    ],
    relatedStageIds: ['discover', 'clarify', 'examine', 'develop', 'validate', 'build'],
    relatedTopicIds: ['making-revisiting-decisions', 'evaluating-evidence']
  }
];

export function getGuideModuleById(id: string): GuideModule | undefined {
  return GUIDE_MODULES.find(m => m.id === id || m.stage === id);
}

export function getGuideReferenceTopicById(id: string): GuideReferenceTopic | undefined {
  return GUIDE_REFERENCE_TOPICS.find(t => t.id === id);
}
