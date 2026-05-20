import { MonthlySpendingEntry } from "./compute-monthly-spending";
import { getCurrencyTheme } from "./theme";

interface MonthColumnProps {
  monthData: MonthlySpendingEntry;
  maxSpending: number;
  formatCurrency: (val: number, currency: string) => string;
}

export function MonthColumn({
  monthData,
  maxSpending,
  formatCurrency,
}: MonthColumnProps) {
  return (
    <div className="flex-1 flex flex-col items-center">
      <div className="w-full bg-surface-container/20 rounded-xl h-44 flex items-end justify-center gap-1.5 px-2 overflow-visible relative group">
        {monthData.values.map((v) => {
          const percent = (v.total / maxSpending) * 100;
          const theme = getCurrencyTheme(v.currency);

          return (
            <div
              key={v.currency}
              className="flex-1 flex flex-col items-center group/bar relative h-full justify-end"
            >
              {v.total > 0 && (
                <span className="pointer-events-none opacity-0 group-hover/bar:opacity-100 transition-opacity bg-on-surface text-white text-[11px] font-mono px-2 py-1 rounded absolute -top-4 shadow whitespace-nowrap z-20">
                  {formatCurrency(v.total, v.currency)}
                </span>
              )}
              <div
                style={{ height: `${percent}%` }}
                className={`w-full rounded-t-[4px] transition-all duration-500 cursor-pointer ${theme.bar} ${theme.hover}`}
              />
            </div>
          );
        })}
      </div>
      <span className="text-[11px] font-medium text-on-surface-variant truncate w-full text-center mt-2.5">
        {monthData.name}
      </span>
    </div>
  );
}
