"use client";

import Image from "next/image";
import { LogOut } from "lucide-react";

import { useAuth } from "@/hooks";

interface HeaderProps {
  title?: string;
}

export function Header({ title = "Overview" }: HeaderProps) {
  const { user, handleSignOut } = useAuth();

  const userEmail = user?.email || "";
  const initial = (user?.displayName || userEmail).charAt(0).toUpperCase();

  return (
    <header className="h-16 bg-surface-container-lowest border-b border-outline-variant flex justify-between items-center px-4 md:px-6 flex-shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-[16px] md:text-[14px] font-bold text-on-surface uppercase tracking-wider select-none">
          {title}
        </span>
      </div>

      <div className="flex items-center space-x-3">
        <span className="hidden md:inline text-[14px] font-medium text-on-surface-variant/80">
          {userEmail}
        </span>

        <button
          onClick={handleSignOut}
          className="md:hidden p-2 text-on-surface-variant hover:text-semantic-down hover:bg-surface-container rounded-full transition-colors cursor-pointer"
          aria-label="Sign out"
        >
          <LogOut className="w-5 h-5" />
        </button>

        <div className="h-8 w-8 rounded-full bg-secondary-container flex items-center justify-center overflow-hidden border border-outline-variant select-none hidden md:flex">
          {user?.photoURL ? (
            <Image
              alt=""
              className="h-full w-full object-cover"
              src={user.photoURL}
              width={32}
              height={32}
            />
          ) : (
            <span className="text-[13px] font-bold text-primary">{initial}</span>
          )}
        </div>
      </div>
    </header>
  );
}
