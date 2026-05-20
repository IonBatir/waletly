"use client";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { useAuth, useToastMessage } from "@/hooks";
import { subscribeToWallets } from "@/lib/db";
import { Wallet } from "@/types";

import { CreateWalletModal } from "@/components/modals/create-wallet-modal";
import { PageLoader } from "@/components/ui/page-loader";
import { Toast } from "@/components/ui/toast";
import { WalletCardGrid } from "@/components/wallets/wallet-card-grid";

export default function WalletsPage() {
  const { user } = useAuth();

  const { toastMessage, setToastMessage } = useToastMessage();

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

  useEffect(() => {
    if (!user) return;

    const unsubscribeWallets = subscribeToWallets(user.uid, (data) => {
      setWallets(data);
      setLoadingData(false);
    });

    return () => {
      unsubscribeWallets();
    };
  }, [user]);

  return (
    <>
      <Toast message={toastMessage} />

      <div className="p-gutter max-w-[1200px] w-full mx-auto flex flex-col min-h-full">
        {/* Page Header */}
        <div className="flex justify-between items-end mb-stack-lg">
          <div>
            <h1 className="font-sans text-[32px] font-normal tracking-tight text-on-surface leading-[40px]">
              Wallets
            </h1>
            <p className="text-on-surface-variant mt-1">
              Manage your liquidity and accounts across institutions.
            </p>
          </div>
          <button
            onClick={() => setIsWalletModalOpen(true)}
            className="bg-primary-container text-white px-8 py-3 rounded-full font-sans text-[14px] font-medium hover:bg-primary transition-all duration-200 h-[48px] min-w-[140px] flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Add Wallet
          </button>
        </div>

        {loadingData ? (
          <PageLoader message="Loading wallets..." />
        ) : (
          <WalletCardGrid
            wallets={wallets}
            onAddWallet={() => setIsWalletModalOpen(true)}
          />
        )}
      </div>

      <CreateWalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        onSuccess={(msg) => setToastMessage(msg)}
      />
    </>
  );
}
