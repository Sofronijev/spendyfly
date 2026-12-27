import { t } from "app/i18n";
import { sameCurrency } from "modules/currency";

export const currencyMismatchMessage = (
  walletCurrency: string | null,
  paymentCurrency: string | null,
): string | null => {
  if (sameCurrency(walletCurrency, paymentCurrency)) return null;
  // No currency is stored as an empty string, not only as null
  if (!walletCurrency) {
    return t("linkPayment.walletWithoutCurrency", { paymentCurrency: paymentCurrency ?? "" });
  }
  if (!paymentCurrency) return t("linkPayment.paymentWithoutCurrency", { walletCurrency });
  return t("linkPayment.currencyMismatch", { walletCurrency, paymentCurrency });
};
