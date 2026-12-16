"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { CloseIcon, SearchIcon } from "@/components/ui/icons";

export function HeaderSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) {
      dialog.showModal();
    }
    inputRef.current?.focus();

    return () => {
      if (dialog.open) {
        dialog.close();
      }
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus();
      }
    };
  }, [isOpen]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const query = String(formData.get("q") ?? "").trim();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    window.location.assign(
      params.size > 0 ? `/catalogo?${params.toString()}` : "/catalogo",
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Buscar fragancias"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        data-testid="header-search-trigger"
        className="inline-flex size-9 items-center justify-center border border-line text-ivory transition-colors hover:border-gold hover:text-gold sm:size-10"
      >
        <SearchIcon className="size-[1.1rem]" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${inputId}-title`}
        className="fixed inset-x-0 top-0 m-0 mt-24 w-full max-w-none border-0 border-b border-line bg-ink/95 px-5 py-8 text-ivory backdrop:bg-ink/80 sm:mt-28"
        onCancel={(event) => {
          event.preventDefault();
          setIsOpen(false);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setIsOpen(false);
          }
        }}
      >
        <div className="mx-auto w-full max-w-2xl">
          <div className="flex items-center justify-between gap-4">
            <h2
              id={`${inputId}-title`}
              className="text-[0.58rem] font-semibold tracking-[0.3em] text-gold uppercase"
            >
              Buscar fragancias
            </h2>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar búsqueda"
              className="flex size-9 items-center justify-center border border-line text-muted transition-colors hover:border-gold hover:text-gold"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>

          <form
            action="/catalogo"
            method="get"
            role="search"
            aria-label="Buscar fragancias"
            onSubmit={handleSubmit}
            className="mt-5 flex border border-gold/40 bg-surface focus-within:border-gold"
          >
            <label htmlFor={`${inputId}-input`} className="sr-only">
              Nombre o marca de la fragancia
            </label>
            <input
              ref={inputRef}
              id={`${inputId}-input`}
              name="q"
              type="search"
              maxLength={80}
              placeholder="Nombre o marca de la fragancia..."
              className="min-w-0 flex-1 bg-transparent px-4 py-4 text-base text-ivory outline-none placeholder:text-muted/70"
            />
            <button
              type="submit"
              aria-label="Buscar"
              className="inline-flex w-14 shrink-0 items-center justify-center bg-gold text-ink transition-colors hover:bg-gold-soft"
            >
              <SearchIcon className="size-5" />
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
