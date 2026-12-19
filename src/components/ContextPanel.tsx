import React from 'react';
import {
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  Layers,
  ChevronRight,
  Edit2
} from 'lucide-react';
import { Project, Decision, Assumption, ProjectReadiness } from '../types/index.ts';
import { getStageInfo } from '../lib/stages.ts';

interface ContextPanelProps {
  project: Project;
  decisions: Decision[];
  assumptions: Assumption[];
  readiness: ProjectReadiness | null;
  onNavigateTab: (tab: 'conversation' | 'decisions' | 'assumptions' | 'readiness' | 'roadmap' | 'overview') => void;
  onEditConcept?: () => void;
}

export const ContextPanel: React.FC<ContextPanelProps> = ({
  project,
  decisions,
  assumptions,
  readiness,
  onNavigateTab,
  onEditConcept
}) => {
  const stageInfo = getStageInfo(project.currentStage);
  const confirmedDecisions = decisions.filter(d => d.status === 'confirmed');
  const criticalAssumptions = assumptions.filter(a => a.importance === 'critical' || a.importance === 'high');

  return (
    <aside className="w-full space-y-4 rounded-xl border border-[#E6E6E3] bg-white p-4 shadow-2xs">
      {/* Header / Project Identity */}
      <div className="border-b border-[#E6E6E3] pb-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
            Project Context
          </span>
          <span className="rounded bg-[#121211] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
            Stage {stageInfo.number}/6
          </span>
        </div>
        <h3 className="mt-1 text-sm font-bold tracking-tight text-[#121211]">{project.title}</h3>
        <p className="mt-1 text-xs text-[#6B6964] line-clamp-2">
          {project.currentConcept || project.description || 'Concept under active discovery...'}
        </p>
        {onEditConcept && (
          <button
            onClick={onEditConcept}
            className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#1D4ED8] hover:underline"
          >
            <Edit2 className="h-3 w-3" />
            <span>Refine concept definition</span>
          </button>
        )}
      </div>

      {/* Primary Unresolved Question */}
      <div className="rounded-lg border border-amber-200/80 bg-amber-50/60 p-3">
        <div className="flex items-center gap-1.5 text-amber-900">
          <HelpCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-wide">
            Critical Open Question
          </span>
        </div>
        <p className="mt-1.5 text-xs font-medium text-amber-950 leading-relaxed">
          {project.unresolvedQuestion || 'What is the primary motivation driving this initiative?'}
        </p>
      </div>

      {/* Next Recommended Action */}
      <div className="rounded-lg border border-blue-200/80 bg-blue-50/50 p-3">
        <div className="flex items-center gap-1.5 text-[#1D4ED8]">
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-wide">
            Next Recommended Action
          </span>
        </div>
        <p className="mt-1.5 text-xs text-blue-950 leading-relaxed">
          {project.nextRecommendedAction || 'Clarify scope boundaries and core beneficiaries.'}
        </p>
      </div>

      {/* Confirmed Decisions Summary */}
      <div className="rounded-lg border border-[#E6E6E3] bg-[#FAF9F6] p-3">
        <div className="flex items-center justify-between text-[#121211]">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" />
            <span className="text-xs font-semibold">Confirmed Decisions</span>
          </div>
          <span className="font-mono text-xs font-bold text-[#121211]">
            {confirmedDecisions.length}
          </span>
        </div>
        {confirmedDecisions.length > 0 ? (
          <div className="mt-2 space-y-1.5">
            {confirmedDecisions.slice(0, 2).map(d => (
              <div key={d.id} className="rounded bg-white p-2 border border-[#E6E6E3] text-[11px]">
                <div className="font-medium text-[#121211] line-clamp-1">{d.statement}</div>
                <div className="text-[10px] text-[#6B6964] line-clamp-1 mt-0.5">{d.rationale}</div>
              </div>
            ))}
            <button
              onClick={() => onNavigateTab('decisions')}
              className="mt-1 flex w-full items-center justify-between text-[11px] font-medium text-[#1D4ED8] hover:underline"
            >
              <span>View all decisions ({decisions.length})</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <p className="mt-1.5 text-[11px] text-[#6B6964] italic">
            No decisions confirmed yet. Explore options in the conversation.
          </p>
        )}
      </div>

      {/* Assumptions & Risk Monitor */}
      <div className="rounded-lg border border-[#E6E6E3] bg-[#FAF9F6] p-3">
        <div className="flex items-center justify-between text-[#121211]">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
            <span className="text-xs font-semibold">High-Risk Assumptions</span>
          </div>
          <span className="font-mono text-xs font-bold text-[#121211]">
            {criticalAssumptions.length}
          </span>
        </div>
        {criticalAssumptions.length > 0 ? (
          <div className="mt-2 space-y-1.5">
            {criticalAssumptions.slice(0, 2).map(a => (
              <div key={a.id} className="rounded bg-white p-2 border border-[#E6E6E3] text-[11px]">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase mb-0.5">
                  <span className={a.status === 'supported' ? 'text-emerald-700' : 'text-amber-700'}>
                    {a.status}
                  </span>
                  <span className="text-red-700 font-bold">{a.importance}</span>
                </div>
                <div className="text-[#121211] font-medium line-clamp-2">{a.statement}</div>
              </div>
            ))}
            <button
              onClick={() => onNavigateTab('assumptions')}
              className="mt-1 flex w-full items-center justify-between text-[11px] font-medium text-[#1D4ED8] hover:underline"
            >
              <span>View Assumptions & Evidence</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <p className="mt-1.5 text-[11px] text-[#6B6964] italic">
            No critical assumptions logged yet.
          </p>
        )}
      </div>

      {/* Studio Readiness Score Meter */}
      {readiness && (
        <div className="rounded-lg border border-[#E6E6E3] bg-white p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <BarChart3 className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span className="text-xs font-semibold text-[#121211]">Readiness Score</span>
            </div>
            <span className="font-mono text-sm font-bold text-[#1D4ED8]">
              {readiness.overallScore}<span className="text-[10px] text-[#6B6964]">/100</span>
            </span>
          </div>

          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6E6E3]">
            <div
              className={`h-full transition-all duration-500 ${
                readiness.overallScore >= 75
                  ? 'bg-emerald-600'
                  : readiness.overallScore >= 50
                  ? 'bg-blue-600'
                  : 'bg-amber-600'
              }`}
              style={{ width: `${readiness.overallScore}%` }}
            />
          </div>

          <p className="mt-2 text-[10px] text-[#6B6964] line-clamp-2">
            {readiness.summaryRationale}
          </p>

          <button
            onClick={() => onNavigateTab('readiness')}
            className="mt-2 flex w-full items-center justify-between text-[11px] font-medium text-[#1D4ED8] hover:underline"
          >
            <span>Readiness Dimensions</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </aside>
  );
};
