interface TabToggleOption<T extends string> {
  value: T;
  label: string;
}

interface TabToggleProps<T extends string> {
  options: TabToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}

export function TabToggle<T extends string>({
  options,
  value,
  onChange,
  disabled,
}: TabToggleProps<T>) {
  return (
    <div className="flex p-1 bg-surface-container rounded-full">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={disabled}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`flex-1 px-4 py-2 text-[13px] font-bold rounded-full transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            value === option.value
              ? "bg-white text-on-surface shadow-sm"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
