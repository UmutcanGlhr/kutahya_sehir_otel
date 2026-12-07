import { useCallback } from "react";
import { useLanguage } from "../context/LanguageContext";
import type { LanguageCode } from "./translations";
import catalog from "./siteCopyCatalog.json";

const dictionary: Record<string, Partial<Record<LanguageCode, string>>> = catalog;
export function translateSiteCopy(source: string, language: LanguageCode): string {
  return language === "tr" ? source : dictionary[source]?.[language] || source;
}
export function useSiteCopy() {
  const { language } = useLanguage();
  return useCallback((source: string) => translateSiteCopy(source, language), [language]);
}
