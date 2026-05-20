import { Timestamp } from "firebase/firestore";

export interface Wallet {
  id: string;
  name: string;
  type: string; // e.g. "Bank", "Savings", "Credit", "Cash", "Investment", "Checking"
  balance: number;
  currency: string; // e.g. "USD", "EUR", "CHF", "GBP"
  color: string; // e.g. "primary", "teal", "orange", "green", "purple"
  createdAt?: Timestamp;
}

export interface Transaction {
  id: string;
  category: string; // e.g. "Shopping", "Income", "Food & Drink", "Transport", "Housing", "Entertainment"
  description: string;
  amount: number;
  currency: string;
  date: Timestamp;
  walletId: string;
  walletName?: string;
  type: "income" | "expense" | "transfer";
  createdAt?: Timestamp;
}
