import { CategoriesWithType, Wallet } from "db";
import { UpcomingPaymentInstanceContext } from "app/queries/upcomingPayments";
import {
  formatPayInitialValues,
  getDefaultInitialValues,
} from "app/features/balance/modules/transactionInitialValues";

const wallet = (walletId: number, currencyCode: string | null): Wallet =>
  ({ walletId, currencyCode, currencySymbol: currencyCode }) as Wallet;

const category = {
  id: 5,
  name: "Bills",
  types: [
    { id: 50, name: "Electricity", categoryId: 5 },
    { id: 51, name: "Water", categoryId: 5 },
  ],
} as unknown as CategoriesWithType;

const context = (extra: Partial<UpcomingPaymentInstanceContext> = {}) =>
  ({
    instanceId: 77,
    expectedAmount: 120,
    paymentDescription: "Electricity bill",
    categoryId: 5,
    typeId: 51,
    currencyCode: "EUR",
    currencySymbol: "€",
    ...extra,
  }) as UpcomingPaymentInstanceContext;

const today = new Date("2026-12-07T10:15:00");

const pay = (
  ctx: UpcomingPaymentInstanceContext,
  wallets: Wallet[],
  selectedWalletId: number | undefined = undefined,
) => formatPayInitialValues(ctx, { wallets, categoriesById: { 5: category }, selectedWalletId, today });

describe("formatPayInitialValues", () => {
  describe("regressions", () => {
    it("keeps the selected wallet when it is in the payment's currency", () => {
      const wallets = [wallet(1, "EUR"), wallet(2, "EUR")];
      expect(pay(context(), wallets, 2).walletId).toBe("2");
    });

    it("keeps the selected wallet even when another wallet is in the payment's currency", () => {
      const values = pay(context(), [wallet(1, "RSD"), wallet(2, "EUR")], 1);
      expect(values.walletId).toBe("1");
      expect(values.amount).toBe(0);
    });
  });

  it("fills the expected amount when the selected wallet is in the payment's currency", () => {
    const values = pay(context(), [wallet(1, "RSD"), wallet(2, "EUR")], 2);
    expect(values.walletId).toBe("2");
    expect(values.amount).toBe(120);
  });

  it("falls back to the first wallet when the selected one does not exist", () => {
    expect(pay(context(), [wallet(1, "RSD"), wallet(2, "USD")], 99).walletId).toBe("1");
  });

  it("treats an empty and a missing currency as the same", () => {
    const values = pay(context({ currencyCode: "" }), [wallet(1, "RSD"), wallet(2, null)], 2);
    expect(values.walletId).toBe("2");
    expect(values.amount).toBe(120);
  });

  it("leaves the amount empty for a variable payment without an expected amount", () => {
    expect(pay(context({ expectedAmount: null }), [wallet(2, "EUR")]).amount).toBe(0);
  });

  it("has no wallet when there are none", () => {
    expect(pay(context(), []).walletId).toBe("");
  });

  it("fills category, type, description, date and the linked instance", () => {
    const values = pay(context(), [wallet(2, "EUR")]);
    expect(values.category).toBe(category);
    expect(values.type).toEqual({ id: 51, name: "Water", categoryId: 5 });
    expect(values.description).toBe("Electricity bill");
    expect(values.date).toBe("2026-12-07T10:15:00+01:00");
    expect(values.linkedUpcomingInstanceId).toBe(77);
  });

  it("has no type when the payment has none or the type is gone", () => {
    expect(pay(context({ typeId: null }), [wallet(2, "EUR")]).type).toBeNull();
    expect(pay(context({ typeId: 999 }), [wallet(2, "EUR")]).type).toBeNull();
  });

  it("has no category when it was deleted", () => {
    const values = pay(context({ categoryId: 404 }), [wallet(2, "EUR")]);
    expect(values.category).toBeNull();
    expect(values.type).toBeNull();
  });
});

describe("getDefaultInitialValues", () => {
  it("uses the selected wallet, or the first one when it is gone", () => {
    const wallets = [wallet(1, "RSD"), wallet(2, "EUR")];
    expect(getDefaultInitialValues(wallets, 2, today).walletId).toBe("2");
    expect(getDefaultInitialValues(wallets, 99, today).walletId).toBe("1");
    expect(getDefaultInitialValues([], 1, today).walletId).toBe("");
  });
});
