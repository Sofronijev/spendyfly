import { pinStrings } from "constants/strings";
export const pinInactivityOptions: Record<number, { label: string; value: number | null }> = {
  0: { label: pinStrings.never, value: null },
  10: { label: pinStrings.seconds(10), value: 10 },
  30: { label: pinStrings.seconds(30), value: 30 },
  60: { label: pinStrings.minutes(1), value: 60 },
  120: { label: pinStrings.minutes(2), value: 120 },
  300: { label: pinStrings.minutes(5), value: 300 },
  600: { label: pinStrings.minutes(10), value: 600 },
};
