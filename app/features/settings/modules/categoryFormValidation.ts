import * as Yup from "yup";
import { Category } from "db";

export const categorySchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(1, "Name is required")
    .max(255, "Name is too long")
    .required("Name is required"),
  transactionType: Yup.mixed<Category["transactionType"]>().required(),
  iconFamily: Yup.mixed<"FontAwesome" | "FontAwesome5" | "MaterialCommunityIcons" | "Ionicons">()
    .oneOf(
      ["FontAwesome", "FontAwesome5", "MaterialCommunityIcons", "Ionicons"],
      "Invalid icon family"
    )
    .required("Icon family is required"),
  iconName: Yup.string()
    .trim()
    .min(1, "Icon name is required")
    .max(255)
    .required("Icon name is required"),
  iconColor: Yup.string().trim().required("Icon color is required"),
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
