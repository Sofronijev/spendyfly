import {
  formatInitialTransferEditData,
  transactionValidationSchema as transferValidationSchema,
} from "app/features/balance/modules/transfer";
import { makeTransaction, makeTransfer } from "tests/shared/fixtures";
import { validationErrors } from "tests/shared/validationErrors";

// The form keeps wallet ids as strings.
const values = (extra: object = {}) => ({
  date: "2026-12-07T10:00:00+01:00",
  walletIdFrom: "1",
  amountFrom: 100,
  walletIdTo: "2",
  amountTo: 0.85,
  ...extra,
});

const errors = (extra: object = {}) => validationErrors(transferValidationSchema, values(extra));

describe("transfer validation", () => {
  it("accepts a transfer between two wallets with different amounts", () => {
    expect(errors()).toEqual({});
  });

  it("does not allow a transfer to the same wallet", () => {
    expect(errors({ walletIdTo: "1" })).toEqual({
      walletIdFrom: "Can't transfer funds to the same wallet",
    });
  });

  it("requires both amounts to be greater than zero", () => {
    expect(errors({ amountFrom: 0, amountTo: -1 })).toEqual({
      amountFrom: "Amount must be greater than 0",
      amountTo: "Amount must be greater than 0",
    });
  });

  it("allows amounts up to 999 999 999 999,99", () => {
    expect(errors({ amountFrom: 999999999999.99, amountTo: 999999999999.99 })).toEqual({});
    expect(errors({ amountFrom: 1000000000000, amountTo: Infinity })).toEqual({
      amountFrom: "Amount is too large",
      amountTo: "Amount is too large",
    });
  });

  it("requires both wallets", () => {
    expect(errors({ walletIdFrom: "", walletIdTo: "" })).toEqual(
      expect.objectContaining({ walletIdTo: expect.any(String) }),
    );
    expect(errors({ walletIdFrom: undefined })).toHaveProperty("walletIdFrom");
  });
});

describe("formatInitialTransferEditData", () => {
  const transfer = (extra: Parameters<typeof makeTransfer>[0] = {}) =>
    makeTransfer({
      date: "2026-12-06T21:30:00+01:00",
      fromWalletId: 1,
      toWalletId: 2,
      fromTransaction: makeTransaction({ amount: -100 }),
      toTransaction: makeTransaction({ amount: 0.85 }),
      ...extra,
    });

  it("fills both sides with positive amounts and wallet ids as text", () => {
    expect(formatInitialTransferEditData(transfer())).toEqual({
      date: "2026-12-06T21:30:00+01:00",
      walletIdFrom: "1",
      amountFrom: 100,
      walletIdTo: "2",
      amountTo: 0.85,
    });
  });

  it("uses amount 0 when one side's transaction is missing", () => {
    expect(formatInitialTransferEditData(transfer({ toTransaction: null })).amountTo).toBe(0);
  });
});
