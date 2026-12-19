import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Lightbulb,
  Compass,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { GuideReferenceTopic } from '../../data/guideContent.ts';
import { UserGuideProgress, markTopicCompleted } from '../../lib/guideStorage.ts';
import { Project } from '../../types/index.ts';

interface GuideTopicViewProps {
  topic: GuideReferenceTopic;
  currentProject: Project | null;
  progress: UserGuideProgress;
  onBackToOverview: () => void;
  onSelectStageModule: (stageId: string) => void;
  onSelectTopic: (topicId: string) => void;
  onReturnToStudio: () => void;
  onProgressUpdated: () => void;
}

export const GuideTopicView: React.FC<GuideTopicViewProps> = ({
  topic,
  currentProject,
  progress,
  onBackToOverview,
  onSelectStageModule,
  onSelectTopic,
  onReturnToStudio,
  onProgressUpdated
}) => {
  const isCompleted = progress.completedTopics.includes(topic.id);

  const handleToggleComplete = () => {
    markTopicCompleted(progress.userId, topic.id, !isCompleted);
    onProgressUpdated();
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Top Header & Breadcrumb */}
      <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3 text-xs">
        <button
          onClick={onBackToOverview}
          className="inline-flex items-center gap-1.5 text-[#6B6964] hover:text-[#121211] font-medium"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Guide Topics</span>
        </button>

        <button
          onClick={handleToggleComplete}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
            isCompleted
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-white text-[#6B6964] border-[#D8D8D4] hover:text-[#121211]'
          }`}
        >
          {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Circle className="h-3.5 w-3.5" />}
          <span>{isCompleted ? 'Marked as Read' : 'Mark as Read'}</span>
        </button>
      </div>

      {/* Topic Title */}
      <div className="space-y-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#8E8D88]">
          Cross-Stage Reference • {topic.category.toUpperCase()}
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-[#121211]">
          {topic.title}
        </h1>
        <div className="font-mono text-xs text-[#1D4ED8] italic">
          {topic.tagline}
        </div>
      </div>

      {/* Summary Box */}
      <div className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F6] p-5 text-xs text-[#33322E] leading-relaxed">
        <strong>Topic Summary: </strong>
        {topic.summary}
      </div>

      {/* Detailed Editorial Body */}
      <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 sm:p-8 shadow-2xs space-y-5 text-sm text-[#2B2A27] leading-relaxed">
        {topic.content.map((paragraph, idx) => (
          <div key={idx} className="whitespace-pre-line leading-relaxed">
            {paragraph}
          </div>
        ))}

        {/* Key Takeaways Callout */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-5 space-y-2.5 mt-6">
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase text-[#1D4ED8]">
            <Lightbulb className="h-4 w-4" />
            <span>Key Takeaways for Your Studio Work</span>
          </div>
          <ul className="space-y-2 text-xs text-blue-950">
            {topic.keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-[#1D4ED8] font-bold">•</span>
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Related Stages & Context Links */}
      {topic.relatedStageIds.length > 0 && (
        <div className="rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xs space-y-3">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964] block font-semibold">
            Relevant Development Stages:
          </span>
          <div className="flex flex-wrap gap-2">
            {topic.relatedStageIds.map(st => (
              <button
                key={st}
                onClick={() => onSelectStageModule(st)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D8D4] bg-[#FAF9F6] hover:bg-[#F0F0EE] px-3 py-1.5 text-xs font-semibold text-[#121211] transition-colors"
              >
                <span>Stage: {st.toUpperCase()}</span>
                <ChevronRight className="h-3 w-3 text-[#6B6964]" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Action Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-[#E6E6E3]">
        <button
          onClick={onBackToOverview}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6964] hover:text-[#121211]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Topics</span>
        </button>

        <button
          onClick={onReturnToStudio}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#121211] hover:bg-neutral-800 text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs"
        >
          <span>Return to Studio</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
