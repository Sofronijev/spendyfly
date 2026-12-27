import { db, NewType } from "db";
import { types } from "db/schema";
import { getTypeName } from "modules/seedNames";
import { eq, sql } from "drizzle-orm";

export const addType = async (data: NewType) => {
  db.transaction((tx) => {
    const lastOrder = tx
      .select({ max: sql<number>`max(${types.sortOrder})` })
      .from(types)
      .where(eq(types.categoryId, data.categoryId))
      .get();

    const nextSortOrder = (lastOrder?.max ?? 0) + 10;

    tx.insert(types)
      .values({
        ...data,
        name: data.name.trim(),
        type: "custom",
        sortOrder: nextSortOrder,
      })
      .run();
  });
};

export const getTypeByCategoryId = async (categoryId: number) => {
  const rows = await db.query.types.findMany({
    where: eq(types.categoryId, categoryId),
  });
  return rows.map((type) => ({ ...type, name: getTypeName(type.id, type.name) }));
};
