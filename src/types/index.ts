export enum WalletType {
  BANK = "Bank",
  SAVINGS = "Savings",
  CREDIT = "Credit",
  CASH = "Cash",
  INVESTMENT = "Investment",
}

export enum Currency {
  EUR = "EUR",
  MDL = "MDL",
  CHF = "CHF",
  USD = "USD",
}

export enum TransactionType {
  INCOME = "income",
  EXPENSE = "expense",
}

export enum TransactionCategory {
  GROCERIES = "Groceries",
  FOOD_DRINK = "Food & Drink",
  SHOPPING = "Shopping",
  TRANSPORTATION = "Transportation",
  HOUSING_UTILITIES = "Housing & Utilities",
  ENTERTAINMENT_LEISURE = "Entertainment & Leisure",
  HEALTH_WELLNESS = "Health & Wellness",
  TRAVEL_LODGING = "Travel & Lodging",
  SALARY_INCOME = "Salary & Income",
  TRANSFER = "Transfer",
  OTHERS = "Others",
}

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  currency: Currency;
  color: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  date: number;
  note: string;
  currency: Currency;
  walletId: string;
}
