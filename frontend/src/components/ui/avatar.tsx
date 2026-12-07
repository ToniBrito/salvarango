import React from "react";
import { cn } from "../../lib/utils";

export type AvatarSize = "sm" | "md";

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  icon?: React.ReactNode;
  size?: AvatarSize;
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-7 w-7 text-[0.7rem]",   // 28px
  md: "h-9 w-9 text-[0.8rem]",   // 36px
};

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");

export const Avatar: React.FC<AvatarProps> = ({
  name,
  icon,
  size = "sm",
  className,
  ...rest
}) => {
  return (
    <div
      className={cn(
        "flex flex-shrink-0 items-center justify-center rounded-full",
        "bg-white/20 font-bold text-white",
        sizeClasses[size],
        className
      )}
      title={name}
      {...rest}
    >
      {icon ?? getInitials(name)}
    </div>
  );
};