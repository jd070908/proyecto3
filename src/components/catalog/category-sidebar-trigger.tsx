"use client";

import { cn } from "@/lib/cn";

import { useCategorySidebar } from "./category-sidebar-provider";

export function CategorySidebarTrigger({ className }: { className?: string }) {
  const { isOpen, openSidebar } = useCategorySidebar();

  return (
    <button
      type="button"
      onClick={openSidebar}
      aria-label="Abrir categorías y filtros"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      data-testid="category-trigger"
      className={cn(
        "inline-flex size-9 items-center justify-center border border-line text-gold transition-colors hover:border-gold hover:text-gold-soft sm:size-10",
        className,
      )}
    >
      <span aria-hidden className="flex w-[1.15rem] flex-col gap-[0.28rem]">
        <span className="h-px w-full bg-current" />
        <span className="h-px w-full bg-current" />
        <span className="h-px w-full bg-current" />
      </span>
    </button>
  );
}
