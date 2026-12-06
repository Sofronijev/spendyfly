import { StyleSheet, View } from "react-native";
import React from "react";
import Label from "components/Label";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import SettingsListItem from "./SettingsListItem";

export type SettingsItem = {
  id: string;
  title: string;
  icon: React.JSX.Element;
  onPress: () => void;
  rightIcon?: React.JSX.Element;
};

type Props = {
  title: string;
  items: SettingsItem[];
};

const SettingsSection: React.FC<Props> = ({ title, items }) => {
  const styles = useThemedStyles(themeStyles);
  return (
    <View style={styles.container}>
      <Label style={styles.title}>{title}</Label>
      <View style={styles.card}>
        {items.map((item, index) => (
          <SettingsListItem
            key={item.id}
            title={item.title}
            icon={item.icon}
            onPress={item.onPress}
            rightIcon={item.rightIcon}
            showSeparator={index < items.length - 1}
          />
        ))}
      </View>
    </View>
  );
};

export default SettingsSection;

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      gap: 8,
    },
    title: {
      fontSize: 12,
      fontWeight: "600",
      textTransform: "uppercase",
      letterSpacing: 0.6,
      color: theme.colors.muted,
      paddingHorizontal: 4,
    },
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: 12,
      overflow: "hidden",
    },
  });
