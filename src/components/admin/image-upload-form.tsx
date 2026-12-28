"use client";

import { useActionState, useId } from "react";

import { Button } from "@/components/ui/button";
import type { AdminFormState } from "@/lib/admin/form-types";

type ImageUploadFormProps = {
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  productId: string;
};

const inputClass =
  "mt-2 w-full border border-line bg-ink px-4 py-3 text-sm text-ivory transition-colors outline-none placeholder:text-muted/60 focus:border-gold aria-[invalid=true]:border-red-700";

const labelClass =
  "block text-[0.58rem] font-semibold tracking-[0.28em] text-gold uppercase";

export function ImageUploadForm({ action, productId }: ImageUploadFormProps) {
  const [state, formAction, pending] = useActionState(action, null);
  const prefix = useId();
  const fileId = `${prefix}-file`;
  const altId = `${prefix}-alt`;
  const primaryId = `${prefix}-primary`;
  const fileErrors = state?.fieldErrors?.file;
  const altErrors = state?.fieldErrors?.alt;

  return (
    <form
      action={formAction}
      className="space-y-5"
      encType="multipart/form-data"
      data-testid="image-upload-form"
    >
      <input type="hidden" name="productId" value={productId} />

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

      <div>
        <label htmlFor={fileId} className={labelClass}>
          Foto JPG
        </label>
        <input
          id={fileId}
          name="file"
          type="file"
          accept="image/jpeg,.jpg,.jpeg"
          required
          aria-invalid={fileErrors ? true : undefined}
          aria-describedby={fileErrors ? `${fileId}-error` : `${fileId}-hint`}
          className="mt-2 block w-full cursor-pointer border border-line bg-ink px-3 py-2.5 text-sm text-muted file:mr-4 file:border-0 file:bg-gold file:px-4 file:py-2 file:text-[0.58rem] file:font-bold file:tracking-[0.2em] file:text-ink file:uppercase hover:border-gold/60"
        />
        <p id={`${fileId}-hint`} className="mt-2 text-xs leading-relaxed text-muted">
          Solo JPG/JPEG hasta 5 MB. Si la foto supera 1600×2000 px o pesa más de 350 KB,
          se redimensiona y comprime automáticamente antes de guardarla.
        </p>
        {fileErrors ? (
          <p id={`${fileId}-error`} className="mt-1.5 text-xs text-red-300">
            {fileErrors[0]}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor={altId} className={labelClass}>
          Texto alternativo
        </label>
        <input
          id={altId}
          name="alt"
          type="text"
          required
          maxLength={200}
          placeholder="Frasco de Khamrah de Lattafa"
          aria-invalid={altErrors ? true : undefined}
          aria-describedby={altErrors ? `${altId}-error` : undefined}
          className={inputClass}
        />
        {altErrors ? (
          <p id={`${altId}-error`} className="mt-1.5 text-xs text-red-300">
            {altErrors[0]}
          </p>
        ) : null}
      </div>

      <label htmlFor={primaryId} className="flex items-center gap-3 text-sm text-ivory">
        <input
          id={primaryId}
          name="isPrimary"
          type="checkbox"
          className="size-4 accent-[#c6a15b]"
        />
        <span>Usar como imagen principal</span>
      </label>

      <Button type="submit" disabled={pending}>
        {pending ? "Subiendo y optimizando…" : "Subir foto JPG"}
      </Button>
    </form>
  );
}
