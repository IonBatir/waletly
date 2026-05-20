import { BarChart3 } from "lucide-react";
import { useMemo, useState } from "react";

import { Transaction } from "@/types";
import {
  computeMonthlySpending,
  extractCurrencies,
} from "./compute-monthly-spending";
import { CurrencyLegend } from "./currency-legend";
import { MonthColumn } from "./month-column";
import { Timeframe, TimeframeSelector } from "./timeframe-selector";

interface SpendingChartProps {
  transactions: Transaction[];
  formatCurrency: (val: number, currency: string) => string;
}

export function SpendingChart({
  transactions,
  formatCurrency,
}: SpendingChartProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>(Timeframe.SIX_MONTHS);

  const expenseTransactions = useMemo(
    () => transactions.filter((t) => t.type === "expense"),
    [transactions],
  );

  const currencies = useMemo(
    () => extractCurrencies(expenseTransactions),
    [expenseTransactions],
  );

  const { monthlySpending, maxSpending } = useMemo(
    () => computeMonthlySpending(expenseTransactions, currencies, timeframe),
    [expenseTransactions, currencies, timeframe],
  );

  return (
    <section className="bg-surface-container-lowest border border-outline-variant rounded-[24px] p-6 flex flex-col justify-between min-h-[400px] mb-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h3 className="text-[16px] font-bold text-on-surface">
            Spending Overview
          </h3>
          <p className="text-[12px] text-on-surface-variant mt-0.5">
            Expenses broken down by month and currency.
          </p>
        </div>

        {expenseTransactions.length > 0 && (
          <CurrencyLegend currencies={currencies} />
        )}

        <TimeframeSelector value={timeframe} onChange={setTimeframe} />
      </div>

      {expenseTransactions.length === 0 ? (
        <div className="flex-grow flex flex-col items-center justify-center border border-dashed border-outline-variant rounded-xl p-8 text-center bg-surface-soft/30 mb-2">
          <BarChart3 className="w-8 h-8 text-outline mb-2" />
          <p className="text-body-sm text-on-surface-variant">
            No expense records to display.
          </p>
        </div>
      ) : (
        <div className="flex-grow flex items-end justify-between gap-4 px-4 pb-6 mt-4 relative h-64 border-b border-outline-variant">
          {monthlySpending.map((monthData) => (
            <MonthColumn
              key={monthData.name}
              monthData={monthData}
              maxSpending={maxSpending}
              formatCurrency={formatCurrency}
            />
          ))}
        </div>
      )}
    </section>
  );
}
