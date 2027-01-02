import React, { useState } from 'react';
import {
  Compass,
  Layers,
  Settings as SettingsIcon,
  Plus,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Menu,
  X,
  FileDown,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useProject } from '../context/ProjectContext.tsx';
import { useSubscription } from '../context/SubscriptionContext.tsx';
import { AUTO_RENEWAL_NOTICE } from '../lib/legal.ts';

interface NavigationProps {
  currentTab: 'studio' | 'projects' | 'guide' | 'settings';
  setCurrentTab: (tab: 'studio' | 'projects' | 'guide' | 'settings') => void;
  onOpenNewProject: () => void;
  onOpenExport?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  setCurrentTab,
  onOpenNewProject,
  onOpenExport
}) => {
  const { user, logout } = useAuth();
  const { projects, currentProject, selectProject } = useProject();
  const { isSubscribed, paymentLink } = useSubscription();
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E6E6E3] bg-[#FBFBFA]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Wordmark & Project Selector */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setCurrentTab('studio')}
            className="flex items-center gap-2.5 text-left group rounded"
            aria-label="Form Studio Home"
          >
            {/* Minimalist Geometric Orbital Icon */}
            <div className="relative flex h-7 w-7 items-center justify-center rounded border border-[#121211] bg-[#121211] text-[#FBFBFA] transition-transform group-hover:scale-105">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="8" strokeOpacity="0.4" />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeOpacity="0.6" />
              </svg>
            </div>
            <span className="font-mono text-base font-bold tracking-tight text-[#121211]">
              FORM
            </span>
            <span className="hidden text-[11px] font-mono uppercase tracking-widest text-[#5C5A55] sm:inline-block border-l border-[#E6E6E3] pl-2.5">
              Studio
            </span>
          </button>

          {/* Current Project Dropdown Selector */}
          {user && (
            <div className="relative">
              <button
                onClick={() => {
                  setProjectDropdownOpen(!projectDropdownOpen);
                  setUserDropdownOpen(false);
                }}
                aria-expanded={projectDropdownOpen}
                className="flex items-center gap-2 rounded-md border border-[#E6E6E3] bg-white px-2.5 py-1 text-xs font-medium text-[#121211] hover:bg-[#F6F6F4] hover:border-[#D8D8D4] transition-colors"
                aria-label="Select Active Project"
              >
                <span className="max-w-[130px] sm:max-w-[190px] truncate">
                  {currentProject ? currentProject.title : 'No Project Active'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#5C5A55]" aria-hidden="true" />
              </button>

              {projectDropdownOpen && (
                <div
                  className="absolute left-0 mt-1.5 w-72 rounded-lg border border-[#E6E6E3] bg-white p-1.5 shadow-lg z-50 animate-in fade-in zoom-in-95 duration-100"
                  onClick={() => setProjectDropdownOpen(false)}
                >
                  <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[#6B6964]">
                    Your Projects ({projects.length})
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {projects.map(p => (
                      <button
                        key={p.id}
                        onClick={() => selectProject(p.id)}
                        className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs transition-colors ${
                          p.id === currentProject?.id
                            ? 'bg-[#121211] text-white font-medium'
                            : 'text-[#121211] hover:bg-[#F6F6F4]'
                        }`}
                      >
                        <span className="truncate">{p.title}</span>
                        <span
                          className={`font-mono text-[10px] uppercase ${
                            p.id === currentProject?.id ? 'text-neutral-300' : 'text-[#6B6964]'
                          }`}
                        >
                          {p.currentStage}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-[#E6E6E3] mt-1.5 pt-1.5">
                    <button
                      onClick={() => {
                        setProjectDropdownOpen(false);
                        onOpenNewProject();
                      }}
                      className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-[#1D4ED8] hover:bg-blue-50 font-medium transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>New Project Idea</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Desktop Primary Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <button
            onClick={() => setCurrentTab('studio')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              currentTab === 'studio'
                ? 'bg-[#121211] text-white'
                : 'text-[#6B6964] hover:text-[#121211] hover:bg-[#F0F0EE]'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Studio</span>
          </button>

          <button
            onClick={() => setCurrentTab('projects')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              currentTab === 'projects'
                ? 'bg-[#121211] text-white'
                : 'text-[#6B6964] hover:text-[#121211] hover:bg-[#F0F0EE]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Projects</span>
          </button>

          <button
            onClick={() => setCurrentTab('guide')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              currentTab === 'guide'
                ? 'bg-[#121211] text-white'
                : 'text-[#6B6964] hover:text-[#121211] hover:bg-[#F0F0EE]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Form Guide</span>
          </button>

          <button
            onClick={() => setCurrentTab('settings')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              currentTab === 'settings'
                ? 'bg-[#121211] text-white'
                : 'text-[#6B6964] hover:text-[#121211] hover:bg-[#F0F0EE]'
            }`}
          >
            <SettingsIcon className="h-3.5 w-3.5" />
            <span>Settings</span>
          </button>

          {currentProject && onOpenExport && (
            <button
              onClick={onOpenExport}
              className="ml-2 flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#121211] hover:bg-[#F6F6F4] transition-colors"
              title="Export Project Dossier"
            >
              <FileDown className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>Export</span>
            </button>
          )}
        </nav>

        {/* Right Section: Subscribe, New Project & Account Menu */}
        <div className="flex items-center gap-2.5">
          {!isSubscribed && (
            <a
              href={paymentLink}
              target="_self"
              title={AUTO_RENEWAL_NOTICE}
              aria-label={`Subscribe Monthly. ${AUTO_RENEWAL_NOTICE}`}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-[#121211] bg-[#d9fa75] hover:bg-[#e4ff9c] text-[#121211] px-3 py-1.5 text-xs font-semibold transition-colors"
            >
              <span>Subscribe Monthly</span>
            </a>
          )}

          {user && (
            <button
              onClick={onOpenNewProject}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] hover:bg-blue-700 text-white px-3 py-1.5 text-xs font-medium shadow-sm transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Idea</span>
            </button>
          )}

          {user ? (
            <div className="relative">
              <button
                onClick={() => {
                  setUserDropdownOpen(!userDropdownOpen);
                  setProjectDropdownOpen(false);
                }}
                aria-expanded={userDropdownOpen}
                className="flex items-center gap-2 rounded-full border border-[#E6E6E3] bg-white p-1 pr-2.5 hover:bg-[#F6F6F4] transition-colors"
                aria-label="User Account Menu"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#121211] text-white text-[10px] font-mono uppercase">
                  {user.name ? user.name[0] : 'U'}
                </div>
                <span className="hidden sm:inline text-xs font-medium text-[#121211] max-w-[100px] truncate">
                  {user.name || user.email.split('@')[0]}
                </span>
                <ChevronDown className="h-3 w-3 text-[#5C5A55]" aria-hidden="true" />
              </button>

              {userDropdownOpen && (
                <div
                  className="absolute right-0 mt-1.5 w-56 rounded-lg border border-[#E6E6E3] bg-white p-1.5 shadow-lg z-50 animate-in fade-in zoom-in-95 duration-100"
                  onClick={() => setUserDropdownOpen(false)}
                >
                  <div className="px-2.5 py-2 border-b border-[#E6E6E3] mb-1">
                    <div className="text-xs font-semibold text-[#121211]">{user.name}</div>
                    <div className="text-[11px] font-mono text-[#6B6964] truncate">{user.email}</div>
                  </div>
                  <button
                    onClick={() => setCurrentTab('settings')}
                    className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-[#121211] hover:bg-[#F6F6F4]"
                  >
                    <UserIcon className="h-3.5 w-3.5 text-[#6B6964]" />
                    <span>Account & Preferences</span>
                  </button>
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 mt-1"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded-md text-[#6B6964] hover:text-[#121211] hover:bg-[#F0F0EE]"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E6E6E3] bg-[#FBFBFA] px-4 py-3 space-y-2">
          <button
            onClick={() => {
              setCurrentTab('studio');
              setMobileMenuOpen(false);
            }}
            className={`flex w-full items-center gap-2.5 px-3 py-2 text-sm rounded-md ${
              currentTab === 'studio' ? 'bg-[#121211] text-white' : 'text-[#121211]'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>Studio Workspace</span>
          </button>

          <button
            onClick={() => {
              setCurrentTab('projects');
              setMobileMenuOpen(false);
            }}
            className={`flex w-full items-center gap-2.5 px-3 py-2 text-sm rounded-md ${
              currentTab === 'projects' ? 'bg-[#121211] text-white' : 'text-[#121211]'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>All Projects ({projects.length})</span>
          </button>

          <button
            onClick={() => {
              setCurrentTab('guide');
              setMobileMenuOpen(false);
            }}
            className={`flex w-full items-center gap-2.5 px-3 py-2 text-sm rounded-md ${
              currentTab === 'guide' ? 'bg-[#121211] text-white' : 'text-[#121211]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Form Guide</span>
          </button>

          <button
            onClick={() => {
              setCurrentTab('settings');
              setMobileMenuOpen(false);
            }}
            className={`flex w-full items-center gap-2.5 px-3 py-2 text-sm rounded-md ${
              currentTab === 'settings' ? 'bg-[#121211] text-white' : 'text-[#121211]'
            }`}
          >
            <SettingsIcon className="h-4 w-4" />
            <span>Settings</span>
          </button>

          <div className="pt-2 border-t border-[#E6E6E3] space-y-2">
            {!isSubscribed && (
              <div className="space-y-1">
                <a
                  href={paymentLink}
                  target="_self"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-md border border-[#121211] bg-[#d9fa75] hover:bg-[#e4ff9c] text-[#121211] py-2 text-sm font-semibold"
                >
                  <span>Subscribe Monthly</span>
                </a>
                <p className="text-center text-[11px] text-[#5C5A55]">
                  {AUTO_RENEWAL_NOTICE}
                </p>
              </div>
            )}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenNewProject();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#1D4ED8] text-white py-2 text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              <span>New Idea</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
