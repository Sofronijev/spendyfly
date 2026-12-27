import { asc, eq } from "drizzle-orm";
import { db } from "db";
import {
  categories,
  transactions,
  types,
  upcomingPaymentInstances,
  upcomingPayments,
} from "db/schema";
import {
  addCategory,
  deleteCategory,
  editCategory,
  getCategoryDeletionImpact,
  getTypeDeletionImpact,
} from "app/services/categoryQueries";
import { addType } from "app/services/typeQueries";
import {
  failWrites,
  insertPaidInstance,
  insertTransaction,
  insertUpcomingPayment,
  instanceStatus,
} from "tests/shared/dbSeed";
import { useTestDb } from "tests/shared/testDb";

jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);

// Seed data: category 1 "Earnings" with subcategories 1 "Wage" and 2 "Interests",
// category 3 "Housing" with subcategory 10 "Mortgage/Rent"
const EARNINGS = 1;
const WAGE = 1;
const INTERESTS = 2;
const HOUSING = 3;
const RENT = 10;

const earningsTypes = () =>
  db.select().from(types).where(eq(types.categoryId, EARNINGS)).orderBy(asc(types.id)).all();

const allTransactions = () => db.select().from(transactions).orderBy(asc(transactions.id)).all();

const allPayments = () =>
  db.select().from(upcomingPayments).orderBy(asc(upcomingPayments.id)).all();

const saveEarningsWithout = (removedTypeIds: number[], deleteRecordsOfTypeIds?: number[]) =>
  editCategory({
    id: EARNINGS,
    name: "Earnings",
    types: earningsTypes()
      .filter((type) => !removedTypeIds.includes(type.id))
      .map(({ id, name, type }) => ({ id, name, type })),
    deleteRecordsOfTypeIds,
  });

describe("editCategory", () => {
  useTestDb();

  describe("keeping the records of a removed subcategory", () => {
    it("keeps its transactions, without a subcategory", async () => {
      insertTransaction({ amount: 1000, categoryId: EARNINGS, type_id: WAGE });
      insertTransaction({ amount: 50, categoryId: EARNINGS, type_id: INTERESTS });

      await saveEarningsWithout([WAGE]);

      expect(earningsTypes().map((type) => type.id)).not.toContain(WAGE);
      expect(allTransactions()).toMatchObject([
        { amount: 1000, categoryId: EARNINGS, type_id: null },
        { amount: 50, categoryId: EARNINGS, type_id: INTERESTS },
      ]);
    });

    it("keeps its upcoming payments, without a subcategory", async () => {
      insertUpcomingPayment({ name: "Salary", categoryId: EARNINGS, typeId: WAGE });

      await saveEarningsWithout([WAGE]);

      expect(allPayments()).toMatchObject([{ name: "Salary", categoryId: EARNINGS, typeId: null }]);
    });

    it("keeps the transactions when every subcategory is removed", async () => {
      insertTransaction({ amount: 1000, categoryId: EARNINGS, type_id: WAGE });

      await editCategory({ id: EARNINGS, name: "Earnings", types: [] });

      expect(earningsTypes()).toEqual([]);
      expect(allTransactions()).toMatchObject([{ amount: 1000, type_id: null }]);
    });
  });

  describe("deleting the records of a removed subcategory", () => {
    it("deletes its transactions and upcoming payments, and nothing else", async () => {
      insertTransaction({ amount: 1000, categoryId: EARNINGS, type_id: WAGE });
      insertTransaction({ amount: 50, categoryId: EARNINGS, type_id: INTERESTS });
      insertUpcomingPayment({ name: "Salary", categoryId: EARNINGS, typeId: WAGE });
      insertUpcomingPayment({ name: "Savings", categoryId: EARNINGS, typeId: INTERESTS });

      await saveEarningsWithout([WAGE], [WAGE]);

      expect(allTransactions()).toMatchObject([{ amount: 50, type_id: INTERESTS }]);
      expect(allPayments()).toMatchObject([{ name: "Savings" }]);
    });

    it("marks a payment of another category unpaid when its paying transaction is deleted", async () => {
      const paymentId = insertUpcomingPayment({ categoryId: HOUSING });
      const transactionId = insertTransaction({ categoryId: EARNINGS, type_id: WAGE });
      const instanceId = insertPaidInstance(paymentId, transactionId);

      await saveEarningsWithout([WAGE], [WAGE]);

      expect(instanceStatus(instanceId)).toBe("pending");
    });

    it("deletes only the subcategories chosen for it", async () => {
      insertTransaction({ amount: 1000, categoryId: EARNINGS, type_id: WAGE });
      insertTransaction({ amount: 50, categoryId: EARNINGS, type_id: INTERESTS });

      await saveEarningsWithout([WAGE, INTERESTS], [WAGE]);

      expect(allTransactions()).toMatchObject([{ amount: 50, type_id: null }]);
    });
  });
});

describe("names of new subcategories", () => {
  useTestDb();

  // Keyboards add a space after a suggested word
  const newType = { id: null, name: "Bonus ", type: "custom" as const };
  const lastTypeName = () => db.select().from(types).orderBy(asc(types.id)).all().at(-1)?.name;

  it("are saved without spaces around them when added from a transaction", async () => {
    await addType({ categoryId: EARNINGS, name: "Bonus " });
    expect(lastTypeName()).toBe("Bonus");
  });

  it("are saved without spaces around them when added to an existing category", async () => {
    await editCategory({ id: EARNINGS, name: "Earnings", types: [...earningsTypes(), newType] });
    expect(lastTypeName()).toBe("Bonus");
  });

  it("are saved without spaces around them when added with a new category", async () => {
    await addCategory({
      name: "Pets",
      iconFamily: "Ionicons",
      iconName: "paw",
      iconColor: "#000000",
      types: [newType],
    });
    expect(lastTypeName()).toBe("Bonus");
  });
});

