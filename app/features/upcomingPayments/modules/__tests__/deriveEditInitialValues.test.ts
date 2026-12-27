import { UpcomingPaymentDetailRow } from "app/queries/upcomingPayments";
import { deriveEditInitialValues } from "app/features/upcomingPayments/modules/deriveEditInitialValues";
import { makeCategory, makeType, makeUpcomingPaymentDetail } from "tests/shared/fixtures";

const category = makeCategory({
  id: 5,
  name: "Bills",
  types: [makeType({ id: 51, name: "Water", categoryId: 5 })],
});

const payment = (extra: Partial<UpcomingPaymentDetailRow> = {}) =>
  makeUpcomingPaymentDetail({
    name: "Rent",
    categoryId: 5,
    typeId: 51,
    currencyCode: null,
    currencySymbol: null,
    firstDueDate: "2026-01-15T14:30:00+01:00",
    recurrence: "custom",
    customIntervalValue: 2,
    customIntervalUnit: "week",
    endDate: "2026-06-01T00:00:00+02:00",
    ...extra,
  });

describe("deriveEditInitialValues", () => {
  it("fills the form from the saved payment", () => {
    expect(deriveEditInitialValues(payment(), { 5: category })).toEqual({
      date: "2026-01-15T14:30:00+01:00",
      amount: 0,
      description: "",
      category: expect.objectContaining({ id: 5, name: "Bills" }),
      type: category.types[0],
      currencyCode: "",
      currencySymbol: "",
      name: "Rent",
      recurrence: "custom",
      customIntervalValue: 2,
      customIntervalUnit: "week",
      endDate: "2026-06-01T00:00:00+02:00",
    });
  });

  it("stays the same when a subcategory is added, so the form doesn't reset", () => {
    const withNewType = { ...category, types: [...category.types, makeType({ id: 52 })] };
    expect(deriveEditInitialValues(payment(), { 5: withNewType })).toEqual(
      deriveEditInitialValues(payment(), { 5: category }),
    );
  });

  it("keeps a fixed amount and the currency", () => {
    const values = deriveEditInitialValues(
      payment({ amount: 120, currencyCode: "EUR", currencySymbol: "€" }),
      { 5: category },
    );
    expect(values.amount).toBe(120);
    expect(values.currencyCode).toBe("EUR");
    expect(values.currencySymbol).toBe("€");
  });

  it("has no category or type when they were deleted", () => {
    expect(deriveEditInitialValues(payment(), {}).category).toBeNull();
    expect(deriveEditInitialValues(payment({ typeId: 999 }), { 5: category }).type).toBeNull();
  });
});
