import { View, StyleSheet, Pressable, LayoutChangeEvent } from "react-native";
import React, { useState } from "react";
import Animated from "react-native-reanimated";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Label from "components/Label";
import { addColorOpacity } from "modules/colorHelper";
import { AppTheme, useColors, useThemedStyles } from "app/theme/useThemedStyles";
import { TAB_BAR_GAP, TAB_BAR_HEIGHT } from "./useFloatingTabBarSpace";

const ICON_SIZE = 24;
const INDICATOR_INSET = 6;
const DOT_SIZE = 12;
const BORDER_WIDTH = 1;

const FloatingTabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  const styles = useThemedStyles(themeStyles);
  const { primary, muted } = useColors();
  const { bottom } = useSafeAreaInsets();
  const [barSize, setBarSize] = useState(0);

  const tabWidth = (barSize - BORDER_WIDTH * 2) / state.routes.length;

  const onLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setBarSize(width);
  };

  const routeItems = state.routes.map((route, index) => {
    const { options } = descriptors[route.key];
    const focused = state.index === index;
    const color = focused ? primary : muted;
    const label =
      typeof options.tabBarLabel === "string" ? options.tabBarLabel : (options.title ?? route.name);

    const onPress = () => {
      const event = navigation.emit({
        type: "tabPress",
        target: route.key,
        canPreventDefault: true,
      });

      if (!focused && !event.defaultPrevented) {
        navigation.navigate(route.name, route.params);
      }
    };

    return (
      <Pressable
        key={route.key}
        style={styles.item}
        onPress={onPress}
        accessibilityRole='tab'
        accessibilityState={{ selected: focused }}
        accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
      >
        <View>
          {options.tabBarIcon?.({ focused, color, size: ICON_SIZE })}
          {options.tabBarBadge !== undefined && <View style={styles.dot} />}
        </View>
        <Label style={[styles.label, { color }]} maxFontSizeMultiplier={1.3}>
          {label}
        </Label>
      </Pressable>
    );
  });

  return (
    <View onLayout={onLayout} style={[styles.container, { bottom: bottom + TAB_BAR_GAP }]}>
      <Animated.View
        pointerEvents='none'
        style={[
          styles.indicator,
          {
            width: tabWidth - INDICATOR_INSET * 2,
            backgroundColor: addColorOpacity(primary, 0.15),
            transform: [{ translateX: state.index * tabWidth }],
            transitionProperty: "transform",
            transitionDuration: 200,
            transitionTimingFunction: "ease-out",
          },
        ]}
      />
      {routeItems}
    </View>
  );
};

export default FloatingTabBar;

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      position: "absolute",
      left: 32,
      right: 32,
      borderRadius: TAB_BAR_HEIGHT / 2,
      height: TAB_BAR_HEIGHT,
      flexDirection: "row",
      backgroundColor: theme.colors.cardInner,
      boxShadow: theme.dark
        ? undefined
        : [
            {
              offsetX: 0,
              offsetY: 4,
              blurRadius: 16,
              color: addColorOpacity(theme.colors.shadow, 0.2),
            },
          ],
      borderWidth: BORDER_WIDTH,
      borderColor: theme.colors.border,
    },
    indicator: {
      position: "absolute",
      top: INDICATOR_INSET,
      bottom: INDICATOR_INSET,
      left: INDICATOR_INSET,
      borderRadius: (TAB_BAR_HEIGHT - BORDER_WIDTH * 2 - INDICATOR_INSET * 2) / 2,
    },
    item: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    label: {
      fontSize: 11,
      marginTop: 2,
    },
    dot: {
      position: "absolute",
      top: -1,
      right: -3,
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      backgroundColor: theme.colors.redDark,
      borderWidth: 2,
      borderColor: theme.colors.cardInner,
    },
  });
