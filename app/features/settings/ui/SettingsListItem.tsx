import { StyleSheet, TouchableOpacity, View } from "react-native";
import React from "react";
import Label from "components/Label";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";

type Props = {
  title: string;
  icon: React.JSX.Element;
  onPress: () => void;
  rightIcon?: React.JSX.Element;
  showSeparator?: boolean;
};

const SettingsListItem: React.FC<Props> = ({ title, icon, onPress, rightIcon, showSeparator }) => {
  const styles = useThemedStyles(themeStyles);
  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <View style={styles.row}>
        {icon}
        <Label style={styles.title}>{title}</Label>
      </View>
      {rightIcon && rightIcon}
      {showSeparator && <View style={styles.separator} />}
    </TouchableOpacity>
  );
};

export default SettingsListItem;

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      minHeight: 50,
      paddingHorizontal: 14,
    },
    row: {
      flexShrink: 1,
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
    },
    title: {
      flexShrink: 1,
      paddingLeft: 15,
      fontSize: 15,
    },
    // Inset to line up with the title, not the icon
    separator: {
      position: "absolute",
      left: 53,
      right: 0,
      bottom: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.border,
    },
  });
