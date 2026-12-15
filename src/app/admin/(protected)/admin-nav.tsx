"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Panel" },
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/marcas", label: "Marcas" },
  { href: "/admin/familias", label: "Familias" },
  { href: "/admin/faq", label: "FAQ" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegación de administración">
      <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {links.map((link) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "text-[0.62rem] font-medium tracking-[0.24em] text-gold uppercase"
                    : "text-[0.62rem] font-medium tracking-[0.24em] text-muted uppercase transition-colors hover:text-gold"
                }
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
