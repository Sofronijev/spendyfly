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
import { settingsStrings } from "constants/strings";
import { useLeftHandedMode } from "app/context/LeftHandedMode/LeftHandedModeContext";

const ICON_SIZE = 24;

const SettingsScreen: React.FC = () => {
  const navigation = useAppNavigation();
  const { getThemeIcon, changeTheme } = useThemeSwitcher();
  const styles = useThemedStyles(themeStyles);
  const { text } = useColors();
  const { isLeftHanded, setLeftHanded } = useLeftHandedMode();
  const bottomPadding = useFloatingTabBarSpace();

  const chevronIcon = <MaterialIcons name='chevron-right' size={ICON_SIZE} color={text} />;

  const sections: { title: string; items: SettingsItem[] }[] = [
    {
      title: settingsStrings.tracking,
      items: [
        {
          id: "wallets",
          title: settingsStrings.wallets,
          icon: <Ionicons name='wallet-outline' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("WalletSettings"),
          rightIcon: chevronIcon,
        },
        {
          id: "categories",
          title: settingsStrings.categories,
          icon: <MaterialIcons name='category' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("CategorySettings"),
          rightIcon: chevronIcon,
        },
      ],
    },
    {
      title: settingsStrings.appearance,
      items: [
        {
          id: "theme",
          title: settingsStrings.theme,
          icon: <MaterialIcons name='lightbulb-outline' size={ICON_SIZE} color={text} />,
          onPress: changeTheme,
          rightIcon: getThemeIcon(),
        },
        {
          id: "dashboard",
          title: settingsStrings.dashboard,
          icon: <MaterialCommunityIcons name='view-dashboard-outline' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("DashboardSettings"),
          rightIcon: chevronIcon,
        },
        {
          id: "leftHanded",
          title: settingsStrings.leftHandedMode,
          icon: <MaterialCommunityIcons name='hand-back-left-outline' size={ICON_SIZE} color={text} />,
          onPress: () => setLeftHanded(!isLeftHanded),
          rightIcon: <AppSwitch value={isLeftHanded} onValueChange={setLeftHanded} />,
        },
        {
          id: "numberSeparators",
          title: settingsStrings.numberSeparators,
          icon: <Octicons name='number' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("NumberSeparators"),
          rightIcon: chevronIcon,
        },
      ],
    },
    {
      title: settingsStrings.dataAndSecurity,
      items: [
        {
          id: "backup",
          title: settingsStrings.backupAndRestore,
          icon: <MaterialCommunityIcons name='database-export-outline' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("ExportImport"),
          rightIcon: chevronIcon,
        },
        {
          id: "pinCode",
          title: settingsStrings.pinCode,
          icon: <MaterialIcons name='password' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("PinSettings"),
          rightIcon: chevronIcon,
        },
      ],
    },
    {
      title: settingsStrings.about,
      items: [
        {
          id: "about",
          title: settingsStrings.aboutApp,
          icon: <MaterialIcons name='info-outline' size={ICON_SIZE} color={text} />,
          onPress: () => navigation.navigate("AboutApp"),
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
  });
