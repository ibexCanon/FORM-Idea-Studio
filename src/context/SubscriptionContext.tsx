import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  STRIPE_PAYMENT_LINK,
  isStoredSubscribed,
  saveSubscribedState,
  hasSubscribedQueryParam,
  clearSubscribedQueryParam
} from '../lib/subscription.ts';

interface SubscriptionContextType {
  isSubscribed: boolean;
  showWelcomeBanner: boolean;
  dismissWelcomeBanner: () => void;
  paymentLink: string;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [fromRedirect] = useState<boolean>(() => hasSubscribedQueryParam());
  const [isSubscribed, setIsSubscribed] = useState<boolean>(() => {
    if (fromRedirect) {
      saveSubscribedState();
      return true;
    }
    return isStoredSubscribed();
  });
  const [showWelcomeBanner, setShowWelcomeBanner] = useState<boolean>(() => fromRedirect);

  useEffect(() => {
    if (fromRedirect) {
      saveSubscribedState();
      setIsSubscribed(true);
      setShowWelcomeBanner(true);
      clearSubscribedQueryParam();
    }
  }, [fromRedirect]);

  return (
    <SubscriptionContext.Provider
      value={{
        isSubscribed,
        showWelcomeBanner,
        dismissWelcomeBanner: () => setShowWelcomeBanner(false),
        paymentLink: STRIPE_PAYMENT_LINK
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}
