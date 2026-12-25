import * as Yup from "yup";
import { Category } from "db";
import { validationStrings } from "constants/strings";

export const categorySchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(1, validationStrings.nameRequired)
    .max(255, validationStrings.nameTooLong)
    .required(validationStrings.nameRequired),
  transactionType: Yup.mixed<Category["transactionType"]>().required(),
  iconFamily: Yup.mixed<"FontAwesome" | "FontAwesome5" | "MaterialCommunityIcons" | "Ionicons">()
    .oneOf(
      ["FontAwesome", "FontAwesome5", "MaterialCommunityIcons", "Ionicons"],
      validationStrings.invalidIconFamily
    )
    .required(validationStrings.iconFamilyRequired),
  iconName: Yup.string()
    .trim()
    .min(1, validationStrings.iconNameRequired)
    .max(255)
    .required(validationStrings.iconNameRequired),
  iconColor: Yup.string().trim().required(validationStrings.iconColorRequired),
  types: Yup.array().of(
    Yup.object({
      name: Yup.string().trim().defined(),
      id: Yup.number().nullable(),
      type: Yup.mixed<Category["type"]>().oneOf(["custom", "system"]),
      categoryId: Yup.number().nullable(),
      tempId: Yup.number().nullable(),
    })
      .default([])
      .required()
  ),
});

export type CategorySchema = Yup.InferType<typeof categorySchema>;
