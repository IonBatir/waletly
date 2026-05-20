import React, { forwardRef } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, className = "", ...props }, ref) => {
    return (
      <div className={className}>
        <label className="block text-[12px] font-semibold text-on-surface-variant mb-2">
          {label}
        </label>
        <input
          ref={ref}
          className="w-full h-12 px-4 rounded-[12px] border border-outline-variant focus:border-primary focus:ring-0 outline-none transition-all text-body-md bg-surface-bright disabled:opacity-60 disabled:cursor-not-allowed"
          {...props}
        />
      </div>
    );
  },
);

Input.displayName = "Input";
