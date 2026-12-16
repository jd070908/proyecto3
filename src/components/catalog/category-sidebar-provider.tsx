"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type CategorySidebarContextValue = {
  isOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
};

const CategorySidebarContext = createContext<CategorySidebarContextValue | null>(null);

export function useCategorySidebar(): CategorySidebarContextValue {
  const context = useContext(CategorySidebarContext);
  if (!context) {
    throw new Error("useCategorySidebar debe usarse dentro de CategorySidebarProvider.");
  }
  return context;
}

export function CategorySidebarProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const openSidebar = useCallback(() => setIsOpen(true), []);
  const closeSidebar = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CategorySidebarContextValue>(
    () => ({ isOpen, openSidebar, closeSidebar }),
    [isOpen, openSidebar, closeSidebar],
  );

  return (
    <CategorySidebarContext.Provider value={value}>
      {children}
    </CategorySidebarContext.Provider>
  );
}
