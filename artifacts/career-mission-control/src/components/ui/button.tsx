import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", disabled, children, ...props },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          // Base
          "inline-flex items-center justify-center gap-2 font-medium tracking-[-0.01em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
          // Sizes
          size === "sm" && "h-8 rounded-lg px-3 text-xs",
          size === "md" && "h-10 rounded-xl px-5 text-sm",
          size === "lg" && "h-12 rounded-xl px-7 text-sm",
          // Variants — enabled
          !disabled &&
            variant === "primary" &&
            "bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.4)] hover:bg-zinc-100 active:scale-[0.98]",
          !disabled &&
            variant === "ghost" &&
            "text-zinc-400 hover:bg-white/[0.06] hover:text-white",
          !disabled &&
            variant === "outline" &&
            "border border-white/10 text-zinc-300 hover:border-white/20 hover:bg-white/[0.04] hover:text-white",
          // Disabled
          disabled && "cursor-not-allowed opacity-30 select-none",
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";

export { Button };
