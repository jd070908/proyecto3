"use client";

import {
  useActionState,
  useId,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import type {
  AdminFormState,
  FieldDef,
  ResearchAction,
  ResearchState,
} from "@/lib/admin/form-types";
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
  researchAction?: ResearchAction;
};

export function EntityForm({
  action,
  fields,
  submitLabel,
  cancelHref,
  researchAction,
}: EntityFormProps) {
  const [state, formAction, pending] = useActionState(action, null);
  const [researchState, setResearchState] = useState<ResearchState | null>(null);
  const [isResearching, startResearch] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const prefix = useId();

  function applyResearchFields(fieldsToApply: Record<string, string>) {
    const form = formRef.current;
    if (!form) return;

    for (const [fieldName, value] of Object.entries(fieldsToApply)) {
      const element = form.elements.namedItem(fieldName);
      if (element instanceof HTMLSelectElement) {
        const hasOption = Array.from(element.options).some(
          (option) => option.value === value,
        );
        if (hasOption) {
          element.value = value;
          element.dispatchEvent(new Event("change", { bubbles: true }));
        }
      } else if (
        element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement
      ) {
        element.value = value;
        element.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
  }

  function handleResearch() {
    const form = formRef.current;
    if (!researchAction || !form) return;

    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const brandId = String(formData.get("brandId") ?? "");
    if (!name || !brandId) {
      setResearchState({
        ok: false,
        error: "Escribe el nombre del perfume y elige una marca antes de investigar.",
      });
      return;
    }

    startResearch(async () => {
      try {
        const result = await researchAction({ name, brandId });
        setResearchState(result);
        if (result.ok && result.fields) {
          applyResearchFields(result.fields);
        }
      } catch {
        setResearchState({
          ok: false,
          error:
            "No se pudo completar la investigación con Fragrantica.es. Intenta de nuevo.",
        });
      }
    });
  }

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

    if (field.type === "file") {
      return (
        <div key={field.name} className={cn(field.span === 2 && "sm:col-span-2")}>
          <label htmlFor={id} className={labelClass}>
            {field.label}
          </label>
          <input
            id={id}
            name={field.name}
            type="file"
            accept={field.accept}
            required={field.required}
            aria-invalid={errors ? true : undefined}
            aria-describedby={describedBy}
            className="mt-2 block w-full cursor-pointer border border-line bg-ink px-3 py-2.5 text-sm text-muted file:mr-4 file:border-0 file:bg-gold file:px-4 file:py-2 file:text-[0.58rem] file:font-bold file:tracking-[0.2em] file:text-ink file:uppercase hover:border-gold/60"
          />
          {field.hint ? (
            <p id={hintId} className="mt-2 text-xs leading-relaxed text-muted">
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
    <form
      ref={formRef}
      action={formAction}
      className="space-y-6"
      noValidate
      encType={
        fields.some((field) => field.type === "file") ? "multipart/form-data" : undefined
      }
    >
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

      {researchAction ? (
        <div className="border border-line bg-ink/70 p-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[0.58rem] font-semibold tracking-[0.26em] text-gold uppercase">
                Autocompletar con Fragrantica
              </p>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-muted">
                Escribe el nombre del perfume y elige una marca; se investigarán notas,
                familia, género, concentración y descripción en fragrantica.es. Revisa los
                datos antes de guardar.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleResearch}
              disabled={pending || isResearching}
              data-testid="research-perfume-button"
              className="shrink-0 px-4 py-2.5"
            >
              {isResearching ? "Investigando…" : "Investigar datos"}
            </Button>
          </div>

          {researchState ? (
            <div
              role={researchState.ok ? "status" : "alert"}
              aria-live="polite"
              data-testid="research-perfume-result"
              className={cn(
                "mt-4 border px-4 py-3 text-sm",
                researchState.ok
                  ? "border-gold/50 bg-gold/10 text-gold-soft"
                  : "border-red-900/60 bg-red-950/40 text-red-200",
              )}
            >
              <p>{researchState.ok ? researchState.message : researchState.error}</p>
              {researchState.ok && researchState.sourceUrl ? (
                <a
                  href={researchState.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-xs text-gold underline underline-offset-4 hover:text-gold-soft"
                >
                  Ver ficha en Fragrantica.es
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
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
