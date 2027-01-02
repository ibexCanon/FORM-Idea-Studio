import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  ArrowRight,
  Compass,
  RotateCcw,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useProject } from '../../context/ProjectContext.tsx';
import { getGuideModuleById, getGuideReferenceTopicById, GuideModule, GuideReferenceTopic } from '../../data/guideContent.ts';
import {
  getLocalGuideProgress,
  saveLocalGuideProgress,
  resetLocalGuideProgress,
  UserGuideProgress
} from '../../lib/guideStorage.ts';
import { GuideHome } from './GuideHome.tsx';
import { GuideModuleView } from './GuideModuleView.tsx';
import { GuideTopicView } from './GuideTopicView.tsx';

interface FormGuideProps {
  onReturnToStudio: () => void;
  onOpenNewProject: () => void;
  onNavigateToStudioStage?: (stage: string) => void;
  initialTopicId?: string;
}

export const FormGuide: React.FC<FormGuideProps> = ({
  onReturnToStudio,
  onOpenNewProject,
  onNavigateToStudioStage,
  initialTopicId
}) => {
  const { user } = useAuth();
  const { currentProject, updateProjectStage } = useProject();

  const [currentView, setCurrentView] = useState<'home' | 'module' | 'topic'>('home');
  const [activeModuleId, setActiveModuleId] = useState<string>('discover');
  const [activeTopicId, setActiveTopicId] = useState<string>('');
  const [progress, setProgress] = useState<UserGuideProgress>(() => getLocalGuideProgress(user?.id));
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Sync progress when user changes
  useEffect(() => {
    setProgress(getLocalGuideProgress(user?.id));
  }, [user?.id]);

  // Handle initial topic if supplied (e.g. from deep link or route query)
  useEffect(() => {
    if (initialTopicId) {
      const moduleMatch = getGuideModuleById(initialTopicId);
      if (moduleMatch) {
        setActiveModuleId(moduleMatch.id);
        setCurrentView('module');
        return;
      }
      const topicMatch = getGuideReferenceTopicById(initialTopicId);
      if (topicMatch) {
        setActiveTopicId(topicMatch.id);
        setCurrentView('topic');
      }
    }
  }, [initialTopicId]);

  const refreshProgress = () => {
    setProgress(getLocalGuideProgress(user?.id));
  };

  const handleSelectModule = (moduleId: string) => {
    setActiveModuleId(moduleId);
    setCurrentView('module');
  };

  const handleSelectTopic = (topicId: string) => {
    setActiveTopicId(topicId);
    setCurrentView('topic');
  };

  const handleContinueInStudio = (targetStage: string) => {
    if (onNavigateToStudioStage) {
      onNavigateToStudioStage(targetStage);
    } else {
      if (currentProject) {
        updateProjectStage(targetStage as any);
      }
      onReturnToStudio();
    }
  };

  const handleResetProgress = () => {
    resetLocalGuideProgress(user?.id);
    setProgress(getLocalGuideProgress(user?.id));
    setShowResetConfirm(false);
  };

  const activeModule = getGuideModuleById(activeModuleId);
  const activeTopic = getGuideReferenceTopicById(activeTopicId);

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#FBFBFA] py-8 px-4 sm:px-6">
      {/* Top Studio Context Banner */}
      <div className="mx-auto max-w-5xl mb-6">
        <div className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F6] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase font-bold text-[#1D4ED8]">
              STUDIO REFERENCE
            </span>
            <span className="text-[#8E8D88]">•</span>
            <span className="text-[#6B6964]">
              {currentProject ? (
                <>
                  Active Project: <strong className="text-[#121211] font-semibold">{currentProject.title}</strong> (Stage {currentProject.currentStage.toUpperCase()})
                </>
              ) : (
                'General Idea Exploration'
              )}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="text-[11px] text-[#5C5A55] hover:text-[#121211] flex items-center gap-1"
              title="Reset guide checklist progress"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset Guide Progress</span>
            </button>

            <button
              onClick={onReturnToStudio}
              className="inline-flex items-center gap-1.5 font-semibold text-[#121211] hover:text-[#1D4ED8] transition-colors"
            >
              <span>Return to Studio</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Guide View Body */}
      <main className="mx-auto max-w-5xl">
        {currentView === 'home' && (
          <GuideHome
            currentProject={currentProject}
            progress={progress}
            onSelectModule={handleSelectModule}
            onSelectTopic={handleSelectTopic}
            onStartWithIdea={onOpenNewProject}
            onReturnToStudio={onReturnToStudio}
          />
        )}

        {currentView === 'module' && activeModule && (
          <GuideModuleView
            module={activeModule}
            currentProject={currentProject}
            progress={progress}
            onSelectModule={handleSelectModule}
            onSelectTopic={handleSelectTopic}
            onBackToOverview={() => setCurrentView('home')}
            onContinueInStudio={handleContinueInStudio}
            onProgressUpdated={refreshProgress}
          />
        )}

        {currentView === 'topic' && activeTopic && (
          <GuideTopicView
            topic={activeTopic}
            currentProject={currentProject}
            progress={progress}
            onBackToOverview={() => setCurrentView('home')}
            onSelectStageModule={handleSelectModule}
            onSelectTopic={handleSelectTopic}
            onReturnToStudio={onReturnToStudio}
            onProgressUpdated={refreshProgress}
          />
        )}
      </main>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-xl animate-in fade-in zoom-in-95 duration-150 space-y-3">
            <h3 className="text-sm font-bold text-[#121211]">Reset Guide Progress?</h3>
            <p className="text-xs text-[#6B6964]">
              This will uncheck completed guide items and clear your exercise scratchpad notes. Your actual project data and decisions in the studio will NOT be touched.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E6E3]">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="rounded border border-[#E6E6E3] px-3 py-1.5 text-xs text-[#6B6964] hover:bg-[#F6F6F4]"
              >
                Cancel
              </button>
              <button
                onClick={handleResetProgress}
                className="rounded bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 text-xs font-semibold"
              >
                Reset Progress
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
