import { withoutDeletedCategories } from "app/features/balance/modules/transactionFilters";
import { makeCategory, makeType } from "tests/shared/fixtures";

const food = makeCategory({
  id: 1,
  types: [makeType({ id: 10, categoryId: 1 }), makeType({ id: 11, categoryId: 1 })],
});
const categoriesById = { 1: food };

describe("withoutDeletedCategories", () => {
  it("keeps filters whose categories and subcategories exist", () => {
    const filters = { categories: { 1: true }, types: { 1: { 10: true } } };

    expect(withoutDeletedCategories(filters, categoriesById)).toEqual(filters);
  });

  it("drops a deleted category and its subcategories", () => {
    const filters = { categories: { 1: true, 2: true }, types: { 1: { 10: true }, 2: { 20: true } } };

    expect(withoutDeletedCategories(filters, categoriesById)).toEqual({
      categories: { 1: true },
      types: { 1: { 10: true } },
    });
  });

  it("drops a removed subcategory of an existing category", () => {
    const filters = { categories: { 1: true }, types: { 1: { 10: true, 12: true } } };

    expect(withoutDeletedCategories(filters, categoriesById)).toEqual({
      categories: { 1: true },
      types: { 1: { 10: true } },
    });
  });
});
