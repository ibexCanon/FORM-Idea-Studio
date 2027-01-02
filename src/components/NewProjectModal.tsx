import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useProject } from '../context/ProjectContext.tsx';
import { ConsentCheckbox } from './ConsentCheckbox.tsx';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onCreated
}) => {
  const { createProject } = useProject();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a working title for your idea.');
      return;
    }
    if (!consentChecked) {
      setError('Please agree to the Terms & Conditions and Privacy Policy to continue.');
      return;
    }
    setError(null);
    setLoading(true);

    try {
      await createProject(title.trim(), description.trim());
      setTitle('');
      setDescription('');
      setConsentChecked(false);
      onClose();
      if (onCreated) onCreated();
    } catch (err: any) {
      setError(err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-project-modal-title"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#E6E6E3] bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-5 h-5 rounded bg-[#121211] text-white flex items-center justify-center text-[10px] font-mono"
              aria-hidden="true"
            >
              +
            </div>
            <h2 id="new-project-modal-title" className="text-sm font-bold text-[#121211]">
              New Idea Initiative
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close new idea dialog"
            className="rounded p-1 text-[#5C5A55] hover:text-[#121211] hover:bg-[#F0F0EE]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {error && (
            <div role="alert" className="rounded-lg bg-red-50 p-2.5 text-red-800 border border-red-200">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="new-project-title" className="block font-medium text-[#121211] mb-1">
              Working Title <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <input
              id="new-project-title"
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Neighborhood Tool & Equipment Exchange"
              className="w-full rounded-md border border-[#D8D8D4] p-2.5 text-xs text-[#121211] placeholder:text-[#6B6964] focus:border-[#121211] focus:ring-1 focus:ring-[#121211]"
            />
          </div>

          <div>
            <label htmlFor="new-project-description" className="block font-medium text-[#121211] mb-1">
              Describe the idea in your own words
            </label>
            <textarea
              id="new-project-description"
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="What are you hoping to create or solve? Why does it matter to you? Who is it for? Share as much or as little as you like..."
              className="w-full rounded-md border border-[#D8D8D4] p-2.5 text-xs text-[#121211] placeholder:text-[#6B6964] focus:border-[#121211] focus:ring-1 focus:ring-[#121211]"
            />
            <p className="mt-1 text-[11px] text-[#5C5A55]">
              Principle 1 &amp; 3: We preserve your authentic voice and begin with deep inquiry in the Discover stage.
            </p>
          </div>

          <ConsentCheckbox
            id="new-project-consent"
            checked={consentChecked}
            onChange={checked => {
              setConsentChecked(checked);
              if (checked) setError(null);
            }}
          />

          <div className="flex items-center justify-between pt-3 border-t border-[#E6E6E3]">
            <span className="font-mono text-[10px] text-[#5C5A55]">
              Starts at Stage 1: Discover
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-[#E6E6E3] px-3 py-1.5 font-medium text-[#5C5A55] hover:bg-[#F6F6F4]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !title.trim()}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#121211] hover:bg-neutral-800 disabled:opacity-50 text-white px-4 py-1.5 font-semibold shadow-xs"
              >
                {loading ? (
                  <span>Initializing Studio...</span>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3 text-[#d9fa75]" aria-hidden="true" />
                    <span>Begin Discover Stage</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
