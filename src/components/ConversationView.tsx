import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  HelpCircle,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  BookmarkPlus,
  RefreshCw,
  Lightbulb,
  CornerDownRight,
  ChevronRight,
  Lock
} from 'lucide-react';
import { ConversationMessage, DevelopmentStage } from '../types/index.ts';
import { useProject } from '../context/ProjectContext.tsx';
import { useSubscription } from '../context/SubscriptionContext.tsx';
import { getStageInfo } from '../lib/stages.ts';
import { AUTO_RENEWAL_NOTICE } from '../lib/legal.ts';

interface ConversationViewProps {
  onTransitionStage?: (stage: DevelopmentStage) => void;
}

export const ConversationView: React.FC<ConversationViewProps> = ({ onTransitionStage }) => {
  const {
    currentProject,
    messages,
    sendMessage,
    sendingMessage,
    confirmDecision,
    confirmMemory,
    decisions,
    memories
  } = useProject();
  const { isSubscribed, paymentLink } = useSubscription();

  const [input, setInput] = useState('');
  const [realityCheckActive, setRealityCheckActive] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sendingMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendingMessage) return;
    const text = input;
    setInput('');
    await sendMessage(text);
  };

  if (!currentProject) {
    return (
      <div className="flex h-96 items-center justify-center text-sm text-[#6B6964]">
        No project loaded.
      </div>
    );
  }

  const currentStageInfo = getStageInfo(currentProject.currentStage);

  return (
    <div className="flex flex-col h-full min-h-[580px]">
      {/* Conversation History */}
      <div className="flex-1 space-y-6 overflow-y-auto pr-2 pb-4">
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          const msgStage = getStageInfo(msg.stage);

          return (
            <div
              key={msg.id || index}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              {/* Message Header */}
              <div className="flex items-center gap-2 mb-1.5 px-1">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6B6964]">
                  {isUser ? 'You' : 'Form Studio AI'}
                </span>
                <span className="text-[10px] text-[#6B6964]" aria-hidden="true">•</span>
                <span className="rounded bg-[#F0F0EE] px-1.5 py-0.2 font-mono text-[9px] uppercase text-[#5C5A55]">
                  {msgStage.name}
                </span>
                <span className="text-[10px] text-[#6B6964]" aria-hidden="true">•</span>
                <span className="text-[10px] text-[#5C5A55]">
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {/* Message Bubble */}
              <div
                className={`rounded-2xl px-5 py-4 max-w-2xl text-sm leading-relaxed ${
                  isUser
                    ? 'bg-[#121211] text-white rounded-br-xs shadow-xs'
                    : 'bg-white border border-[#E6E6E3] text-[#121211] rounded-bl-xs shadow-2xs'
                }`}
              >
                {/* Assistant Message Body */}
                <div className="whitespace-pre-line text-[13.5px] leading-relaxed">
                  {msg.content}
                </div>

                {/* Structured Metadata Breakdown (for AI turns) */}
                {msg.metadata && !isUser && (
                  <div className="mt-4 space-y-3 pt-3 border-t border-[#F0F0EE]">
                    {/* What I Understand */}
                    {msg.metadata.understanding && (
                      <div className="rounded-lg bg-[#FAF9F6] p-2.5 text-xs text-[#44423E]">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#6B6964] mb-1">
                          <Lightbulb className="h-3 w-3 text-amber-600" />
                          <span>Synthesis</span>
                        </div>
                        <p>{msg.metadata.understanding}</p>
                      </div>
                    )}

                    {/* Critical Question */}
                    {msg.metadata.criticalQuestions && msg.metadata.criticalQuestions.length > 0 && (
                      <div className="rounded-lg border border-amber-200/90 bg-amber-50/70 p-3 text-xs">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-800 mb-1">
                          <HelpCircle className="h-3.5 w-3.5 text-amber-600" />
                          <span>Primary Question to Consider</span>
                        </div>
                        <p className="font-medium text-amber-950">
                          {msg.metadata.criticalQuestions[0]}
                        </p>
                      </div>
                    )}

                    {/* Proposed Decision Banner (Preserving User Ownership) */}
                    {msg.metadata.proposedDecision && (
                      <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3 text-xs">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
                          <div className="flex items-center gap-1.5">
                            <ShieldAlert className="h-3.5 w-3.5" />
                            <span>Proposed Project Decision</span>
                          </div>
                          <span className="rounded bg-blue-100 text-[#1D4ED8] px-1.5 py-0.5 text-[9px]">
                            Requires Your Approval
                          </span>
                        </div>
                        <p className="font-semibold text-blue-950 mt-1">
                          "{msg.metadata.proposedDecision.statement}"
                        </p>
                        <p className="text-[11px] text-blue-800 mt-0.5">
                          <strong>Rationale:</strong> {msg.metadata.proposedDecision.rationale}
                        </p>
                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            onClick={() => {
                              const match = decisions.find(
                                d => d.statement === msg.metadata?.proposedDecision?.statement
                              );
                              if (match) {
                                confirmDecision(match.id);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] hover:bg-blue-700 text-white px-3 py-1 text-xs font-medium transition-colors shadow-2xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Confirm as Project Decision</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Proposed Memory Banner */}
                    {msg.metadata.proposedMemory && (
                      <div className="rounded-lg border border-[#E6E6E3] bg-[#FAF9F6] p-2.5 text-xs">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-[#6B6964] mb-1">
                          <div className="flex items-center gap-1.5">
                            <BookmarkPlus className="h-3.5 w-3.5 text-[#1D4ED8]" />
                            <span>Proposed Project Memory ({msg.metadata.proposedMemory.category})</span>
                          </div>
                        </div>
                        <p className="text-[#121211] font-medium">
                          {msg.metadata.proposedMemory.content}
                        </p>
                        <button
                          onClick={() => {
                            const match = memories.find(
                              m => m.content === msg.metadata?.proposedMemory?.content
                            );
                            if (match) {
                              confirmMemory(match.id);
                            }
                          }}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#1D4ED8] hover:underline"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Save to project record</span>
                        </button>
                      </div>
                    )}

                    {/* Recommended Stage Transition */}
                    {msg.metadata.stageRecommendation && onTransitionStage && (
                      <div className="rounded-lg border border-purple-200 bg-purple-50/60 p-3 text-xs flex items-center justify-between">
                        <div>
                          <div className="font-mono text-[10px] uppercase font-bold text-purple-900">
                            Stage Readiness Met
                          </div>
                          <div className="text-purple-950 font-medium mt-0.5">
                            Ready to advance to Stage {getStageInfo(msg.metadata.stageRecommendation).number}:{' '}
                            {getStageInfo(msg.metadata.stageRecommendation).name}?
                          </div>
                        </div>
                        <button
                          onClick={() => onTransitionStage(msg.metadata!.stageRecommendation!)}
                          className="inline-flex items-center gap-1 rounded bg-purple-700 hover:bg-purple-800 text-white px-2.5 py-1 text-xs font-medium transition-colors"
                        >
                          <span>Advance</span>
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {sendingMessage && (
          <div className="flex flex-col items-start animate-in fade-in duration-200">
            <div className="flex items-center gap-2 mb-1.5 px-1">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6B6964]">
                Form Studio AI
              </span>
              <span className="text-[10px] text-[#6B6964]" aria-hidden="true">•</span>
              <span className="text-[10px] text-[#5C5A55]">Analyzing against methodology...</span>
            </div>
            <div className="rounded-2xl rounded-bl-xs bg-white border border-[#E6E6E3] px-5 py-3.5 shadow-2xs flex items-center gap-2">
              <RefreshCw className="h-4 w-4 animate-spin text-[#1D4ED8]" />
              <span className="text-xs text-[#6B6964]">
                Examining context, testing assumptions, framing question...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Formulation Area */}
      <div className="pt-3 border-t border-[#E6E6E3] bg-[#FBFBFA]">
        {currentProject.currentStage === 'examine' && !isSubscribed ? (
          <div className="rounded-xl border border-[#121211]/20 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Idea Stress-Test Loop</span>
              </div>
              <h4 className="text-sm font-bold text-[#121211]">
                Unlock the Examine Stage &amp; Reality Check Voice
              </h4>
              <p className="text-xs text-[#5C5A55] max-w-lg leading-relaxed">
                Subscribe monthly for full access to interactive stress-testing, constructive assumption challenges, and the Reality Check voice inside FORM.
              </p>
              <p className="text-[11px] font-medium text-[#525650]">
                {AUTO_RENEWAL_NOTICE}
              </p>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
              <a
                href={paymentLink}
                target="_self"
                className="inline-flex items-center justify-center rounded-lg border border-[#121211] bg-[#d9fa75] hover:bg-[#e4ff9c] text-[#121211] px-4 py-2.5 text-xs font-semibold transition-colors shadow-2xs"
              >
                Subscribe Monthly
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="relative">
            <div className="overflow-hidden rounded-xl border border-[#D8D8D4] bg-white shadow-xs focus-within:border-[#121211] focus-within:ring-1 focus-within:ring-[#121211] transition-all">
              <label htmlFor="conversation-composer" className="sr-only">
                Message for {currentStageInfo.name} stage
              </label>
              <textarea
                id="conversation-composer"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder={`Respond to the question or share thoughts on ${currentStageInfo.name}... (Enter to send, Shift+Enter for new line)`}
                rows={3}
                className="w-full resize-none border-0 bg-transparent p-3.5 text-sm text-[#121211] placeholder:text-[#6B6964]"
                disabled={sendingMessage}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F0EE] bg-[#FAF9F6] px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B6964]">
                    Active Focus:
                  </span>
                  <span className="rounded bg-white border border-[#E6E6E3] px-2 py-0.5 text-[11px] font-medium text-[#121211]">
                    Stage {currentStageInfo.number}: {currentStageInfo.name}
                  </span>
                  {currentProject.currentStage === 'examine' && isSubscribed && (
                    <button
                      type="button"
                      onClick={() => setRealityCheckActive(prev => !prev)}
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                        realityCheckActive
                          ? 'border-[#121211] bg-[#d9fa75] text-[#121211]'
                          : 'border-[#E6E6E3] bg-white text-[#6B6964] hover:text-[#121211]'
                      }`}
                    >
                      <ShieldAlert className="h-3 w-3" />
                      <span>Reality Check Voice</span>
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!input.trim() || sendingMessage}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#121211] hover:bg-neutral-800 disabled:opacity-40 text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors"
                  aria-label="Send message to Form development partner"
                >
                  <span>Send</span>
                  <Send className="h-3 w-3" />
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
