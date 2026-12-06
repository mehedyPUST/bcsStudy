'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AI_PROVIDER_STORAGE_KEY,
  DEFAULT_AI_PROVIDER,
  getStoredAiProvider,
  isValidAiProvider,
  setStoredAiProvider,
  type AiProvider,
} from '@/src/lib/aiProvider';

interface AiProviderContextValue {
  provider: AiProvider;
  setProvider: (next: AiProvider) => void;
  toggleProvider: () => void;
}

const AiProviderContext = createContext<AiProviderContextValue | null>(null);

export function AiProviderProvider({ children }: { children: React.ReactNode }) {
  const [provider, setProviderState] = useState<AiProvider>(DEFAULT_AI_PROVIDER);

  useEffect(() => {
    const stored = getStoredAiProvider();
    setProviderState(stored);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === AI_PROVIDER_STORAGE_KEY && isValidAiProvider(event.newValue)) {
        setProviderState(event.newValue);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setProvider = useCallback((next: AiProvider) => {
    setProviderState(next);
    setStoredAiProvider(next);
  }, []);

  const toggleProvider = useCallback(() => {
    setProviderState((prev) => {
      const next: AiProvider = prev === 'gemini' ? 'groq' : 'gemini';
      setStoredAiProvider(next);
      return next;
    });
  }, []);

  return (
    <AiProviderContext.Provider value={{ provider, setProvider, toggleProvider }}>
      {children}
    </AiProviderContext.Provider>
  );
}

export function useAiProvider(): AiProviderContextValue {
  const ctx = useContext(AiProviderContext);
  if (!ctx) {
    throw new Error('useAiProvider must be used inside AiProviderProvider');
  }
  return ctx;
}
