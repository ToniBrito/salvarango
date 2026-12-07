import React from "react";
import { cn } from "../../lib/utils";

export type IconButtonVariant = "neutral" | "edit" | "delete" | "overlay";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: IconButtonVariant;
  badge?: number;
  children: React.ReactNode;
}

const variantClasses: Record<IconButtonVariant, string> = {
  neutral:
    "hover:bg-[var(--color-border)] hover:text-[var(--color-text-primary)]",
  edit:
    "hover:bg-[var(--color-secondary-light)] hover:text-[var(--color-secondary-hover)]",
  delete:
    "hover:bg-[var(--color-danger-light)] hover:text-[var(--color-danger)]",
  overlay:
    "bg-white/10 text-white hover:bg-[var(--color-accent)] hover:-translate-y-px",
};

export const IconButton: React.FC<IconButtonProps> = ({
  variant = "neutral",
  badge,
  className,
  children,
  ...rest
}) => {
  return (
    <button
      type="button"
      className={cn(
        // Base
        "flex h-8 w-8 items-center justify-center rounded-lg p-0",
        "border-none bg-[#f3efe6] text-[var(--color-text-secondary)]",
        "cursor-pointer transition-[var(--transition)]",
        // Disabled
        "disabled:cursor-not-allowed disabled:opacity-50",
        // Variant
        variantClasses[variant],
        // variante overlay usa h-10 w-10 (40px) e rounded-full
        variant === "overlay" && "h-10 w-10 rounded-full",
        className
      )}
      {...rest}
    >
      {children}
      {typeof badge === "number" && badge > 0 && (
        <span
          className={cn(
            "absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center",
            "rounded-full bg-[var(--color-accent)] px-[5px]",
            "text-[0.68rem] font-extrabold text-white",
            "shadow-[0_2px_6px_rgba(230,81,0,0.45)]"
          )}
        >
          {badge}
        </span>
      )}
    </button>
  );
};