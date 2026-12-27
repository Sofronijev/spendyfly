import { ScrollView, StyleSheet } from "react-native";
import React from "react";
import SettingsSection, { SettingsItem } from "./SettingsSection";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import MaterialIcons from "@react-native-vector-icons/material-icons/static";
import Octicons from "@react-native-vector-icons/octicons/static";
import MaterialCommunityIcons from "@react-native-vector-icons/material-design-icons/static";
import { useAppNavigation } from "navigation/routes";
import { useThemeSwitcher } from "app/theme/useThemeSwitcher";
import { AppTheme, useColors, useThemedStyles } from "app/theme/useThemedStyles";
import { useFloatingTabBarSpace } from "app/navigation/useFloatingTabBarSpace";
import AppSwitch from "components/AppSwitch";
import Label from "components/Label";
import { useTranslation } from "react-i18next";
import { useLeftHandedMode } from "app/context/LeftHandedMode/LeftHandedModeContext";
import { openStoreReview } from "../modules/openStoreReview";
import { reportProblem } from "../modules/reportProblem";
import { useLanguagePicker } from "../modules/useLanguagePicker";

const ICON_SIZE = 24;

const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useAppNavigation();
  const { getThemeIcon, changeTheme } = useThemeSwitcher();
  const { languageLabel, pickLanguage } = useLanguagePicker();
  const styles = useThemedStyles(themeStyles);
  const { text } = useColors();
  const { isLeftHanded, setLeftHanded } = useLeftHandedMode();
  const bottomPadding = useFloatingTabBarSpace();

  const chevronIcon = <MaterialIcons name='chevron-right' size={ICON_SIZE} color={text} />;

  const sections: { title: string; items: SettingsItem[] }[] = [
    {
      title: t("settings.tracking"),
      items: [
        {
          id: "wallets",
          title: t("settings.wallets"),
          icon: <Ionicons name='wallet-outline' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("WalletSettings"),
          rightIcon: chevronIcon,
        },
        {
          id: "categories",
          title: t("settings.categories"),
          icon: <MaterialIcons name='category' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("CategorySettings"),
          rightIcon: chevronIcon,
        },
      ],
    },
    {
      title: t("settings.appearance"),
      items: [
        {
          id: "theme",
          title: t("settings.theme"),
          icon: <MaterialIcons name='lightbulb-outline' size={ICON_SIZE} color={text} />,
          onPress: changeTheme,
          rightIcon: getThemeIcon(),
        },
        {
          id: "language",
          title: t("settings.language"),
          icon: <MaterialIcons name='translate' size={ICON_SIZE} color={text} />,
          onPress: pickLanguage,
          rightIcon: <Label style={styles.value}>{languageLabel}</Label>,
        },
        {
          id: "dashboard",
          title: t("settings.dashboard"),
          icon: <MaterialCommunityIcons name='view-dashboard-outline' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("DashboardSettings"),
          rightIcon: chevronIcon,
        },
        {
          id: "leftHanded",
          title: t("settings.leftHandedMode"),
          icon: <MaterialCommunityIcons name='hand-back-left-outline' size={ICON_SIZE} color={text} />,
          onPress: () => setLeftHanded(!isLeftHanded),
          rightIcon: <AppSwitch value={isLeftHanded} onValueChange={setLeftHanded} />,
        },
        {
          id: "numberSeparators",
          title: t("settings.numberSeparators"),
          icon: <Octicons name='number' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("NumberSeparators"),
          rightIcon: chevronIcon,
        },
      ],
    },
    {
      title: t("settings.dataAndSecurity"),
      items: [
        {
          id: "backup",
          title: t("settings.backupAndRestore"),
          icon: <MaterialCommunityIcons name='database-export-outline' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("ExportImport"),
          rightIcon: chevronIcon,
        },
        {
          id: "pinCode",
          title: t("settings.pinCode"),
          icon: <MaterialIcons name='password' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("PinSettings"),
          rightIcon: chevronIcon,
        },
      ],
    },
    {
      title: t("settings.about"),
      items: [
        {
          id: "about",
          title: t("settings.aboutApp"),
          icon: <MaterialIcons name='info-outline' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("AboutApp"),
          rightIcon: chevronIcon,
        },
        {
          id: "reportProblem",
          title: t("problemReport.title"),
          icon: <MaterialIcons name='feedback' size={ICON_SIZE} color={text} />,
          onPress: reportProblem,
          rightIcon: chevronIcon,
        },
        {
          id: "rateApp",
          title: t("settings.rateApp"),
          icon: <MaterialIcons name='star-outline' size={ICON_SIZE} color={text} />,
          onPress: openStoreReview,
          rightIcon: chevronIcon,
        },
      ],
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
    >
      {sections.map((section) => (
        <SettingsSection key={section.title} title={section.title} items={section.items} />
      ))}
    </ScrollView>
  );
};

export default SettingsScreen;

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.colors.background,
    },
    content: {
      padding: 16,
      gap: 20,
    },
    value: {
      color: theme.colors.muted,
    },
  });
