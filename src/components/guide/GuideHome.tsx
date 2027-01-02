import React, { useState } from 'react';
import {
  Compass,
  ArrowRight,
  Search,
  CheckCircle2,
  Circle,
  Sparkles,
  BookOpen,
  HelpCircle,
  ShieldCheck,
  BarChart3,
  RotateCcw,
  Layers,
  ChevronRight,
  X
} from 'lucide-react';
import { GUIDE_MODULES, GUIDE_REFERENCE_TOPICS, GuideModule, GuideReferenceTopic } from '../../data/guideContent.ts';
import { GuideSearchResult, searchGuide, UserGuideProgress, calculateGuideProgressSummary } from '../../lib/guideStorage.ts';
import { Project } from '../../types/index.ts';

interface GuideHomeProps {
  currentProject: Project | null;
  progress: UserGuideProgress;
  onSelectModule: (moduleId: string) => void;
  onSelectTopic: (topicId: string) => void;
  onStartWithIdea: () => void;
  onReturnToStudio: () => void;
}

export const GuideHome: React.FC<GuideHomeProps> = ({
  currentProject,
  progress,
  onSelectModule,
  onSelectTopic,
  onStartWithIdea,
  onReturnToStudio
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const searchResults: GuideSearchResult[] = searchQuery ? searchGuide(searchQuery) : [];
  const progressSummary = calculateGuideProgressSummary(progress);

  return (
    <div className="space-y-12">
      {/* Editorial Guide Header */}
      <div className="border-b border-[#E6E6E3] pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
                STUDIO METHODOLOGY & LEARNING
              </span>
              <span className="text-[#8E8D88]">•</span>
              <span className="font-mono text-[10px] text-[#1D4ED8] font-semibold">
                Interactive Edition
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#121211] mt-1">
              The Form Guide
            </h1>
          </div>

          {/* Progress Indicator */}
          <div className="flex items-center gap-3 bg-white border border-[#E6E6E3] rounded-lg px-3.5 py-2 text-xs shadow-2xs">
            <div className="text-right">
              <div className="font-mono text-[10px] uppercase text-[#6B6964]">Guide Progress</div>
              <div className="font-mono font-bold text-[#121211]">
                {progressSummary.percentage}% Completed
              </div>
            </div>
            <div className="w-12 h-2 rounded-full bg-[#E6E6E3] overflow-hidden">
              <div
                className="h-full bg-[#1D4ED8] transition-all duration-300"
                style={{ width: `${progressSummary.percentage}%` }}
              />
            </div>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#4A4844] max-w-2xl leading-relaxed">
          Every meaningful outcome begins somewhere. Learn how to explore an idea, examine what matters, develop what could work, and turn your thinking into action.
        </p>

        {/* Live Search Bar */}
        <div className="mt-6 max-w-xl relative">
          <div className="relative flex items-center">
            <label htmlFor="guide-search-input" className="sr-only">
              Search the Form Guide
            </label>
            <Search className="absolute left-3.5 h-4 w-4 text-[#5C5A55]" aria-hidden="true" />
            <input
              id="guide-search-input"
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search concepts, stages, pitfalls, or exercises (e.g. assumptions, scope, roadmap)..."
              className="w-full rounded-xl border border-[#D8D8D4] bg-white py-2.5 pl-10 pr-9 text-xs text-[#121211] placeholder:text-[#6B6964] focus:border-[#121211] focus:ring-1 focus:ring-[#121211] shadow-2xs transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear guide search"
                className="absolute right-3 text-[#5C5A55] hover:text-[#121211] rounded"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Search Dropdown Results */}
          {searchQuery && (
            <div className="absolute left-0 right-0 mt-2 z-30 rounded-xl border border-[#E6E6E3] bg-white p-2 shadow-xl animate-in fade-in zoom-in-95 duration-100 max-h-80 overflow-y-auto">
              <div className="px-2 py-1 text-[10px] font-mono uppercase text-[#6B6964] border-b border-[#F0F0EE]">
                {searchResults.length} matching topics found
              </div>
              {searchResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#6B6964]">
                  No guide topics matched "{searchQuery}". Try "assumptions", "evidence", "scope", or "milestones".
                </div>
              ) : (
                searchResults.map(res => (
                  <button
                    key={`${res.type}-${res.id}`}
                    onClick={() => {
                      if (res.type === 'module') {
                        onSelectModule(res.id);
                      } else {
                        onSelectTopic(res.id);
                      }
                      setSearchQuery('');
                    }}
                    className="flex w-full items-start justify-between rounded-lg p-2.5 text-left text-xs hover:bg-[#FAF9F6] transition-colors"
                  >
                    <div>
                      <div className="font-semibold text-[#121211]">{res.title}</div>
                      <div className="text-[11px] text-[#6B6964] mt-0.5 line-clamp-1">{res.snippet}</div>
                    </div>
                    <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-neutral-100 text-[#6B6964] shrink-0 ml-2">
                      {res.category}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3 Clear Starting Points */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Starting Point 1 */}
        <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs flex flex-col justify-between hover:border-[#D8D8D4] transition-all">
          <div className="space-y-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8]">
              ENTRY POINT 01
            </span>
            <h3 className="text-base font-bold text-[#121211]">Start with an idea</h3>
            <p className="text-xs text-[#6B6964] leading-relaxed">
              For people who are new to Form or have an unstructured thought that has not yet been defined or examined.
            </p>
          </div>
          <button
            onClick={() => onSelectModule('discover')}
            className="mt-6 inline-flex items-center justify-between rounded-lg bg-[#121211] hover:bg-neutral-800 text-white px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <span>Begin the journey</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Starting Point 2 */}
        <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs flex flex-col justify-between hover:border-[#D8D8D4] transition-all">
          <div className="space-y-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#121211]">
              ENTRY POINT 02
            </span>
            <h3 className="text-base font-bold text-[#121211]">Explore the six stages</h3>
            <p className="text-xs text-[#6B6964] leading-relaxed">
              Understand the six-stage methodology from initial intuition through critical stress-testing to execution.
            </p>
          </div>
          <a
            href="#stages-overview"
            className="mt-6 inline-flex items-center justify-between rounded-lg border border-[#D8D8D4] bg-[#FAF9F6] hover:bg-[#F0F0EE] text-[#121211] px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <span>Explore the methodology</span>
            <ChevronRight className="h-3.5 w-3.5 text-[#6B6964]" />
          </a>
        </div>

        {/* Starting Point 3 */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-6 shadow-2xs flex flex-col justify-between hover:border-blue-300 transition-all">
          <div className="space-y-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8]">
              ENTRY POINT 03
            </span>
            <h3 className="text-base font-bold text-blue-950">Find guidance for where I am</h3>
            <p className="text-xs text-blue-900/80 leading-relaxed">
              {currentProject ? (
                <>
                  You have an active project: <strong className="font-semibold">{currentProject.title}</strong> currently in <strong className="uppercase font-mono">{currentProject.currentStage}</strong>.
                </>
              ) : (
                'Have a specific bottleneck or project in mind? Jump straight to guidance tailored to your current hurdle.'
              )}
            </p>
          </div>
          <button
            onClick={() => {
              if (currentProject) {
                onSelectModule(currentProject.currentStage);
              } else {
                onSelectModule('clarify');
              }
            }}
            className="mt-6 inline-flex items-center justify-between rounded-lg bg-[#1D4ED8] hover:bg-blue-700 text-white px-3.5 py-2 text-xs font-semibold transition-colors shadow-xs"
          >
            <span>{currentProject ? `Guidance for ${currentProject.currentStage}` : 'Find my next step'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* The Six Stages Interactive Curriculum Grid */}
      <section id="stages-overview" className="space-y-4 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#E6E6E3] pb-3">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
              DEVELOPMENT CURRICULUM
            </span>
            <h2 className="text-xl font-bold tracking-tight text-[#121211] mt-0.5">
              The Six Stages of Idea Development
            </h2>
          </div>
          <span className="text-xs text-[#6B6964]">
            Click any stage to open its detailed walkthrough, worked example, and interactive exercise.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GUIDE_MODULES.map(m => {
            const isCompleted = progress.completedTopics.includes(m.id);
            const isCurrentProjectStage = currentProject?.currentStage === m.stage;

            return (
              <button
                type="button"
                key={m.id}
                onClick={() => onSelectModule(m.id)}
                className={`group text-left cursor-pointer rounded-xl border p-5 shadow-2xs transition-all flex flex-col justify-between ${
                  isCurrentProjectStage
                    ? 'border-[#1D4ED8] bg-white ring-1 ring-[#1D4ED8]'
                    : 'border-[#E6E6E3] bg-white hover:border-[#D8D8D4] hover:shadow-xs'
                }`}
              >
                <div className="space-y-2 w-full">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-[#121211] text-white px-2 py-0.5 font-mono text-[9px] font-bold uppercase">
                      Stage {m.number}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isCurrentProjectStage && (
                        <span className="font-mono text-[9px] font-bold uppercase text-[#1D4ED8] bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded">
                          Active Project Stage
                        </span>
                      )}
                      {isCompleted && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-label="Completed" />
                      )}
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-[#121211] group-hover:text-[#1D4ED8] transition-colors">
                    {m.title}
                  </h3>
                  <div className="font-mono text-[10px] text-[#5C5A55] italic">
                    &ldquo;{m.tagline}&rdquo;
                  </div>
                  <p className="text-xs text-[#4A4844] line-clamp-3 leading-relaxed">
                    {m.purpose}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#F0F0EE] flex w-full items-center justify-between text-xs font-semibold text-[#121211]">
                  <span className="text-[11px] text-[#5C5A55] font-normal">
                    {m.interactiveExercise.checklist.length} checklist points
                  </span>
                  <div className="flex items-center gap-1 text-[#1D4ED8] group-hover:translate-x-0.5 transition-transform">
                    <span>Explore Stage {m.number}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cross-Stage Reference Topics */}
      <section className="space-y-4 pt-4 border-t border-[#E6E6E3]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#E6E6E3] pb-3">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
              CROSS-STAGE REFERENCE
            </span>
            <h2 className="text-xl font-bold tracking-tight text-[#121211] mt-0.5">
              Foundational Topics & Principles
            </h2>
          </div>
          <span className="text-xs text-[#6B6964]">
            Key distinctions and practices for thinking clearly throughout the studio.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GUIDE_REFERENCE_TOPICS.map(topic => {
            const isCompleted = progress.completedTopics.includes(topic.id);

            return (
              <button
                type="button"
                key={topic.id}
                onClick={() => onSelectTopic(topic.id)}
                className="group text-left cursor-pointer rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xs hover:border-[#D8D8D4] hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div className="space-y-1.5 w-full">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-[#5C5A55]">
                      {topic.category.toUpperCase()}
                    </span>
                    {isCompleted && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-label="Read" />
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-[#121211] group-hover:text-[#1D4ED8] transition-colors">
                    {topic.title}
                  </h3>
                  <p className="text-xs text-[#5C5A55] leading-relaxed line-clamp-2">
                    {topic.summary}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-[#F0F0EE] flex w-full items-center justify-between text-xs text-[#1D4ED8]">
                  <span className="font-mono text-[10px] text-[#5C5A55]">
                    {topic.keyTakeaways.length} Key Takeaways
                  </span>
                  <div className="flex items-center gap-1 font-semibold group-hover:translate-x-0.5 transition-transform">
                    <span>Read Topic</span>
                    <ChevronRight className="h-3 w-3" aria-hidden="true" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Return to Studio Persistent Footer Action */}
      <div className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F6] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-[#121211]">Ready to apply this to your thinking?</h4>
          <p className="text-xs text-[#6B6964] mt-0.5">
            Return to the Studio to continue your dialogue, confirm decisions, or test assumptions.
          </p>
        </div>
        <button
          onClick={onReturnToStudio}
          className="inline-flex items-center gap-2 rounded-lg bg-[#121211] hover:bg-neutral-800 text-white px-4 py-2 text-xs font-semibold transition-colors shrink-0"
        >
          <span>Return to Studio</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
