"use client";

import { Languages } from "lucide-react";
import { useLanguage } from "@/i18n/language-provider";

export function LanguageSwitcher() {
  const { language, setLanguage, dictionary } = useLanguage();

  return (
    <div className="flex items-center gap-1 rounded-radius-md border border-line bg-white p-1" aria-label={dictionary.common.language}>
      <Languages aria-hidden="true" className="ml-2 size-4 text-ink-muted" />
      {(["en", "bn"] as const).map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={language === option}
          onClick={() => setLanguage(option)}
          className={`min-h-9 rounded-radius-sm px-2.5 text-xs font-bold transition-colors ${
            language === option ? "bg-ink text-white" : "text-ink-muted hover:bg-surface"
          }`}
        >
          {option === "en" ? dictionary.common.english : dictionary.common.bangla}
        </button>
      ))}
    </div>
  );
}
