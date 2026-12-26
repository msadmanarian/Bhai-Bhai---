"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import type { Dictionary, Language } from "@/types/i18n";
import { getDictionary } from ".";

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  dictionary: Dictionary;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const language = useSyncExternalStore(subscribeLanguage, getClientLanguage, getServerLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (nextLanguage: Language) => {
    window.localStorage.setItem("bhai-bhai-language", nextLanguage);
    window.dispatchEvent(new Event("bhai-bhai-language-change"));
  };

  const value = useMemo(
    () => ({ language, setLanguage, dictionary: getDictionary(language) }),
    [language],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

function getServerLanguage(): Language {
  return "en";
}

function getClientLanguage(): Language {
  const saved = window.localStorage.getItem("bhai-bhai-language");
  return saved === "bn" ? "bn" : "en";
}

function subscribeLanguage(onStoreChange: () => void) {
  const handleChange = () => onStoreChange();
  window.addEventListener("bhai-bhai-language-change", handleChange);
  window.addEventListener("storage", handleChange);
  return () => {
    window.removeEventListener("bhai-bhai-language-change", handleChange);
    window.removeEventListener("storage", handleChange);
  };
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}
