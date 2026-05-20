"use client";

import { LayoutDashboard, LogOut, ReceiptText, Wallet, LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/lib/auth-context";
import { APP_NAME } from "@/lib/constants";
import { AppRoutes } from "@/lib/routes";

interface NavItem {
  name: string;
  href: AppRoutes;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  {
    name: "Dashboard",
    href: AppRoutes.HOME,
    icon: LayoutDashboard,
  },
  {
    name: "Transactions",
    href: AppRoutes.TRANSACTIONS,
    icon: ReceiptText,
  },
  {
    name: "Wallets",
    href: AppRoutes.WALLETS,
    icon: Wallet,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push(AppRoutes.LOGIN);
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  return (
    <aside className="fixed left-0 top-0 bottom-0 flex flex-col justify-between py-6 bg-surface-container-lowest w-64 border-r border-outline-variant z-40">
      <div className="flex flex-col">
        {/* Brand Logo */}
        <div className="px-6 mb-10">
          <h1 className="font-sans text-[20px] font-bold tracking-tight text-primary leading-6">
            {APP_NAME}
          </h1>
          <p className="text-[12px] font-medium tracking-wide text-on-surface-variant/70 uppercase">
            Premium Finance
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center px-6 py-3 transition-colors ${
                  isActive
                    ? "text-primary font-bold border-r-2 border-primary bg-surface-container-low"
                    : "text-on-surface-variant hover:bg-surface-container-low"
                }`}
              >
                <Icon className="w-5 h-5 mr-3 select-none" />
                <span className="text-[14px] font-medium leading-5">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Sign Out */}
      <div className="px-6">
        <button
          onClick={handleSignOut}
          className="flex items-center w-full py-3 text-on-surface-variant hover:text-semantic-down transition-colors cursor-pointer text-left"
        >
          <LogOut className="w-5 h-5 mr-3 select-none" />
          <span className="text-[14px] font-medium leading-5">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
