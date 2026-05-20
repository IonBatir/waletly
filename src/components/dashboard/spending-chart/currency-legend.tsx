import { getCurrencyTheme } from "./theme";

interface CurrencyLegendProps {
  currencies: string[];
}

export function CurrencyLegend({ currencies }: CurrencyLegendProps) {
  return (
    <div className="flex flex-wrap gap-4 items-center">
      {currencies.map((curr) => {
        const theme = getCurrencyTheme(curr);
        return (
          <div
            key={curr}
            className="flex items-center gap-1.5 text-[12px] font-semibold text-on-surface-variant"
          >
            <span className={`w-3 h-3 rounded-full ${theme.legend}`} />
            {curr}
          </div>
        );
      })}
    </div>
  );
}
