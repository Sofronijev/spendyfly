import { Alert, Linking, Platform } from "react-native";
import { activeLanguage, t } from "app/i18n";
import { languages } from "app/i18n/languages";
import { version } from "../../../../package.json";

const FEEDBACK_EMAIL = "spendyfly+feedback@gmail.com";

// On Android, Platform.Version is the API level, not the version people know
const system =
  Platform.OS === "android"
    ? `Android ${Platform.constants.Release}`
    : `${Platform.OS} ${Platform.Version}`;

export const reportProblem = async () => {
  const language = languages[activeLanguage].label;
  const subject = encodeURIComponent(t("problemReport.emailSubject"));
  const body = encodeURIComponent(t("problemReport.emailBody", { language, version, system }));

  try {
    await Linking.openURL(`mailto:${FEEDBACK_EMAIL}?subject=${subject}&body=${body}`);
  } catch (error) {
    console.error("Failed to open email app", error);
    Alert.alert(t("error.title"), t("recovery.emailFailed", { email: FEEDBACK_EMAIL }));
  }
};
