import "app/i18n";
import * as Yup from "yup";
import { validationErrors } from "tests/shared/validationErrors";

describe("default validation messages", () => {
  it("replaces the ones built into Yup", () => {
    const schema = Yup.object({
      date: Yup.string().required(),
      name: Yup.string().max(3),
      interval: Yup.number().integer(),
      walletId: Yup.number(),
      unit: Yup.string().oneOf(["day", "week"]),
    });

    expect(
      validationErrors(schema, { name: "Rent", interval: 1.5, walletId: "abc", unit: "year" }),
    ).toEqual({
      date: "This field is required",
      name: "Use at most 3 characters",
      interval: "Enter a whole number",
      walletId: "This value is not valid",
      unit: "This value is not valid",
    });
  });
});
