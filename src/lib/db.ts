import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
} from "firebase/firestore";

import {
  Transaction,
  TransactionCategory,
  TransactionType,
  Wallet,
} from "@/types";
import { db } from "./firebase";

const USER_COLLECTION = "users";
const WALLETS_COLLECTION = "wallets";
const TRANSACTIONS_COLLECTION = "transactions";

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

  let txId = "";
  await runTransaction(db, async (firestoreTransaction) => {
    const walletDoc = await firestoreTransaction.get(walletDocRef);
    if (!walletDoc.exists()) {
      throw new Error("Wallet does not exist!");
    }

    const currentBalance = Number(walletDoc.data().balance || 0);
    const txAmount = Math.abs(Number(txData.amount));
    let newBalance = currentBalance;

    if (txData.type === TransactionType.EXPENSE) {
      newBalance = currentBalance - txAmount;
    } else if (txData.type === TransactionType.INCOME) {
      newBalance = currentBalance + txAmount;
    }

    const newTxDocRef = doc(
      collection(db, USER_COLLECTION, userId, TRANSACTIONS_COLLECTION),
    );
    txId = newTxDocRef.id;
    firestoreTransaction.set(newTxDocRef, {
      ...txData,
      amount: txAmount,
    });

    firestoreTransaction.update(walletDocRef, {
      balance: newBalance,
    });
  });

  return txId;
}

export async function transferFunds(
  userId: string,
  sourceWalletId: string,
  destinationWalletId: string,
  amount: number,
  note?: string,
  date?: number,
): Promise<{ sourceTxId: string; destTxId: string }> {
  const sourceWalletRef = doc(
    db,
    USER_COLLECTION,
    userId,
    WALLETS_COLLECTION,
    sourceWalletId,
  );
  const destWalletRef = doc(
    db,
    USER_COLLECTION,
    userId,
    WALLETS_COLLECTION,
    destinationWalletId,
  );

  let sourceTxId = "";
  let destTxId = "";

  await runTransaction(db, async (firestoreTransaction) => {
    const sourceDoc = await firestoreTransaction.get(sourceWalletRef);
    const destDoc = await firestoreTransaction.get(destWalletRef);

    if (!sourceDoc.exists()) {
      throw new Error("Source wallet does not exist!");
    }
    if (!destDoc.exists()) {
      throw new Error("Destination wallet does not exist!");
    }

    const sourceData = sourceDoc.data();
    const destData = destDoc.data();

    if (sourceData.currency !== destData.currency) {
      throw new Error("Wallets must have the same currency!");
    }

    const currentSourceBalance = Number(sourceData.balance || 0);
    const currentDestBalance = Number(destData.balance || 0);
    const transferAmount = Math.abs(Number(amount));

    if (currentSourceBalance < transferAmount) {
      throw new Error("Insufficient funds in the source wallet!");
    }

    const newSourceBalance = currentSourceBalance - transferAmount;
    const newDestBalance = currentDestBalance + transferAmount;

    const txDate = date || Date.now();

    const sourceTxDocRef = doc(
      collection(db, USER_COLLECTION, userId, TRANSACTIONS_COLLECTION),
    );
    sourceTxId = sourceTxDocRef.id;
    firestoreTransaction.set(sourceTxDocRef, {
      type: TransactionType.EXPENSE,
      category: TransactionCategory.TRANSFER,
      amount: transferAmount,
      currency: sourceData.currency,
      walletId: sourceWalletId,
      note: note?.trim() || `Transfer to ${destData.name}`,
      date: txDate,
    });

    const destTxDocRef = doc(
      collection(db, USER_COLLECTION, userId, TRANSACTIONS_COLLECTION),
    );
    destTxId = destTxDocRef.id;
    firestoreTransaction.set(destTxDocRef, {
      type: TransactionType.INCOME,
      category: TransactionCategory.TRANSFER,
      amount: transferAmount,
      currency: destData.currency,
      walletId: destinationWalletId,
      note: note?.trim() || `Transfer from ${sourceData.name}`,
      date: txDate,
    });

    firestoreTransaction.update(sourceWalletRef, {
      balance: newSourceBalance,
    });
    firestoreTransaction.update(destWalletRef, {
      balance: newDestBalance,
    });
  });

  return { sourceTxId, destTxId };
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
