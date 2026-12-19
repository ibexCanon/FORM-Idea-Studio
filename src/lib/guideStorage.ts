import { GUIDE_MODULES, GUIDE_REFERENCE_TOPICS, GuideModule, GuideReferenceTopic } from '../data/guideContent.ts';

export interface GuideSearchResult {
  id: string;
  type: 'module' | 'topic';
  title: string;
  subtitle: string;
  category: string;
  snippet: string;
  stageNumber?: number;
}

export interface UserGuideProgress {
  userId: string;
  completedTopics: string[];
  checklists: Record<string, boolean>;
  exerciseNotes: Record<string, string>;
  lastVisitedTopic?: string;
  updatedAt: string;
}

const STORAGE_PREFIX = 'form_guide_data_';

export function getLocalGuideProgress(userId?: string): UserGuideProgress {
  const key = `${STORAGE_PREFIX}${userId || 'guest'}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Failed to parse guide progress from storage:', err);
  }

  return {
    userId: userId || 'guest',
    completedTopics: [],
    checklists: {},
    exerciseNotes: {},
    updatedAt: new Date().toISOString()
  };
}

export function saveLocalGuideProgress(progress: UserGuideProgress): void {
  const key = `${STORAGE_PREFIX}${progress.userId || 'guest'}`;
  try {
    localStorage.setItem(key, JSON.stringify({
      ...progress,
      updatedAt: new Date().toISOString()
    }));
  } catch (err) {
    console.warn('Failed to persist guide progress to storage:', err);
  }
}

export function toggleLocalChecklistItem(
  userId: string | undefined,
  itemId: string
): boolean {
  const current = getLocalGuideProgress(userId);
  const nextVal = !current.checklists[itemId];
  current.checklists[itemId] = nextVal;
  saveLocalGuideProgress(current);
  return nextVal;
}

export function saveLocalExerciseNote(
  userId: string | undefined,
  exerciseId: string,
  content: string
): void {
  const current = getLocalGuideProgress(userId);
  current.exerciseNotes[exerciseId] = content;
  saveLocalGuideProgress(current);
}

export function markTopicCompleted(
  userId: string | undefined,
  topicId: string,
  completed: boolean = true
): void {
  const current = getLocalGuideProgress(userId);
  const set = new Set(current.completedTopics);
  if (completed) {
    set.add(topicId);
  } else {
    set.delete(topicId);
  }
  current.completedTopics = Array.from(set);
  current.lastVisitedTopic = topicId;
  saveLocalGuideProgress(current);
}

export function resetLocalGuideProgress(userId?: string): void {
  const key = `${STORAGE_PREFIX}${userId || 'guest'}`;
  try {
    localStorage.removeItem(key);
  } catch {
    // noop
  }
}

export function calculateGuideProgressSummary(progress: UserGuideProgress) {
  let totalChecklistItems = 0;
  GUIDE_MODULES.forEach(m => {
    totalChecklistItems += m.interactiveExercise.checklist.length;
  });

  const completedChecklistCount = Object.values(progress.checklists).filter(Boolean).length;
  const totalTopics = GUIDE_MODULES.length + GUIDE_REFERENCE_TOPICS.length;
  const completedTopicsCount = progress.completedTopics.length;

  const percentage = Math.round(
    ((completedChecklistCount + completedTopicsCount) / (totalChecklistItems + totalTopics)) * 100
  );

  return {
    totalChecklistItems,
    completedChecklistCount,
    totalTopics,
    completedTopicsCount,
    percentage: Math.min(100, Math.max(0, percentage))
  };
}

export function searchGuide(query: string): GuideSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: GuideSearchResult[] = [];

  // Search through 6 Stage Modules
  GUIDE_MODULES.forEach(m => {
    let matchScore = 0;
    let snippet = '';

    if (m.title.toLowerCase().includes(q)) matchScore += 10;
    if (m.subtitle.toLowerCase().includes(q)) matchScore += 7;
    if (m.purpose.toLowerCase().includes(q)) {
      matchScore += 5;
      const idx = m.purpose.toLowerCase().indexOf(q);
      const start = Math.max(0, idx - 40);
      const end = Math.min(m.purpose.length, idx + q.length + 80);
      snippet = `...${m.purpose.slice(start, end)}...`;
    }

    if (!snippet) {
      for (const pit of m.commonPitfalls) {
        if (pit.pitfall.toLowerCase().includes(q) || pit.whyItMatters.toLowerCase().includes(q)) {
          matchScore += 4;
          snippet = `Pitfall: ${pit.pitfall}`;
          break;
        }
      }
    }

    if (!snippet) {
      for (const qst of m.questionsToConsider) {
        if (qst.toLowerCase().includes(q)) {
          matchScore += 4;
          snippet = `Question: ${qst}`;
          break;
        }
      }
    }

    if (!snippet) {
      if (m.interactiveExercise.title.toLowerCase().includes(q)) {
        matchScore += 3;
        snippet = `Exercise: ${m.interactiveExercise.title}`;
      }
    }

    if (matchScore > 0) {
      results.push({
        id: m.id,
        type: 'module',
        title: `Stage ${m.number}: ${m.title}`,
        subtitle: m.subtitle,
        category: 'Development Methodology',
        snippet: snippet || m.purpose.slice(0, 110) + '...',
        stageNumber: m.number
      });
    }
  });

  // Search through Reference Topics
  GUIDE_REFERENCE_TOPICS.forEach(t => {
    let matchScore = 0;
    let snippet = '';

    if (t.title.toLowerCase().includes(q)) matchScore += 10;
    if (t.tagline.toLowerCase().includes(q)) matchScore += 6;
    if (t.summary.toLowerCase().includes(q)) {
      matchScore += 5;
      snippet = t.summary;
    }

    if (!snippet) {
      for (const line of t.content) {
        if (line.toLowerCase().includes(q)) {
          matchScore += 3;
          const idx = line.toLowerCase().indexOf(q);
          const start = Math.max(0, idx - 40);
          const end = Math.min(line.length, idx + q.length + 80);
          snippet = `...${line.slice(start, end)}...`;
          break;
        }
      }
    }

    if (!snippet) {
      for (const take of t.keyTakeaways) {
        if (take.toLowerCase().includes(q)) {
          matchScore += 3;
          snippet = `Takeaway: ${take}`;
          break;
        }
      }
    }

    if (matchScore > 0) {
      results.push({
        id: t.id,
        type: 'topic',
        title: t.title,
        subtitle: t.tagline,
        category: `Cross-Stage Reference (${t.category})`,
        snippet: snippet || t.summary.slice(0, 110) + '...'
      });
    }
  });

  return results;
}
