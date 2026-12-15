import type { Concentration, Gender, ProductType } from "@/db/schema";

export const productTypeLabels: Record<ProductType, string> = {
  arabe: "Árabe",
  disenador: "Diseñador",
};

export const genderLabels: Record<Gender, string> = {
  femenino: "Femenino",
  masculino: "Masculino",
  unisex: "Unisex",
};

export const concentrationLabels: Record<Concentration, string> = {
  edc: "EDC",
  edt: "EDT",
  edp: "EDP",
  parfum: "Parfum",
  extrait: "Extrait",
};
