"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import type { AdminFormState } from "@/lib/admin/form-types";

type ActionFormProps = {
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  hidden?: Record<string, string>;
  label: string;
  pendingLabel?: string;
  variant?: "primary" | "outline" | "ghost";
  className?: string;
};

export function ActionForm({
  action,
  hidden,
  label,
  pendingLabel = "Procesando…",
  variant = "outline",
  className,
}: ActionFormProps) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="inline-flex flex-col gap-2">
      {hidden
        ? Object.entries(hidden).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))
        : null}
      <Button type="submit" variant={variant} disabled={pending} className={className}>
        {pending ? pendingLabel : label}
      </Button>
      {state && !state.ok && state.error ? (
        <p role="alert" className="max-w-xs text-xs text-red-300">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
