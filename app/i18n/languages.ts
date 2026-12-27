import { enUS, srLatn as srLatnDates } from "date-fns/locale";
import { en } from "./locales/en";
import { srLatn } from "./locales/sr-Latn";

export const DEFAULT_LANGUAGE = "en";

export const languages = {
  en: { label: "English", translation: en, dateLocale: enUS },
  "sr-Latn": { label: "Srpski (latinica)", translation: srLatn, dateLocale: srLatnDates },
};

export type LanguageCode = keyof typeof languages;
