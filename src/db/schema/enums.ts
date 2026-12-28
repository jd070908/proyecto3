import { pgEnum } from "drizzle-orm/pg-core";

export const productTypeEnum = pgEnum("product_type", ["arabe", "disenador"]);

export const genderEnum = pgEnum("gender", ["femenino", "masculino", "unisex"]);

export const concentrationEnum = pgEnum("concentration", [
  "edc",
  "edt",
  "edp",
  "parfum",
  "extrait",
]);

export const productStatusEnum = pgEnum("product_status", [
  "draft",
  "published",
  "archived",
]);

export const adminRoleValues = ["owner", "admin"] as const;

export type ProductType = (typeof productTypeEnum.enumValues)[number];
export type Gender = (typeof genderEnum.enumValues)[number];
export type Concentration = (typeof concentrationEnum.enumValues)[number];
export type ProductStatus = (typeof productStatusEnum.enumValues)[number];
export type AdminRole = (typeof adminRoleValues)[number];
