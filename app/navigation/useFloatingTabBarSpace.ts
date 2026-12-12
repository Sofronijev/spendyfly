import { useSafeAreaInsets } from "react-native-safe-area-context";

export const TAB_BAR_GAP = 12;
export const TAB_BAR_HEIGHT = 64;
const SPACE_ABOVE_BAR = 16;

export const useFloatingTabBarSpace = () => {
  const { bottom } = useSafeAreaInsets();
  return bottom + TAB_BAR_GAP + TAB_BAR_HEIGHT + SPACE_ABOVE_BAR;
};
