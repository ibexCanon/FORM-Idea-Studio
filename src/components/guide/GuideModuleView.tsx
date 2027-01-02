import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
  FileCheck2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Save
} from 'lucide-react';
import { GuideModule } from '../../data/guideContent.ts';
import { UserGuideProgress, toggleLocalChecklistItem, saveLocalExerciseNote, markTopicCompleted } from '../../lib/guideStorage.ts';
import { Project } from '../../types/index.ts';

interface GuideModuleViewProps {
  module: GuideModule;
  currentProject: Project | null;
  progress: UserGuideProgress;
  onSelectModule: (moduleId: string) => void;
  onSelectTopic: (topicId: string) => void;
  onBackToOverview: () => void;
  onContinueInStudio: (targetStage: string) => void;
  onProgressUpdated: () => void;
}

export const GuideModuleView: React.FC<GuideModuleViewProps> = ({
  module,
  currentProject,
  progress,
  onSelectModule,
  onSelectTopic,
  onBackToOverview,
  onContinueInStudio,
  onProgressUpdated
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'example' | 'exercise' | 'pitfalls'>('overview');
  const [exerciseText, setExerciseText] = useState(progress.exerciseNotes[module.interactiveExercise.id] || '');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [expandedPitfall, setExpandedPitfall] = useState<number | null>(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    setExerciseText(progress.exerciseNotes[module.interactiveExercise.id] || '');
    setActiveTab('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [module.id]);

  const isCompleted = progress.completedTopics.includes(module.id);

  const handleToggleComplete = () => {
    markTopicCompleted(progress.userId, module.id, !isCompleted);
    onProgressUpdated();
  };

  const handleToggleChecklist = (checkId: string) => {
    toggleLocalChecklistItem(progress.userId, checkId);
    onProgressUpdated();
  };

  const handleSaveExercise = () => {
    saveLocalExerciseNote(progress.userId, module.interactiveExercise.id, exerciseText);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
    onProgressUpdated();
  };

  const handleCopyExercise = () => {
    navigator.clipboard.writeText(exerciseText);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Navigation Breadcrumb Bar */}
      <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3 text-xs">
        <button
          onClick={onBackToOverview}
          className="inline-flex items-center gap-1.5 text-[#6B6964] hover:text-[#121211] font-medium"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Guide Topics</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleComplete}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
              isCompleted
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-white text-[#6B6964] border-[#D8D8D4] hover:text-[#121211]'
            }`}
          >
            {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Circle className="h-3.5 w-3.5" />}
            <span>{isCompleted ? 'Module Completed' : 'Mark as Reviewed'}</span>
          </button>
        </div>
      </div>

      {/* Module Title Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="rounded bg-[#121211] text-white px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
            Stage {module.number} of 6
          </span>
          <span className="text-[#8E8D88]">•</span>
          <span className="font-mono text-[10px] uppercase text-[#6B6964]">
            {module.tagline}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#121211]">
          {module.title}: {module.subtitle}
        </h1>
        <p className="text-sm text-[#4A4844] leading-relaxed pt-1">
          {module.purpose}
        </p>
      </div>

      {/* Internal Sub-Tabs */}
      <div className="flex items-center gap-1 border-b border-[#E6E6E3] pb-2 text-xs overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('overview')}
          className={`rounded-md px-3 py-1.5 font-semibold transition-colors shrink-0 ${
            activeTab === 'overview'
              ? 'bg-[#121211] text-white'
              : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
          }`}
        >
          Approach & Questions
        </button>

        <button
          onClick={() => setActiveTab('example')}
          className={`rounded-md px-3 py-1.5 font-semibold transition-colors shrink-0 ${
            activeTab === 'example'
              ? 'bg-[#121211] text-white'
              : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
          }`}
        >
          Worked Example
        </button>

        <button
          onClick={() => setActiveTab('exercise')}
          className={`rounded-md px-3 py-1.5 font-semibold transition-colors shrink-0 ${
            activeTab === 'exercise'
              ? 'bg-[#121211] text-white'
              : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
          }`}
        >
          Interactive Exercise & Checklist
        </button>

        <button
          onClick={() => setActiveTab('pitfalls')}
          className={`rounded-md px-3 py-1.5 font-semibold transition-colors shrink-0 ${
            activeTab === 'pitfalls'
              ? 'bg-[#121211] text-white'
              : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
          }`}
        >
          Pitfalls & Progress
        </button>
      </div>

      {/* Tab 1: Overview & Approach */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in fade-in duration-150">
          {/* When to Use */}
          <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-[#121211] uppercase font-mono tracking-wider">
              When to Focus on {module.title}
            </h3>
            <ul className="space-y-2 text-xs text-[#33322E]">
              {module.whenToUse.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#1D4ED8] font-bold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Practical Approach Steps */}
          <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-[#121211] uppercase font-mono tracking-wider">
              How to Approach This Stage
            </h3>
            <div className="space-y-3">
              {module.howToApproach.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs text-[#33322E]">
                  <span className="font-mono text-[11px] font-bold text-[#121211] rounded bg-[#FAF9F6] border border-[#E6E6E3] w-5 h-5 flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Useful Questions to Consider */}
          <div className="rounded-xl border border-amber-200/90 bg-amber-50/50 p-6 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 text-amber-900 font-mono text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="h-4 w-4 text-amber-600" />
              <span>Questions to Consider (Take One at a Time)</span>
            </div>
            <p className="text-xs text-amber-950/80">
              Do not treat these as a survey or questionnaire. Contemplate whichever question cuts closest to your current uncertainty:
            </p>
            <div className="space-y-2.5 pt-1">
              {module.questionsToConsider.map((q, idx) => (
                <div key={idx} className="rounded-lg bg-white/90 border border-amber-200/80 p-3 text-xs text-amber-950 font-medium leading-relaxed">
                  {idx + 1}. {q}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Worked Example */}
      {activeTab === 'example' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs space-y-5">
            <div className="border-b border-[#F0F0EE] pb-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
                Synthetic Case Study
              </div>
              <h3 className="text-base font-bold text-[#121211] mt-0.5">
                {module.workedExample.title}
              </h3>
              <p className="text-xs text-[#6B6964] mt-1 italic">
                {module.workedExample.scenario}
              </p>
            </div>

            {/* Before / Raw Thought */}
            <div className="rounded-lg border border-red-200 bg-red-50/40 p-4 space-y-1">
              <span className="font-mono text-[10px] font-bold uppercase text-red-900">
                Initial Raw / Unexamined Statement:
              </span>
              <p className="text-xs text-red-950 italic leading-relaxed">
                {module.workedExample.rawThought}
              </p>
            </div>

            {/* After / Developed Outcome */}
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4 space-y-1">
              <span className="font-mono text-[10px] font-bold uppercase text-emerald-900">
                Examined & Developed Outcome:
              </span>
              <p className="text-xs text-emerald-950 font-medium leading-relaxed">
                {module.workedExample.developedOutcome}
              </p>
            </div>

            {/* Breakdown Insights */}
            <div className="space-y-2 pt-2">
              <span className="font-mono text-[10px] font-bold uppercase text-[#6B6964]">
                Why This Transformation Succeeded:
              </span>
              <ul className="space-y-1.5 text-xs text-[#33322E]">
                {module.workedExample.breakdown.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-700 font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Interactive Exercise & Checklist */}
      {activeTab === 'exercise' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Checklist */}
          <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0F0EE] pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
                  Interactive Reflection Checklist
                </span>
                <h3 className="text-sm font-bold text-[#121211] mt-0.5">
                  Criteria for {module.title}
                </h3>
              </div>
              <span className="text-[11px] font-mono text-[#6B6964]">
                Progress saved automatically
              </span>
            </div>

            <div className="space-y-2">
              {module.interactiveExercise.checklist.map(item => {
                const checked = Boolean(progress.checklists[item.id]);

                return (
                  <button
                    key={item.id}
                    onClick={() => handleToggleChecklist(item.id)}
                    className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                      checked
                        ? 'bg-[#FAF9F6] border-emerald-300 text-[#121211]'
                        : 'bg-white border-[#E6E6E3] text-[#4A4844] hover:border-[#D8D8D4]'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {checked ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Circle className="h-4 w-4 text-[#A9A8A4]" />
                      )}
                    </div>
                    <span className={`text-xs ${checked ? 'font-medium' : ''}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Exercise Scratchpad Canvas */}
          <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs space-y-4">
            <div className="border-b border-[#F0F0EE] pb-3">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#1D4ED8]">
                Focused Learning Exercise
              </span>
              <h3 className="text-base font-bold text-[#121211] mt-0.5">
                {module.interactiveExercise.title}
              </h3>
              <p className="text-xs text-[#6B6964] mt-1">
                {module.interactiveExercise.instructions}
              </p>
            </div>

            <div>
              <label htmlFor={`guide-exercise-${module.interactiveExercise.id}`} className="block text-xs font-semibold text-[#121211] mb-1.5">
                {module.interactiveExercise.promptLabel}
              </label>
              <textarea
                id={`guide-exercise-${module.interactiveExercise.id}`}
                rows={7}
                value={exerciseText}
                onChange={e => setExerciseText(e.target.value)}
                placeholder={module.interactiveExercise.placeholder}
                className="w-full rounded-xl border border-[#D8D8D4] p-3 text-xs text-[#121211] placeholder:text-[#6B6964] focus:border-[#121211] focus:ring-1 focus:ring-[#121211] font-mono leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-[#5C5A55]">
                Notes are preserved in your private guide storage.
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyExercise}
                  disabled={!exerciseText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white hover:bg-[#F6F6F4] px-3 py-1.5 text-xs font-medium text-[#121211] transition-colors"
                >
                  {copiedSuccess ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedSuccess ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveExercise}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#121211] hover:bg-neutral-800 text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors"
                >
                  {savedSuccess ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Save className="h-3.5 w-3.5" />}
                  <span>{savedSuccess ? 'Saved' : 'Save Exercise Notes'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Pitfalls & Signs of Progress */}
      {activeTab === 'pitfalls' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Common Pitfalls Accordion */}
          <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-[#121211] uppercase font-mono tracking-wider">
              Common Pitfalls in {module.title}
            </h3>

            <div className="space-y-3">
              {module.commonPitfalls.map((pit, idx) => {
                const isOpen = expandedPitfall === idx;

                return (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#E6E6E3] overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedPitfall(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between p-3.5 text-left text-xs font-semibold text-[#121211] bg-[#FAF9F6] hover:bg-[#F0F0EE] transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                        <span>{pit.pitfall}</span>
                      </div>
                      {isOpen ? <ChevronUp className="h-4 w-4 text-[#8E8D88]" /> : <ChevronDown className="h-4 w-4 text-[#8E8D88]" />}
                    </button>

                    {isOpen && (
                      <div className="p-4 bg-white border-t border-[#E6E6E3] space-y-2.5 text-xs">
                        <div>
                          <strong className="text-[#121211] font-semibold">Why it matters: </strong>
                          <span className="text-[#4A4844]">{pit.whyItMatters}</span>
                        </div>
                        <div className="rounded bg-blue-50/60 p-2.5 text-blue-950 border border-blue-200/70">
                          <strong className="font-semibold text-[#1D4ED8]">How to avoid: </strong>
                          <span>{pit.howToAvoid}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Signs of Progress */}
          <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-[#121211] uppercase font-mono tracking-wider">
              Indicators of Meaningful Progress
            </h3>
            <p className="text-xs text-[#6B6964]">
              Development is qualitative and adaptive. Look for these indicators rather than artificial time limits:
            </p>
            <div className="space-y-2 pt-1">
              {module.signsOfProgress.map((sign, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-[#33322E]">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{sign}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* "Continue in Form" Direct Link Banner */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#1D4ED8]" />
            <span className="font-mono text-[10px] font-bold uppercase text-[#1D4ED8]">
              Apply in Your Studio Workspace
            </span>
          </div>
          <h4 className="text-sm font-bold text-blue-950">
            {module.continueAction.label}
          </h4>
          <p className="text-xs text-blue-900/80 max-w-lg">
            {module.continueAction.actionText}
          </p>
        </div>

        <button
          onClick={() => setShowConfirmModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] hover:bg-blue-700 text-white px-4 py-2.5 text-xs font-semibold shadow-xs transition-colors shrink-0"
        >
          <span>Open in Studio</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Confirmation Modal before navigating to Studio */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-xl animate-in fade-in zoom-in-95 duration-150 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#121211]">
                Continue in Form Studio
              </h3>
              <p className="text-xs text-[#6B6964] mt-1">
                You will be navigated back to your studio workspace focusing on{' '}
                <strong className="text-[#121211] uppercase font-mono">Stage {module.number}: {module.title}</strong>.
              </p>
            </div>

            <div className="rounded-lg bg-[#FAF9F6] p-3 border border-[#E6E6E3] text-xs text-[#33322E]">
              <strong>Project:</strong> {currentProject ? currentProject.title : 'Active Studio Session'}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E6E3]">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="rounded-md border border-[#E6E6E3] px-3 py-1.5 text-xs font-medium text-[#6B6964] hover:bg-[#F6F6F4]"
              >
                Stay in Guide
              </button>
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  onContinueInStudio(module.stage);
                }}
                className="rounded-md bg-[#121211] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
              >
                Proceed to Studio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Related Cross-Stage Topics Links */}
      {module.relatedTopicIds.length > 0 && (
        <div className="pt-4 border-t border-[#E6E6E3]">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964] block mb-2">
            Related Reference Topics:
          </span>
          <div className="flex flex-wrap gap-2">
            {module.relatedTopicIds.map(tid => (
              <button
                key={tid}
                onClick={() => onSelectTopic(tid)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E6E3] bg-white px-3 py-1.5 text-xs font-medium text-[#121211] hover:bg-[#F6F6F4] hover:border-[#D8D8D4] transition-colors"
              >
                <span>{tid.replace(/-/g, ' ')}</span>
                <ChevronRight className="h-3 w-3 text-[#6B6964]" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Next / Previous Module Navigation */}
      <div className="flex items-center justify-between pt-6 border-t border-[#E6E6E3]">
        {module.number > 1 ? (
          <button
            onClick={() => onSelectModule(module.number === 2 ? 'discover' : module.number === 3 ? 'clarify' : module.number === 4 ? 'examine' : module.number === 5 ? 'develop' : 'validate')}
            className="inline-flex items-center gap-1.5 text-xs text-[#6B6964] hover:text-[#121211] font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Previous: Stage {module.number - 1}</span>
          </button>
        ) : (
          <div />
        )}

        {module.number < 6 ? (
          <button
            onClick={() => onSelectModule(module.number === 1 ? 'clarify' : module.number === 2 ? 'examine' : module.number === 3 ? 'develop' : module.number === 4 ? 'validate' : 'build')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline"
          >
            <span>Next: Stage {module.number + 1}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            onClick={onBackToOverview}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline"
          >
            <span>Back to All Topics</span>
            <Check className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
