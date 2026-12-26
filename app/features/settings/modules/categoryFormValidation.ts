import * as Yup from "yup";
import { Category } from "db";
import { t } from "app/i18n";

export const categorySchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(1, t("validation.nameRequired"))
    .max(255, t("validation.nameTooLong"))
    .required(t("validation.nameRequired")),
  transactionType: Yup.mixed<Category["transactionType"]>().required(),
  iconFamily: Yup.mixed<"FontAwesome" | "FontAwesome5" | "MaterialCommunityIcons" | "Ionicons">()
    .oneOf(
      ["FontAwesome", "FontAwesome5", "MaterialCommunityIcons", "Ionicons"],
      t("validation.invalidIconFamily")
    )
    .required(t("validation.iconFamilyRequired")),
  iconName: Yup.string()
    .trim()
    .min(1, t("validation.iconNameRequired"))
    .max(255)
    .required(t("validation.iconNameRequired")),
  iconColor: Yup.string().trim().required(t("validation.iconColorRequired")),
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
