"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { COPY } from "@/i18n/translations";
import type { LanguageCode, TranslatedCopy } from "@/types/marketplace";

const PREFERENCES_STORAGE_KEY = "nikang_preferences_v1";

interface PersistedPreferences {
  readonly theme?: "light" | "dark";
  readonly language?: LanguageCode;
}

export interface PreferencesContextValue {
  readonly theme: "light" | "dark";
  readonly language: LanguageCode;
  readonly copy: TranslatedCopy;
  readonly toggleTheme: () => void;
  readonly setLanguage: (lang: LanguageCode) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function isValidLanguage(value: unknown): value is LanguageCode {
  return value === "en" || value === "si" || value === "ta";
}

function readStoredPreferences(): PersistedPreferences | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedPreferences;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredPreferences(prefs: PersistedPreferences): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage write errors (e.g., private mode quota).
  }
}

export interface PreferencesProviderProps {
  readonly children: ReactNode;
}

export function PreferencesProvider({ children }: PreferencesProviderProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [language, setLanguageState] = useState<LanguageCode>("en");
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Hydrate persisted preferences after mount to avoid SSR/client mismatches.
  useEffect(() => {
    const stored = readStoredPreferences();
    if (stored) {
      if (stored.theme === "dark" || stored.theme === "light") {
        setTheme(stored.theme);
      }
      if (isValidLanguage(stored.language)) {
        setLanguageState(stored.language);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.lang = language;
    if (hydrated) {
      writeStoredPreferences({ theme, language });
    }
  }, [theme, language, hydrated]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      writeStoredPreferences({ theme: next, language });
      return next;
    });
  }, [language]);

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      setLanguageState(lang);
      writeStoredPreferences({ theme, language: lang });
    },
    [theme]
  );

  const value = useMemo<PreferencesContextValue>(
    () => ({
      theme,
      language,
      copy: COPY[language],
      toggleTheme,
      setLanguage,
    }),
    [theme, language, toggleTheme, setLanguage]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return ctx;
}
