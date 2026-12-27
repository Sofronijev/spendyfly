import { Alert, Linking } from "react-native";
import { activeLanguage, t } from "app/i18n";
import { languages } from "app/i18n/languages";
import { version } from "../../../../package.json";

const TRANSLATION_EMAIL = "spendyfly+translation@gmail.com";

export const reportTranslation = async () => {
  const language = languages[activeLanguage].label;
  const subject = encodeURIComponent(t("translationReport.emailSubject", { language }));
  const body = encodeURIComponent(t("translationReport.emailBody", { language, version }));

  try {
    await Linking.openURL(`mailto:${TRANSLATION_EMAIL}?subject=${subject}&body=${body}`);
  } catch (error) {
    console.error("Failed to open email app", error);
    Alert.alert(t("error.title"), t("recovery.emailFailed", { email: TRANSLATION_EMAIL }));
  }
};
