import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LegalDocId, parseLegalDocFromLocation, getLegalPath } from '../lib/legal.ts';

interface LegalContextType {
  activeLegalDoc: LegalDocId | null;
  modalLegalDoc: LegalDocId | null;
  openLegalPage: (id: LegalDocId) => void;
  closeLegalPage: () => void;
  openLegalModal: (id: LegalDocId) => void;
  closeLegalModal: () => void;
}

const LegalContext = createContext<LegalContextType | undefined>(undefined);

export const LegalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocId | null>(() =>
    parseLegalDocFromLocation()
  );
  const [modalLegalDoc, setModalLegalDoc] = useState<LegalDocId | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setActiveLegalDoc(parseLegalDocFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  const openLegalPage = useCallback((id: LegalDocId) => {
    setModalLegalDoc(null);
    setActiveLegalDoc(id);
    try {
      const targetPath = getLegalPath(id);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ legalDoc: id }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // Fallback safely if history API is unavailable
    }
  }, []);

  const closeLegalPage = useCallback(() => {
    setActiveLegalDoc(null);
    try {
      if (parseLegalDocFromLocation()) {
        window.history.pushState({}, '', '/');
      }
    } catch {
      // Fallback safely
    }
  }, []);

  const openLegalModal = useCallback((id: LegalDocId) => {
    setModalLegalDoc(id);
  }, []);

  const closeLegalModal = useCallback(() => {
    setModalLegalDoc(null);
  }, []);

  return (
    <LegalContext.Provider
      value={{
        activeLegalDoc,
        modalLegalDoc,
        openLegalPage,
        closeLegalPage,
        openLegalModal,
        closeLegalModal
      }}
    >
      {children}
    </LegalContext.Provider>
  );
};

export function useLegal() {
  const context = useContext(LegalContext);
  if (!context) {
    throw new Error('useLegal must be used within a LegalProvider');
  }
  return context;
}
