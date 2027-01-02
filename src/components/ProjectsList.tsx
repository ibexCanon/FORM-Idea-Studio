import React from 'react';
import { Layers, Plus, Compass, Calendar, ArrowRight, Trash2 } from 'lucide-react';
import { useProject } from '../context/ProjectContext.tsx';
import { getStageInfo } from '../lib/stages.ts';

interface ProjectsListProps {
  onSelectAndOpen: (id: string) => void;
  onOpenNewProject: () => void;
}

export const ProjectsList: React.FC<ProjectsListProps> = ({
  onSelectAndOpen,
  onOpenNewProject
}) => {
  const { projects, currentProject, selectProject, deleteCurrentProject } = useProject();

  return (
    <div className="mx-auto max-w-5xl py-10 px-4 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E6E3] pb-6">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
            PROJECT INVENTORY
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#121211] mt-1">
            All Studio Projects ({projects.length})
          </h1>
          <p className="text-xs text-[#6B6964] mt-1">
            Track and revisit your active initiatives across all six development stages.
          </p>
        </div>

        <button
          onClick={onOpenNewProject}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#121211] hover:bg-neutral-800 text-white px-4 py-2 text-xs font-semibold shadow-xs transition-colors self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Project Idea</span>
        </button>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D8D4] p-12 text-center bg-white">
          <Layers className="mx-auto h-10 w-10 text-[#A9A8A4]" />
          <h3 className="mt-3 text-base font-semibold text-[#121211]">No projects created yet</h3>
          <p className="mt-1 text-xs text-[#6B6964] max-w-sm mx-auto">
            Form is designed around developing one meaningful outcome at a time. Start with an idea.
          </p>
          <button
            onClick={onOpenNewProject}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#121211] text-white px-5 py-2.5 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create First Project</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map(p => {
            const stageInfo = getStageInfo(p.currentStage);
            const isCurrent = p.id === currentProject?.id;

            return (
              <div
                key={p.id}
                className={`rounded-xl border p-5 shadow-2xs transition-all flex flex-col justify-between ${
                  isCurrent
                    ? 'border-[#121211] bg-white ring-1 ring-[#121211]'
                    : 'border-[#E6E6E3] bg-white hover:border-[#D8D8D4]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-[#121211] text-white px-2 py-0.5 font-mono text-[9px] font-bold uppercase">
                      Stage {stageInfo.number}: {stageInfo.name}
                    </span>
                    <span className="flex items-center gap-1 font-mono text-[10px] text-[#5C5A55]">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      <span>{new Date(p.updatedAt).toLocaleDateString()}</span>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#121211] tracking-tight">{p.title}</h3>
                  <p className="text-xs text-[#6B6964] line-clamp-3 leading-relaxed">
                    {p.currentConcept || p.description || 'No description recorded yet.'}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#F0F0EE] flex items-center justify-between">
                  <div className="text-[11px] text-[#6B6964]">
                    Status: <span className="font-mono uppercase font-semibold text-[#121211]">{p.status}</span>
                  </div>

                  <button
                    onClick={() => onSelectAndOpen(p.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <span>Open in Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
