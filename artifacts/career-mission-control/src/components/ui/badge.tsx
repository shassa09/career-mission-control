import { cn } from "@/lib/utils";
import { type HTMLAttributes } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "outline" | "dot";
  dotColor?: string;
}

export function Badge({
  className,
  variant = "default",
  dotColor = "bg-emerald-400",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide",
        variant === "default" &&
          "border border-white/[0.08] bg-white/[0.05] text-zinc-400",
        variant === "outline" &&
          "border border-white/10 text-zinc-500",
        className,
      )}
      {...props}
    >
      {variant === "dot" && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full", dotColor)}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
