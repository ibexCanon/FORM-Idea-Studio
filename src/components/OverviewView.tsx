import React, { useState } from 'react';
import {
  FileText,
  Edit2,
  Check,
  X,
  Target,
  Users,
  Compass,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import { useProject } from '../context/ProjectContext.tsx';
import { getStageInfo } from '../lib/stages.ts';

export const OverviewView: React.FC = () => {
  const { currentProject, decisions, assumptions, milestones, updateProjectDetails } = useProject();

  const [isEditing, setIsEditing] = useState(false);
  const [concept, setConcept] = useState(currentProject?.currentConcept || '');
  const [targetAudience, setTargetAudience] = useState(currentProject?.targetAudience || '');
  const [successDef, setSuccessDef] = useState(currentProject?.successDefinition || '');
  const [intention, setIntention] = useState(currentProject?.originalIntention || '');

  if (!currentProject) return null;

  const stageInfo = getStageInfo(currentProject.currentStage);
  const confirmedDecisions = decisions.filter(d => d.status === 'confirmed');

  const handleSave = async () => {
    await updateProjectDetails({
      currentConcept: concept,
      targetAudience,
      successDefinition: successDef,
      originalIntention: intention
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E6E3] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
              Executive Brief
            </span>
            <span className="text-[#8E8D88]">•</span>
            <span className="font-mono text-[10px] text-[#1D4ED8] font-semibold uppercase">
              Stage {stageInfo.number}: {stageInfo.name}
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[#121211] mt-0.5">
            {currentProject.title}
          </h2>
        </div>

        <div>
          {isEditing ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditing(false)}
                className="inline-flex items-center gap-1 rounded-md border border-[#E6E6E3] px-3 py-1.5 text-xs text-[#6B6964] hover:bg-[#F6F6F4]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-1 rounded-md bg-[#121211] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Save Refinements</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setConcept(currentProject.currentConcept || '');
                setTargetAudience(currentProject.targetAudience || '');
                setSuccessDef(currentProject.successDefinition || '');
                setIntention(currentProject.originalIntention || '');
                setIsEditing(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white px-3 py-1.5 text-xs font-medium text-[#121211] hover:bg-[#F6F6F4]"
            >
              <Edit2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>Edit Brief</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Concept Card */}
      <div className="rounded-xl border border-[#E6E6E3] bg-white p-6 shadow-2xs space-y-4">
        <div>
          <span className="font-mono text-[10px] uppercase font-bold text-[#6B6964]">
            Concept Definition
          </span>
          {isEditing ? (
            <textarea
              rows={3}
              value={concept}
              onChange={e => setConcept(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#D8D8D4] p-2 text-xs focus:border-[#121211] outline-none"
            />
          ) : (
            <p className="mt-1 text-sm font-medium text-[#121211] leading-relaxed">
              {currentProject.currentConcept || currentProject.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#F0F0EE]">
          {/* Target Audience */}
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold text-[#6B6964]">
              <Users className="h-3 w-3 text-[#1D4ED8]" />
              <span>Target Beneficiaries & Audience</span>
            </div>
            {isEditing ? (
              <input
                type="text"
                value={targetAudience}
                onChange={e => setTargetAudience(e.target.value)}
                placeholder="Who specifically benefits?"
                className="mt-1 w-full rounded-md border border-[#D8D8D4] p-1.5 text-xs outline-none"
              />
            ) : (
              <p className="mt-1 text-xs text-[#33322E]">
                {currentProject.targetAudience || 'Not yet defined.'}
              </p>
            )}
          </div>

          {/* Definition of Success */}
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold text-[#6B6964]">
              <Target className="h-3 w-3 text-[#1D4ED8]" />
              <span>Definition of Success</span>
            </div>
            {isEditing ? (
              <input
                type="text"
                value={successDef}
                onChange={e => setSuccessDef(e.target.value)}
                placeholder="What does success look like in tangible terms?"
                className="mt-1 w-full rounded-md border border-[#D8D8D4] p-1.5 text-xs outline-none"
              />
            ) : (
              <p className="mt-1 text-xs text-[#33322E]">
                {currentProject.successDefinition || 'Not yet defined.'}
              </p>
            )}
          </div>
        </div>

        {/* Original Intention */}
        <div className="pt-4 border-t border-[#F0F0EE]">
          <div className="font-mono text-[10px] uppercase font-bold text-[#6B6964]">
            Original Intention (Preserved Voice)
          </div>
          {isEditing ? (
            <textarea
              rows={2}
              value={intention}
              onChange={e => setIntention(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
            />
          ) : (
            <p className="mt-1 text-xs text-[#6B6964] italic">
              "{currentProject.originalIntention || currentProject.description}"
            </p>
          )}
        </div>
      </div>

      {/* Snapshot Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Confirmed Decisions */}
        <div className="rounded-xl border border-[#E6E6E3] bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EE]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#121211]">
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
              <span>Confirmed Decisions</span>
            </div>
            <span className="font-mono text-xs font-bold text-[#121211]">
              {confirmedDecisions.length}
            </span>
          </div>
          <div className="mt-2 space-y-1.5 text-xs">
            {confirmedDecisions.slice(0, 3).map(d => (
              <div key={d.id} className="text-[#33322E] line-clamp-1">
                • {d.statement}
              </div>
            ))}
            {confirmedDecisions.length === 0 && (
              <span className="text-[#5C5A55] text-[11px] italic">None confirmed yet</span>
            )}
          </div>
        </div>

        {/* Assumptions */}
        <div className="rounded-xl border border-[#E6E6E3] bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EE]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#121211]">
              <AlertCircle className="h-4 w-4 text-amber-700" aria-hidden="true" />
              <span>Assumptions</span>
            </div>
            <span className="font-mono text-xs font-bold text-[#121211]">
              {assumptions.length}
            </span>
          </div>
          <div className="mt-2 space-y-1.5 text-xs">
            {assumptions.slice(0, 3).map(a => (
              <div key={a.id} className="text-[#33322E] line-clamp-1">
                • [{a.status}] {a.statement}
              </div>
            ))}
            {assumptions.length === 0 && (
              <span className="text-[#5C5A55] text-[11px] italic">No assumptions logged</span>
            )}
          </div>
        </div>

        {/* Milestones */}
        <div className="rounded-xl border border-[#E6E6E3] bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between pb-2 border-b border-[#F0F0EE]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#121211]">
              <Compass className="h-4 w-4 text-purple-700" aria-hidden="true" />
              <span>Milestones</span>
            </div>
            <span className="font-mono text-xs font-bold text-[#121211]">
              {milestones.length}
            </span>
          </div>
          <div className="mt-2 space-y-1.5 text-xs">
            {milestones.slice(0, 3).map(m => (
              <div key={m.id} className="text-[#33322E] line-clamp-1">
                • {m.title}
              </div>
            ))}
            {milestones.length === 0 && (
              <span className="text-[#5C5A55] text-[11px] italic">No milestones defined</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
