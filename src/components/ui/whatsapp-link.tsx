import type { MouseEventHandler } from "react";

import { ButtonLink } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

type WhatsAppLinkProps = {
  href: string;
  label: string;
  variant?: "primary" | "outline" | "ghost";
  className?: string;
  iconClassName?: string;
  external?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  "data-testid"?: string;
};

export function WhatsAppLink({
  href,
  label,
  variant = "outline",
  className,
  iconClassName,
  external = true,
  onClick,
  ...props
}: WhatsAppLinkProps) {
  return (
    <ButtonLink
      href={href}
      external={external}
      variant={variant}
      aria-label={label}
      title={label}
      className={cn("size-11 shrink-0 px-0 py-0", className)}
      onClick={onClick}
      {...props}
    >
      <WhatsAppIcon className={iconClassName ?? "size-[1.15rem]"} />
    </ButtonLink>
  );
}
