import React from "react";
import { Loader2 } from "lucide-react";

interface AuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isSubmitting?: boolean;
  children: React.ReactNode;
}

export function AuthButton({
  isSubmitting = false,
  children,
  ...props
}: AuthButtonProps) {
  return (
    <button
      {...props}
      className="w-full h-[48px] bg-primary text-on-primary font-sans font-medium text-[14px] leading-[20px] rounded-full hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-stack-lg disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
      disabled={isSubmitting || props.disabled}
    >
      {isSubmitting ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        children
      )}
    </button>
  );
}
