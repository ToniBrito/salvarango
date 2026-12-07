import React from "react";
import { cn } from "../../lib/utils";

export type CardVariant = "ok" | "atencao" | "urgente" | "vencido";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: React.ReactNode;
}

const variantClasses: Record<CardVariant, string> = {
  ok: "border-l-[var(--color-secondary)]",
  atencao: "border-l-[var(--color-accent-soft)]",
  urgente: "border-l-[var(--color-accent)]",
  vencido: "border-l-[var(--color-danger)] bg-[#fff8f8]",
};

export const Card: React.FC<CardProps> = ({
  variant = "ok",
  className,
  children,
  ...rest
}) => {
  return (
    <div
      className={cn(
        // Base styles
        "bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)]",
        "p-[1.1rem_1.15rem_0.95rem] flex flex-col gap-[0.9rem]",
        "shadow-[var(--shadow-sm)] transition-[var(--transition)]",
        "border-l-[5px]",
        // Hover
        "hover:-translate-y-[3px] hover:shadow-[var(--shadow-md)] hover:bg-[var(--color-surface-hover)]",
        // Variant
        variantClasses[variant],
        // User override (always last)
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
};