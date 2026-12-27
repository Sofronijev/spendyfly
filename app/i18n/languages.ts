import {
  de as deDates,
  enUS,
  es as esDates,
  fr as frDates,
  it as itDates,
  ptBR as ptBRDates,
  ru as ruDates,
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
import { srLatn } from "./locales/sr-Latn";
import { uk } from "./locales/uk";

export const DEFAULT_LANGUAGE = "en";

export const languages = {
  en: { label: "English", translation: en, dateLocale: enUS },
  de: { label: "Deutsch", translation: de, dateLocale: deDates },
  es: { label: "Español", translation: es, dateLocale: esDates },
  fr: { label: "Français", translation: fr, dateLocale: frDates },
  it: { label: "Italiano", translation: it, dateLocale: itDates },
  "pt-BR": { label: "Português (Brasil)", translation: ptBR, dateLocale: ptBRDates },
  ru: { label: "Русский", translation: ru, dateLocale: ruDates },
  "sr-Latn": { label: "Srpski (latinica)", translation: srLatn, dateLocale: srLatnDates },
  uk: { label: "Українська", translation: uk, dateLocale: ukDates },
};

export type LanguageCode = keyof typeof languages;
