import React, { useState } from 'react';
import {
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  BarChart3,
  Compass,
  FileText,
  PanelRightClose,
  PanelRightOpen,
  ChevronRight
} from 'lucide-react';
import { DevelopmentStage } from '../types/index.ts';
import { useProject } from '../context/ProjectContext.tsx';
import { StageNav } from './StageNav.tsx';
import { ContextPanel } from './ContextPanel.tsx';
import { ConversationView } from './ConversationView.tsx';
import { DecisionsView } from './DecisionsView.tsx';
import { AssumptionsView } from './AssumptionsView.tsx';
import { ReadinessView } from './ReadinessView.tsx';
import { RoadmapView } from './RoadmapView.tsx';
import { OverviewView } from './OverviewView.tsx';

interface ProjectWorkspaceProps {
  onOpenExport: () => void;
  activeSubTab?: 'conversation' | 'decisions' | 'assumptions' | 'readiness' | 'roadmap' | 'overview';
  onSubTabChange?: (tab: 'conversation' | 'decisions' | 'assumptions' | 'readiness' | 'roadmap' | 'overview') => void;
}

export const ProjectWorkspace: React.FC<ProjectWorkspaceProps> = ({
  onOpenExport,
  activeSubTab = 'conversation',
  onSubTabChange
}) => {
  const {
    currentProject,
    updateProjectStage,
    decisions,
    assumptions,
    readiness
  } = useProject();

  const [localTab, setLocalTab] = useState<'conversation' | 'decisions' | 'assumptions' | 'readiness' | 'roadmap' | 'overview'>(activeSubTab);
  const [panelOpen, setPanelOpen] = useState(true);

  const currentTab = onSubTabChange ? activeSubTab : localTab;
  const setTab = (t: 'conversation' | 'decisions' | 'assumptions' | 'readiness' | 'roadmap' | 'overview') => {
    if (onSubTabChange) onSubTabChange(t);
    setLocalTab(t);
  };

  if (!currentProject) return null;

  return (
    <div className="flex flex-col min-h-[calc(100vh-3.5rem)] bg-[#FBFBFA]">
      {/* 6-Stage Methodology Bar */}
      <StageNav
        currentStage={currentProject.currentStage}
        onSelectStage={(stage: DevelopmentStage) => updateProjectStage(stage)}
      />

      {/* Workspace Secondary Tabs Bar */}
      <div className="border-b border-[#E6E6E3] bg-white px-4 sm:px-6">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          {/* Sub Navigation */}
          <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
            <button
              onClick={() => setTab('conversation')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors shrink-0 ${
                currentTab === 'conversation'
                  ? 'bg-[#121211] text-white'
                  : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Dialogue</span>
            </button>

            <button
              onClick={() => setTab('decisions')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors shrink-0 ${
                currentTab === 'decisions'
                  ? 'bg-[#121211] text-white'
                  : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Decisions ({decisions.length})</span>
            </button>

            <button
              onClick={() => setTab('assumptions')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors shrink-0 ${
                currentTab === 'assumptions'
                  ? 'bg-[#121211] text-white'
                  : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
              }`}
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Assumptions & Evidence ({assumptions.length})</span>
            </button>

            <button
              onClick={() => setTab('readiness')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors shrink-0 ${
                currentTab === 'readiness'
                  ? 'bg-[#121211] text-white'
                  : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Readiness ({readiness?.overallScore ?? '--'})</span>
            </button>

            <button
              onClick={() => setTab('roadmap')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors shrink-0 ${
                currentTab === 'roadmap'
                  ? 'bg-[#121211] text-white'
                  : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Roadmap</span>
            </button>

            <button
              onClick={() => setTab('overview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors shrink-0 ${
                currentTab === 'overview'
                  ? 'bg-[#121211] text-white'
                  : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Overview</span>
            </button>
          </div>

          {/* Toggle Panel Button (desktop) */}
          <button
            onClick={() => setPanelOpen(!panelOpen)}
            className="hidden lg:flex items-center gap-1 text-xs text-[#6B6964] hover:text-[#121211] p-1.5 rounded-md hover:bg-[#F0F0EE] transition-colors"
            title={panelOpen ? 'Collapse context panel' : 'Expand context panel'}
          >
            {panelOpen ? (
              <>
                <PanelRightClose className="h-4 w-4" />
                <span className="text-[11px] font-mono">Hide Panel</span>
              </>
            ) : (
              <>
                <PanelRightOpen className="h-4 w-4" />
                <span className="text-[11px] font-mono">Show Panel</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="mx-auto max-w-7xl w-full flex-1 px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Development Area */}
          <main
            className={`${
              panelOpen ? 'lg:col-span-8' : 'lg:col-span-12'
            } transition-all duration-200`}
          >
            {currentTab === 'conversation' && (
              <ConversationView
                onTransitionStage={(stage: DevelopmentStage) => updateProjectStage(stage)}
              />
            )}

            {currentTab === 'decisions' && <DecisionsView />}

            {currentTab === 'assumptions' && <AssumptionsView />}

            {currentTab === 'readiness' && <ReadinessView />}

            {currentTab === 'roadmap' && <RoadmapView />}

            {currentTab === 'overview' && <OverviewView />}
          </main>

          {/* Secondary Contextual Project Panel */}
          {panelOpen && (
            <aside className="lg:col-span-4 sticky top-20">
              <ContextPanel
                project={currentProject}
                decisions={decisions}
                assumptions={assumptions}
                readiness={readiness}
                onNavigateTab={tab => setTab(tab)}
                onEditConcept={() => setTab('overview')}
              />
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};
