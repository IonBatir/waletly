import React, { forwardRef, useId } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", id, ...props }, ref) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const errorId = `${fieldId}-error`;

    return (
      <div className={className}>
        <label
          htmlFor={fieldId}
          className="block text-[12px] font-semibold text-on-surface-variant mb-2">
          {label}
        </label>
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={`w-full h-12 px-4 rounded-[12px] border ${
            error
              ? "border-semantic-down focus:border-semantic-down"
              : "border-outline-variant focus:border-primary"
          } focus:ring-0 outline-none transition-all text-body-md bg-surface-bright disabled:opacity-60 disabled:cursor-not-allowed`}
          {...props}
        />
        {error && (
          <span
            id={errorId}
            className="block mt-1 text-[11px] font-medium text-semantic-down">
            {error}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
