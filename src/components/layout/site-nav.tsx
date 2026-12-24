"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { siteNav } from "@/lib/navigation";
import { cn } from "@/lib/cn";

function isActiveHref(
  href: string,
  pathname: string,
  searchParams: URLSearchParams,
): boolean {
  const type = searchParams.get("tipo") ?? "";
  const brand = searchParams.get("marca") ?? "";
  const family = searchParams.get("familia") ?? "";

  if (href === "/catalogo") {
    return pathname === "/catalogo" && !type && !brand && !family;
  }
  if (href === "/catalogo?tipo=arabe") {
    return pathname === "/catalogo" && type === "arabe";
  }
  if (href === "/catalogo?tipo=disenador") {
    return pathname === "/catalogo" && type === "disenador";
  }
  if (href === "/faq") {
    return pathname === "/faq";
  }
  if (href === "/contacto") {
    return pathname === "/contacto";
  }
  return false;
}

function readActiveHref(): string | null {
  const params = new URLSearchParams(window.location.search);
  return (
    siteNav.find((item) => isActiveHref(item.href, window.location.pathname, params))
      ?.href ?? null
  );
}

export function SiteNav() {
  const [activeHref, setActiveHref] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setActiveHref(readActiveHref());
    sync();

    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    const observer = new MutationObserver(sync);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      observer.disconnect();
    };
  }, []);

  return (
    <nav aria-label="Navegación principal" className="hidden lg:block">
      <ul className="flex items-center gap-4">
        {siteNav.map((item) => {
          const active = item.href === activeHref;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setActiveHref(item.href)}
                className={cn(
                  "group relative inline-flex pb-1 text-[0.54rem] font-medium tracking-[0.2em] uppercase transition-colors",
                  active
                    ? "text-gold"
                    : "text-muted hover:text-gold focus-visible:text-gold",
                )}
              >
                {item.label}
                <span
                  aria-hidden
                  className={cn(
                    "absolute -bottom-0.5 left-0 h-px w-full origin-left bg-gold transition-transform duration-300 ease-out motion-reduce:transition-none",
                    active
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100",
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
