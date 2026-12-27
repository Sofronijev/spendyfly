import { t } from "app/i18n";
export const pinInactivityOptions: Record<number, { label: string; value: number | null }> = {
  0: { label: t("pin.never"), value: null },
  10: { label: t("pin.seconds", { count: 10 }), value: 10 },
  30: { label: t("pin.seconds", { count: 30 }), value: 30 },
  60: { label: t("pin.minutes", { count: 1 }), value: 60 },
  120: { label: t("pin.minutes", { count: 2 }), value: 120 },
  300: { label: t("pin.minutes", { count: 5 }), value: 300 },
  600: { label: t("pin.minutes", { count: 10 }), value: 600 },
};
