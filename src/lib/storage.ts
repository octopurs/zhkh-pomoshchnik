import { useEffect, useState } from 'react';

export function readStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => readStored<T>(key, initialValue));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Хранилище может быть недоступно в приватном режиме — приложение продолжает работать.
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export const STORAGE_KEYS = {
  chat: 'pravodom:chat',
  chatContext: 'pravodom:chat-context',
  docDrafts: 'pravodom:doc-drafts',
  recentDocs: 'pravodom:recent-docs',
} as const;
