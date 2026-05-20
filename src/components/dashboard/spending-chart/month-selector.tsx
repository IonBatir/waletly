import { ChevronDown } from "lucide-react";
import { MonthOption } from "./compute-spending";

interface MonthSelectorProps {
  months: MonthOption[];
  selectedValue: string;
  onChange: (value: string) => void;
}

export function MonthSelector({
  months,
  selectedValue,
  onChange,
}: MonthSelectorProps) {
  return (
    <div className="relative inline-flex items-center">
      <select
        value={selectedValue}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-transparent hover:bg-surface-container-low text-[14px] font-medium text-on-surface-variant cursor-pointer py-1.5 pl-3 pr-8 rounded-full border border-outline-variant/60 focus:outline-none focus:border-primary focus:ring-0 transition-all select-none"
      >
        {months.map((m) => (
          <option
            key={m.value}
            value={m.value}
            className="bg-white text-on-surface"
          >
            {m.label}
          </option>
        ))}
      </select>
      <ChevronDown className="w-4 h-4 text-on-surface-variant/70 absolute right-2.5 pointer-events-none" />
    </div>
  );
}
