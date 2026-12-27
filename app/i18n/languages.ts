import {
  de as deDates,
  enUS,
  es as esDates,
  fr as frDates,
  it as itDates,
  ptBR as ptBRDates,
  ru as ruDates,
  sr as srCyrlDates,
  srLatn as srLatnDates,
  uk as ukDates,
} from "date-fns/locale";
import { de } from "./locales/de";
import { en } from "./locales/en";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { it } from "./locales/it";
import { ptBR } from "./locales/pt-BR";
import { ru } from "./locales/ru";
import { srCyrl } from "./locales/sr-Cyrl";
import { srLatn } from "./locales/sr-Latn";
import { uk } from "./locales/uk";

export const DEFAULT_LANGUAGE = "en";

// Alphabetical by label with both Serbian scripts together, the picker keeps this order
export const languages = {
  de: { label: "Deutsch", translation: de, dateLocale: deDates },
  en: { label: "English", translation: en, dateLocale: enUS },
  es: { label: "Español", translation: es, dateLocale: esDates },
  fr: { label: "Français", translation: fr, dateLocale: frDates },
  it: { label: "Italiano", translation: it, dateLocale: itDates },
  "pt-BR": { label: "Português (Brasil)", translation: ptBR, dateLocale: ptBRDates },
  "sr-Latn": { label: "Srpski (latinica)", translation: srLatn, dateLocale: srLatnDates },
  "sr-Cyrl": { label: "Српски (ћирилица)", translation: srCyrl, dateLocale: srCyrlDates },
  ru: { label: "Русский", translation: ru, dateLocale: ruDates },
  uk: { label: "Українська", translation: uk, dateLocale: ukDates },
};

export type LanguageCode = keyof typeof languages;
