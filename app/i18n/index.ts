import "intl-pluralrules";
import { setDefaultOptions } from "date-fns";
import { getLocales } from "expo-localization";
import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { DEFAULT_LANGUAGE, languages } from "./languages";

const deviceLanguage = getLocales()[0]?.languageCode ?? DEFAULT_LANGUAGE;

// `use` imported by name is mistaken for the React hook
// eslint-disable-next-line import/no-named-as-default-member
i18next.use(initReactI18next).init({
  lng: deviceLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: Object.keys(languages),
  resources: {
    en: { translation: languages.en.translation },
    "sr-Latn": { translation: languages["sr-Latn"].translation },
  },
  interpolation: { escapeValue: false },
});

const activeLanguage = Object.entries(languages).find(
  ([code]) => code === i18next.resolvedLanguage,
);
setDefaultOptions({ locale: activeLanguage?.[1].dateLocale });

export { t } from "i18next";
