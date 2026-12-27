import "intl-pluralrules";
import { setDefaultOptions } from "date-fns";
import { getLocales } from "expo-localization";
import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { objectKeys } from "modules/utils";
import { DEFAULT_LANGUAGE, languages } from "./languages";
import { getSavedLanguage } from "./languageStorage";
import { setValidationMessages } from "./validationMessages";

const getDeviceLanguage = () => {
  const device = getLocales()[0];
  // Phones send Serbian Cyrillic as plain "sr", without a script
  if (device?.languageCode === "sr") {
    return device.languageScriptCode === "Latn" ? "sr-Latn" : "sr-Cyrl";
  }
  return device?.languageCode ?? DEFAULT_LANGUAGE;
};

// `use` imported by name is mistaken for the React hook
// eslint-disable-next-line import/no-named-as-default-member
i18next.use(initReactI18next).init({
  lng: getSavedLanguage() ?? getDeviceLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: Object.keys(languages),
  resources: Object.fromEntries(
    Object.entries(languages).map(([code, { translation }]) => [code, { translation }]),
  ),
  interpolation: { escapeValue: false },
});

export const activeLanguage =
  objectKeys(languages).find((code) => code === i18next.resolvedLanguage) ?? DEFAULT_LANGUAGE;
setDefaultOptions({ locale: languages[activeLanguage].dateLocale });
setValidationMessages();

export { t } from "i18next";
