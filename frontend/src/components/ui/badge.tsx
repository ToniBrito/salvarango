import React from "react";
import { cn } from "../../lib/utils";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral";
export type BadgeVariant = "solid" | "soft";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const solidClasses: Record<BadgeTone, string> = {
  success: "bg-[var(--color-secondary)] text-white",
  warning: "bg-[var(--color-accent-soft)] text-[#7a4a00]",
  danger: "bg-[var(--color-danger)] text-white",
  info: "bg-[#0369a1] text-white",
  neutral: "bg-[var(--color-text-muted)] text-white",
};

const softClasses: Record<BadgeTone, string> = {
  success:
    "bg-[var(--color-secondary-light)] text-[var(--color-secondary-hover)]",
  warning: "bg-[var(--color-accent-light)] text-[#e65100]",
  danger: "bg-[var(--color-danger-light)] text-[var(--color-danger)]",
  info: "bg-[#e0f2fe] text-[#0369a1]",
  neutral: "bg-[#fef3c7] text-[#b45309]",
};

export const Badge: React.FC<BadgeProps> = ({
  tone = "neutral",
  variant = "soft",
  icon,
  className,
  children,
  ...rest
}) => {
  return (
    <span
      className={cn(
        // Base
        "inline-flex w-fit items-center gap-[0.3rem] whitespace-nowrap",
        "rounded-[var(--radius-full)] px-[0.65rem] py-[0.28rem]",
        "text-[0.75rem] font-bold leading-none",
        // Cor por tone + variant
        variant === "solid" ? solidClasses[tone] : softClasses[tone],
        // Override do usuário
        className
      )}
      {...rest}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
};