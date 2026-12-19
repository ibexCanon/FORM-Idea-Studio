import React, { useState } from 'react';
import { X, Sparkles, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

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
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isRegister) {
        await register(email, password, name);
      } else {
        await login(email, password);
      }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm rounded-2xl border border-[#E6E6E3] bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-[#E6E6E3] pb-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#121211]">FORM STUDIO</span>
            <span className="text-[#8E8D88]">•</span>
            <span className="text-xs text-[#6B6964]">{isRegister ? 'Create Account' : 'Sign In'}</span>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-[#8E8D88] hover:text-[#121211] hover:bg-[#F0F0EE]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-800 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          {isRegister && (
            <div>
              <label className="block font-medium text-[#121211] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Alex Chen"
                className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none focus:border-[#121211]"
              />
            </div>
          )}

          <div>
            <label className="block font-medium text-[#121211] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none focus:border-[#121211]"
            />
          </div>

          <div>
            <label className="block font-medium text-[#121211] mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-md border border-[#D8D8D4] p-2 text-xs outline-none focus:border-[#121211]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[#121211] py-2 text-xs font-semibold text-white hover:bg-neutral-800 transition-colors shadow-xs"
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
            <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" />
            <span>Instant Demo Sign-In (Alex Chen)</span>
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                clearError();
                setIsRegister(!isRegister);
              }}
              className="text-[11px] text-[#6B6964] hover:text-[#121211] underline"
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
