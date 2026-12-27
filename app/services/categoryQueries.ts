import { db, EditCategory, EditType, NewCategory } from "db";
import { categories, transactions, types, upcomingPayments } from "db/schema";
import {
  getCategoryName,
  getStoredCategoryName,
  getStoredTypeName,
  getTypeName,
} from "modules/seedNames";
import { and, count, eq, inArray, notInArray, sql } from "drizzle-orm";
import {
  DeletionScope,
  findInstancesLosingPayment,
  recomputeInstanceStatus,
} from "./upcomingPaymentQueries";

export type DeletionImpact = {
  transactions: number;
  upcomingPayments: number;
  unpaidInstances: number;
};

const categoryScope = (id: number): DeletionScope => ({
  transactions: eq(transactions.categoryId, id),
  upcomingPayments: eq(upcomingPayments.categoryId, id),
});

const typesScope = (ids: number[]): DeletionScope => ({
  transactions: inArray(transactions.type_id, ids),
  upcomingPayments: inArray(upcomingPayments.typeId, ids),
});

const getDeletionImpact = async (scope: DeletionScope): Promise<DeletionImpact> => {
  const [transactionCount] = await db
    .select({ count: count() })
    .from(transactions)
    .where(scope.transactions);
  const [paymentCount] = await db
    .select({ count: count() })
    .from(upcomingPayments)
    .where(scope.upcomingPayments);
  const { unpaidCount } = findInstancesLosingPayment(db, scope);

  return {
    transactions: transactionCount?.count ?? 0,
    upcomingPayments: paymentCount?.count ?? 0,
    unpaidInstances: unpaidCount,
  };
};

export const getCategoryDeletionImpact = (id: number) => getDeletionImpact(categoryScope(id));

export const getTypeDeletionImpact = (id: number) => getDeletionImpact(typesScope([id]));

export const getAllCategoriesWithTypes = async () => {
  const rows = await db.query.categories.findMany({
    with: {
      types: true,
    },
  });
  return rows.map((category) => ({
    ...category,
    name: getCategoryName(category.id, category.name),
    types: category.types.map((type) => ({ ...type, name: getTypeName(type.id, type.name) })),
  }));
};

export const deleteCategory = async (id: number) => {
  db.transaction((tx) => {
    const { instanceIds } = findInstancesLosingPayment(tx, categoryScope(id));
    tx.delete(categories).where(eq(categories.id, id)).run();
    for (const instanceId of instanceIds) {
      recomputeInstanceStatus(instanceId, tx);
    }
  });
};

export const addCategory = async (data: NewCategory) => {
  const { types: newTypes, ...category } = data;

  db.transaction((tx) => {
    const lastOrder = tx
      .select({
        max: sql<number>`max(${categories.sortOrder})`,
      })
      .from(categories)
      .get();

    const nextSortOrder = (lastOrder?.max ?? 0) + 10;

    const insertedCategory = tx
      .insert(categories)
      .values({
        ...category,
        sortOrder: nextSortOrder,
      })
      .returning({ id: categories.id })
      .get();

    const categoryId = insertedCategory.id;

    if (!newTypes?.length) return;

    let typeOrder = 0;
    const formattedTypes = newTypes.map((type) => {
      typeOrder += 10;
      return {
        name: type.name.trim(),
        type: type.type,
        categoryId,
        sortOrder: typeOrder,
      };
    });

    tx.insert(types).values(formattedTypes).run();
  });
};

export const editCategory = async (data: EditCategory) => {
  const { id, types: editedTypes, deleteRecordsOfTypeIds = [], ...rest } = data;

  db.transaction((tx) => {
    const stored = tx.query.categories
      .findFirst({ where: eq(categories.id, id), with: { types: true } })
      .sync();
    const storedTypeNames = new Map(stored?.types.map((type) => [type.id, type.name]));
    const name =
      stored && rest.name != null
        ? getStoredCategoryName(id, rest.name, stored.name)
        : rest.name;

    tx.update(categories)
      .set({ ...rest, name })
      .where(eq(categories.id, id))
      .run();

    const existingTypes = editedTypes.filter(
      (t): t is EditType & { id: number } => t.id != null
    );
    const newTypes = editedTypes.filter((t) => t.id == null);

    for (const t of existingTypes) {
      const typeName = t.name.trim();
      tx.update(types)
        .set({ name: getStoredTypeName(t.id, typeName, storedTypeNames.get(t.id) ?? typeName) })
        .where(eq(types.id, t.id))
        .run();
    }

    const incomingIds = existingTypes.map((t) => t.id);

    const removedTypeIds = tx
      .select({ id: types.id })
      .from(types)
      .where(
        and(
          eq(types.categoryId, id),
          incomingIds.length ? notInArray(types.id, incomingIds) : sql`true`
        )
      )
      .all()
      .map((t) => t.id);

    const typeIdsToDelete = removedTypeIds.filter((typeId) =>
      deleteRecordsOfTypeIds.includes(typeId)
    );
    const typeIdsToKeep = removedTypeIds.filter(
      (typeId) => !deleteRecordsOfTypeIds.includes(typeId)
    );

    if (typeIdsToKeep.length) {
      // The foreign keys cascade, so without this removing a subcategory deletes its records
      tx.update(transactions)
        .set({ type_id: null })
        .where(inArray(transactions.type_id, typeIdsToKeep))
        .run();
      tx.update(upcomingPayments)
        .set({ typeId: null })
        .where(inArray(upcomingPayments.typeId, typeIdsToKeep))
        .run();
    }

    let instanceIds: number[] = [];
    if (typeIdsToDelete.length) {
      const scope = typesScope(typeIdsToDelete);
      ({ instanceIds } = findInstancesLosingPayment(tx, scope));
      tx.delete(transactions).where(scope.transactions).run();
      tx.delete(upcomingPayments).where(scope.upcomingPayments).run();
    }

    if (removedTypeIds.length) {
      tx.delete(types).where(inArray(types.id, removedTypeIds)).run();
    }

    for (const instanceId of instanceIds) {
      recomputeInstanceStatus(instanceId, tx);
    }

    if (newTypes.length) {
      tx.insert(types)
        .values(
          newTypes.map((t) => ({
            categoryId: id,
            name: t.name.trim(),
            type: t.type,
          }))
        )
        .run();
    }
  });
};
