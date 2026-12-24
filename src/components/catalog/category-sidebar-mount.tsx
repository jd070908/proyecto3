"use client";

import { useEffect, useState, type ComponentType } from "react";

import { useCategorySidebar } from "./category-sidebar-provider";

export function CategorySidebarMount() {
  const { isOpen } = useCategorySidebar();
  const [Sidebar, setSidebar] = useState<ComponentType | null>(null);

  useEffect(() => {
    if (!isOpen || Sidebar) {
      return;
    }

    let cancelled = false;
    void import("./category-sidebar")
      .then((module) => {
        if (!cancelled) {
          setSidebar(() => module.CategorySidebar);
        }
      })
      .catch(() => {
        // El siguiente intento de apertura vuelve a cargar el panel.
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, Sidebar]);

  if (!isOpen || !Sidebar) {
    return null;
  }

  return <Sidebar />;
}
