const LANGUAGE_NAME: Record<string, string> = {
  en: "English",
  sw: "Kiswahili",
  fr: "Français",
};

export function languageName(code: string): string {
  return LANGUAGE_NAME[code] ?? code;
}
