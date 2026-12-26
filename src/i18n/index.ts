import type { Dictionary, Language } from "@/types/i18n";
import { bn } from "./dictionaries/bn";
import { en } from "./dictionaries/en";

export const dictionaries: Record<Language, Dictionary> = { en, bn };

export function getDictionary(language: Language): Dictionary {
  return dictionaries[language];
}
