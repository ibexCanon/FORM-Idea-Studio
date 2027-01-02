import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  X,
  RefreshCw,
  Tag
} from 'lucide-react';
import { Milestone, Task, TaskPriority, TaskStatus } from '../types/index.ts';
import { useProject } from '../context/ProjectContext.tsx';

export const RoadmapView: React.FC = () => {
  const {
    currentProject,
    milestones,
    tasks,
    addMilestone,
    addTask,
    toggleTaskStatus,
    approveAiTask,
    deleteTask,
    generateRoadmap,
    generatingRoadmap
  } = useProject();

  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showAddMilestoneModal, setShowAddMilestoneModal] = useState(false);

  // New task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');
  const [taskMilestoneId, setTaskMilestoneId] = useState('');

  // New milestone form state
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneDesc, setMilestoneDesc] = useState('');

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    await addTask(taskTitle.trim(), taskPriority, taskMilestoneId || undefined);
    setTaskTitle('');
    setShowAddTaskModal(false);
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!milestoneTitle.trim()) return;
    await addMilestone(milestoneTitle.trim(), milestoneDesc.trim());
    setMilestoneTitle('');
    setMilestoneDesc('');
    setShowAddMilestoneModal(false);
  };

  const priorityBadge = (p: TaskPriority) => {
    switch (p) {
      case 'high':
        return (
          <span className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 font-mono text-[9px] font-bold text-rose-700 uppercase">
            High
          </span>
        );
      case 'medium':
        return (
          <span className="rounded bg-blue-50 border border-blue-200 px-1.5 py-0.5 font-mono text-[9px] font-medium text-blue-700 uppercase">
            Med
          </span>
        );
      case 'low':
      default:
        return (
          <span className="rounded bg-neutral-100 border border-neutral-200 px-1.5 py-0.5 font-mono text-[9px] text-[#6B6964] uppercase">
            Low
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E6E3] pb-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#121211]">
            Execution Roadmap & Milestones
          </h2>
          <p className="text-xs text-[#6B6964] mt-0.5">
            Translate validated intentions into sequenced, realistic momentum.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => generateRoadmap()}
            disabled={generatingRoadmap}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white hover:bg-[#F6F6F4] text-[#121211] px-3 py-1.5 text-xs font-medium transition-colors shadow-2xs"
          >
            {generatingRoadmap ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#1D4ED8]" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" />
            )}
            <span>{generatingRoadmap ? 'Synthesizing...' : 'AI Roadmap Synthesis'}</span>
          </button>

          <button
            onClick={() => setShowAddTaskModal(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#121211] hover:bg-neutral-800 text-white px-3 py-1.5 text-xs font-semibold shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Action</span>
          </button>
        </div>
      </div>

      {/* Immediate Next Best Action Hero Card */}
      {currentProject?.nextRecommendedAction && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 shadow-2xs">
          <div className="flex items-center gap-2 text-[#1D4ED8] mb-1">
            <ArrowRight className="h-4 w-4 shrink-0" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
              Immediate Next Best Action
            </span>
          </div>
          <p className="text-sm font-semibold text-blue-950 mt-1">
            {currentProject.nextRecommendedAction}
          </p>
          <p className="text-xs text-blue-800/80 mt-1">
            Tackling this action first addresses the primary point of uncertainty and unlocks the next sequence of decisions.
          </p>
        </div>
      )}

      {/* Milestones & Tasks Sections */}
      {milestones.length === 0 && tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D8D8D4] p-8 text-center bg-white">
          <Clock className="mx-auto h-8 w-8 text-[#A9A8A4]" />
          <h3 className="mt-2 text-sm font-semibold text-[#121211]">No roadmap items established</h3>
          <p className="mt-1 text-xs text-[#6B6964] max-w-sm mx-auto">
            Generate an initial structured plan from your decisions and assumptions, or add custom milestones manually.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <button
              onClick={() => generateRoadmap()}
              disabled={generatingRoadmap}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] text-white px-3 py-1.5 text-xs font-medium hover:bg-blue-700"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Generate Initial Roadmap</span>
            </button>
            <button
              onClick={() => setShowAddMilestoneModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white px-3 py-1.5 text-xs font-medium text-[#121211] hover:bg-[#F6F6F4]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Custom Milestone</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {milestones.map((m, mIdx) => {
            const milestoneTasks = tasks.filter(t => t.milestoneId === m.id);
            const completedCount = milestoneTasks.filter(t => t.status === 'completed').length;

            return (
              <div
                key={m.id}
                className="rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xs space-y-3"
              >
                {/* Milestone Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0F0EE] pb-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#121211] text-white px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">
                        Milestone {mIdx + 1}
                      </span>
                      {m.targetDate && (
                        <span className="flex items-center gap-1 text-[11px] font-mono text-[#6B6964]">
                          <Calendar className="h-3 w-3" />
                          <span>{m.targetDate}</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#121211]">{m.title}</h3>
                    {m.description && (
                      <p className="text-xs text-[#6B6964]">{m.description}</p>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="font-mono text-xs text-[#6B6964]">
                      {completedCount}/{milestoneTasks.length} Completed
                    </span>
                  </div>
                </div>

                {/* Milestone Tasks */}
                <div className="space-y-2">
                  {milestoneTasks.length === 0 ? (
                    <p className="text-xs text-[#5C5A55] italic py-1">No tasks in this milestone.</p>
                  ) : (
                    milestoneTasks.map(t => {
                      const isDone = t.status === 'completed';

                      return (
                        <div
                          key={t.id}
                          className={`flex items-start justify-between gap-3 rounded-lg border p-3 transition-colors ${
                            isDone
                              ? 'bg-[#FAF9F6] border-[#E6E6E3] opacity-75'
                              : 'bg-white border-[#E6E6E3] hover:border-[#D8D8D4]'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <button
                              onClick={() => toggleTaskStatus(t.id)}
                              className="mt-0.5 text-[#121211] hover:text-[#1D4ED8] transition-colors"
                              aria-label={isDone ? 'Mark in progress' : 'Mark complete'}
                            >
                              {isDone ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <Circle className="h-4 w-4 text-[#A9A8A4]" />
                              )}
                            </button>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-xs font-semibold ${
                                    isDone ? 'line-through text-[#6B6964]' : 'text-[#121211]'
                                  }`}
                                >
                                  {t.title}
                                </span>
                                {priorityBadge(t.priority)}
                                {t.estimatedEffort && (
                                  <span className="font-mono text-[10px] text-[#5C5A55]">
                                    {t.estimatedEffort}
                                  </span>
                                )}
                              </div>
                              {t.description && (
                                <p className="text-[11px] text-[#6B6964]">{t.description}</p>
                              )}

                              {t.isAiRecommended && !t.isUserApproved && (
                                <div className="flex items-center gap-2 pt-1">
                                  <span className="font-mono text-[9px] uppercase text-amber-700 bg-amber-50 px-1 rounded">
                                    AI Suggested
                                  </span>
                                  <button
                                    onClick={() => approveAiTask(t.id)}
                                    className="text-[11px] text-[#1D4ED8] hover:underline font-medium"
                                  >
                                    Approve & Commit
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => deleteTask(t.id)}
                            className="p-1 text-[#5C5A55] hover:text-red-700 rounded transition-colors"
                            title="Delete task"
                            aria-label={`Delete task: ${t.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}

          {/* Unassigned Tasks */}
          {tasks.filter(t => !t.milestoneId).length > 0 && (
            <div className="rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-[#121211]">Stand-Alone Action Items</h3>
              <div className="space-y-2">
                {tasks
                  .filter(t => !t.milestoneId)
                  .map(t => {
                    const isDone = t.status === 'completed';

                    return (
                      <div
                        key={t.id}
                        className={`flex items-start justify-between gap-3 rounded-lg border p-3 ${
                          isDone ? 'bg-[#FAF9F6] border-[#E6E6E3] opacity-75' : 'bg-white border-[#E6E6E3]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => toggleTaskStatus(t.id)}
                            className="mt-0.5 text-[#121211] hover:text-[#1D4ED8]"
                            aria-label={isDone ? `Mark "${t.title}" in progress` : `Mark "${t.title}" complete`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                            ) : (
                              <Circle className="h-4 w-4 text-[#5C5A55]" aria-hidden="true" />
                            )}
                          </button>
                          <div>
                            <span
                              className={`text-xs font-semibold ${
                                isDone ? 'line-through text-[#5C5A55]' : 'text-[#121211]'
                              }`}
                            >
                              {t.title}
                            </span>
                            {t.description && (
                              <p className="text-[11px] text-[#5C5A55] mt-0.5">{t.description}</p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteTask(t.id)}
                          className="p-1 text-[#5C5A55] hover:text-red-700 rounded"
                          aria-label={`Delete task: ${t.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Task Modal */}
      {showAddTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3">
              <h3 className="text-sm font-bold text-[#121211]">Add Action Item</h3>
              <button
                type="button"
                onClick={() => setShowAddTaskModal(false)}
                aria-label="Close add action item dialog"
                className="text-[#5C5A55] hover:text-[#121211] rounded p-1"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddTask} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={e => setTaskTitle(e.target.value)}
                  placeholder="e.g. Schedule 15-minute presentation with library board"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">Priority</label>
                <select
                  value={taskPriority}
                  onChange={e => setTaskPriority(e.target.value as TaskPriority)}
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                >
                  <option value="high">High (Blocks progress)</option>
                  <option value="medium">Medium (Standard priority)</option>
                  <option value="low">Low (Nice to have / background)</option>
                </select>
              </div>

              {milestones.length > 0 && (
                <div>
                  <label className="block font-medium text-[#121211] mb-1">Assign to Milestone</label>
                  <select
                    value={taskMilestoneId}
                    onChange={e => setTaskMilestoneId(e.target.value)}
                    className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                  >
                    <option value="">None / Standalone</option>
                    {milestones.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E6E3]">
                <button
                  type="button"
                  onClick={() => setShowAddTaskModal(false)}
                  className="rounded-md border border-[#E6E6E3] px-3 py-1.5 font-medium text-[#6B6964] hover:bg-[#F6F6F4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#121211] px-3.5 py-1.5 font-semibold text-white hover:bg-neutral-800"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Milestone Modal */}
      {showAddMilestoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3">
              <h3 className="text-sm font-bold text-[#121211]">Create Milestone</h3>
              <button
                type="button"
                onClick={() => setShowAddMilestoneModal(false)}
                aria-label="Close create milestone dialog"
                className="text-[#5C5A55] hover:text-[#121211] rounded p-1"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddMilestone} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Milestone Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={milestoneTitle}
                  onChange={e => setMilestoneTitle(e.target.value)}
                  placeholder="e.g. Phase 1: Prototype Pilot Release"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={milestoneDesc}
                  onChange={e => setMilestoneDesc(e.target.value)}
                  placeholder="What marks this milestone as achieved?"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E6E3]">
                <button
                  type="button"
                  onClick={() => setShowAddMilestoneModal(false)}
                  className="rounded-md border border-[#E6E6E3] px-3 py-1.5 font-medium text-[#6B6964] hover:bg-[#F6F6F4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#121211] px-3.5 py-1.5 font-semibold text-white hover:bg-neutral-800"
                >
                  Create Milestone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
