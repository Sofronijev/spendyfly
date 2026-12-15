import { sql } from "drizzle-orm";
import { db } from "db";
import { categories, transactions, types, users, wallet } from "db/schema";
import { useTestDb } from "tests/shared/testDb";

jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);

const walletNames = () =>
  db
    .select({ name: wallet.walletName })
    .from(wallet)
    .all()
    .map((row) => row.name);

describe("test database", () => {
  useTestDb();

  it("runs the app migrations with their seed data", () => {
    expect(db.select().from(users).all()).toHaveLength(1);
    expect(walletNames()).toEqual(["Personal", "Savings"]);
    expect(db.select().from(categories).all().length).toBeGreaterThan(0);
    expect(db.select().from(types).all().length).toBeGreaterThan(0);
  });

  it("enforces foreign keys like the app", () => {
    expect(() =>
      db.insert(transactions).values({ amount: -10, categoryId: 1, wallet_id: 999 }).run(),
    ).toThrow(/FOREIGN KEY/);
  });

  it("throws errors that app code recognises with instanceof Error", () => {
    let thrown: unknown;
    try {
      db.insert(transactions).values({ amount: -10, categoryId: 1, wallet_id: 999 }).run();
    } catch (error) {
      thrown = error;
    }

    expect(thrown instanceof Error).toBe(true);
  });

  it("returns rows as plain arrays and objects", () => {
    const rows = db.all(sql`SELECT 1 AS one`);

    expect(rows instanceof Array).toBe(true);
    expect(rows[0] instanceof Object).toBe(true);
    expect(rows).toEqual([{ one: 1 }]);
  });

  it("supports relational queries", () => {
    const category = db.query.categories.findFirst({ with: { types: true } }).sync();

    expect(category?.types instanceof Array).toBe(true);
    expect(category?.types.length).toBeGreaterThan(0);
  });

  it("returns the id of an inserted row", () => {
    const [inserted] = db
      .insert(wallet)
      .values({ walletName: "Cash" })
      .returning({ id: wallet.walletId })
      .all();

    expect(inserted.id).toBe(3);
    expect(walletNames()).toContain("Cash");
  });

  it("starts every test with a fresh database", () => {
    expect(walletNames()).toEqual(["Personal", "Savings"]);
  });

  it("rolls back a synchronous transaction that throws", () => {
    expect(() =>
      db.transaction((tx) => {
        tx.insert(wallet).values({ walletName: "Temp" }).run();
        throw new Error("fail");
      }),
    ).toThrow("fail");

    expect(walletNames()).toEqual(["Personal", "Savings"]);
  });
});
