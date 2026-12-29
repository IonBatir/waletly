import { Transaction, TransactionType, Wallet } from "@/types";
import { endOfDay, startOfDay } from "./dates";

export interface TransactionFilter {
  walletId?: string | null;
  category?: string | null; // any letter case, since it comes from the URL
  type?: TransactionType | "all";
  dateFrom?: string; // "YYYY-MM-DD"
  dateTo?: string; // "YYYY-MM-DD", included
  search?: string; // matches the note, category or wallet name
}

export function filterTransactions(
  transactions: Transaction[],
  wallets: Wallet[],
  {
    walletId,
    category,
    type = "all",
    dateFrom,
    dateTo,
    search = "",
  }: TransactionFilter,
): Transaction[] {
  const from = dateFrom ? startOfDay(dateFrom) : -Infinity;
  const to = dateTo ? endOfDay(dateTo) : Infinity;
  const text = search.trim().toLowerCase();
  const walletNames = new Map(wallets.map((w) => [w.id, w.name]));

  return transactions.filter((tx) => {
    if (walletId && tx.walletId !== walletId) return false;
    if (category && tx.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }
    if (type !== "all" && tx.type !== type) return false;
    if (tx.date < from || tx.date > to) return false;
    if (!text) return true;

    return [tx.note, tx.category, walletNames.get(tx.walletId)].some((value) =>
      value?.toLowerCase().includes(text),
    );
  });
}
