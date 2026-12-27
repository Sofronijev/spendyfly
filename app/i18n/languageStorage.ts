import { getFromLocalStorage, storeToLocalStorage } from "modules/localStorage";
import { objectKeys } from "modules/utils";
import { LanguageCode, languages } from "./languages";

const LANGUAGE_KEY = "LANGUAGE";

export const getSavedLanguage = (): LanguageCode | undefined => {
  const saved = getFromLocalStorage<string>(LANGUAGE_KEY);
  return objectKeys(languages).find((code) => code === saved);
};

export const saveLanguage = (language: LanguageCode) => storeToLocalStorage(LANGUAGE_KEY, language);
