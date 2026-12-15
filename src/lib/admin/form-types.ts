export type FieldType = "text" | "textarea" | "number" | "select" | "checkbox" | "hidden";

export type FieldOption = {
  value: string;
  label: string;
};

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  defaultValue?: string | number | boolean;
  defaultChecked?: boolean;
  options?: FieldOption[];
  required?: boolean;
  hint?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number | string;
  span?: 1 | 2;
  section?: string;
  autoComplete?: string;
  inputMode?: "text" | "decimal" | "numeric";
};

export type AdminFormState = {
  ok: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
} | null;