describe("deleteCategory", () => {
  useTestDb();

  it("deletes its transactions and upcoming payments", async () => {
    insertTransaction({ categoryId: EARNINGS });
    insertTransaction({ categoryId: HOUSING });
    insertUpcomingPayment({ name: "Salary", categoryId: EARNINGS });
    insertUpcomingPayment({ name: "Rent", categoryId: HOUSING });

    await deleteCategory(EARNINGS);

    expect(db.select().from(categories).where(eq(categories.id, EARNINGS)).all()).toEqual([]);
    expect(allTransactions()).toMatchObject([{ categoryId: HOUSING }]);
    expect(allPayments()).toMatchObject([{ name: "Rent" }]);
  });

  it("marks a payment of another category unpaid when its paying transaction is deleted", async () => {
    const paymentId = insertUpcomingPayment({ categoryId: HOUSING });
    const instanceId = insertPaidInstance(paymentId, insertTransaction({ categoryId: EARNINGS }));

    await deleteCategory(EARNINGS);

    expect(instanceStatus(instanceId)).toBe("pending");
  });

  it("keeps a payment of another category paid by a transaction it doesn't delete", async () => {
    const paymentId = insertUpcomingPayment({ categoryId: HOUSING });
    const instanceId = insertPaidInstance(paymentId, insertTransaction({ categoryId: HOUSING }));

    await deleteCategory(EARNINGS);

    expect(instanceStatus(instanceId)).toBe("paid");
  });
});

describe("deletion impact", () => {
  useTestDb();

  it("is empty for a category without records", async () => {
    await expect(getCategoryDeletionImpact(EARNINGS)).resolves.toEqual({
      transactions: 0,
      upcomingPayments: 0,
      unpaidInstances: 0,
    });
  });

  it("counts what deleting a category removes and the payments it marks unpaid", async () => {
    insertTransaction({ categoryId: EARNINGS });
    insertTransaction({ categoryId: HOUSING });
    insertUpcomingPayment({ categoryId: EARNINGS });
    // Paid by a transaction of the deleted category: becomes unpaid
    const housingPayment = insertUpcomingPayment({ categoryId: HOUSING });
    insertPaidInstance(housingPayment, insertTransaction({ categoryId: EARNINGS }));
    // Deleted with the category, so it doesn't count as unpaid
    const earningsPayment = insertUpcomingPayment({ categoryId: EARNINGS });
    insertPaidInstance(earningsPayment, insertTransaction({ categoryId: EARNINGS }));

    await expect(getCategoryDeletionImpact(EARNINGS)).resolves.toEqual({
      transactions: 3,
      upcomingPayments: 2,
      unpaidInstances: 1,
    });
  });

  it("counts the records of a subcategory", async () => {
    insertTransaction({ categoryId: EARNINGS, type_id: WAGE });
    insertTransaction({ categoryId: EARNINGS, type_id: INTERESTS });
    insertTransaction({ categoryId: EARNINGS });
    insertUpcomingPayment({ categoryId: EARNINGS, typeId: WAGE });
    const rentPayment = insertUpcomingPayment({ categoryId: HOUSING, typeId: RENT });
    insertPaidInstance(rentPayment, insertTransaction({ categoryId: EARNINGS, type_id: WAGE }));

    await expect(getTypeDeletionImpact(WAGE)).resolves.toEqual({
      transactions: 2,
      upcomingPayments: 1,
      unpaidInstances: 1,
    });
  });
});

describe("a failed category write", () => {
  useTestDb();

  const categoryNames = () =>
    db.select({ name: categories.name }).from(categories).orderBy(asc(categories.id)).all();

  it("adds no category when its subcategories can't be saved", async () => {
    const before = categoryNames();
    failWrites(types, "INSERT");

    await expect(
      addCategory({
        name: "Pets",
        iconFamily: "Ionicons",
        iconName: "paw",
        iconColor: "#000000",
        types: [{ name: "Food", type: "custom" }],
      }),
    ).rejects.toThrow();

    expect(categoryNames()).toEqual(before);
  });

  it("changes nothing when editing a category fails", async () => {
    insertTransaction({ amount: 1000, categoryId: EARNINGS, type_id: WAGE });
    failWrites(types, "INSERT");

    await expect(
      editCategory({
        id: EARNINGS,
        name: "Income",
        types: [
          ...earningsTypes().filter((type) => type.id !== WAGE),
          { name: "Bonus", type: "custom" },
        ],
      }),
    ).rejects.toThrow();

    expect(db.select().from(categories).where(eq(categories.id, EARNINGS)).get()?.name).toBe(
      "Earnings",
    );
    expect(earningsTypes().map((type) => type.id)).toContain(WAGE);
    expect(allTransactions()).toMatchObject([{ type_id: WAGE }]);
  });

  it("keeps the category when marking a payment unpaid fails", async () => {
    const paymentId = insertUpcomingPayment({ categoryId: HOUSING });
    insertPaidInstance(paymentId, insertTransaction({ categoryId: EARNINGS }));
    failWrites(upcomingPaymentInstances, "UPDATE");

    await expect(deleteCategory(EARNINGS)).rejects.toThrow();

    expect(db.select().from(categories).where(eq(categories.id, EARNINGS)).all()).toHaveLength(1);
    expect(allTransactions()).toHaveLength(1);
  });
});
