import { getMonthlyAmountsByCategory, getMonthlyBalance } from "app/services/transactionQueries";
import { formatIsoDate } from "modules/timeAndDate";
import { insertTransaction } from "tests/shared/dbSeed";
import { useTestDb } from "tests/shared/testDb";

jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);

const HOUSING = 3;
const localDate = (month: number, day: number, hour: number, minute = 0) =>
  formatIsoDate(new Date(2026, month - 1, day, hour, minute));

describe("monthly totals in any time zone", () => {
  useTestDb();

  beforeEach(() => {
    insertTransaction({ amount: -1, categoryId: HOUSING, date: localDate(2, 28, 23, 30) });
    insertTransaction({ amount: -10, categoryId: HOUSING, date: localDate(3, 1, 0, 30) });
    insertTransaction({ amount: -20, categoryId: HOUSING, date: localDate(3, 31, 23, 30) });
    insertTransaction({ amount: -100, categoryId: HOUSING, date: localDate(4, 1, 0, 30) });
  });

  it("sums only the transactions of the local month", async () => {
    await expect(getMonthlyBalance(1, "2026-03")).resolves.toMatchObject([
      { expense: -30, income: 0, balance: -30 },
    ]);
  });

  it("groups only the transactions of the local month by category", async () => {
    await expect(getMonthlyAmountsByCategory(1, "2026-03")).resolves.toEqual([
      { categoryId: HOUSING, totalAmount: 30 },
    ]);
  });
});
