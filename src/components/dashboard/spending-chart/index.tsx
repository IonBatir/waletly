"use client";

import { PieChart } from "lucide-react";
import { useMemo, useState } from "react";

import { TabToggle } from "@/components/ui/tab-toggle";
import { formatCurrency } from "@/lib/utils";
import { Transaction } from "@/types";

import { CategoryBar } from "./category-bar";
import {
  computeMonthSpending,
  getAvailableCurrencies,
  getAvailableMonths,
} from "./compute-spending";
import { MonthSelector } from "./month-selector";

interface MonthlySpendingOverviewProps {
  transactions: Transaction[];
}

export function MonthlySpendingOverview({
  transactions,
}: MonthlySpendingOverviewProps) {
  const months = useMemo(
    () => getAvailableMonths(transactions),
    [transactions],
  );

  const currencies = useMemo(
    () => getAvailableCurrencies(transactions),
    [transactions],
  );

  const [selectedMonth, setSelectedMonth] = useState<string>("");

  const [selectedCurrency, setSelectedCurrency] = useState<string>("");

  const activeMonth = useMemo(() => {
    if (months.length === 0) return "";
    const isValid = months.some((m) => m.value === selectedMonth);
    return isValid ? selectedMonth : months[0].value;
  }, [months, selectedMonth]);

  const activeCurrency = useMemo(() => {
    if (currencies.length === 0) return "";
    const isValid = currencies.includes(selectedCurrency);
    return isValid ? selectedCurrency : currencies[0];
  }, [currencies, selectedCurrency]);

  const { totalSpent, categoryBreakdown } = useMemo(() => {
    if (!activeMonth || !activeCurrency) {
      return { totalSpent: 0, categoryBreakdown: [] };
    }
    return computeMonthSpending(transactions, activeMonth, activeCurrency);
  }, [transactions, activeMonth, activeCurrency]);

  const currencyOptions = useMemo(() => {
    return currencies.map((curr) => ({
      value: curr,
      label: curr,
    }));
  }, [currencies]);

  const showCurrencySwitcher = currencies.length > 1;

  return (
    <section className="bg-surface-container-lowest border border-outline-variant rounded-[24px] p-6 flex flex-col justify-between mb-8 group hover:border-primary/40 transition-all duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div>
          <h3 className="text-[16px] font-bold text-on-surface">
            Monthly Spending
          </h3>
          <p className="text-[12px] text-on-surface-variant mt-0.5">
            Detailed spending breakdown by categories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 self-stretch sm:self-auto justify-between sm:justify-start">
          {showCurrencySwitcher && (
            <TabToggle
              options={currencyOptions}
              value={activeCurrency}
              onChange={setSelectedCurrency}
            />
          )}

          {months.length > 0 && (
            <MonthSelector
              months={months}
              selectedValue={activeMonth}
              onChange={setSelectedMonth}
            />
          )}
        </div>
      </div>

      {categoryBreakdown.length === 0 ? (
        <div className="flex-grow flex flex-col items-center justify-center border border-dashed border-outline-variant rounded-[24px] p-8 text-center bg-surface-soft/30 min-h-[220px]">
          <PieChart className="w-10 h-10 text-outline mb-2 animate-pulse" />
          <p className="text-body-sm font-semibold text-on-surface-variant">
            No expenses found
          </p>
          <p className="text-[12px] text-outline mt-1">
            There are no expense records for the selected filters.
          </p>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row md:items-center gap-8 md:gap-12 py-4">
          <div className="flex flex-col shrink-0 min-w-[200px] border-b md:border-b-0 md:border-r border-outline-variant/60 pb-6 md:pb-0 md:pr-12">
            <span className="text-outline text-[12px] font-bold uppercase tracking-wider block mb-1">
              Total Spent
            </span>
            <span className="text-[44px] font-normal leading-tight tracking-tight text-on-surface font-mono select-all">
              {formatCurrency(totalSpent, activeCurrency)}
            </span>
          </div>

          <div className="flex-grow space-y-2 pr-2">
            {categoryBreakdown.map((item) => (
              <CategoryBar
                key={item.category}
                category={item.category}
                amount={item.amount}
                percentage={item.percentage}
                currency={activeCurrency}
                month={activeMonth}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
