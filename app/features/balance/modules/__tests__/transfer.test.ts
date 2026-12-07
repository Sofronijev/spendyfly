import { transactionValidationSchema as transferValidationSchema } from "app/features/balance/modules/transfer";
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

  it("requires both wallets", () => {
    expect(errors({ walletIdFrom: "", walletIdTo: "" })).toEqual(
      expect.objectContaining({ walletIdTo: expect.any(String) }),
    );
    expect(errors({ walletIdFrom: undefined })).toHaveProperty("walletIdFrom");
  });
});
