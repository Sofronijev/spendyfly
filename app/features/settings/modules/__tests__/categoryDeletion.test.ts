import {
  categoryDeletionMessage,
  hasRecords,
  subcategoryRemovalButtons,
  subcategoryRemovalMessage,
} from "app/features/settings/modules/categoryDeletion";

const impact = (transactions: number, upcomingPayments: number, unpaidInstances = 0) => ({
  transactions,
  upcomingPayments,
  unpaidInstances,
});

describe("hasRecords", () => {
  it("is true when anything would be deleted", () => {
    expect(hasRecords(impact(0, 0))).toBe(false);
    expect(hasRecords(impact(1, 0))).toBe(true);
    expect(hasRecords(impact(0, 1))).toBe(true);
  });
});

describe("categoryDeletionMessage", () => {
  it("only warns that it can't be undone when the category has no records", () => {
    expect(categoryDeletionMessage(impact(0, 0))).toBe("This action cannot be undone.");
  });

  it("names what will be deleted", () => {
    expect(categoryDeletionMessage(impact(12, 2))).toBe(
      "12 transactions and 2 upcoming payments will be permanently deleted. Wallet balances will change. This action cannot be undone.",
    );
    expect(categoryDeletionMessage(impact(1, 0))).toBe(
      "1 transaction will be permanently deleted. Wallet balances will change. This action cannot be undone.",
    );
  });

  it("only warns about balances when transactions are deleted", () => {
    expect(categoryDeletionMessage(impact(0, 1))).toBe(
      "1 upcoming payment will be permanently deleted. This action cannot be undone.",
    );
  });

  it("says how many paid upcoming payments become unpaid", () => {
    expect(categoryDeletionMessage(impact(3, 0, 1))).toBe(
      "3 transactions will be permanently deleted. Wallet balances will change. 1 paid upcoming payment will show as unpaid again. This action cannot be undone.",
    );
    expect(categoryDeletionMessage(impact(3, 0, 2))).toContain(
      "2 paid upcoming payments will show as unpaid again.",
    );
  });
});

describe("subcategoryRemovalMessage", () => {
  it("asks whether to keep or delete the records", () => {
    expect(subcategoryRemovalMessage(impact(10, 2))).toBe(
      "10 transactions and 2 upcoming payments use this subcategory. Keep them without a subcategory, or delete them?",
    );
  });

  it("uses the singular for a single record", () => {
    expect(subcategoryRemovalMessage(impact(1, 0))).toBe(
      "1 transaction uses this subcategory. Keep it without a subcategory, or delete it?",
    );
  });

  it("says how many paid upcoming payments deleting marks unpaid", () => {
    expect(subcategoryRemovalMessage(impact(2, 0, 1))).toBe(
      "2 transactions use this subcategory. Keep them without a subcategory, or delete them? Deleting them marks 1 paid upcoming payment as unpaid again.",
    );
  });
});

describe("subcategoryRemovalButtons", () => {
  it("names the transactions when there are only transactions", () => {
    expect(subcategoryRemovalButtons(impact(3, 0))).toEqual({
      keep: "Keep transactions",
      delete: "Delete transactions",
    });
    expect(subcategoryRemovalButtons(impact(1, 0))).toEqual({
      keep: "Keep transaction",
      delete: "Delete transaction",
    });
  });

  it("names the payments when there are only upcoming payments", () => {
    expect(subcategoryRemovalButtons(impact(0, 2))).toEqual({
      keep: "Keep payments",
      delete: "Delete payments",
    });
    expect(subcategoryRemovalButtons(impact(0, 1))).toEqual({
      keep: "Keep payment",
      delete: "Delete payment",
    });
  });

  it("says all when there are both", () => {
    expect(subcategoryRemovalButtons(impact(1, 1))).toEqual({
      keep: "Keep all",
      delete: "Delete all",
    });
  });
});
