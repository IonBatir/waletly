import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  computeMonthSpending,
  getAvailableCurrencies,
  getAvailableMonths,
} from "@/components/dashboard/spending-chart/compute-spending";
import { Currency, TransactionCategory, TransactionType } from "@/types";
import { transaction } from "./fixtures";

const transactions = [
  transaction({ amount: 60 }),
  transaction({ amount: 15 }),
  transaction({ amount: 25, category: TransactionCategory.TRAVEL_LODGING }),
  transaction({ amount: 999, day: "2026-04-30" }),
  transaction({ amount: 999, currency: Currency.EUR }),
  transaction({ amount: 999, category: TransactionCategory.TRANSFER }),
  transaction({ amount: 999, type: TransactionType.INCOME }),
];

describe("monthly spending", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-06-15T12:00:00") });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("counts only expenses in the chosen month and currency, without transfers", () => {
    expect(computeMonthSpending(transactions, "2026-05", "CHF")).toEqual({
      totalSpent: 100,
      categoryBreakdown: [
        { category: "Groceries", amount: 75, percentage: 75 },
        { category: "Travel & Lodging", amount: 25, percentage: 25 },
      ],
    });
  });

  it("is empty for a month without expenses", () => {
    expect(computeMonthSpending(transactions, "2026-01", "CHF")).toEqual({
      totalSpent: 0,
      categoryBreakdown: [],
    });
  });

  it("lists months with expenses and the current one, newest first", () => {
    expect(getAvailableMonths(transactions).map((m) => m.value)).toEqual([
      "2026-06",
      "2026-05",
      "2026-04",
    ]);
  });

  it("lists each currency once", () => {
    expect(getAvailableCurrencies(transactions)).toEqual(["CHF", "EUR"]);
  });
});
