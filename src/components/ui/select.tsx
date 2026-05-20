import React, { forwardRef } from "react";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { label?: string; value: string | number }[] | string[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, className = "", ...props }, ref) => {
    return (
      <div className={className}>
        <label className="block text-[12px] font-semibold text-on-surface-variant mb-2">
          {label}
        </label>
        <select
          ref={ref}
          className="w-full h-12 px-4 rounded-[12px] border border-outline-variant bg-surface-bright focus:border-primary focus:ring-0 outline-none transition-all text-body-md cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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
      </div>
    );
  },
);

Select.displayName = "Select";
