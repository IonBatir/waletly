"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav";

interface BottomNavProps {
  isVisible?: boolean;
}

export function BottomNav({ isVisible = true }: BottomNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-hidden={!isVisible}
      className={`fixed bottom-0 inset-x-0 z-40 bg-surface-container-lowest/90 backdrop-blur-md border-t border-outline-variant flex md:hidden pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ease-in-out will-change-transform ${
        isVisible ? "translate-y-0" : "translate-y-full pointer-events-none"
      }`}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;

        return (
          <Link
            key={item.name}
            href={item.href}
            tabIndex={isVisible ? undefined : -1}
            className={`flex-1 flex flex-col items-center justify-center h-16 transition-colors ${
              isActive
                ? "text-primary"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
            }`}
          >
            <div className={`p-1 rounded-full ${isActive ? "bg-primary/10" : ""}`}>
              <Icon className="w-5 h-5 select-none" />
            </div>
            <span className="text-[10px] font-semibold mt-0.5">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
