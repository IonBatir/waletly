import React, { forwardRef } from "react";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost";
  fullWidth?: boolean;
  isLoading?: boolean;
}

const variants = {
  primary: "bg-primary hover:bg-primary-active text-white shadow-sm",
  outline:
    "border border-outline-variant text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
  ghost:
    "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      fullWidth = false,
      isLoading = false,
      className = "",
      disabled,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "h-12 rounded-full font-semibold text-[14px] transition-all flex items-center justify-center cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${fullWidth ? "w-full flex-1" : "px-6"} ${className}`}
        disabled={isLoading || disabled}
        {...props}
      >
        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : children}
      </button>
    );
  },
);

Button.displayName = "Button";
