import { Transaction, TransactionCategory, TransactionType } from "@/types";
import { DATE_LOCALE } from "@/lib/constants";

export interface MonthOption {
  year: number;
  month: number; // 0-11
  label: string; // e.g. "May 2026"
  value: string; // e.g. "2026-05"
}

export interface CategorySpending {
  category: string;
  amount: number;
  percentage: number;
}

export interface MonthSpendingSummary {
  totalSpent: number;
  categoryBreakdown: CategorySpending[];
}

export function getAvailableMonths(transactions: Transaction[]): MonthOption[] {
  const expenseTransactions = transactions.filter(
    (t) => t.type === TransactionType.EXPENSE && t.category !== TransactionCategory.TRANSFER,
  );
  const monthMap = new Map<string, MonthOption>();

  const now = new Date();
  const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const currentLabel = now.toLocaleDateString(DATE_LOCALE, {
    month: "long",
    year: "numeric",
  });
  monthMap.set(currentKey, {
    year: now.getFullYear(),
    month: now.getMonth(),
    label: currentLabel,
    value: currentKey,
  });

  expenseTransactions.forEach((t) => {
    const d = new Date(t.date);
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${String(month + 1).padStart(2, "0")}`;
    if (!monthMap.has(key)) {
      const label = d.toLocaleDateString(DATE_LOCALE, {
        month: "long",
        year: "numeric",
      });
      monthMap.set(key, { year, month, label, value: key });
    }
  });

  return Array.from(monthMap.values()).sort((a, b) =>
    b.value.localeCompare(a.value),
  );
}

export function getAvailableCurrencies(transactions: Transaction[]): string[] {
  const currencies = transactions
    .filter(
      (t) =>
        t.type === TransactionType.EXPENSE && t.category !== TransactionCategory.TRANSFER,
    )
    .map((t) => t.currency);
  return Array.from(new Set(currencies)).sort();
}

export function computeMonthSpending(
  transactions: Transaction[],
  selectedMonthValue: string, // "YYYY-MM"
  selectedCurrency: string,
): MonthSpendingSummary {
  const [yearStr, monthStr] = selectedMonthValue.split("-");
  const targetYear = parseInt(yearStr);
  const targetMonth = parseInt(monthStr) - 1; // Date month is 0-indexed

  const filtered = transactions.filter((t) => {
    const d = new Date(t.date);
    return (
      t.type === TransactionType.EXPENSE &&
      t.category !== TransactionCategory.TRANSFER &&
      d.getFullYear() === targetYear &&
      d.getMonth() === targetMonth &&
      t.currency === selectedCurrency
    );
  });

  const totalSpent = filtered.reduce((sum, t) => sum + t.amount, 0);

  const categoryMap = new Map<string, number>();
  filtered.forEach((t) => {
    categoryMap.set(t.category, (categoryMap.get(t.category) || 0) + t.amount);
  });

  const categoryBreakdown: CategorySpending[] = Array.from(
    categoryMap.entries(),
  )
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalSpent,
    categoryBreakdown,
  };
}
