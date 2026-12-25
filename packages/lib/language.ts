/** Bahasa yang didukung untuk teks yang dibuat server. */
export const SUPPORTED_LANGUAGES = ["en", "id", "ar", "ru", "zh", "ja", "fr", "sw", "es", "hi"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/** Header Accept-Language (mis. "ar-SA,ar;q=0.9") -> "ar"; selain yang didukung -> "en". */
export function resolveLanguage(header?: string | null): SupportedLanguage {
  const tag = (header ?? "").split(/[,;]/)[0].trim().toLowerCase();
  const base = tag.split(/[-_]/)[0];
  return SUPPORTED_LANGUAGES.find((language) => language === base) ?? "en";
}
