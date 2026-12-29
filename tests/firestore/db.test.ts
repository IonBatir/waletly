import { createUserWithEmailAndPassword } from "firebase/auth";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { beforeEach, describe, expect, it } from "vitest";

import { addTransaction, addWallet, transferFunds } from "@/lib/db";
import { auth, db } from "@/lib/firebase";
import {
  Currency,
  TransactionCategory,
  TransactionType,
  WalletType,
} from "@/types";

// Runs the real data code, as a signed-in user, against the emulators and the
// project's own security rules.

let uid: string;

beforeEach(async () => {
  const email = `${crypto.randomUUID()}@example.com`;
  uid = (await createUserWithEmailAndPassword(auth, email, "password")).user
    .uid;
});

const newWallet = (balance: number, currency = Currency.CHF) =>
  addWallet(uid, {
    name: "Wallet",
    type: WalletType.BANK,
    color: "#3b82f6",
    balance,
    currency,
  });

const expense = (walletId: string, amount: number) =>
  addTransaction(uid, {
    type: TransactionType.EXPENSE,
    category: TransactionCategory.GROCERIES,
    currency: Currency.CHF,
    note: "",
    date: 0,
    walletId,
    amount,
  });

const balanceOf = async (id: string) =>
  (await getDoc(doc(db, "users", uid, "wallets", id))).data()?.balance;

const transactions = async () =>
  (await getDocs(collection(db, "users", uid, "transactions"))).docs.map((d) =>
    d.data(),
  );

describe("addTransaction", () => {
  it("saves the transaction and updates the wallet", async () => {
    const id = await newWallet(0.3);
    await expense(id, 0.1);
    expect(await balanceOf(id)).toBe(0.2);
    expect(await transactions()).toMatchObject([{ walletId: id, amount: 0.1 }]);
  });

  it("does not lose an update when several are saved at once", async () => {
    const id = await newWallet(100);
    await Promise.all([expense(id, 10), expense(id, 20), expense(id, 30)]);
    expect(await balanceOf(id)).toBe(40);
  });

  it("saves nothing when the wallet does not exist", async () => {
    await expect(expense("missing", 10)).rejects.toThrow(
      "Wallet does not exist",
    );
    expect(await transactions()).toEqual([]);
  });
});

describe("transferFunds", () => {
  it("moves the money and records both sides", async () => {
    const from = await newWallet(100);
    const to = await newWallet(50);
    await transferFunds(uid, from, to, 30.25);

    expect(await balanceOf(from)).toBe(69.75);
    expect(await balanceOf(to)).toBe(80.25);
    expect(await transactions()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          walletId: from,
          type: TransactionType.EXPENSE,
          amount: 30.25,
        }),
        expect.objectContaining({
          walletId: to,
          type: TransactionType.INCOME,
          amount: 30.25,
        }),
      ]),
    );
  });

  it("changes nothing when there is not enough money", async () => {
    const from = await newWallet(10);
    const to = await newWallet(0);
    await expect(transferFunds(uid, from, to, 10.01)).rejects.toThrow(
      "Insufficient funds",
    );
    expect(await balanceOf(from)).toBe(10);
    expect(await balanceOf(to)).toBe(0);
    expect(await transactions()).toEqual([]);
  });

  it("refuses to mix currencies", async () => {
    const from = await newWallet(10);
    const to = await newWallet(0, Currency.EUR);
    await expect(transferFunds(uid, from, to, 5)).rejects.toThrow(
      "same currency",
    );
  });
});
