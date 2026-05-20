export interface Wallet {
  id: string;
  name: string;
  type: string; // e.g. "Bank", "Savings", "Credit", "Cash", "Investment", "Checking"
  balance: number;
  currency: string; // e.g. "USD", "EUR", "CHF", "GBP"
  color: string; // e.g. "primary", "teal", "orange", "green", "purple"
}

export interface Transaction {
  id: string;
  category: string; // e.g. "Groceries", "Food & Drink", "Shopping", "Transportation", "Housing & Utilities", "Entertainment & Leisure", "Health & Wellness", "Travel & Lodging", "Salary & Income", "Others"
  note: string;
  amount: number;
  currency: string;
  date: number;
  walletId: string;
  type: "income" | "expense" | "transfer";
}

export enum Timeframe {
  THREE_MONTHS = "3M",
  SIX_MONTHS = "6M",
  ONE_YEAR = "1Y",
}

