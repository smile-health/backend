import i18n from "../i18n.js";

type Dictionary = { [key: string]: string | Dictionary };

const collect = (
  translated: Dictionary,
  english: Dictionary,
  text: string,
  found: Set<string>
) => {
  for (const [key, value] of Object.entries(translated ?? {})) {
    const source = english?.[key];
    if (typeof value === "string") {
      if (value === text && typeof source === "string") found.add(source);
    } else if (value && source && typeof source === "object") {
      collect(value, source, text, found);
    }
  }
};

/** Teks Inggris dari semua key yang terjemahannya (bahasa selain en) = `text`. */
export const englishTextsFor = (text: string): string[] => {
  const found = new Set<string>();
  const english = i18n.getResourceBundle("en", "translation") ?? {};
  for (const lang of Object.keys(i18n.store?.data ?? {})) {
    if (lang === "en") continue;
    collect(
      i18n.getResourceBundle(lang, "translation") ?? {},
      english,
      text,
      found
    );
  }
  return [...found];
};
