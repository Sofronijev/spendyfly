import { Wallet } from "db";
import { UpcomingPaymentInstanceContext } from "app/queries/upcomingPayments";
import {
  formatEditInitialValues,
  formatPayInitialValues,
  getDefaultInitialValues,
} from "app/features/balance/modules/transactionInitialValues";
import {
  makeCategory,
  makePayContext,
  makeTransaction,
  makeType,
  makeWallet,
} from "tests/shared/fixtures";

const wallet = (walletId: number, currencyCode: string | null) =>
  makeWallet({ walletId, currencyCode, currencySymbol: currencyCode });

const water = makeType({ id: 51, name: "Water", categoryId: 5 });
const category = makeCategory({
  id: 5,
  name: "Bills",
  types: [makeType({ id: 50, name: "Electricity", categoryId: 5 }), water],
});

const context = (extra: Partial<UpcomingPaymentInstanceContext> = {}) =>
  makePayContext({
    instanceId: 77,
    expectedAmount: 120,
    paymentDescription: "Electricity bill",
    categoryId: 5,
    typeId: 51,
    currencyCode: "EUR",
    currencySymbol: "€",
    ...extra,
  });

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
    expect(values.category).toMatchObject({ id: 5, name: "Bills" });
    expect(values.type).toBe(water);
    expect(values.description).toBe("Electricity bill");
    expect(values.date).toBe("2026-12-07T10:15:00+01:00");
    expect(values.linkedUpcomingInstanceId).toBe(77);
  });

  it("stays the same when a subcategory is added, so the form doesn't reset", () => {
    const withNewType = { ...category, types: [...category.types, makeType({ id: 52 })] };
    const wallets = [wallet(2, "EUR")];
    expect(
      formatPayInitialValues(context(), {
        wallets,
        categoriesById: { 5: withNewType },
        selectedWalletId: undefined,
        today,
      }),
    ).toEqual(pay(context(), wallets));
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

describe("formatEditInitialValues", () => {
  const transaction = (extra: Parameters<typeof makeTransaction>[0] = {}) =>
    makeTransaction({
      amount: -45.5,
      date: "2026-12-06T21:30:00+01:00",
      wallet_id: 3,
      category,
      ...extra,
    });

  it("shows the amount without its sign and keeps the wallet and date", () => {
    const values = formatEditInitialValues(transaction());
    expect(values.amount).toBe(45.5);
    expect(values.walletId).toBe("3");
    expect(values.date).toBe("2026-12-06T21:30:00+01:00");
    expect(values.description).toBe("");
  });

  it("keeps the link to the paid installment", () => {
    expect(formatEditInitialValues(transaction()).linkedUpcomingInstanceId).toBeNull();
    const linked = transaction({ upcomingPayment: { instanceId: 77 } });
    expect(formatEditInitialValues(linked).linkedUpcomingInstanceId).toBe(77);
  });
});
