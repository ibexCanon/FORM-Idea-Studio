import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useSubscription } from '../context/SubscriptionContext.tsx';

export const SubscribedBanner: React.FC = () => {
  const { showWelcomeBanner, dismissWelcomeBanner } = useSubscription();

  if (!showWelcomeBanner) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#121211] text-[#FBFBFA] border-b border-[#2A2A27] px-4 py-2.5 sm:px-6"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d9fa75]" />
          <span className="font-medium">
            You&apos;re subscribed! Full access to FORM is unlocked.
          </span>
        </div>
        <button
          type="button"
          onClick={dismissWelcomeBanner}
          className="rounded p-1 text-[#A9A8A4] hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Dismiss subscription confirmation"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
