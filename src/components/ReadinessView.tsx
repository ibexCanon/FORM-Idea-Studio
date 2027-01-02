import React from 'react';
import {
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  RefreshCw,
  Info
} from 'lucide-react';
import { useProject } from '../context/ProjectContext.tsx';

export const ReadinessView: React.FC = () => {
  const { readiness, refreshReadiness } = useProject();

  if (!readiness) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-center">
        <RefreshCw className="h-6 w-6 animate-spin text-[#6B6964]" />
        <p className="mt-2 text-xs text-[#6B6964]">Evaluating readiness dimensions...</p>
      </div>
    );
  }

  const statusBadge = (status: string) => {
    switch (status) {
      case 'strong':
        return (
          <span className="rounded bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
            Strong
          </span>
        );
      case 'developing':
        return (
          <span className="rounded bg-blue-100 text-blue-800 border border-blue-200 px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
            Developing
          </span>
        );
      case 'early':
      default:
        return (
          <span className="rounded bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
            Early Stage
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Hero Score */}
      <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E6E3] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
                Diagnostic Evaluation
              </span>
              <span className="text-[#6B6964]" aria-hidden="true">•</span>
              <span className="font-mono text-[10px] text-[#5C5A55]">
                {new Date(readiness.calculatedAt).toLocaleDateString()}
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-[#121211] mt-0.5">
              Project Readiness Assessment
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-3xl font-extrabold text-[#1D4ED8]">
                {readiness.overallScore}
              </span>
              <span className="font-mono text-sm text-[#6B6964]">/100</span>
            </div>
            <button
              onClick={() => refreshReadiness()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-[#FAF9F6] hover:bg-[#F0F0EE] px-2.5 py-1.5 text-xs font-medium text-[#121211] transition-colors"
              title="Recalculate based on recent decisions and evidence"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Qualitative Rationale */}
        <p className="mt-4 text-sm text-[#33322E] leading-relaxed">
          {readiness.summaryRationale}
        </p>

        {/* Disclaimer Note */}
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-[#FAF9F6] p-3 text-[11px] text-[#6B6964] border border-[#E6E6E3]">
          <Info className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
          <p>
            <strong>Methodology Note:</strong> This assessment evaluates structural completeness, assumption rigor, and empirical grounding. It is an indicative decision support tool, not an objective guarantee of commercial or external success.
          </p>
        </div>
      </div>

      {/* 10 Dimensions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {readiness.dimensions.map(dim => (
          <div
            key={dim.key}
            className="rounded-xl border border-[#E6E6E3] bg-white p-4 shadow-2xs space-y-2.5 hover:border-[#D8D8D4] transition-all"
          >
            {/* Header & Score Bar */}
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#121211]">{dim.name}</h3>
                <div className="mt-0.5">{statusBadge(dim.status)}</div>
              </div>

              <div className="text-right">
                <span className="font-mono text-sm font-bold text-[#121211]">{dim.score}%</span>
                <div className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-[#E6E6E3]">
                  <div
                    className={`h-full ${
                      dim.score >= 75
                        ? 'bg-emerald-600'
                        : dim.score >= 50
                        ? 'bg-blue-600'
                        : 'bg-amber-600'
                    }`}
                    style={{ width: `${dim.score}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Rationale */}
            <p className="text-xs text-[#33322E] leading-relaxed">
              {dim.rationale}
            </p>

            {/* Missing Info & Recommendation */}
            <div className="space-y-1.5 pt-2 border-t border-[#F0F0EE] text-[11px]">
              {dim.missingInfo !== 'None' && (
                <div className="text-amber-900 bg-amber-50/70 rounded p-1.5 border border-amber-200/60">
                  <strong className="font-semibold">Missing Context: </strong>
                  {dim.missingInfo}
                </div>
              )}
              <div className="text-blue-950 bg-blue-50/60 rounded p-1.5 border border-blue-200/60 flex items-start gap-1.5">
                <ArrowRight className="h-3 w-3 shrink-0 text-[#1D4ED8] mt-0.5" />
                <span>
                  <strong>Next Action: </strong>
                  {dim.recommendedNextStep}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
