import "intl-pluralrules";
import { setDefaultOptions } from "date-fns";
import { getLocales } from "expo-localization";
import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { objectKeys } from "modules/utils";
import { DEFAULT_LANGUAGE, languages } from "./languages";
import { getSavedLanguage } from "./languageStorage";
import { setValidationMessages } from "./validationMessages";

const deviceLanguage = getLocales()[0]?.languageCode ?? DEFAULT_LANGUAGE;

// `use` imported by name is mistaken for the React hook
// eslint-disable-next-line import/no-named-as-default-member
i18next.use(initReactI18next).init({
  lng: getSavedLanguage() ?? deviceLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: Object.keys(languages),
  resources: {
    en: { translation: languages.en.translation },
    "sr-Latn": { translation: languages["sr-Latn"].translation },
  },
  interpolation: { escapeValue: false },
});

export const activeLanguage =
  objectKeys(languages).find((code) => code === i18next.resolvedLanguage) ?? DEFAULT_LANGUAGE;
setDefaultOptions({ locale: languages[activeLanguage].dateLocale });
setValidationMessages();

export { t } from "i18next";
