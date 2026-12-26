import { useActionSheet } from "components/ActionSheet/ActionSheetContext";
import { SHEETS } from "components/ActionSheet/ActionSheetManager";
import { useTranslation } from "react-i18next";
import {
  useCancelUpcomingPaymentInstanceMutation,
  useMarkInstancePaidOtherMutation,
} from "app/queries/upcomingPayments";

const ALREADY_PAID = 0;
const NOT_NEEDED = 1;

/** "Skip" ends an instance without a transaction: paid elsewhere, or canceled. */
export const useSkipInstanceSheet = (upcomingPaymentId: number) => {
  const { t } = useTranslation();
  const { openSheet } = useActionSheet();
  const { markPaidOther, isLoading: isMarkingPaid } =
    useMarkInstancePaidOtherMutation(upcomingPaymentId);
  const { cancelInstance, isLoading: isCanceling } =
    useCancelUpcomingPaymentInstanceMutation(upcomingPaymentId);

  const openSkipSheet = (instanceId: number) => {
    openSheet({
      type: SHEETS.PICKER_SHEET,
      props: {
        title: t("upcomingPayment.skipTitle"),
        data: [
          { label: t("upcomingPayment.alreadyPaid"), value: ALREADY_PAID },
          { label: t("upcomingPayment.notNeeded"), value: NOT_NEEDED },
        ],
        onSelect: (value) => {
          if (value === ALREADY_PAID) markPaidOther(instanceId);
          if (value === NOT_NEEDED) cancelInstance(instanceId);
        },
      },
    });
  };

  return { openSkipSheet, isLoading: isMarkingPaid || isCanceling };
};
