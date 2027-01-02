import React from 'react';
import {
  Compass,
  ArrowRight,
  HelpCircle,
  ShieldCheck,
  Plus,
  Layers,
  Sparkles,
  BarChart3,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useProject } from '../context/ProjectContext.tsx';
import { getStageInfo } from '../lib/stages.ts';

interface StudioHomeProps {
  onOpenWorkspace: () => void;
  onOpenNewProject: () => void;
  onNavigateTab: (tab: 'conversation' | 'decisions' | 'assumptions' | 'readiness' | 'roadmap' | 'overview') => void;
}

export const StudioHome: React.FC<StudioHomeProps> = ({
  onOpenWorkspace,
  onOpenNewProject,
  onNavigateTab
}) => {
  const { user, loginDemo } = useAuth();
  const { currentProject, decisions, readiness, assumptions } = useProject();

  if (!currentProject) {
    return (
      <div className="mx-auto max-w-4xl py-20 px-4 text-center">
        <div className="w-12 h-12 mx-auto rounded-full border border-[#121211] flex items-center justify-center">
          <Compass className="h-6 w-6 text-[#121211]" />
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#121211]">
          Welcome to Form Studio, {user?.name || 'Fellow Builder'}
        </h2>
        <p className="mt-2 text-sm text-[#6B6964] max-w-md mx-auto">
          You do not have any active project initiatives yet. Begin with an early thought or aspiration.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onOpenNewProject}
            className="inline-flex items-center gap-2 rounded-full bg-[#121211] hover:bg-neutral-800 text-white px-6 py-3 text-xs font-semibold shadow-sm transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Start with an idea</span>
          </button>
          {!user && (
            <button
              onClick={async () => {
                await loginDemo();
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#D8D8D4] bg-white hover:bg-[#F6F6F4] text-[#121211] px-5 py-3 text-xs font-medium shadow-2xs transition-all"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>Explore Demo Project (Alex Chen)</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const stageInfo = getStageInfo(currentProject.currentStage);
  const confirmedDecisions = decisions.filter(d => d.status === 'confirmed');

  return (
    <div className="mx-auto max-w-5xl py-10 px-4 sm:px-6 space-y-10">
      {/* Personalized Editorial Welcome */}
      <div className="space-y-2 border-b border-[#E6E6E3] pb-8">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
            STUDIO WORKSPACE
          </span>
          <span className="text-[#6B6964]" aria-hidden="true">•</span>
          <span className="font-mono text-[10px] text-[#5C5A55]">
            {user ? `Logged in as ${user.name}` : 'Studio Session'}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#121211]">
          Give your ideas the shape they need.
        </h1>
        <p className="text-sm text-[#6B6964] max-w-2xl leading-relaxed">
          An intelligent studio for examining what matters, refining what could work, and developing your ideas into something real.
        </p>
      </div>

      {/* Current Project Spotlight */}
      <div className="rounded-2xl border border-[#E6E6E3] bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#F0F0EE] pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#121211] text-white px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider">
                Stage {stageInfo.number}: {stageInfo.name}
              </span>
              <span className="text-xs text-[#6B6964]" aria-hidden="true">•</span>
              <span className="text-xs text-[#5C5A55] italic">{stageInfo.tagline}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[#121211]">
              {currentProject.title}
            </h2>
            <p className="text-sm text-[#33322E] max-w-3xl leading-relaxed">
              {currentProject.currentConcept || currentProject.description}
            </p>
          </div>

          <button
            onClick={onOpenWorkspace}
            className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] hover:bg-blue-700 text-white px-5 py-2.5 text-xs font-semibold shadow-sm transition-all shrink-0 self-start sm:self-auto"
          >
            <span>Continue in Workspace</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Core Inquiry & Action Dual Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Critical Open Question */}
          <div className="rounded-xl border border-amber-200/90 bg-amber-50/60 p-5 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-mono text-[10px] font-bold uppercase tracking-wide">
              <HelpCircle className="h-4 w-4 text-amber-600" />
              <span>Most Consequential Open Question</span>
            </div>
            <p className="text-sm font-semibold text-amber-950 leading-relaxed">
              {currentProject.unresolvedQuestion || 'What is the primary motivation driving this idea?'}
            </p>
            <p className="text-xs text-amber-900/80">
              Examining this question prevents hidden assumptions from skewing your architecture.
            </p>
          </div>

          {/* Next Recommended Action */}
          <div className="rounded-xl border border-blue-200/90 bg-blue-50/50 p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#1D4ED8] font-mono text-[10px] font-bold uppercase tracking-wide">
              <ArrowRight className="h-4 w-4" />
              <span>Next Recommended Action</span>
            </div>
            <p className="text-sm font-semibold text-blue-950 leading-relaxed">
              {currentProject.nextRecommendedAction || 'Articulate core constraints and boundaries.'}
            </p>
            <p className="text-xs text-blue-900/80">
              Completing this action provides the foundation needed to advance toward execution.
            </p>
          </div>
        </div>

        {/* Quick Diagnostic Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#F0F0EE]">
          <button
            type="button"
            onClick={() => onNavigateTab('decisions')}
            className="group text-left cursor-pointer rounded-lg bg-[#FAF9F6] p-4 border border-[#E6E6E3] hover:border-[#D8D8D4] transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#5C5A55]">
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                Confirmed Decisions
              </span>
              <span className="font-mono font-bold text-[#121211]">{confirmedDecisions.length}</span>
            </div>
            <p className="mt-2 text-[11px] text-[#5C5A55] line-clamp-1">
              {confirmedDecisions[0]?.statement || 'Explore decisions in dialogue'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('assumptions')}
            className="group text-left cursor-pointer rounded-lg bg-[#FAF9F6] p-4 border border-[#E6E6E3] hover:border-[#D8D8D4] transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#5C5A55]">
              <span className="flex items-center gap-1.5 font-medium">
                <BarChart3 className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                Active Assumptions
              </span>
              <span className="font-mono font-bold text-[#121211]">{assumptions.length}</span>
            </div>
            <p className="mt-2 text-[11px] text-[#5C5A55] line-clamp-1">
              {assumptions[0]?.statement || 'None logged yet'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('readiness')}
            className="group text-left cursor-pointer rounded-lg bg-[#FAF9F6] p-4 border border-[#E6E6E3] hover:border-[#D8D8D4] transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#5C5A55]">
              <span className="flex items-center gap-1.5 font-medium">
                <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                Readiness Score
              </span>
              <span className="font-mono font-bold text-[#1D4ED8]">
                {readiness ? `${readiness.overallScore}/100` : '--'}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-[#5C5A55] line-clamp-1">
              {readiness?.summaryRationale || 'Calculated from 10 dimensions'}
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};
