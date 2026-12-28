import Link from "next/link";

import { cn } from "@/lib/cn";

type LogoSize = "sm" | "md" | "lg";

const sizes: Record<LogoSize, string> = {
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-4xl sm:text-5xl",
};

type LogoProps = {
  className?: string;
  size?: LogoSize;
  href?: string;
};

export function Logo({ className, size = "md", href = "/" }: LogoProps) {
  return (
    <Link
      href={href}
      prefetch={false}
      className={cn(
        "group inline-flex flex-col items-center leading-none text-ivory",
        sizes[size],
        className,
      )}
    >
      <span className="sr-only">Inicio · </span>
      <span className="font-display font-light tracking-[0.3em]">SESGO</span>
      <span className="mt-1.5 flex w-full items-center gap-2 text-[0.43em] font-semibold tracking-[0.34em] text-gold uppercase">
        <span className="h-px flex-1 bg-gold/50" aria-hidden />
        Perfumería
        <span className="h-px flex-1 bg-gold/50" aria-hidden />
      </span>
    </Link>
  );
}
