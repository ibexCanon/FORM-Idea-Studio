import React, { useState } from 'react';
import {
  User as UserIcon,
  ShieldCheck,
  Trash2,
  LogOut,
  AlertTriangle,
  Lock,
  Database,
  CheckCircle2,
  FileDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useProject } from '../context/ProjectContext.tsx';
import { useSubscription } from '../context/SubscriptionContext.tsx';
import { AUTO_RENEWAL_NOTICE } from '../lib/legal.ts';

interface SettingsViewProps {
  onOpenExport?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onOpenExport }) => {
  const { user, logout } = useAuth();
  const { currentProject, deleteCurrentProject } = useProject();
  const { isSubscribed, paymentLink } = useSubscription();
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleDeleteProject = async () => {
    if (confirmInput !== currentProject?.title) return;
    setDeleting(true);
    try {
      await deleteCurrentProject();
      setDeleteConfirmOpen(false);
      setConfirmInput('');
    } catch (err) {
      console.error('Failed to delete project:', err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl py-10 px-4 sm:px-6 space-y-10">
      {/* Settings Header */}
      <div className="border-b border-[#E6E6E3] pb-6">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
          STUDIO SETTINGS & DATA
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#121211] mt-1">
          Settings & Account
        </h1>
        <p className="text-xs text-[#6B6964] mt-1">
          Manage your account profile, privacy controls, and project governance.
        </p>
      </div>

      {/* Account Profile Card */}
      <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#121211] text-white flex items-center justify-center font-mono font-bold text-sm">
            {user?.name ? user.name[0] : 'U'}
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#121211]">{user?.name || 'Studio Member'}</h3>
            <p className="text-xs font-mono text-[#6B6964]">{user?.email}</p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#F0F0EE] flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-[#6B6964]">
            Member since: <span className="font-mono text-[#121211]">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active'}</span>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Subscription Card */}
      <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[#121211]">
            <CheckCircle2 className={`h-4 w-4 ${isSubscribed ? 'text-emerald-700' : 'text-[#5C5A55]'}`} aria-hidden="true" />
            <span>{isSubscribed ? 'Full Access Unlocked' : 'FORM Monthly Subscription'}</span>
          </div>
          <p className="text-xs text-[#5C5A55]">
            {isSubscribed
              ? 'You have full access to the Idea Stress-Test Loop (Examine stage and Reality Check voice).'
              : 'Unlock the Idea Stress-Test Loop, including the Examine stage and Reality Check voice.'}
          </p>
          {!isSubscribed && (
            <p className="text-[11px] font-medium text-[#525650]">
              {AUTO_RENEWAL_NOTICE}
            </p>
          )}
        </div>

        {!isSubscribed && (
          <a
            href={paymentLink}
            target="_self"
            className="inline-flex shrink-0 items-center justify-center rounded-md border border-[#121211] bg-[#d9fa75] hover:bg-[#e4ff9c] text-[#121211] px-4 py-2 text-xs font-semibold transition-colors"
          >
            Subscribe Monthly
          </a>
        )}
      </div>

      {/* Privacy, Security & AI Governance */}
      <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#121211]">
          <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
          <span>Form Privacy & AI Governance Architecture</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#33322E]">
          <div className="rounded-lg bg-[#FAF9F6] p-3.5 border border-[#E6E6E3] space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-[#121211]">
              <Lock className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>Isolated Data Boundaries</span>
            </div>
            <p className="text-[11px] text-[#6B6964] leading-relaxed">
              Every project, decision, and message is private and partitioned strictly to your authenticated session.
            </p>
          </div>

          <div className="rounded-lg bg-[#FAF9F6] p-3.5 border border-[#E6E6E3] space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-[#121211]">
              <Database className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>Server-Side Secret Protection</span>
            </div>
            <p className="text-[11px] text-[#6B6964] leading-relaxed">
              Gemini API keys and database credentials reside exclusively on the server, never exposed in client payloads.
            </p>
          </div>
        </div>

        {onOpenExport && currentProject && (
          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs text-[#6B6964]">Need an offline backup of your work?</span>
            <button
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white hover:bg-[#F6F6F4] px-3 py-1.5 text-xs font-medium text-[#121211]"
            >
              <FileDown className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>Export Full Dossier</span>
            </button>
          </div>
        )}
      </div>

      {/* Danger Zone: Project Deletion */}
      {currentProject && (
        <div className="rounded-xl border border-red-200 bg-red-50/40 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-red-900">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <span>Danger Zone — Delete Current Project</span>
          </div>

          <p className="text-xs text-red-900/80 leading-relaxed">
            Permanently delete <strong className="text-red-950 font-semibold">{currentProject.title}</strong>, including all associated dialogue history, confirmed decisions, assumptions, evidence records, and roadmap items. This operation cannot be undone.
          </p>

          {!deleteConfirmOpen ? (
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete This Project</span>
            </button>
          ) : (
            <div className="rounded-lg border border-red-300 bg-white p-4 space-y-3 max-w-md">
              <label htmlFor="delete-project-confirm" className="block text-xs font-medium text-red-900">
                To confirm deletion, please type the exact project title:
                <br />
                <span className="font-mono font-bold text-red-950 select-all">
                  {currentProject.title}
                </span>
              </label>
              <input
                id="delete-project-confirm"
                type="text"
                value={confirmInput}
                onChange={e => setConfirmInput(e.target.value)}
                placeholder="Type project title here..."
                className="w-full rounded border border-red-300 p-2 text-xs text-[#121211] placeholder:text-[#6B6964] focus:border-red-600"
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setDeleteConfirmOpen(false);
                    setConfirmInput('');
                  }}
                  className="rounded border border-[#E6E6E3] px-3 py-1.5 text-xs font-medium text-[#6B6964] hover:bg-[#F6F6F4]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteProject}
                  disabled={confirmInput !== currentProject.title || deleting}
                  className="rounded bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white px-3.5 py-1.5 text-xs font-semibold"
                >
                  {deleting ? 'Deleting...' : 'Permanently Delete'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
