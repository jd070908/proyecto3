"use client";

import { useActionState, useId } from "react";

import { Button } from "@/components/ui/button";
import type { AdminFormState } from "@/lib/admin/form-types";

type DeleteFormProps = {
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  hidden?: Record<string, string>;
  prompt: string;
  placeholder: string;
  buttonLabel?: string;
};

export function DeleteForm({
  action,
  hidden,
  prompt,
  placeholder,
  buttonLabel = "Eliminar definitivamente",
}: DeleteFormProps) {
  const [state, formAction, pending] = useActionState(action, null);
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const errors = state?.fieldErrors?.confirmation;

  return (
    <form action={formAction} className="space-y-4">
      {hidden
        ? Object.entries(hidden).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))
        : null}

      <div>
        <label
          htmlFor={inputId}
          className="block text-[0.58rem] font-semibold tracking-[0.28em] text-gold uppercase"
        >
          Confirmación
        </label>
        <p className="mt-2 text-xs leading-relaxed text-muted">{prompt}</p>
        <input
          id={inputId}
          name="confirmation"
          type="text"
          required
          autoComplete="off"
          placeholder={placeholder}
          aria-invalid={errors ? true : undefined}
          aria-describedby={errors ? errorId : undefined}
          className="mt-3 w-full border border-line bg-ink px-4 py-3 text-sm text-ivory transition-colors outline-none placeholder:text-muted/60 focus:border-gold aria-[invalid=true]:border-red-700"
        />
      </div>

      {state && !state.ok && state.error ? (
        <p
          id={errorId}
          role="alert"
          className="border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {state.error}
        </p>
      ) : null}

      <Button
        type="submit"
        variant="outline"
        disabled={pending}
        className="border-red-900/60 text-red-200 hover:border-red-500 hover:text-red-100"
      >
        {pending ? "Eliminando…" : buttonLabel}
      </Button>
    </form>
  );
}
