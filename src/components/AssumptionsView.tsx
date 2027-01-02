import React, { useState } from 'react';
import {
  AlertCircle,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Link,
  BookOpen,
  X,
  FileCheck2,
  ExternalLink
} from 'lucide-react';
import { Assumption, Evidence, AssumptionStatus, AssumptionImportance, EvidenceSourceType } from '../types/index.ts';
import { useProject } from '../context/ProjectContext.tsx';

export const AssumptionsView: React.FC = () => {
  const {
    assumptions,
    evidence,
    addAssumption,
    updateAssumption,
    deleteAssumption,
    addEvidence,
    deleteEvidence
  } = useProject();

  const [activeTab, setActiveTab] = useState<'assumptions' | 'evidence'>('assumptions');
  const [filterStatus, setFilterStatus] = useState<'all' | AssumptionStatus>('all');

  // Modals
  const [showAddAssumptionModal, setShowAddAssumptionModal] = useState(false);
  const [showAddEvidenceModal, setShowAddEvidenceModal] = useState(false);

  // New Assumption form
  const [statement, setStatement] = useState('');
  const [importance, setImportance] = useState<AssumptionImportance>('high');
  const [verificationMethod, setVerificationMethod] = useState('');
  const [potentialImpact, setPotentialImpact] = useState('');

  // New Evidence form
  const [evidenceDesc, setEvidenceDesc] = useState('');
  const [sourceType, setSourceType] = useState<EvidenceSourceType>('user_interview');
  const [findings, setFindings] = useState('');
  const [limitations, setLimitations] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [linkedAssumptionId, setLinkedAssumptionId] = useState('');

  const filteredAssumptions = assumptions.filter(a => {
    if (filterStatus === 'all') return true;
    return a.status === filterStatus;
  });

  const handleAddAssumption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statement.trim()) return;
    await addAssumption({
      statement: statement.trim(),
      importance,
      verificationMethod: verificationMethod.trim() || 'Rapid prototype interview or observation',
      potentialImpact: potentialImpact.trim(),
      status: 'untested',
      confidence: 50
    });
    setStatement('');
    setVerificationMethod('');
    setPotentialImpact('');
    setShowAddAssumptionModal(false);
  };

  const handleAddEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidenceDesc.trim() || !findings.trim()) return;
    await addEvidence({
      description: evidenceDesc.trim(),
      sourceType,
      findings: findings.trim(),
      limitations: limitations.trim(),
      sourceUrl: sourceUrl.trim(),
      relatedAssumptionIds: linkedAssumptionId ? [linkedAssumptionId] : []
    });
    setEvidenceDesc('');
    setFindings('');
    setLimitations('');
    setSourceUrl('');
    setLinkedAssumptionId('');
    setShowAddEvidenceModal(false);
  };

  const statusColor = (status: AssumptionStatus) => {
    switch (status) {
      case 'supported':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'contradicted':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'testing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'inconclusive':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'untested':
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  const importanceColor = (imp: AssumptionImportance) => {
    switch (imp) {
      case 'critical':
        return 'text-rose-700 bg-rose-50 border-rose-200 font-bold';
      case 'high':
        return 'text-amber-700 bg-amber-50 border-amber-200 font-semibold';
      case 'medium':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'low':
        return 'text-neutral-600 bg-neutral-100 border-neutral-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E6E3] pb-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#121211]">
            Assumptions & Evidence Register
          </h2>
          <p className="text-xs text-[#6B6964] mt-0.5">
            Principle 5: Separate facts from assumptions. Never commit resources based on unverified speculation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'assumptions' ? (
            <button
              onClick={() => setShowAddAssumptionModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#121211] hover:bg-neutral-800 text-white px-3 py-1.5 text-xs font-semibold shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Catalog Assumption</span>
            </button>
          ) : (
            <button
              onClick={() => setShowAddEvidenceModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#121211] hover:bg-neutral-800 text-white px-3 py-1.5 text-xs font-semibold shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Record Evidence</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Mode Tabs */}
      <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-2 text-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('assumptions')}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
              activeTab === 'assumptions'
                ? 'bg-[#121211] text-white'
                : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
            }`}
          >
            Assumptions ({assumptions.length})
          </button>
          <button
            onClick={() => setActiveTab('evidence')}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
              activeTab === 'evidence'
                ? 'bg-[#121211] text-white'
                : 'text-[#6B6964] hover:bg-[#F0F0EE] hover:text-[#121211]'
            }`}
          >
            Documented Evidence ({evidence.length})
          </button>
        </div>

        {activeTab === 'assumptions' && (
          <div className="hidden sm:flex items-center gap-1 font-mono text-[11px]">
            {(['all', 'untested', 'testing', 'supported', 'contradicted'] as const).map(st => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`rounded px-2 py-0.5 capitalize ${
                  filterStatus === st ? 'bg-neutral-200 text-[#121211] font-bold' : 'text-[#6B6964] hover:text-[#121211]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Assumptions View */}
      {activeTab === 'assumptions' && (
        <div className="space-y-3.5">
          {filteredAssumptions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D8D8D4] p-8 text-center bg-white">
              <AlertCircle className="mx-auto h-8 w-8 text-[#A9A8A4]" />
              <h3 className="mt-2 text-sm font-semibold text-[#121211]">No assumptions found</h3>
              <p className="mt-1 text-xs text-[#6B6964]">
                Surface leap-of-faith beliefs that could break the project if wrong.
              </p>
              <button
                onClick={() => setShowAddAssumptionModal(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white px-3 py-1.5 text-xs font-medium text-[#121211] hover:bg-[#F6F6F4]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add First Assumption</span>
              </button>
            </div>
          ) : (
            filteredAssumptions.map(a => {
              const linkedEvidence = evidence.filter(e => e.relatedAssumptionIds?.includes(a.id));

              return (
                <div
                  key={a.id}
                  className="rounded-xl border border-[#E6E6E3] bg-white p-4 shadow-2xs hover:border-[#D8D8D4] transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase font-semibold ${statusColor(
                            a.status
                          )}`}
                        >
                          {a.status}
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${importanceColor(
                            a.importance
                          )}`}
                        >
                          {a.importance} Impact
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#121211] mt-1">{a.statement}</h3>
                    </div>

                    {/* Status updater dropdown / delete */}
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={a.status}
                        onChange={e =>
                          updateAssumption(a.id, { status: e.target.value as AssumptionStatus })
                        }
                        aria-label={`Status for assumption: ${a.statement}`}
                        className="rounded border border-[#E6E6E3] bg-white px-2 py-1 text-xs font-medium text-[#121211]"
                      >
                        <option value="untested">Untested</option>
                        <option value="testing">Testing</option>
                        <option value="supported">Supported</option>
                        <option value="contradicted">Contradicted</option>
                        <option value="inconclusive">Inconclusive</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => deleteAssumption(a.id)}
                        className="p-1 text-[#5C5A55] hover:text-red-700 rounded transition-colors"
                        title="Delete assumption"
                        aria-label={`Delete assumption: ${a.statement}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Verification Method & Potential Impact */}
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-[#FAF9F6] p-2.5 border border-[#E6E6E3]">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964] font-semibold">
                        Verification Method
                      </div>
                      <p className="mt-0.5 text-[#33322E]">{a.verificationMethod}</p>
                    </div>

                    <div className="rounded-lg bg-[#FAF9F6] p-2.5 border border-[#E6E6E3]">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964] font-semibold">
                        Impact If False
                      </div>
                      <p className="mt-0.5 text-[#33322E]">
                        {a.potentialImpact || 'Could require revision of core approach or economics.'}
                      </p>
                    </div>
                  </div>

                  {/* Linked Evidence tags */}
                  {linkedEvidence.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-[#F0F0EE]">
                      <span className="font-mono text-[10px] uppercase text-[#6B6964]">
                        Attached Evidence ({linkedEvidence.length}):
                      </span>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {linkedEvidence.map(e => (
                          <span
                            key={e.id}
                            className="inline-flex items-center gap-1 rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] text-blue-900"
                          >
                            <FileCheck2 className="h-3 w-3 text-blue-600" />
                            <span className="truncate max-w-[200px]">{e.description}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Evidence View */}
      {activeTab === 'evidence' && (
        <div className="space-y-3.5">
          {evidence.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D8D8D4] p-8 text-center bg-white">
              <BookOpen className="mx-auto h-8 w-8 text-[#A9A8A4]" />
              <h3 className="mt-2 text-sm font-semibold text-[#121211]">No evidence documented yet</h3>
              <p className="mt-1 text-xs text-[#6B6964]">
                Record empirical observations, interview quotes, test findings, or reliable external data.
              </p>
              <button
                onClick={() => setShowAddEvidenceModal(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#E6E6E3] bg-white px-3 py-1.5 text-xs font-medium text-[#121211] hover:bg-[#F6F6F4]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Document Evidence</span>
              </button>
            </div>
          ) : (
            evidence.map(e => (
              <div
                key={e.id}
                className="rounded-xl border border-[#E6E6E3] bg-white p-4 shadow-2xs hover:border-[#D8D8D4] transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-neutral-100 border border-neutral-200 px-2 py-0.5 font-mono text-[10px] uppercase font-semibold text-[#121211]">
                        {e.sourceType.replace('_', ' ')}
                      </span>
                      <span className="font-mono text-[10px] text-[#5C5A55]">{e.dateRecorded}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#121211] mt-1">{e.description}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteEvidence(e.id)}
                    className="p-1 text-[#5C5A55] hover:text-red-700 rounded transition-colors"
                    title="Delete evidence"
                    aria-label={`Delete evidence: ${e.description}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-2.5 rounded-lg bg-[#FAF9F6] p-3 text-xs text-[#33322E] space-y-1.5">
                  <div>
                    <strong className="text-[#121211] font-semibold">Key Findings: </strong>
                    {e.findings}
                  </div>
                  {e.limitations && (
                    <div className="text-[#6B6964] text-[11px]">
                      <strong className="text-[#44423E]">Caveats / Limitations: </strong>
                      {e.limitations}
                    </div>
                  )}
                  {e.sourceUrl && (
                    <div className="pt-1">
                      <a
                        href={e.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[#1D4ED8] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>{e.sourceUrl}</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add Assumption Modal */}
      {showAddAssumptionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3">
              <h3 className="text-sm font-bold text-[#121211]">Catalog Critical Assumption</h3>
              <button
                type="button"
                onClick={() => setShowAddAssumptionModal(false)}
                aria-label="Close catalog assumption dialog"
                className="text-[#5C5A55] hover:text-[#121211] rounded p-1"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddAssumption} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Assumption Statement <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={statement}
                  onChange={e => setStatement(e.target.value)}
                  placeholder="e.g. Neighbors are willing to donate at least 30 working tools to the library"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs focus:border-[#121211] outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">Impact Level</label>
                <select
                  value={importance}
                  onChange={e => setImportance(e.target.value as AssumptionImportance)}
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                >
                  <option value="critical">Critical (Project fails completely if wrong)</option>
                  <option value="high">High (Major pivot or cost increase)</option>
                  <option value="medium">Medium (Moderate operational friction)</option>
                  <option value="low">Low (Minor cosmetic or convenience factor)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Method of Verification <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  value={verificationMethod}
                  onChange={e => setVerificationMethod(e.target.value)}
                  placeholder="How will you test or gather evidence for this in the simplest way?"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Potential Impact If False
                </label>
                <input
                  type="text"
                  value={potentialImpact}
                  onChange={e => setPotentialImpact(e.target.value)}
                  placeholder="e.g. Requires $2,000 upfront purchase or smaller initial tool catalog"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E6E3]">
                <button
                  type="button"
                  onClick={() => setShowAddAssumptionModal(false)}
                  className="rounded-md border border-[#E6E6E3] px-3 py-1.5 font-medium text-[#6B6964] hover:bg-[#F6F6F4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#121211] px-3.5 py-1.5 font-semibold text-white hover:bg-neutral-800"
                >
                  Save Assumption
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Evidence Modal */}
      {showAddEvidenceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E6E6E3] bg-white p-5 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3">
              <h3 className="text-sm font-bold text-[#121211]">Document Real Evidence</h3>
              <button
                type="button"
                onClick={() => setShowAddEvidenceModal(false)}
                aria-label="Close document evidence dialog"
                className="text-[#5C5A55] hover:text-[#121211] rounded p-1"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddEvidence} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Evidence Description / Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={evidenceDesc}
                  onChange={e => setEvidenceDesc(e.target.value)}
                  placeholder="e.g. In-person survey of 30 local apartment renters"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">Source Type</label>
                <select
                  value={sourceType}
                  onChange={e => setSourceType(e.target.value as EvidenceSourceType)}
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                >
                  <option value="user_interview">Direct User Interview / Conversation</option>
                  <option value="user_observation">Firsthand Observation in the Field</option>
                  <option value="experiment">Live Prototype / Small Experiment</option>
                  <option value="quantitative_data">Survey / Quantitative Data</option>
                  <option value="external_research">External Published Research / Report</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Key Findings & Data Points <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={findings}
                  onChange={e => setFindings(e.target.value)}
                  placeholder="What specifically did you observe or discover?"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Limitations / Biases (optional)
                </label>
                <input
                  type="text"
                  value={limitations}
                  onChange={e => setLimitations(e.target.value)}
                  placeholder="e.g. Small sample size; respondents skewed toward homeowners"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-[#121211] mb-1">
                  Reference Link or Citation (optional)
                </label>
                <input
                  type="text"
                  value={sourceUrl}
                  onChange={e => setSourceUrl(e.target.value)}
                  placeholder="https://... or documentation link"
                  className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                />
              </div>

              {assumptions.length > 0 && (
                <div>
                  <label className="block font-medium text-[#121211] mb-1">
                    Link to Relevant Assumption
                  </label>
                  <select
                    value={linkedAssumptionId}
                    onChange={e => setLinkedAssumptionId(e.target.value)}
                    className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none"
                  >
                    <option value="">None / General</option>
                    {assumptions.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.statement.slice(0, 70)}...
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E6E3]">
                <button
                  type="button"
                  onClick={() => setShowAddEvidenceModal(false)}
                  className="rounded-md border border-[#E6E6E3] px-3 py-1.5 font-medium text-[#6B6964] hover:bg-[#F6F6F4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#121211] px-3.5 py-1.5 font-semibold text-white hover:bg-neutral-800"
                >
                  Record Evidence
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
