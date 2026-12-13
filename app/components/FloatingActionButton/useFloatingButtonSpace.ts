import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FAB_EXTENDED_HEIGHT, FAB_GAP } from "components/FloatingActionButton";

export const useFloatingButtonSpace = () => {
  const { bottom } = useSafeAreaInsets();
  return { contentPaddingBottom: bottom + FAB_GAP + FAB_EXTENDED_HEIGHT + FAB_GAP };
};
