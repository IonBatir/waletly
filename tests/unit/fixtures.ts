import {
  Currency,
  Transaction,
  TransactionCategory,
  TransactionType,
  Wallet,
  WalletType,
} from "@/types";
import { startOfDay } from "@/lib/dates";

export function wallet(overrides: Partial<Wallet> = {}): Wallet {
  return {
    id: "bank",
    name: "Everyday",
    type: WalletType.BANK,
    balance: 100,
    currency: Currency.CHF,
    color: "#3b82f6",
    ...overrides,
  };
}

let nextId = 1;

export function transaction({
  day = "2026-05-10",
  ...overrides
}: Partial<Transaction> & { day?: string } = {}): Transaction {
  return {
    id: `tx-${nextId++}`,
    type: TransactionType.EXPENSE,
    category: TransactionCategory.GROCERIES,
    amount: 10,
    date: startOfDay(day),
    note: "Weekly shop",
    currency: Currency.CHF,
    walletId: "bank",
    ...overrides,
  };
}
