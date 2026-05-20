export enum Timeframe {
  THREE_MONTHS = "3M",
  SIX_MONTHS = "6M",
  ONE_YEAR = "1Y",
}

interface TimeframeSelectorProps {
  value: Timeframe;
  onChange: (timeframe: Timeframe) => void;
}

const OPTIONS: Timeframe[] = [
  Timeframe.THREE_MONTHS,
  Timeframe.SIX_MONTHS,
  Timeframe.ONE_YEAR,
];

export function TimeframeSelector({ value, onChange }: TimeframeSelectorProps) {
  return (
    <div className="flex gap-2">
      {OPTIONS.map((option) => {
        const isActive = value === option;
        return (
          <button
            key={option}
            onClick={() => onChange(option)}
            className={`px-4 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
              isActive
                ? "bg-primary text-white shadow-sm"
                : "border border-outline-variant text-on-surface-variant hover:bg-surface-container"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
