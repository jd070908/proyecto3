import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "ghost";

const base =
  "inline-flex items-center justify-center gap-3 rounded-[2px] border px-6 py-3.5 text-[0.64rem] font-semibold uppercase tracking-[0.22em] transition-colors duration-200 disabled:pointer-events-none disabled:opacity-40";

const variants: Record<Variant, string> = {
  primary:
    "border-gold bg-gold text-ink hover:border-gold-soft hover:bg-gold-soft",
  outline:
    "border-line bg-transparent text-ivory hover:border-gold hover:text-gold",
  ghost:
    "border-transparent bg-transparent text-muted hover:text-gold",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  return (
    <button className={cn(base, variants[variant], className)} {...props} />
  );
}

type ButtonLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children: ReactNode;
  variant?: Variant;
  external?: boolean;
};

export function ButtonLink({
  className,
  variant = "primary",
  external = false,
  href,
  children,
  ...props
}: ButtonLinkProps) {
  const classes = cn(base, variants[variant], className);
  const isExternal = external || href.startsWith("http");

  if (isExternal) {
    return (
      <a
        href={href}
        className={classes}
        target="_blank"
        rel="noreferrer"
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  );
}
