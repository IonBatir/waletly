import React, { forwardRef, useId } from "react";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { label?: string; value: string | number }[] | string[];
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, error, className = "", id, ...props }, ref) => {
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
        <select
          ref={ref}
          id={fieldId}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={`w-full h-12 px-4 rounded-[12px] border ${
            error
              ? "border-semantic-down focus:border-semantic-down"
              : "border-outline-variant focus:border-primary"
          } bg-surface-bright focus:ring-0 outline-none transition-all text-body-md cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed`}
          {...props}
        >
          {options.map((opt, i) => {
            const value = typeof opt === "object" ? opt.value : opt;
            const text = typeof opt === "object" ? opt.label || opt.value : opt;
            return (
              <option key={`${value}-${i}`} value={value}>
                {text}
              </option>
            );
          })}
        </select>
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

Select.displayName = "Select";
