"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { useAuth, useHideOnScroll } from "@/hooks";
import { AppRoutes } from "@/lib/routes";

import { BottomNav } from "@/components/layout/bottom-nav";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);
  const { isVisible: isBottomNavVisible, handleScroll } =
    useHideOnScroll(pathname);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push(AppRoutes.LOGIN);
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [pathname]);

  if (authLoading || !user) {
    return (
      <div className="flex h-full items-center justify-center bg-surface">
        <Loader2 className="w-12 h-12 text-primary animate-spin select-none" />
      </div>
    );
  }

  const getHeaderTitle = (path: string) => {
    switch (path) {
      case "/":
        return "Dashboard Overview";
      case "/wallets":
        return "Wallets";
      case "/transactions":
        return "All Transactions";
      default:
        return "Overview";
    }
  };

  return (
    <div className="flex h-full bg-surface">
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 h-full">
        <Header title={getHeaderTitle(pathname)} />

        <main
          ref={mainRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0"
        >
          {children}
        </main>

        <BottomNav isVisible={isBottomNavVisible} />
      </div>
    </div>
  );
}
