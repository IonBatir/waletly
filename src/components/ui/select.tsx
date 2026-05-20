import React, { forwardRef } from "react";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { label?: string; value: string | number }[] | string[];
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, error, className = "", ...props }, ref) => {
    return (
      <div className={className}>
        <label className="block text-[12px] font-semibold text-on-surface-variant mb-2">
          {label}
        </label>
        <select
          ref={ref}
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
          <span className="block mt-1 text-[11px] font-medium text-semantic-down">
            {error}
          </span>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";
