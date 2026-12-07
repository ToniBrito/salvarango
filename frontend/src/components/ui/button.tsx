import React from "react";
import { cn } from "../../lib/utils";

export type ButtonVariant = "primary" | "ghost-danger";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-secondary)] text-white border-transparent hover:bg-[var(--color-secondary-hover)]",
  "ghost-danger":
    "bg-transparent text-white/85 border-white/20 " +
    "hover:bg-red-600/20 hover:border-red-200/40 hover:text-red-200",
};

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  className,
  children,
  ...rest
}) => {
  return (
    <button
      type="button"
      className={cn(
        "flex cursor-pointer items-center justify-center gap-[0.4rem]",
        "rounded-[var(--radius-sm)] border px-[0.9rem] py-2",
        "text-[0.85rem] font-bold transition-[var(--transition)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variantClasses[variant],
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
};