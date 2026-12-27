import { Linking, Platform } from "react-native";

const APP_STORE_ID = "";
const PACKAGE_NAME = "com.misurapps.spendyfly";

export const openStoreReview = () =>
  Linking.openURL(
    Platform.OS === "ios"
      ? `https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`
      : `https://play.google.com/store/apps/details?id=${PACKAGE_NAME}`,
  );
