import { db, EditCategory, EditType, NewCategory } from "db";
import { categories, types } from "db/schema";
import { and, eq, notInArray, sql } from "drizzle-orm";

export const getAllCategoriesWithTypes = () => {
  return db.query.categories.findMany({
    with: {
      types: true,
    },
  });
};

export const deleteCategory = (id: number) => db.delete(categories).where(eq(categories.id, id));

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
  const { id, types: editedTypes, ...rest } = data;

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

    await tx
      .delete(types)
      .where(
        and(
          eq(types.categoryId, id),
          incomingIds.length ? notInArray(types.id, incomingIds) : sql`true`
        )
      );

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
