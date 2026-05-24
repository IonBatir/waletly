"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import { useAuth } from "@/hooks";
import { APP_NAME } from "@/lib/constants";
import { NAV_ITEMS } from "@/lib/nav";

export function Sidebar() {
  const pathname = usePathname();
  const { handleSignOut } = useAuth();

  return (
    <aside className="hidden md:flex flex-col justify-between flex-shrink-0 py-6 bg-surface-container-lowest w-64 border-r border-outline-variant">
      <div className="flex flex-col">
        <div className="px-6 mb-10 flex items-center gap-3">
          <Image
            src="/icon.png"
            alt={APP_NAME}
            width={32}
            height={32}
            className="rounded-[6px] select-none"
          />
          <div>
            <h1 className="font-sans text-[20px] font-bold tracking-tight text-primary leading-6">
              {APP_NAME}
            </h1>
            <p className="text-[12px] font-medium tracking-wide text-on-surface-variant/70 uppercase">
              Personal Finance
            </p>
          </div>
        </div>

        <nav className="flex flex-col space-y-1">
          {NAV_ITEMS.map((item) => {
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
                <span className="text-[14px] font-medium leading-5">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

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
