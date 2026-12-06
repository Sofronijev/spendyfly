import { TouchableOpacity } from "react-native";
import React, { FC } from "react";
import MaterialCommunityIcons from "@react-native-vector-icons/material-design-icons/static";
import { useColors } from "app/theme/useThemedStyles";

const MIN_TOUCH_SIZE = 44;

type Props = {
  isVisible: boolean;
  onPress?: (isVisible: boolean) => void;
  size?: number;
};

const VisibilityToggleIcon: FC<Props> = ({ isVisible, onPress, size = 24 }) => {
  const onEyePress = () => onPress?.(!isVisible);
  const { text } = useColors();
  // Extends the tap area to at least 44pt without changing the layout.
  const hitSlop = Math.max(0, (MIN_TOUCH_SIZE - size) / 2);
  return (
    <TouchableOpacity onPress={onEyePress} hitSlop={hitSlop}>
      <MaterialCommunityIcons
        name={isVisible ? "eye-outline" : "eye-off-outline"}
        size={size}
        color={text}
      />
    </TouchableOpacity>
  );
};

export default VisibilityToggleIcon;
