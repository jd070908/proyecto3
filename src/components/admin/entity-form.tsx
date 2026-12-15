"use client";

import { useActionState, useId, type ReactNode } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import type { AdminFormState, FieldDef } from "@/lib/admin/form-types";
import { cn } from "@/lib/cn";

const inputClass =
  "mt-2 w-full border border-line bg-ink px-4 py-3 text-sm text-ivory transition-colors outline-none placeholder:text-muted/60 focus:border-gold aria-[invalid=true]:border-red-700";

const labelClass =
  "block text-[0.58rem] font-semibold tracking-[0.28em] text-gold uppercase";

type EntityFormProps = {
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  fields: FieldDef[];
  submitLabel: string;
  cancelHref?: string;
};

export function EntityForm({ action, fields, submitLabel, cancelHref }: EntityFormProps) {
  const [state, formAction, pending] = useActionState(action, null);
  const prefix = useId();

  function renderField(field: FieldDef): ReactNode {
    const id = `${prefix}-${field.name}`;
    const hintId = field.hint ? `${id}-hint` : undefined;
    const errorId = state?.fieldErrors?.[field.name] ? `${id}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
    const errors = state?.fieldErrors?.[field.name];

    if (field.type === "hidden") {
      return (
        <input
          key={field.name}
          type="hidden"
          name={field.name}
          defaultValue={
            field.defaultValue !== undefined ? String(field.defaultValue) : ""
          }
        />
      );
    }

    if (field.type === "checkbox") {
      return (
        <div key={field.name} className={cn(field.span === 2 && "sm:col-span-2")}>
          <label htmlFor={id} className="flex items-center gap-3 text-sm text-ivory">
            <input
              id={id}
              name={field.name}
              type="checkbox"
              defaultChecked={field.defaultChecked}
              aria-invalid={errors ? true : undefined}
              aria-describedby={describedBy}
              className="size-4 accent-[#c6a15b]"
            />
            <span>{field.label}</span>
          </label>
          {field.hint ? (
            <p id={hintId} className="mt-2 text-xs text-muted">
              {field.hint}
            </p>
          ) : null}
          {errors ? (
            <p id={errorId} className="mt-1.5 text-xs text-red-300">
              {errors[0]}
            </p>
          ) : null}
        </div>
      );
    }

    const commonProps = {
      id,
      name: field.name,
      required: field.required,
      "aria-invalid": errors ? true : undefined,
      "aria-describedby": describedBy,
      className: inputClass,
    } as const;

    let control: ReactNode;

    if (field.type === "textarea") {
      control = (
        <textarea
          {...commonProps}
          rows={5}
          defaultValue={
            field.defaultValue !== undefined ? String(field.defaultValue) : ""
          }
          placeholder={field.placeholder}
        />
      );
    } else if (field.type === "select") {
      control = (
        <select
          {...commonProps}
          defaultValue={
            field.defaultValue !== undefined ? String(field.defaultValue) : ""
          }
        >
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    } else {
      control = (
        <input
          {...commonProps}
          type={field.type === "number" ? "number" : "text"}
          inputMode={field.inputMode}
          min={field.min}
          max={field.max}
          step={field.step}
          autoComplete={field.autoComplete}
          defaultValue={
            field.defaultValue !== undefined ? String(field.defaultValue) : ""
          }
          placeholder={field.placeholder}
        />
      );
    }

    return (
      <div key={field.name} className={cn(field.span === 2 && "sm:col-span-2")}>
        <label htmlFor={id} className={labelClass}>
          {field.label}
        </label>
        {control}
        {field.hint ? (
          <p id={hintId} className="mt-2 text-xs text-muted">
            {field.hint}
          </p>
        ) : null}
        {errors ? (
          <p id={errorId} className="mt-1.5 text-xs text-red-300">
            {errors[0]}
          </p>
        ) : null}
      </div>
    );
  }

  const rendered: ReactNode[] = [];
  let currentSection: string | undefined;

  for (const field of fields) {
    if (field.section && field.section !== currentSection) {
      currentSection = field.section;
      rendered.push(
        <h3
          key={`section-${field.section}`}
          className="border-b border-line pb-3 font-display text-xl font-light text-ivory sm:col-span-2"
        >
          {field.section}
        </h3>,
      );
    }
    rendered.push(renderField(field));
  }

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state && !state.ok && state.error ? (
        <p
          role="alert"
          className="border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {state.error}
        </p>
      ) : null}

      {state?.ok && state.message ? (
        <p
          role="status"
          className="border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-gold-soft"
        >
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">{rendered}</div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : submitLabel}
        </Button>
        {cancelHref ? (
          <ButtonLink href={cancelHref} variant="ghost">
            Cancelar
          </ButtonLink>
        ) : null}
      </div>
    </form>
  );
}
