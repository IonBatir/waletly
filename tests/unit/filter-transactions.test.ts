import { describe, expect, it } from "vitest";

import { filterTransactions } from "@/lib/filter-transactions";
import { TransactionCategory, TransactionType } from "@/types";
import { transaction, wallet } from "./fixtures";

const wallets = [wallet(), wallet({ id: "cash", name: "Pocket money" })];

const groceries = transaction({ day: "2026-05-10" });
const salary = transaction({
  day: "2026-05-25",
  type: TransactionType.INCOME,
  category: TransactionCategory.SALARY_INCOME,
  note: "May",
});
const coffee = transaction({
  day: "2026-06-01",
  category: TransactionCategory.FOOD_DRINK,
  note: "Coffee",
  walletId: "cash",
});
const all = [groceries, salary, coffee];

describe("filterTransactions", () => {
  it("returns everything without a filter", () => {
    expect(filterTransactions(all, wallets, {})).toEqual(all);
  });

  it("filters by wallet and by type", () => {
    expect(filterTransactions(all, wallets, { walletId: "cash" })).toEqual([
      coffee,
    ]);
    expect(
      filterTransactions(all, wallets, { type: TransactionType.INCOME }),
    ).toEqual([salary]);
  });

  it("filters by category in any letter case", () => {
    expect(
      filterTransactions(all, wallets, { category: "food & drink" }),
    ).toEqual([coffee]);
  });

  it("includes both the first and the last day of a range", () => {
    expect(
      filterTransactions(all, wallets, {
        dateFrom: "2026-05-10",
        dateTo: "2026-05-25",
      }),
    ).toEqual([groceries, salary]);
  });

  it("searches notes, categories and wallet names, ignoring case", () => {
    const search = (text: string) =>
      filterTransactions(all, wallets, { search: text });
    expect(search(" coffee ")).toEqual([coffee]);
    expect(search("SALARY")).toEqual([salary]);
    expect(search("pocket")).toEqual([coffee]);
    expect(search("nothing like this")).toEqual([]);
  });

  it("combines filters", () => {
    expect(
      filterTransactions(all, wallets, { walletId: "bank", search: "coffee" }),
    ).toEqual([]);
  });
});
