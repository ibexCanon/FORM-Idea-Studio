import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { ConsentCheckbox } from './ConsentCheckbox.tsx';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { login, register, loginDemo, error, clearError } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
    if (!consentChecked) {
      setConsentError('Please agree to the Terms & Conditions and Privacy Policy to continue.');
      return;
    }
    setConsentError(null);
    setLoading(true);
    try {
      if (isRegister) {
        await register(email, password, name);
      } else {
        await login(email, password);
      }
      setConsentChecked(false);
      onClose();
      if (onSuccess) onSuccess();
    } catch {
      // Error is set in AuthContext
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    try {
      await loginDemo();
      onClose();
      if (onSuccess) onSuccess();
    } catch {
      // noop
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#E6E6E3] bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#121211]">FORM STUDIO</span>
            <span className="text-[#6B6964]" aria-hidden="true">•</span>
            <h2 id="auth-modal-title" className="text-xs font-medium text-[#5C5A55]">
              {isRegister ? 'Create Account' : 'Sign In'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="rounded p-1 text-[#5C5A55] hover:text-[#121211] hover:bg-[#F0F0EE]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {(error || consentError) && (
          <div
            role="alert"
            className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-800 border border-red-200"
          >
            {consentError || error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          {isRegister && (
            <div>
              <label htmlFor="auth-name" className="block font-medium text-[#121211] mb-1">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Alex Chen"
                className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs text-[#121211] placeholder:text-[#6B6964] focus:border-[#121211]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block font-medium text-[#121211] mb-1">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs text-[#121211] placeholder:text-[#6B6964] focus:border-[#121211]"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block font-medium text-[#121211] mb-1">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs text-[#121211] placeholder:text-[#6B6964] focus:border-[#121211]"
            />
          </div>

          <ConsentCheckbox
            id="auth-consent"
            checked={consentChecked}
            onChange={checked => {
              setConsentChecked(checked);
              if (checked) setConsentError(null);
            }}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[#121211] py-2 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50 transition-colors shadow-xs"
          >
            {loading
              ? 'Authenticating...'
              : isRegister
              ? 'Create Studio Account'
              : 'Sign In to Studio'}
          </button>
        </form>

        <div className="mt-4 pt-3 border-t border-[#E6E6E3] space-y-2.5">
          <button
            type="button"
            onClick={handleDemo}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-[#D8D8D4] bg-[#FAF9F6] hover:bg-[#F0F0EE] py-2 text-xs font-medium text-[#121211] transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Instant Demo Sign-In (Alex Chen)</span>
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                clearError();
                setConsentError(null);
                setIsRegister(!isRegister);
              }}
              className="text-[11px] text-[#5C5A55] hover:text-[#121211] underline"
            >
              {isRegister
                ? 'Already have an account? Sign In'
                : "Don't have an account? Register"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
