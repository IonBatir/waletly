"use client";

import { ArrowLeftRight, Plus, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { useAuth, useToastMessage } from "@/hooks";
import { subscribeToTransactions, subscribeToWallets } from "@/lib/db";
import { AppRoutes } from "@/lib/routes";
import { Transaction, TransactionType, Wallet } from "@/types";

import { AddTransactionModal } from "@/components/modals/add-transaction-modal";
import { TransferModal } from "@/components/modals/transfer-modal";
import { TransactionFilters } from "@/components/transactions/transaction-filters";
import { TransactionList } from "@/components/transactions/transaction-list";
import { Toast } from "@/components/ui/toast";

export default function TransactionsPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const walletIdParam = searchParams.get("wallet");
  const categoryParam = searchParams.get("category");
  const monthParam = searchParams.get("month");

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<TransactionType | "all">("all");
  const [userDateFrom, setUserDateFrom] = useState<string | null>(null);
  const [userDateTo, setUserDateTo] = useState<string | null>(null);

  const monthRange = useMemo(() => {
    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      const [yearStr, monthStr] = monthParam.split("-");
      const year = parseInt(yearStr, 10);
      const month = parseInt(monthStr, 10);
      const lastDay = new Date(year, month, 0).getDate();
      return {
        from: `${yearStr}-${monthStr.padStart(2, "0")}-01`,
        to: `${yearStr}-${monthStr.padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`,
      };
    }
    return null;
  }, [monthParam]);

  const dateFrom = userDateFrom !== null ? userDateFrom : (monthRange?.from || "");
  const dateTo = userDateTo !== null ? userDateTo : (monthRange?.to || "");

  const handleDateFromChange = (d: string) => {
    setUserDateFrom(d);
  };

  const handleDateToChange = (d: string) => {
    setUserDateTo(d);
  };

  const { toastMessage, setToastMessage } = useToastMessage();

  useEffect(() => {
    if (!user) return;

    const unsubscribeWallets = subscribeToWallets(user.uid, (data) => {
      setWallets(data);
      setLoadingData(false);
    });

    const unsubscribeTransactions = subscribeToTransactions(
      user.uid,
      (data) => {
        setTransactions(data);
        setLoadingData(false);
      },
    );

    return () => {
      unsubscribeWallets();
      unsubscribeTransactions();
    };
  }, [user]);

  const activeWallet = useMemo(() => {
    if (!walletIdParam) return null;
    return wallets.find((w) => w.id === walletIdParam) || null;
  }, [walletIdParam, wallets]);

  const updateQueryParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    const queryString = params.toString();
    router.push(
      queryString
        ? `${AppRoutes.TRANSACTIONS}?${queryString}`
        : AppRoutes.TRANSACTIONS,
    );
  };

  const clearWalletFilter = () => {
    updateQueryParams({ wallet: null });
  };

  const clearCategoryFilter = () => {
    updateQueryParams({ category: null });
  };

  const handleCategoryChange = (category: string) => {
    updateQueryParams({ category: category === "all" ? null : category });
  };

  const filteredTransactions = useMemo(() => {
    const fromTs = dateFrom ? new Date(dateFrom).setHours(0, 0, 0, 0) : null;
    const toTs = dateTo ? new Date(dateTo).setHours(23, 59, 59, 999) : null;

    return transactions.filter((tx) => {
      if (walletIdParam && tx.walletId !== walletIdParam) return false;
      if (
        categoryParam &&
        tx.category.toLowerCase() !== categoryParam.toLowerCase()
      ) {
        return false;
      }

      if (filterType !== "all" && tx.type !== filterType) return false;
      if (fromTs !== null && tx.date < fromTs) return false;
      if (toTs !== null && tx.date > toTs) return false;

      if (searchQuery.trim() !== "") {
        const q = searchQuery.trim().toLowerCase();
        const wallet = wallets.find((w) => w.id === tx.walletId);
        return (
          tx.note?.toLowerCase().includes(q) ||
          tx.category?.toLowerCase().includes(q) ||
          wallet?.name?.toLowerCase().includes(q)
        );
      }

      return true;
    });
  }, [
    transactions,
    wallets,
    filterType,
    searchQuery,
    dateFrom,
    dateTo,
    walletIdParam,
    categoryParam,
  ]);

  return (
    <>
      <Toast message={toastMessage} />

      <div className="p-gutter max-w-[1200px] w-full mx-auto flex flex-col min-h-full">
        <div className="mb-stack-lg flex flex-col gap-3 px-2 sm:px-0">
          <div className="flex justify-between items-center">
            <h2 className="font-sans text-[32px] font-normal tracking-tight text-on-surface">
              Transactions
            </h2>
            {wallets.length > 0 && (
              <div className="flex gap-2">
                {wallets.length > 1 && (
                  <button
                    onClick={() => setIsTransferModalOpen(true)}
                    className="bg-surface-container hover:bg-surface-container-high border border-outline-variant text-on-surface px-5 h-12 rounded-full font-sans text-[14px] font-semibold transition-all cursor-pointer shadow-sm active:scale-95 flex items-center gap-1.5 justify-center"
                    title="Transfer Funds"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    <span className="hidden sm:inline">Transfer</span>
                  </button>
                )}
                <button
                  onClick={() => setIsTxModalOpen(true)}
                  className="bg-primary hover:bg-primary-active text-white px-5 h-12 rounded-full font-sans text-[14px] font-semibold transition-all cursor-pointer shadow-sm active:scale-95 flex items-center gap-1.5 justify-center"
                  title="Add Transaction"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Add Transaction</span>
                </button>
              </div>
            )}
          </div>

          {(activeWallet || categoryParam) && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] text-on-surface-variant">
                Filtered by:
              </span>
              {activeWallet && (
                <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-[13px] font-semibold">
                  <span>Wallet: {activeWallet.name}</span>
                  <button
                    onClick={clearWalletFilter}
                    className="hover:bg-primary/20 rounded-full p-0.5 transition-colors cursor-pointer"
                    aria-label="Clear wallet filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
              {categoryParam && (
                <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-[13px] font-semibold">
                  <span>Category: {categoryParam}</span>
                  <button
                    onClick={clearCategoryFilter}
                    className="hover:bg-primary/20 rounded-full p-0.5 transition-colors cursor-pointer"
                    aria-label="Clear category filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="bg-white rounded-[24px] border border-outline-variant min-h-[600px] overflow-hidden shadow-sm mb-stack-lg flex flex-col">
          <TransactionFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={categoryParam || "all"}
            onCategoryChange={handleCategoryChange}
            filterType={filterType}
            onFilterTypeChange={setFilterType}
            dateFrom={dateFrom}
            onDateFromChange={handleDateFromChange}
            dateTo={dateTo}
            onDateToChange={handleDateToChange}
          />

          <div className="p-8 flex-1 flex flex-col">
            <TransactionList
              loading={loadingData}
              transactions={transactions}
              filteredTransactions={filteredTransactions}
              wallets={wallets}
              hasWallets={wallets.length > 0}
              onAddTransaction={() => setIsTxModalOpen(true)}
            />
          </div>
        </div>
      </div>

      <AddTransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSuccess={(msg) => setToastMessage(msg)}
        wallets={wallets}
      />

      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        onSuccess={(msg) => setToastMessage(msg)}
        wallets={wallets}
      />
    </>
  );
}
