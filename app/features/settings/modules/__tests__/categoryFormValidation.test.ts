import { categorySchema } from "app/features/settings/modules/categoryFormValidation";
import { validationErrors } from "tests/shared/validationErrors";
import { makeType } from "tests/shared/fixtures";

const values = (extra: object = {}) => ({
  name: "Groceries",
  iconFamily: "MaterialCommunityIcons",
  iconName: "food-apple",
  iconColor: "#D64045",
  transactionType: "expense",
  types: [],
  ...extra,
});

const errors = (extra: object = {}) => validationErrors(categorySchema, values(extra));

describe("categorySchema", () => {
  it("accepts a new category without types", () => {
    expect(errors()).toEqual({});
    expect(errors({ types: undefined })).toEqual({});
  });

  it("accepts existing and newly added types", () => {
    const newType = { name: "Snacks", id: null, tempId: 1733800000000, type: "custom" };
    expect(errors({ types: [makeType(), newType] })).toEqual({});
  });

  it("requires a name", () => {
    expect(errors({ name: "" })).toEqual({ name: "Name is required" });
    expect(errors({ name: "   " })).toEqual({ name: "Name is required" });
  });

  it("limits the name length", () => {
    expect(errors({ name: "a".repeat(255) })).toEqual({});
    expect(errors({ name: "a".repeat(256) })).toEqual({ name: "Name is too long" });
  });

  it("requires a known icon family and an icon name", () => {
    expect(errors({ iconFamily: "Feather" })).toEqual({ iconFamily: "Invalid icon family" });
    expect(errors({ iconName: "" })).toEqual({ iconName: "Icon name is required" });
  });

  it("requires a color", () => {
    expect(errors({ iconColor: "" })).toEqual({ iconColor: "Icon color is required" });
  });
});
