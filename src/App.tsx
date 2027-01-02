/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ProjectProvider, useProject } from './context/ProjectContext.tsx';
import { Navigation } from './components/Navigation.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { StudioHome } from './components/StudioHome.tsx';
import { ProjectWorkspace } from './components/ProjectWorkspace.tsx';
import { ProjectsList } from './components/ProjectsList.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { NewProjectModal } from './components/NewProjectModal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { ExportModal } from './components/ExportModal.tsx';
import { FormGuide } from './components/guide/FormGuide.tsx';
import { SubscribedBanner } from './components/SubscribedBanner.tsx';
import { SubscriptionProvider } from './context/SubscriptionContext.tsx';
import { LegalProvider, useLegal } from './context/LegalContext.tsx';
import { LegalPage, LegalModal } from './components/LegalPage.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import { Compass, RefreshCw } from 'lucide-react';

function StudioApp() {
  const { user, loading: authLoading } = useAuth();
  const { currentProject, selectProject, updateProjectStage } = useProject();
  const { activeLegalDoc, modalLegalDoc, openLegalPage, closeLegalPage, openLegalModal, closeLegalModal } = useLegal();

  // Navigation & View state
  const [viewMode, setViewMode] = useState<'landing' | 'studio'>('landing');
  const [currentTab, setCurrentTab] = useState<'studio' | 'projects' | 'guide' | 'settings'>('studio');
  const [inWorkspace, setInWorkspace] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'conversation' | 'decisions' | 'assumptions' | 'readiness' | 'roadmap' | 'overview'>('conversation');

  // Modals
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  // Check for ?autostart=1, /guide route, or existing user
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const path = window.location.pathname;
    const hash = window.location.hash;

    if (path === '/guide' || hash === '#guide') {
      setViewMode('studio');
      setCurrentTab('guide');
    } else if (params.get('autostart') === '1' || user) {
      setViewMode('studio');
      setInWorkspace(true);
    }
  }, [user]);

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#FBFBFA]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-7 w-7 rounded border border-[#121211] bg-[#121211] text-white flex items-center justify-center animate-spin">
            <Compass className="h-4 w-4" />
          </div>
          <span className="font-mono text-xs text-[#6B6964] uppercase tracking-wider">
            Loading Form Studio...
          </span>
        </div>
      </div>
    );
  }

  // Full-page legal routes (/privacy, /terms, /cookies, /refund)
  if (activeLegalDoc) {
    return (
      <div className="min-h-screen bg-[#f7f7f4] text-[#171817] flex flex-col font-sans">
        <SubscribedBanner />
        <div className="flex-1">
          <LegalPage
            docId={activeLegalDoc}
            onSelectDoc={openLegalPage}
            onBack={closeLegalPage}
          />
        </div>
        <SiteFooter variant="landing" />
        <LegalModal
          docId={modalLegalDoc}
          onSelectDoc={openLegalModal}
          onClose={closeLegalModal}
        />
      </div>
    );
  }

  // Show Landing Page if selected and user has not launched studio
  if (viewMode === 'landing' && !user) {
    return (
      <>
        <SubscribedBanner />
        <LandingPage
          onEnterStudio={() => {
            setViewMode('studio');
            setInWorkspace(true);
          }}
          onOpenNewProject={() => {
            setAuthModalOpen(true);
          }}
          onOpenAuth={() => setAuthModalOpen(true)}
        />
        <SiteFooter variant="landing" />
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={() => {
            setViewMode('studio');
            setInWorkspace(true);
          }}
        />
        <LegalModal
          docId={modalLegalDoc}
          onSelectDoc={openLegalModal}
          onClose={closeLegalModal}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#121211] flex flex-col font-sans">
      <SubscribedBanner />
      {/* Navigation Shell */}
      <Navigation
        currentTab={currentTab}
        setCurrentTab={tab => {
          setCurrentTab(tab);
          if (tab === 'studio' && !currentProject) {
            setInWorkspace(false);
          }
        }}
        onOpenNewProject={() => setNewProjectOpen(true)}
        onOpenExport={() => setExportModalOpen(true)}
      />

      {/* Sub-header toggle to view landing page presentation */}
      <div className="bg-[#FAF9F6] border-b border-[#EAEAE7] px-4 py-1.5 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between text-[11px] font-mono text-[#6B6964]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (currentTab === 'studio') {
                  setInWorkspace(!inWorkspace);
                } else {
                  setCurrentTab('studio');
                  setInWorkspace(false);
                }
              }}
              className="text-[#121211] hover:underline font-semibold"
            >
              {inWorkspace ? '← Studio Overview' : '→ Open Active Workspace'}
            </button>
            <span>•</span>
            <span className="hidden sm:inline">
              Project: {currentProject ? currentProject.title : 'None active'}
            </span>
          </div>

          <button
            onClick={() => setViewMode(viewMode === 'landing' ? 'studio' : 'landing')}
            className="hover:text-[#121211] text-[#1D4ED8] underline"
          >
            {viewMode === 'landing' ? 'Return to Studio' : 'View Studio Landing Presentation'}
          </button>
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="flex-1">
        {viewMode === 'landing' ? (
          <LandingPage
            onEnterStudio={() => setViewMode('studio')}
            onOpenNewProject={() => setNewProjectOpen(true)}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        ) : (
          <>
            {currentTab === 'studio' && (
              <>
                {inWorkspace && currentProject ? (
                  <ProjectWorkspace
                    onOpenExport={() => setExportModalOpen(true)}
                    activeSubTab={activeSubTab}
                    onSubTabChange={setActiveSubTab}
                  />
                ) : (
                  <StudioHome
                    onOpenWorkspace={() => setInWorkspace(true)}
                    onOpenNewProject={() => setNewProjectOpen(true)}
                    onNavigateTab={tab => {
                      setActiveSubTab(tab);
                      setInWorkspace(true);
                    }}
                  />
                )}
              </>
            )}

            {currentTab === 'projects' && (
              <ProjectsList
                onSelectAndOpen={async id => {
                  await selectProject(id);
                  setCurrentTab('studio');
                  setInWorkspace(true);
                }}
                onOpenNewProject={() => setNewProjectOpen(true)}
              />
            )}

            {currentTab === 'guide' && (
              <FormGuide
                onReturnToStudio={() => {
                  setCurrentTab('studio');
                  setInWorkspace(true);
                }}
                onOpenNewProject={() => setNewProjectOpen(true)}
                onNavigateToStudioStage={async (stage) => {
                  if (currentProject) {
                    await updateProjectStage(stage as any);
                  }
                  setCurrentTab('studio');
                  setInWorkspace(true);
                  setActiveSubTab('conversation');
                }}
              />
            )}

            {currentTab === 'settings' && (
              <SettingsView onOpenExport={() => setExportModalOpen(true)} />
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <NewProjectModal
        isOpen={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
        onCreated={() => {
          setViewMode('studio');
          setCurrentTab('studio');
          setInWorkspace(true);
          setActiveSubTab('conversation');
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => {
          setViewMode('studio');
          setCurrentTab('studio');
          setInWorkspace(true);
        }}
      />

      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
      />

      <LegalModal
        docId={modalLegalDoc}
        onSelectDoc={openLegalModal}
        onClose={closeLegalModal}
      />

      <SiteFooter variant={viewMode === 'landing' ? 'landing' : 'studio'} />
    </div>
  );
}

export default function App() {
  return (
    <LegalProvider>
      <SubscriptionProvider>
        <AuthProvider>
          <ProjectProvider>
            <StudioApp />
          </ProjectProvider>
        </AuthProvider>
      </SubscriptionProvider>
    </LegalProvider>
  );
}
