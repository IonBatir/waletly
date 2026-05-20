import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
} from "firebase/firestore";

import { Transaction, TransactionType, Wallet } from "@/types";
import { db } from "./firebase";

const USER_COLLECTION = "users";
const WALLETS_COLLECTION = "wallets";
const TRANSACTIONS_COLLECTION = "transactions";

/**
 * Add a new wallet for a user in Firestore
 */
export async function addWallet(
  userId: string,
  walletData: Omit<Wallet, "id">,
): Promise<string> {
  const walletsRef = collection(
    db,
    USER_COLLECTION,
    userId,
    WALLETS_COLLECTION,
  );
  const docRef = await addDoc(walletsRef, {
    ...walletData,
    balance: Number(walletData.balance),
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
  const walletDocRef = doc(
    db,
    USER_COLLECTION,
    userId,
    WALLETS_COLLECTION,
    txData.walletId,
  );

  // We run a Firestore transaction to ensure the balance updates atomically
  let txId = "";
  await runTransaction(db, async (firestoreTransaction) => {
    // 1. Read the wallet
    const walletDoc = await firestoreTransaction.get(walletDocRef);
    if (!walletDoc.exists()) {
      throw new Error("Wallet does not exist!");
    }

    const currentBalance = Number(walletDoc.data().balance || 0);
    const txAmount = Math.abs(Number(txData.amount));
    let newBalance = currentBalance;

    // Adjust balance depending on transaction type
    if (txData.type === TransactionType.EXPENSE) {
      newBalance = currentBalance - txAmount;
    } else if (txData.type === TransactionType.INCOME) {
      newBalance = currentBalance + txAmount;
    }

    // 2. Add the transaction document
    const newTxDocRef = doc(
      collection(db, USER_COLLECTION, userId, TRANSACTIONS_COLLECTION),
    );
    txId = newTxDocRef.id;
    firestoreTransaction.set(newTxDocRef, {
      ...txData,
      amount: txAmount,
    });

    // 3. Update the wallet balance
    firestoreTransaction.update(walletDocRef, {
      balance: newBalance,
    });
  });

  return txId;
}

export function subscribeToWallets(
  userId: string,
  onData: (wallets: Wallet[]) => void,
): () => void {
  const walletsQuery = query(
    collection(db, USER_COLLECTION, userId, WALLETS_COLLECTION),
  );
  return onSnapshot(
    walletsQuery,
    (snapshot) => {
      const list: Wallet[] = [];
      snapshot.forEach((doc) => {
        list.push({
          id: doc.id,
          ...(doc.data() as Omit<Wallet, "id">),
        });
      });
      onData(list);
    },
    (error) => {
      console.error("Error subscribing to wallets:", error);
    },
  );
}

export function subscribeToTransactions(
  userId: string,
  onData: (transactions: Transaction[]) => void,
): () => void {
  const txQuery = query(
    collection(db, USER_COLLECTION, userId, TRANSACTIONS_COLLECTION),
  );
  return onSnapshot(
    txQuery,
    (snapshot) => {
      const list: Transaction[] = [];
      snapshot.forEach((doc) => {
        list.push({
          id: doc.id,
          ...(doc.data() as Omit<Transaction, "id">),
        });
      });
      list.sort((a, b) => b.date - a.date);
      onData(list);
    },
    (error) => {
      console.error("Error subscribing to transactions:", error);
    },
  );
}
