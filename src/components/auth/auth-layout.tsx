import React from "react";
import Link from "next/link";
import { Wallet } from "lucide-react";

import { AppRoutes } from "@/lib/routes";
import { APP_NAME } from "@/lib/constants";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const currentYear = new Date().getFullYear();

  return (
    <div className="flex-grow flex flex-col justify-between min-h-screen bg-surface-soft antialiased text-on-surface">
      {/* Header Section */}
      <header className="flex justify-center items-center w-full px-gutter py-stack-lg bg-transparent">
        <Link
          href={AppRoutes.HOME}
          className="flex items-center gap-stack-xs hover:opacity-90 transition-opacity"
        >
          <Wallet className="w-6 h-6 text-primary" />
          <span className="font-sans font-bold text-[20px] leading-[24px] tracking-[-0.02em] text-on-surface">
            {APP_NAME}
          </span>
        </Link>
      </header>

      {/* Main Form Content */}
      <main className="flex-grow flex items-start justify-center px-margin-mobile pt-stack-md">
        {children}
      </main>

      {/* Footer Section */}
      <footer className="w-full flex flex-col items-center justify-center py-stack-md gap-stack-xs bg-transparent">
        <div className="flex gap-stack-md mb-2">
          <Link
            className="font-sans text-[14px] leading-[20px] text-body hover:text-primary transition-all"
            href={AppRoutes.PRIVACY}
          >
            Privacy Policy
          </Link>
          <Link
            className="font-sans text-[14px] leading-[20px] text-body hover:text-primary transition-all"
            href={AppRoutes.TERMS}
          >
            Terms of Service
          </Link>
        </div>
        <p className="font-sans text-[14px] leading-[20px] text-body opacity-60">
          &copy; {currentYear} {APP_NAME}
        </p>
      </footer>
    </div>
  );
}
