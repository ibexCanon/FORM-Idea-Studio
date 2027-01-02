import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  RotateCcw,
  Archive,
  Plus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  History,
  X
} from 'lucide-react';
import { Decision, DecisionStatus } from '../types/index.ts';
import { useProject } from '../context/ProjectContext.tsx';

export const DecisionsView: React.FC = () => {
  const { decisions, confirmDecision, proposeDecision, updateDecisionStatus } = useProject();
  const [filter, setFilter] = useState<'all' | DecisionStatus>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [statement, setStatement] = useState('');
  const [rationale, setRationale] = useState('');
  const [alternatives, setAlternatives] = useState('');
  const [selectedHistoryDecision, setSelectedHistoryDecision] = useState<Decision | null>(null);

  const filteredDecisions = decisions.filter(d => {
    if (filter === 'all') return true;
    return d.status === filter;
  });

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statement.trim() || !rationale.trim()) return;
    await proposeDecision(
      statement.trim(),
      rationale.trim()
    );
    setStatement('');
    setRationale('');
    setAlternatives('');
    setShowAddModal(false);
  };

  const statusBadge = (status: DecisionStatus) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
            <CheckCircle2 className="h-3 w-3" />
            <span>CONFIRMED</span>
          </span>
        );
      case 'proposed':
        return (
          <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
            <ShieldAlert className="h-3 w-3" />
            <span>PROPOSED</span>
          </span>
        );
      case 'reconsider':
        return (
          <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-800">
            <RotateCcw className="h-3 w-3" />
            <span>RECONSIDER</span>
          </span>
        );
      case 'superseded':
        return (
          <span className="inline-flex items-center gap-1 rounded bg-neutral-200 px-2 py-0.5 font-mono text-[10px] font-semibold text-neutral-700">
            <Archive className="h-3 w-3" />
            <span>SUPERSEDED</span>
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
            Decision Log & Governance
          </h2>
          <p className="text-xs text-[#6B6964] mt-0.5">
            Explicitly confirmed project commitments. AI proposals remain non-binding until you approve.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#121211] hover:bg-neutral-800 text-white px-3 py-1.5 text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Record Decision</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 border-b border-[#E6E6E3] pb-2 text-xs">
        {(['all', 'confirmed', 'proposed', 'reconsider', 'superseded'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-md px-2.5 py-1 font-medium capitalize transition-colors ${
              filter === tab
                ? 'bg-[#121211] text-white'
                : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
            }`}
          >
            {tab} ({tab === 'all' ? decisions.length : decisions.filter(d => d.status === tab).length})
          </button>
        ))}
      </div>

      {/* Decisions List */}
      {filteredDecisions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D8D8D4] p-8 text-center bg-white">
          <ShieldCheck className="mx-auto h-8 w-8 text-[#A9A8A4]" />
          <h3 className="mt-2 text-sm font-semibold text-[#121211]">No decisions in this view</h3>
          <p className="mt-1 text-xs text-[#6B6964]">
            {filter === 'all'
              ? 'Decisions arise naturally through conversation or you can record one directly.'
              : `No decisions currently flagged as "${filter}".`}
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white px-3 py-1.5 text-xs font-medium text-[#121211] hover:bg-[#F6F6F4]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Record First Decision</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredDecisions.map(d => (
            <div
              key={d.id}
              className="rounded-xl border border-[#E6E6E3] bg-white p-4 shadow-2xs transition-all hover:border-[#D8D8D4]"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {statusBadge(d.status)}
                    <span className="font-mono text-[10px] text-[#5C5A55]">
                      {new Date(d.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#121211]">{d.statement}</h3>
                </div>

                {/* Status action buttons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {d.status === 'proposed' && (
                    <button
                      onClick={() => confirmDecision(d.id)}
                      className="inline-flex items-center gap-1 rounded bg-[#1D4ED8] hover:bg-blue-700 text-white px-2.5 py-1 text-xs font-medium shadow-2xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Confirm</span>
                    </button>
                  )}

                  {d.status === 'confirmed' && (
                    <button
                      onClick={() => updateDecisionStatus(d.id, 'reconsider')}
                      className="inline-flex items-center gap-1 rounded border border-[#E6E6E3] text-[#6B6964] hover:text-rose-700 hover:border-rose-300 px-2.5 py-1 text-xs"
                      title="Flag for reconsideration based on new evidence"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reconsider</span>
                    </button>
                  )}

                  {d.status === 'reconsider' && (
                    <button
                      onClick={() => updateDecisionStatus(d.id, 'confirmed')}
                      className="inline-flex items-center gap-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 text-xs font-medium"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Re-affirm</span>
                    </button>
                  )}

                  {d.status !== 'superseded' && (
                    <button
                      type="button"
                      onClick={() => updateDecisionStatus(d.id, 'superseded')}
                      className="rounded border border-[#E6E6E3] text-[#5C5A55] hover:text-[#121211] p-1 text-xs"
                      title="Mark as Superseded by newer decision"
                      aria-label={`Mark decision "${d.statement}" as superseded`}
                    >
                      <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  {d.history && d.history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedHistoryDecision(d)}
                      className="rounded border border-[#E6E6E3] text-[#5C5A55] hover:text-[#121211] p-1 text-xs"
                      title="View revision audit history"
                      aria-label={`View revision history for decision "${d.statement}"`}
                    >
                      <History className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Rationale & Alternatives */}
              <div className="mt-2.5 rounded-lg bg-[#FAF9F6] p-3 text-xs text-[#33322E] space-y-1.5">
                <div>
                  <strong className="text-[#121211] font-semibold">Rationale: </strong>
                  {d.rationale}
                </div>
                {d.alternativesConsidered && d.alternativesConsidered.length > 0 && (
                  <div className="text-[#6B6964] text-[11px]">
                    <strong className="text-[#44423E]">Alternatives Considered: </strong>
                    {d.alternativesConsidered.join(', ')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Record Decision Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3">
              <h3 className="text-sm font-bold text-[#121211]">Record Explicit Decision</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close record decision dialog"
                className="text-[#5C5A55] hover:text-[#121211] rounded p-1"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Decision Statement <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={statement}
                  onChange={e => setStatement(e.target.value)}
                  placeholder="e.g. Operate as a non-profit cooperative rather than commercial LLC"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs focus:border-[#121211] focus:ring-1 focus:ring-[#121211] outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Reasoning & Rationale <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={rationale}
                  onChange={e => setRationale(e.target.value)}
                  placeholder="Why is this the soundest choice given our goals, evidence, and constraints?"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs focus:border-[#121211] focus:ring-1 focus:ring-[#121211] outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Alternatives Considered (optional)
                </label>
                <input
                  type="text"
                  value={alternatives}
                  onChange={e => setAlternatives(e.target.value)}
                  placeholder="e.g. Sole proprietorship, informal neighborhood spreadsheet"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs focus:border-[#121211] focus:ring-1 focus:ring-[#121211] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E6E3]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-md border border-[#E6E6E3] px-3 py-1.5 font-medium text-[#6B6964] hover:bg-[#F6F6F4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#121211] px-3.5 py-1.5 font-semibold text-white hover:bg-neutral-800"
                >
                  Record Confirmed Decision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Audit Modal */}
      {selectedHistoryDecision && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3">
              <h3 className="text-sm font-bold text-[#121211]">Decision Audit Trail</h3>
              <button
                type="button"
                onClick={() => setSelectedHistoryDecision(null)}
                aria-label="Close decision audit trail dialog"
                className="text-[#5C5A55] hover:text-[#121211] rounded p-1"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3">
              <div className="text-xs font-semibold text-[#121211]">
                {selectedHistoryDecision.statement}
              </div>
              <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                {selectedHistoryDecision.history.map((h, i) => (
                  <div key={i} className="rounded bg-[#FAF9F6] p-2 border border-[#E6E6E3] text-[11px]">
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#6B6964]">
                      <span>{new Date(h.timestamp).toLocaleString()}</span>
                      <span className="font-bold uppercase text-[#121211]">{h.status}</span>
                    </div>
                    {h.note && <p className="mt-1 text-[#33322E]">{h.note}</p>}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setSelectedHistoryDecision(null)}
                className="rounded-md bg-[#121211] px-3 py-1.5 text-xs text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
