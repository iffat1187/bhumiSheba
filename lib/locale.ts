export type Locale = "bn" | "en";

export const languageTag = { bn: "bn-BD", en: "en" } as const;

export function copyFor(locale: Locale) {
  return (bangla: string, english: string) => locale === "en" ? english : bangla;
}

export function localizedPath(locale: Locale, path: string) {
  return locale === "en" ? "/en" + path.replace(/^\/(?=$|#)/, "") : path;
}
