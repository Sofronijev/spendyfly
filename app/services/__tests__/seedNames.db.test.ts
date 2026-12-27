import { changeLanguage } from "i18next";
import { eq } from "drizzle-orm";
import { db } from "db";
import { categories, transactions, types, wallet } from "db/schema";
import { en } from "app/i18n/locales/en";
import {
  addCategory,
  editCategory,
  getAllCategoriesWithTypes,
} from "app/services/categoryQueries";
import { getTransactionById } from "app/services/transactionQueries";
import { getTypeByCategoryId } from "app/services/typeQueries";
import { addTransferTransactions } from "app/services/transferQueries";
import { getUpcomingPaymentById } from "app/services/upcomingPaymentQueries";
import { getSelectedWalletInfo } from "app/services/userQueries";
import {
  createNewWallet,
  getAllWalletsWithBalance,
  setWalletName,
} from "app/services/walletQueries";
import { insertTransaction, insertUpcomingPayment } from "tests/shared/dbSeed";
import { useTestDb } from "tests/shared/testDb";

jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);

const FOOD = 5;
const GROCERIES = 24;

const storedCategory = () => db.select().from(categories).where(eq(categories.id, FOOD)).get();
const storedType = (id: number) => db.select().from(types).where(eq(types.id, id)).get();

const loadFood = async () => {
  const food = (await getAllCategoriesWithTypes()).find((category) => category.id === FOOD);
  if (!food) throw new Error("Food category is missing");
  return food;
};

describe("names of the default categories", () => {
  useTestDb();

  beforeEach(() => changeLanguage("sr-Latn"));
  afterEach(() => changeLanguage("en"));

  it("lists exactly the names the migrations insert", () => {
    const byId = (rows: { id: number; name: string }[]) =>
      Object.fromEntries(rows.map(({ id, name }) => [id, name]));

    expect(byId(db.select().from(categories).all())).toEqual(en.seedCategories);
    expect(byId(db.select().from(types).all())).toEqual(en.seedTypes);
  });

  it("are translated everywhere they are read", async () => {
    const transactionId = insertTransaction({ categoryId: FOOD, type_id: GROCERIES });
    const paymentId = insertUpcomingPayment({ categoryId: FOOD });

    const food = await loadFood();
    expect(food.name).toBe("Hrana");
    expect(food.types.find((type) => type.id === GROCERIES)?.name).toBe("Namirnice");
    expect(await getTransactionById(transactionId)).toMatchObject({
      category: { name: "Hrana" },
      type: { name: "Namirnice" },
    });
    expect((await getUpcomingPaymentById(paymentId))?.categoryName).toBe("Hrana");
    expect((await getTypeByCategoryId(FOOD)).map((type) => type.name)).toContain("Namirnice");
  });

  it("stay in English in the database when only the color is edited", async () => {
    await editCategory({ ...(await loadFood()), iconColor: "#000000" });

    expect(storedCategory()).toMatchObject({ name: "Food", iconColor: "#000000" });
    expect(storedType(GROCERIES)?.name).toBe("Groceries");
  });

  it("keep the user's name in every language after a rename", async () => {
    const food = await loadFood();
    await editCategory({
      ...food,
      name: "Klopa",
      types: food.types.map((type) =>
        type.id === GROCERIES ? { ...type, name: "Pijaca" } : type,
      ),
    });

    for (const language of ["sr-Latn", "en"]) {
      await changeLanguage(language);
      const renamed = await loadFood();
      expect(renamed.name).toBe("Klopa");
      expect(renamed.types.find((type) => type.id === GROCERIES)?.name).toBe("Pijaca");
    }
    expect(storedType(25)?.name).toBe("Eating out");
  });

  it("are translated again when the user brings the default name back", async () => {
    const rename = async (name: string, typeName: string) => {
      const food = await loadFood();
      const renamedTypes = food.types.map((type) =>
        type.id === GROCERIES ? { ...type, name: typeName } : type,
      );
      await editCategory({ ...food, name, types: renamedTypes });
    };
    await rename("Klopa", "Pijaca");
    // Keyboards add a space after a suggested word
    await rename("Hrana", "Namirnice ");

    expect(storedCategory()?.name).toBe("Food");
    expect(storedType(GROCERIES)?.name).toBe("Groceries");
  });

  it("leave alone a name the user chose that happens to match the translation", async () => {
    db.update(categories).set({ name: "Hrana" }).where(eq(categories.id, FOOD)).run();
    db.update(types).set({ name: "Namirnice" }).where(eq(types.id, GROCERIES)).run();

    await editCategory({ ...(await loadFood()), iconColor: "#000000" });

    expect(storedCategory()?.name).toBe("Hrana");
    expect(storedType(GROCERIES)?.name).toBe("Namirnice");
  });

  it("don't affect a category the user added under the same name", async () => {
    await addCategory({
      name: "Food",
      iconFamily: "Ionicons",
      iconName: "paw",
      iconColor: "#000000",
      types: [{ name: "Groceries", type: "custom" }],
    });

    const added = (await getAllCategoriesWithTypes()).at(-1);
    expect(added).toMatchObject({ name: "Food", types: [{ name: "Groceries" }] });
  });
});

describe("names of the default wallets", () => {
  useTestDb();

  beforeEach(() => changeLanguage("sr-Latn"));
  afterEach(() => changeLanguage("en"));

  const PERSONAL = 1;

  const storedNames = () =>
    db
      .select({ name: wallet.walletName })
      .from(wallet)
      .all()
      .map((row) => row.name);
  const shownNames = async () => (await getAllWalletsWithBalance()).map((row) => row.walletName);

  it("lists exactly the names the migrations insert", () => {
    expect(storedNames()).toEqual(Object.values(en.seedWallets));
  });

  it("are translated everywhere they are read", async () => {
    await addTransferTransactions({
      date: "2026-03-05",
      amountFrom: 10,
      amountTo: 10,
      walletIdFrom: PERSONAL,
      walletIdTo: 2,
    });

    expect(await shownNames()).toEqual(["Lični", "Štednja"]);
    expect((await getSelectedWalletInfo())?.selectedWallet?.walletName).toBe("Lični");
    expect(
      db
        .select()
        .from(transactions)
        .all()
        .map((row) => row.description),
    ).toEqual(["Prenos u novčanik Štednja", "Prenos iz novčanika Lični"]);
  });

  it("stay in English in the database when the name is saved untouched", async () => {
    await setWalletName(PERSONAL, "Lični");
    expect(storedNames()).toEqual(["Personal", "Savings"]);
  });

  it("keep the user's name in every language, until the default is brought back", async () => {
    await setWalletName(PERSONAL, "Keš");
    expect(await shownNames()).toEqual(["Keš", "Štednja"]);
    await changeLanguage("en");
    expect(await shownNames()).toEqual(["Keš", "Savings"]);

    await changeLanguage("sr-Latn");
    await setWalletName(PERSONAL, "Lični ");
    expect(storedNames()).toEqual(["Personal", "Savings"]);
  });

  it("leave alone the user's own name that matches the translation, and an empty rename", async () => {
    db.update(wallet).set({ walletName: "Lični" }).where(eq(wallet.walletId, PERSONAL)).run();

    await setWalletName(PERSONAL, "Lični");
    await setWalletName(PERSONAL, "  ");

    expect(storedNames()).toEqual(["Lični", "Savings"]);
  });

  it("don't affect a wallet the user added under the same name", async () => {
    await createNewWallet("Personal");
    expect(await shownNames()).toEqual(["Lični", "Štednja", "Personal"]);
  });
});
