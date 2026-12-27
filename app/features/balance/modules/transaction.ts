import { t } from "app/i18n";
import { Category, Type } from "db";
import { Alert } from "react-native";

export const CATEGORY_ITEM_HEIGHT = 90;

export const deleteTransactionAlert = (onPress: () => void, paysUpcomingPayment: boolean) => {
  const message = paysUpcomingPayment ? t("transaction.deletePayingTransaction") : "";
  Alert.alert(t("transaction.deleteTransaction"), message, [
    {
      text: t("alertButton.cancel"),
      style: "cancel",
    },
    { text: t("alertButton.delete"), onPress, style: "destructive" },
  ]);
};

export const formatFormAmountValue = (
  amount: string | number,
  categoryTransactionType: Category["transactionType"],
  typeTransactionType?: Type["transactionType"]
) => {
  const amountNumber = Math.abs(Number(amount));
  const isIncome = isIncomeTransaction(categoryTransactionType, typeTransactionType);

  return isIncome ? amountNumber : -amountNumber;
};

export const isIncomeTransaction = (
  categoryTransactionType: Category["transactionType"],
  typeTransactionType?: Type["transactionType"]
): boolean => {
  if (categoryTransactionType === "income") {
    return true;
  }

  if (categoryTransactionType === "custom") {
    return typeTransactionType === "income";
  }

  return false;
};
