import {
  ArrowLeftRight,
  Car,
  CircleDollarSign,
  Film,
  Heart,
  Home,
  Plane,
  ReceiptText,
  ShoppingBag,
  ShoppingCart,
  Utensils,
} from "lucide-react";

import { TransactionCategory, TransactionType, WalletType } from "@/types";
import { CURRENCY_LOCALE, DATE_LOCALE } from "./constants";

export function formatTransactionDate(dateVal: number): string {
  if (!dateVal) return "";
  return new Date(dateVal).toLocaleDateString(DATE_LOCALE, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatCurrency(val: number, currency: string): string {
  return new Intl.NumberFormat(CURRENCY_LOCALE, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(val);
}

export function getCategoryIcon(category: string) {
  switch (category) {
    case TransactionCategory.GROCERIES:
      return ShoppingCart;
    case TransactionCategory.FOOD_DRINK:
      return Utensils;
    case TransactionCategory.SHOPPING:
      return ShoppingBag;
    case TransactionCategory.TRANSPORTATION:
      return Car;
    case TransactionCategory.HOUSING_UTILITIES:
      return Home;
    case TransactionCategory.ENTERTAINMENT_LEISURE:
      return Film;
    case TransactionCategory.HEALTH_WELLNESS:
      return Heart;
    case TransactionCategory.TRAVEL_LODGING:
      return Plane;
    case TransactionCategory.SALARY_INCOME:
      return CircleDollarSign;
    case TransactionCategory.TRANSFER:
      return ArrowLeftRight;
    default:
      return ReceiptText;
  }
}

export function getCategoryColorClass(
  category: string,
  type: TransactionType,
): string {
  if (type === TransactionType.INCOME)
    return "bg-semantic-up/10 text-semantic-up";

  switch (category) {
    case TransactionCategory.GROCERIES:
      return "bg-sky-500/10 text-sky-600";
    case TransactionCategory.FOOD_DRINK:
      return "bg-orange-500/10 text-orange-600";
    case TransactionCategory.SHOPPING:
      return "bg-primary/10 text-primary";
    case TransactionCategory.TRANSPORTATION:
      return "bg-purple-500/10 text-purple-600";
    case TransactionCategory.HOUSING_UTILITIES:
      return "bg-teal-500/10 text-teal-600";
    case TransactionCategory.ENTERTAINMENT_LEISURE:
      return "bg-pink-500/10 text-pink-600";
    case TransactionCategory.HEALTH_WELLNESS:
      return "bg-red-500/10 text-red-600";
    case TransactionCategory.TRAVEL_LODGING:
      return "bg-indigo-500/10 text-indigo-600";
    case TransactionCategory.TRANSFER:
      return "bg-blue-500/10 text-blue-600";
    default:
      return "bg-gray-500/10 text-gray-600";
  }
}

export function getGroupLabel(timestamp: number): string {
  const txDate = new Date(timestamp);
  const today = new Date();

  const isToday =
    txDate.getDate() === today.getDate() &&
    txDate.getMonth() === today.getMonth() &&
    txDate.getFullYear() === today.getFullYear();

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const isYesterday =
    txDate.getDate() === yesterday.getDate() &&
    txDate.getMonth() === yesterday.getMonth() &&
    txDate.getFullYear() === yesterday.getFullYear();

  if (isToday) return "TODAY";
  if (isYesterday) return "YESTERDAY";

  return txDate
    .toLocaleDateString(DATE_LOCALE, {
      month: "long",
      day: "numeric",
      year: "numeric",
    })
    .toUpperCase();
}

export function generateRandomColor(): string {
  const randomInt = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  const h = randomInt(0, 360);
  const s = randomInt(42, 98);
  const l = randomInt(40, 90);

  return `hsl(${h},${s}%,${l}%)`;
}

export function getTypeBadgeClasses(type: string): string {
  switch (type) {
    case WalletType.BANK:
      return "bg-blue-100 text-blue-800";
    case WalletType.SAVINGS:
      return "bg-amber-100 text-amber-800";
    case WalletType.CREDIT:
      return "bg-surface-container-highest text-on-surface-variant";
    case WalletType.CASH:
      return "bg-green-100 text-green-800";
    case WalletType.INVESTMENT:
      return "bg-purple-100 text-purple-800";
    default:
      return "bg-surface-container text-on-surface-variant";
  }
}
