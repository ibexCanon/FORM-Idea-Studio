import React from 'react';
import { STAGES, getStageInfo } from '../lib/stages.ts';
import { DevelopmentStage } from '../types/index.ts';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { useSubscription } from '../context/SubscriptionContext.tsx';

interface StageNavProps {
  currentStage: DevelopmentStage;
  onSelectStage: (stage: DevelopmentStage) => void;
}

export const StageNav: React.FC<StageNavProps> = ({ currentStage, onSelectStage }) => {
  const { isSubscribed } = useSubscription();
  const currentStageInfo = getStageInfo(currentStage);

  return (
    <div className="w-full border-b border-[#E6E6E3] bg-white">
      {/* Horizontal Stage Progression */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center overflow-x-auto py-2.5 scrollbar-none no-scrollbar">
          {STAGES.map((s, idx) => {
            const isCurrent = s.id === currentStage;
            const isPast = s.number < currentStageInfo.number;
            const isLocked = s.id === 'examine' && !isSubscribed;

            return (
              <React.Fragment key={s.id}>
                <button
                  type="button"
                  onClick={() => onSelectStage(s.id)}
                  className={`group flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 transition-all text-left ${
                    isCurrent
                      ? 'bg-[#121211] text-white shadow-xs'
                      : isPast
                      ? 'text-[#121211] hover:bg-[#F6F6F4]'
                      : 'text-[#5C5A55] hover:text-[#121211] hover:bg-[#F6F6F4]'
                  }`}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Stage ${s.number}: ${s.name}${isLocked ? ' (subscription required)' : ''}`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-mono font-semibold transition-colors ${
                      isCurrent
                        ? 'bg-[#1D4ED8] text-white'
                        : isPast
                        ? 'bg-[#E6E6E3] text-[#121211]'
                        : 'border border-[#D8D8D4] text-[#5C5A55]'
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="h-3 w-3" aria-hidden="true" />
                    ) : isPast ? (
                      <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                    ) : (
                      s.number
                    )}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold tracking-tight">{s.name}</span>
                  </div>
                </button>

                {idx < STAGES.length - 1 && (
                  <div className="mx-1.5 flex shrink-0 items-center text-[#A9A8A4]" aria-hidden="true">
                    <ArrowRight className="h-3 w-3" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Stage Context Banner */}
      <div className="bg-[#FAF9F6] border-t border-[#EAEAE7] px-4 py-2 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
              Stage {currentStageInfo.number}: {currentStageInfo.name}
            </span>
            <span className="text-[#6B6964]" aria-hidden="true">•</span>
            <span className="text-[#5C5A55] italic">{currentStageInfo.tagline}</span>
          </div>
          <div className="text-[11px] text-[#5C5A55] max-w-xl truncate">
            <strong className="text-[#121211] font-medium">Objective:</strong> {currentStageInfo.objective}
          </div>
        </div>
      </div>
    </div>
  );
};
