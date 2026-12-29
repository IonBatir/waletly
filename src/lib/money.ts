import { TransactionType } from "@/types";

// Balances are stored in major units, so sums go through whole cents.
// Plain addition drifts: 0.1 + 0.2 is 0.30000000000000004.
const toCents = (value: number) => Math.round(value * 100);

export function addMoney(a: number, b: number): number {
  return (toCents(a) + toCents(b)) / 100;
}

export function subtractMoney(a: number, b: number): number {
  return (toCents(a) - toCents(b)) / 100;
}

/** The wallet balance after a transaction. The sign of `amount` is ignored. */
export function applyTransaction(
  balance: number,
  type: TransactionType,
  amount: number,
): number {
  const size = Math.abs(amount);
  return type === TransactionType.INCOME
    ? addMoney(balance, size)
    : subtractMoney(balance, size);
}
