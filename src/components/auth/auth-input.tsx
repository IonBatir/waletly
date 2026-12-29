import React, { useState, forwardRef } from "react";
import { Eye, EyeOff } from "lucide-react";

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  rightElement?: React.ReactNode;
}

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ label, error, id, type, rightElement, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPasswordType = type === "password";
    const inputType = isPasswordType && showPassword ? "text" : type;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        <div className="flex justify-between items-center px-1">
          <label
            className="font-sans font-medium text-[12px] leading-[16px] tracking-[0.02em] text-on-surface-variant"
            htmlFor={id}
          >
            {label}
          </label>
          {rightElement}
        </div>

        <div className="relative w-full">
          <input
            {...props}
            id={id}
            ref={ref}
            type={inputType}
            className={`w-full h-[48px] px-4 ${
              isPasswordType ? "pr-[48px]" : ""
            } rounded-[12px] border ${
              error ? "border-error" : "border-outline-variant"
            } bg-surface text-on-surface font-sans text-[16px] leading-[24px] focus:border-[2px] focus:border-primary transition-all duration-200 outline-none`}
          />

          {isPasswordType && (
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          )}
        </div>

        {error && (
          <span className="text-error text-[12px] leading-[16px] mt-0.5 pl-1 animate-fadeIn">
            {error}
          </span>
        )}
      </div>
    );
  }
);

AuthInput.displayName = "AuthInput";
