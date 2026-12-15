import { db, EditCategory, EditType, NewCategory } from "db";
import { categories, transactions, types, upcomingPayments } from "db/schema";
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
  const { unpaidCount } = await findInstancesLosingPayment(db, scope);

  return {
    transactions: transactionCount?.count ?? 0,
    upcomingPayments: paymentCount?.count ?? 0,
    unpaidInstances: unpaidCount,
  };
};

export const getCategoryDeletionImpact = (id: number) => getDeletionImpact(categoryScope(id));

export const getTypeDeletionImpact = (id: number) => getDeletionImpact(typesScope([id]));

export const getAllCategoriesWithTypes = () => {
  return db.query.categories.findMany({
    with: {
      types: true,
    },
  });
};

export const deleteCategory = async (id: number) => {
  await db.transaction(async (tx) => {
    const { instanceIds } = await findInstancesLosingPayment(tx, categoryScope(id));
    await tx.delete(categories).where(eq(categories.id, id));
    for (const instanceId of instanceIds) {
      await recomputeInstanceStatus(instanceId, tx);
    }
  });
};

export const addCategory = async (data: NewCategory) => {
  const { types: newTypes, ...category } = data;

  await db.transaction(async (tx) => {
    const [lastOrder] = await tx
      .select({
        max: sql<number>`max(${categories.sortOrder})`,
      })
      .from(categories);

    const nextSortOrder = (lastOrder?.max ?? 0) + 10;

    const [insertedCategory] = await tx
      .insert(categories)
      .values({
        ...category,
        sortOrder: nextSortOrder,
      })
      .returning({ id: categories.id });

    const categoryId = insertedCategory.id;

    if (!newTypes?.length) return;

    let typeOrder = 0;
    const formattedTypes = newTypes.map((type) => {
      typeOrder += 10;
      return {
        name: type.name,
        type: type.type,
        categoryId,
        sortOrder: typeOrder,
      };
    });

    await tx.insert(types).values(formattedTypes);
  });
};

export const editCategory = async (data: EditCategory) => {
  const { id, types: editedTypes, deleteRecordsOfTypeIds = [], ...rest } = data;

  await db.transaction(async (tx) => {
    await tx.update(categories).set(rest).where(eq(categories.id, id));

    const existingTypes = editedTypes.filter(
      (t): t is EditType & { id: number } => t.id != null
    );
    const newTypes = editedTypes.filter((t) => t.id == null);

    await Promise.all(
      existingTypes.map((t) => tx.update(types).set({ name: t.name }).where(eq(types.id, t.id)))
    );

    const incomingIds = existingTypes.map((t) => t.id);

    const removedTypeIds = (
      await tx
        .select({ id: types.id })
        .from(types)
        .where(
          and(
            eq(types.categoryId, id),
            incomingIds.length ? notInArray(types.id, incomingIds) : sql`true`
          )
        )
    ).map((t) => t.id);

    const typeIdsToDelete = removedTypeIds.filter((typeId) =>
      deleteRecordsOfTypeIds.includes(typeId)
    );
    const typeIdsToKeep = removedTypeIds.filter(
      (typeId) => !deleteRecordsOfTypeIds.includes(typeId)
    );

    if (typeIdsToKeep.length) {
      // The foreign keys cascade, so without this removing a subcategory deletes its records
      await tx
        .update(transactions)
        .set({ type_id: null })
        .where(inArray(transactions.type_id, typeIdsToKeep));
      await tx
        .update(upcomingPayments)
        .set({ typeId: null })
        .where(inArray(upcomingPayments.typeId, typeIdsToKeep));
    }

    let instanceIds: number[] = [];
    if (typeIdsToDelete.length) {
      const scope = typesScope(typeIdsToDelete);
      ({ instanceIds } = await findInstancesLosingPayment(tx, scope));
      await tx.delete(transactions).where(scope.transactions);
      await tx.delete(upcomingPayments).where(scope.upcomingPayments);
    }

    if (removedTypeIds.length) {
      await tx.delete(types).where(inArray(types.id, removedTypeIds));
    }

    for (const instanceId of instanceIds) {
      await recomputeInstanceStatus(instanceId, tx);
    }

    if (newTypes.length) {
      await tx.insert(types).values(
        newTypes.map((t) => ({
          categoryId: id,
          name: t.name,
          type: t.type,
        }))
      );
    }
  });
};
