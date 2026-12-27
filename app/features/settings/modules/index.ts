import { t } from "app/i18n";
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
    t("logoutAlert.title"),
    "",
    [
      {
        text: t("alertButton.cancel"),
      },
      {
        text: t("alertButton.confirm"),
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
    t("deleteUserData.title"),
    t("deleteUserData.subtitle"),
    [
      {
        text: t("alertButton.cancel"),
      },
      {
        text: t("alertButton.delete"),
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
    t("deletion.deleteTitle", { name }),
    walletDeletionMessage(impact),
    [
      { text: t("alertButton.cancel"), style: "cancel" },
      { onPress: onDelete, text: t("alertButton.delete"), style: "destructive" },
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
    t("deletion.deleteTitle", { name }),
    categoryDeletionMessage(impact),
    [
      { text: t("alertButton.cancel"), style: "cancel" },
      { onPress: onDelete, text: t("alertButton.delete"), style: "destructive" },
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
    t("deletion.removeTitle", { name }),
    subcategoryRemovalMessage(impact),
    [
      { text: t("alertButton.cancel"), style: "cancel" },
      { onPress: onKeep, text: buttons.keep },
      { onPress: onDelete, text: buttons.delete, style: "destructive" },
    ],
    { cancelable: true },
  );
};
