import {
  ScrollView,
  StyleSheet,
  View,
  Linking,
  TouchableOpacity,
  Platform,
  Image,
} from "react-native";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import Label from "components/Label";
import ShadowBoxView from "components/ShadowBoxView";
import colors from "constants/colors";
import React, { FC } from "react";
import { version } from "../../../../../package.json";
import { useTranslation } from "react-i18next";

const AboutScreen: FC = () => {
  const { t } = useTranslation();
  const styles = useThemedStyles(themeStyles);
  const email = "SpendyFly@gmail.com";
  const storeName = Platform.OS === "ios" ? t("about.appStore") : t("about.playStore");
  const appStoreId = "";
  const packageName = "com.misurapps.spendyfly";

  const openEmail = () => Linking.openURL(`mailto:${email}`);

  const openStoreReview = () => {
    if (Platform.OS === "ios") {
      Linking.openURL(`https://apps.apple.com/app/id${appStoreId}?action=write-review`);
    } else {
      Linking.openURL(`https://play.google.com/store/apps/details?id=${packageName}`);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Image source={require("../../../../assets/icon.png")} style={styles.logo} />
        <Label style={styles.headerTitle}>{t("about.appName")}</Label>
        <Label style={styles.headerSubtitle}>{t("about.version", { version })}</Label>
      </View>

      <ShadowBoxView style={styles.card}>
        <Label style={styles.sectionTitle}>{t("about.aboutTitle")}</Label>
        <Label style={styles.text}>{t("about.aboutText")}</Label>
      </ShadowBoxView>

      <ShadowBoxView style={styles.card}>
        <Label style={styles.sectionTitle}>{t("about.privacyTitle")}</Label>
        <Label style={styles.text}>{t("about.privacyText")}</Label>
      </ShadowBoxView>

      <ShadowBoxView style={styles.card}>
        <Label style={styles.sectionTitle}>{t("about.builtWithTitle")}</Label>
        <Label style={styles.text}>{t("about.builtWithText")}</Label>
      </ShadowBoxView>

      <ShadowBoxView style={styles.card}>
        <Label style={styles.sectionTitle}>{t("about.feedbackTitle")}</Label>
        <Label style={styles.text}>{t("about.feedbackText")}</Label>

        <TouchableOpacity onPress={openEmail} style={styles.button}>
          <Label style={styles.buttonText}>{email}</Label>
        </TouchableOpacity>

        <Label style={styles.text}>{t("about.reviewText", { storeName })}</Label>

        <TouchableOpacity onPress={openStoreReview} style={styles.button}>
          <Label style={styles.buttonText}>{t("about.leaveReview")}</Label>
        </TouchableOpacity>
      </ShadowBoxView>
    </ScrollView>
  );
};

export default AboutScreen;

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      padding: 16,
      paddingBottom: 40,
    },
    header: {
      marginBottom: 24,
      paddingTop: 8,
      alignItems: "center",
    },
    logo: { width: 100, height: 100 },
    headerTitle: {
      fontSize: 28,
      fontWeight: "700",
      marginBottom: 4,
    },
    headerSubtitle: {
      fontSize: 13,
      color: theme.colors.placeholder,
    },
    card: {
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "600",
      marginBottom: 12,
    },
    text: {
      fontSize: 15,
      lineHeight: 22,
    },
    button: {
      backgroundColor: theme.colors.primary,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      marginTop: 12,
    },
    buttonText: {
      fontSize: 15,
      color: colors.white,
      fontWeight: "600",
      textAlign: "center",
    },
  });
