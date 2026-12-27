import { currencyMismatchMessage } from "app/features/balance/modules/linkedPayment";

describe("currencyMismatchMessage", () => {
  it("says nothing when the currencies match", () => {
    expect(currencyMismatchMessage("EUR", "EUR")).toBeNull();
    expect(currencyMismatchMessage("", null)).toBeNull();
  });

  it("names both currencies when they differ", () => {
    expect(currencyMismatchMessage("RSD", "EUR")).toContain("Wallet is RSD, payment is EUR.");
  });

  it.each([[""], [null]])("explains that the wallet has no currency (%j)", (none) => {
    expect(currencyMismatchMessage(none, "EUR")).toContain(
      "Wallet has no currency set, payment is EUR.",
    );
  });

  it.each([[""], [null]])("explains that the payment has no currency (%j)", (none) => {
    expect(currencyMismatchMessage("RSD", none)).toContain(
      "Wallet is RSD, payment has no currency set.",
    );
  });
});
