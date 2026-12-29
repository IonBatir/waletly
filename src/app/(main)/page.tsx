"use client";

import { useEffect, useState } from "react";

import { useAuth, useToastMessage } from "@/hooks";
import { subscribeToTransactions, subscribeToWallets } from "@/lib/db";
import { Transaction, Wallet } from "@/types";

import { RecentActivity } from "@/components/dashboard/recent-activity";
import { MonthlySpendingOverview } from "@/components/dashboard/spending-chart";
import { TotalBalanceCards } from "@/components/dashboard/total-balance-cards";
import { WalletsSection } from "@/components/dashboard/wallets-section";
import { AddTransactionModal } from "@/components/modals/add-transaction-modal";
import { CreateWalletModal } from "@/components/modals/create-wallet-modal";
import { TransferModal } from "@/components/modals/transfer-modal";
import { PageLoader } from "@/components/ui/page-loader";
import { Toast } from "@/components/ui/toast";

const NO_WALLETS: Wallet[] = [];
const NO_TRANSACTIONS: Transaction[] = [];

export default function HomePage() {
  const { user } = useAuth();

  const [walletData, setWalletData] = useState<Wallet[] | null>(null);
  const [transactionData, setTransactionData] = useState<Transaction[] | null>(
    null,
  );
  const wallets = walletData ?? NO_WALLETS;
  const transactions = transactionData ?? NO_TRANSACTIONS;
  const loadingData = !walletData || !transactionData;

  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  const { toastMessage, setToastMessage } = useToastMessage();

  useEffect(() => {
    if (!user) return;

    const unsubscribeWallets = subscribeToWallets(user.uid, setWalletData);

    const unsubscribeTransactions = subscribeToTransactions(
      user.uid,
      setTransactionData,
    );

    return () => {
      unsubscribeWallets();
      unsubscribeTransactions();
    };
  }, [user]);

  return (
    <>
      <main className="p-6 max-w-[1200px] w-full mx-auto space-y-10">
        <Toast message={toastMessage} />

        {loadingData ? (
          <PageLoader message="Loading finance data..." />
        ) : (
          <>
            <TotalBalanceCards wallets={wallets} />

            <WalletsSection
              wallets={wallets}
              onOpenWalletModal={() => setIsWalletModalOpen(true)}
            />

            <MonthlySpendingOverview transactions={transactions} />

            <RecentActivity
              transactions={transactions}
              wallets={wallets}
              onOpenTransactionModal={() => setIsTxModalOpen(true)}
              onOpenTransferModal={() => setIsTransferModalOpen(true)}
            />
          </>
        )}
      </main>

      <CreateWalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        onSuccess={setToastMessage}
      />

      <AddTransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSuccess={setToastMessage}
        wallets={wallets}
      />

      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        onSuccess={setToastMessage}
        wallets={wallets}
      />
    </>
  );
}
