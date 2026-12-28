import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { HeroTopography } from "./hero-topography";

type TopographyWindowVariant = "recent" | "brands" | "manifesto" | "advice";

type TopographyWindowProps = {
  variant: TopographyWindowVariant;
  children: ReactNode;
  className?: string;
};

export function TopographyWindow({
  variant,
  children,
  className,
}: TopographyWindowProps) {
  return (
    <div
      data-testid="topography-window"
      data-window={variant}
      className={cn("topography-window relative overflow-hidden", className)}
    >
      <div aria-hidden className="topography-window-pattern">
        <HeroTopography
          testId={null}
          gradientId={`window-topography-gold-${variant}`}
          className="h-full w-full"
        />
      </div>
      <span
        aria-hidden
        className="topography-window-corner topography-window-corner-tl"
      />
      <span
        aria-hidden
        className="topography-window-corner topography-window-corner-br"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
