import { walletDeletionMessage } from "app/features/settings/modules/walletDeletion";

const impact = (transactions: number, transfers = 0, unpaidInstances = 0) => ({
  transactions,
  transfers,
  unpaidInstances,
});

describe("walletDeletionMessage", () => {
  it("only warns that it can't be undone when the wallet has no transactions", () => {
    expect(walletDeletionMessage(impact(0))).toBe("This action cannot be undone.");
  });

  it("names how many transactions will be deleted", () => {
    expect(walletDeletionMessage(impact(12))).toBe(
      "12 transactions will be permanently deleted. This action cannot be undone.",
    );
    expect(walletDeletionMessage(impact(1))).toBe(
      "1 transaction will be permanently deleted. This action cannot be undone.",
    );
  });

  it("says transfers stay in the other wallets", () => {
    expect(walletDeletionMessage(impact(3, 1))).toBe(
      "3 transactions will be permanently deleted. Transfers with your other wallets stay in those wallets. This action cannot be undone.",
    );
  });

  it("warns about paid upcoming payments that become unpaid", () => {
    expect(walletDeletionMessage(impact(5, 2, 1))).toBe(
      "5 transactions will be permanently deleted. Transfers with your other wallets stay in those wallets. 1 paid upcoming payment will show as unpaid again. This action cannot be undone.",
    );
  });
});
