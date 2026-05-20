import { Transaction } from "@/types";
import { DATE_LOCALE } from "@/lib/constants";
import { Timeframe } from "./timeframe-selector";

export interface MonthlySpendingValue {
  currency: string;
  total: number;
}

export interface MonthlySpendingEntry {
  name: string;
  values: MonthlySpendingValue[];
}

export interface MonthlySpendingResult {
  monthlySpending: MonthlySpendingEntry[];
  maxSpending: number;
}

const MONTHS_BY_TIMEFRAME: Record<Timeframe, number> = {
  [Timeframe.THREE_MONTHS]: 3,
  [Timeframe.SIX_MONTHS]: 6,
  [Timeframe.ONE_YEAR]: 12,
};

export function extractCurrencies(transactions: Transaction[]): string[] {
  return Array.from(
    new Set(transactions.map((t) => t.currency.toUpperCase())),
  ).sort();
}

export function computeMonthlySpending(
  expenseTransactions: Transaction[],
  currencies: string[],
  timeframe: Timeframe,
): MonthlySpendingResult {
  const monthsCount = MONTHS_BY_TIMEFRAME[timeframe];
  const now = new Date();
  const monthlySpending: MonthlySpendingEntry[] = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthIndex = d.getMonth();
    const year = d.getFullYear();
    const monthName = d.toLocaleDateString(DATE_LOCALE, { month: "short" });

    const values = currencies.map((curr) => {
      const total = expenseTransactions
        .filter((t) => {
          const txDate = new Date(t.date);
          return (
            txDate.getMonth() === monthIndex &&
            txDate.getFullYear() === year &&
            t.currency.toUpperCase() === curr
          );
        })
        .reduce((sum, t) => sum + t.amount, 0);
      return { currency: curr, total };
    });

    monthlySpending.push({
      name: `${monthName} '${year.toString().slice(-2)}`,
      values,
    });
  }

  let maxSpending = 1;
  monthlySpending.forEach((m) => {
    m.values.forEach((v) => {
      if (v.total > maxSpending) maxSpending = v.total;
    });
  });

  return { monthlySpending, maxSpending };
}
