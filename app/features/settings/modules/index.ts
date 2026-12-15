import {
  alertButtonStrings,
  deleteUserDataStrings,
  deletionStrings,
  logoutAlertStrings,
} from "constants/strings";
import { Alert } from "react-native";
import type { DeletionImpact } from "app/services/categoryQueries";
import type { WalletDeletionImpact } from "app/services/walletQueries";
import {
  categoryDeletionMessage,
  subcategoryRemovalButtons,
  subcategoryRemovalMessage,
} from "./categoryDeletion";
import { walletDeletionMessage } from "./walletDeletion";

export const showLogoutAlert = (onLogout: () => void) => {
  Alert.alert(
    logoutAlertStrings.title,
    "",
    [
      {
        text: alertButtonStrings.cancel,
      },
      {
        text: alertButtonStrings.confirm,
        onPress: onLogout,
      },
    ],
    {
      cancelable: true,
    }
  );
};

export const showDeleteUserDataALert = (onDelete: () => void) => {
  Alert.alert(
    deleteUserDataStrings.title,
    deleteUserDataStrings.subtitle,
    [
      {
        text: alertButtonStrings.cancel,
      },
      {
        text: alertButtonStrings.delete,
        onPress: onDelete,
        style: "cancel",
      },
    ],
    {
      cancelable: true,
    }
  );
};

export const showDeleteWalletAlert = (
  name: string,
  impact: WalletDeletionImpact,
  onDelete: () => void,
) => {
  Alert.alert(
    deletionStrings.deleteTitle(name),
    walletDeletionMessage(impact),
    [
      { text: alertButtonStrings.cancel, style: "cancel" },
      { onPress: onDelete, text: alertButtonStrings.delete, style: "destructive" },
    ],
    { cancelable: true },
  );
};

export const showDeleteCategoryAlert = (
  name: string,
  impact: DeletionImpact,
  onDelete: () => void,
) => {
  Alert.alert(
    deletionStrings.deleteTitle(name),
    categoryDeletionMessage(impact),
    [
      { text: alertButtonStrings.cancel, style: "cancel" },
      { onPress: onDelete, text: alertButtonStrings.delete, style: "destructive" },
    ],
    { cancelable: true },
  );
};

export const showRemoveSubcategoryAlert = (
  name: string,
  impact: DeletionImpact,
  { onKeep, onDelete }: { onKeep: () => void; onDelete: () => void },
) => {
  const buttons = subcategoryRemovalButtons(impact);
  Alert.alert(
    deletionStrings.removeTitle(name),
    subcategoryRemovalMessage(impact),
    [
      { text: alertButtonStrings.cancel, style: "cancel" },
      { onPress: onKeep, text: buttons.keep },
      { onPress: onDelete, text: buttons.delete, style: "destructive" },
    ],
    { cancelable: true },
  );
};
