import { Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { activeLanguage } from "app/i18n";
import { LanguageCode, languages } from "app/i18n/languages";
import { saveLanguage } from "app/i18n/languageStorage";
import { useActionSheet } from "components/ActionSheet/ActionSheetContext";
import { SHEETS } from "components/ActionSheet/ActionSheetManager";
import { restartApp } from "modules/restartApp";
import { objectKeys } from "modules/utils";

const languageCodes = objectKeys(languages);

export const useLanguagePicker = () => {
  const { t } = useTranslation();
  const { openSheet } = useActionSheet();

  const save = async (language: LanguageCode) => {
    try {
      await saveLanguage(language);
      return true;
    } catch (error) {
      console.error("Failed to save language:", error);
      Alert.alert(t("error.saveFailed"), t("error.tryAgain"));
      return false;
    }
  };

  const saveAndRestart = async (language: LanguageCode) => {
    if (!(await save(language))) return;
    try {
      await restartApp();
    } catch (error) {
      console.error("Failed to restart SpendyFly", error);
      Alert.alert(t("error.title"), t("backup.restartFailed"));
    }
  };

  const onSelect = (index: number | null) => {
    if (index === null) return;
    const language = languageCodes[index];
    if (language === activeLanguage) {
      save(language);
      return;
    }
    Alert.alert(
      t("settings.changeLanguageTitle"),
      t("settings.changeLanguageMessage", { language: languages[language].label }),
      [
        { text: t("alertButton.cancel"), style: "cancel" },
        { text: t("backup.restart"), onPress: () => saveAndRestart(language) },
      ],
      { cancelable: true },
    );
  };

  const pickLanguage = () =>
    openSheet({
      type: SHEETS.PICKER_SHEET,
      props: {
        title: t("settings.language"),
        data: languageCodes.map((code, index) => ({ label: languages[code].label, value: index })),
        onSelect,
      },
    });

  return { languageLabel: languages[activeLanguage].label, pickLanguage };
};
