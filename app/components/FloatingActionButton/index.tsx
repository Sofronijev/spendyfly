import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Entypo from "@react-native-vector-icons/entypo/static";
import colors from "constants/colors";
import { useTranslation } from "react-i18next";
import Label from "components/Label";
import { addColorOpacity } from "modules/colorHelper";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { useLeftHandedMode } from "app/context/LeftHandedMode/LeftHandedModeContext";

export const FAB_SIZE = 60;
export const FAB_EXTENDED_HEIGHT = 48;
export const FAB_GAP = 16;
const FAB_SIDE_MARGIN = 20;

type Props = {
  onPress: () => void;
  label?: string;
  bottomOffset?: number;
};

/** Floats over the list: pad it with useFloatingButtonSpace().contentPaddingBottom so the last row stays reachable */
const FloatingActionButton: React.FC<Props> = ({ onPress, label, bottomOffset }) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(themedStyles);
  const { isLeftHanded } = useLeftHandedMode();
  const insets = useSafeAreaInsets();
  const side = isLeftHanded ? { left: FAB_SIDE_MARGIN } : { right: FAB_SIDE_MARGIN };

  return (
    <View style={[styles.container, side, { bottom: bottomOffset ?? insets.bottom + FAB_GAP }]}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        style={[styles.button, label ? styles.extended : styles.round]}
        accessibilityRole='button'
        accessibilityLabel={label ?? t("floatingButton.add")}
      >
        <Entypo name='plus' size={label ? 22 : 35} color={colors.white} />
        {label && (
          <Label style={styles.label} maxFontSizeMultiplier={1.3}>
            {label}
          </Label>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default FloatingActionButton;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      position: "absolute",
    },
    button: {
      backgroundColor: theme.colors.primary,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 3,
          blurRadius: 8,
          color: addColorOpacity(theme.colors.shadow, theme.dark ? 0.4 : 0.2),
        },
      ],
    },
    round: {
      width: FAB_SIZE,
      height: FAB_SIZE,
      borderRadius: FAB_SIZE / 2,
    },
    extended: {
      height: FAB_EXTENDED_HEIGHT,
      borderRadius: FAB_EXTENDED_HEIGHT / 2,
      paddingLeft: 14,
      paddingRight: 18,
      gap: 6,
    },
    label: {
      color: colors.white,
      fontSize: 15,
      fontWeight: "600",
    },
  });
