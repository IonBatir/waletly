import { LayoutDashboard, ReceiptText, Wallet, LucideIcon } from "lucide-react";
import { AppRoutes } from "./routes";

export interface NavItem {
  name: string;
  href: AppRoutes;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { name: "Dashboard", href: AppRoutes.HOME, icon: LayoutDashboard },
  { name: "Transactions", href: AppRoutes.TRANSACTIONS, icon: ReceiptText },
  { name: "Wallets", href: AppRoutes.WALLETS, icon: Wallet },
];
