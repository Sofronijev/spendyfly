import { useMemo } from "react";
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from "react-native";
import { useTheme, Theme } from "@react-navigation/native";

export type AppTheme = Theme & {
  colors: Theme["colors"] & {
    header: string;
    danger: string;
    hyperlink: string;
    muted: string;
    redDark: string;
    shadow: string;
    selected: string;
    disabled: string;
    placeholder: string;
    cardInner: string;
    tabBar: string;
    info: string;
    grey: string;
    // Screens with content straight on the background (no cards); `background` is for screens with cards.
    backgroundPlain: string;
  };
};

export const useThemedStyles = <T extends Record<string, ViewStyle | TextStyle | ImageStyle>>(
  stylesFn: (theme: AppTheme) => T
) => {
  const theme = useTheme() as AppTheme;
  return useMemo(() => StyleSheet.create(stylesFn(theme)), [stylesFn, theme]);
};

export const useColors = () => {
  const theme = useTheme() as AppTheme;
  return theme.colors;
};
