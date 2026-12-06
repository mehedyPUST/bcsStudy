export type AiProvider = 'gemini' | 'groq';

export const AI_PROVIDER_STORAGE_KEY = 'bcs_ai_provider';
export const DEFAULT_AI_PROVIDER: AiProvider = 'gemini';

export function isValidAiProvider(value: unknown): value is AiProvider {
  return value === 'gemini' || value === 'groq';
}

export function getStoredAiProvider(): AiProvider {
  if (typeof window === 'undefined') return DEFAULT_AI_PROVIDER;
  try {
    const raw = window.localStorage.getItem(AI_PROVIDER_STORAGE_KEY);
    return isValidAiProvider(raw) ? raw : DEFAULT_AI_PROVIDER;
  } catch {
    return DEFAULT_AI_PROVIDER;
  }
}

export function setStoredAiProvider(provider: AiProvider): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AI_PROVIDER_STORAGE_KEY, provider);
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

export function getAiProviderLabel(provider: AiProvider): string {
  return provider === 'groq' ? 'Groq' : 'Gemini';
}
