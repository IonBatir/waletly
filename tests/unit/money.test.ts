import { describe, expect, it } from "vitest";

import { addMoney, applyTransaction, subtractMoney } from "@/lib/money";
import { TransactionType } from "@/types";

describe("money", () => {
  it("adds and subtracts without floating-point drift", () => {
    expect(addMoney(0.1, 0.2)).toBe(0.3);
    expect(subtractMoney(0.3, 0.1)).toBe(0.2);
  });

  it("stays exact over many small transactions", () => {
    let balance = 0;
    for (let i = 0; i < 1000; i++) balance = addMoney(balance, 0.1);
    expect(balance).toBe(100);
  });

  it("adds income and subtracts expenses", () => {
    expect(applyTransaction(100, TransactionType.INCOME, 25.5)).toBe(125.5);
    expect(applyTransaction(100, TransactionType.EXPENSE, 25.5)).toBe(74.5);
  });

  it("lets the type decide the direction, not the sign", () => {
    expect(applyTransaction(100, TransactionType.EXPENSE, -10)).toBe(90);
  });

  it("allows a balance below zero", () => {
    expect(applyTransaction(5, TransactionType.EXPENSE, 7.25)).toBe(-2.25);
  });
});
