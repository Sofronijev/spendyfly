import colors from "constants/colors";
import React from "react";
import { TouchableOpacity, StyleSheet, View, Platform } from "react-native";
import Entypo from "@react-native-vector-icons/entypo/static";
import { useAppNavigation } from "navigation/routes";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { useFloatingTabBarSpace } from "app/navigation/useFloatingTabBarSpace";

export const ADD_BUTTON_SIZE = 60;
export const ADD_BUTTON_GAP = 16;

const AddButton: React.FC = () => {
  const styles = useThemedStyles(themedStyles);
  const floatingBarSpace = useFloatingTabBarSpace();
  const navigation = useAppNavigation();
  return (
    <View style={[styles.container, { bottom: floatingBarSpace }]}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => navigation.navigate("Transaction")}
        style={styles.button}
      >
        <Entypo name='plus' size={35} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
};

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      position: "absolute",
      right: 20,
    },
    button: {
      backgroundColor: theme.colors.primary,
      width: ADD_BUTTON_SIZE,
      height: ADD_BUTTON_SIZE,
      borderRadius: ADD_BUTTON_SIZE / 2,
      justifyContent: "center",
      alignItems: "center",

      ...Platform.select({
        ios: {
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
        },
        android: {
          elevation: 4,
        },
      }),
    },
  });

export default AddButton;
