import {
  addDoc,
  collection,
  doc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { Transaction, Wallet } from "@/types";
import { db } from "./firebase";

/**
 * Add a new wallet for a user in Firestore
 */
export async function addWallet(
  userId: string,
  walletData: Omit<Wallet, "id">,
): Promise<string> {
  const walletsRef = collection(db, "users", userId, "wallets");
  const docRef = await addDoc(walletsRef, {
    ...walletData,
    balance: Number(walletData.balance),
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Add a transaction for a user and update the associated wallet's balance atomically.
 */
export async function addTransaction(
  userId: string,
  txData: Omit<Transaction, "id">,
): Promise<string> {
  const walletDocRef = doc(db, "users", userId, "wallets", txData.walletId);

  // We run a Firestore transaction to ensure the balance updates atomically
  let txId = "";
  await runTransaction(db, async (firestoreTransaction) => {
    // 1. Read the wallet
    const walletDoc = await firestoreTransaction.get(walletDocRef);
    if (!walletDoc.exists()) {
      throw new Error("Wallet does not exist!");
    }

    const currentBalance = Number(walletDoc.data().balance || 0);
    const txAmount = Number(txData.amount);
    let newBalance = currentBalance;

    // Adjust balance depending on transaction type
    if (txData.type === "expense") {
      newBalance = currentBalance - Math.abs(txAmount);
    } else if (txData.type === "income") {
      newBalance = currentBalance + Math.abs(txAmount);
    } else if (txData.type === "transfer") {
      // For general transfer, we deduct from source (handled externally or simplified as expense here)
      newBalance = currentBalance + txAmount; // txAmount can be negative for source wallet
    }

    // 2. Add the transaction document
    const newTxDocRef = doc(collection(db, "users", userId, "transactions"));
    txId = newTxDocRef.id;
    firestoreTransaction.set(newTxDocRef, {
      ...txData,
      amount: txAmount,
      createdAt: serverTimestamp(),
    });

    // 3. Update the wallet balance
    firestoreTransaction.update(walletDocRef, {
      balance: newBalance,
    });
  });

  return txId;
}
