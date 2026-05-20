import { Loader2, ReceiptText } from "lucide-react";

import { Transaction, Wallet } from "@/types";
import { getGroupLabel } from "@/lib/utils";
import { TransactionRow } from "./transaction-row";

interface TransactionListProps {
  loading: boolean;
  transactions: Transaction[];
  filteredTransactions: Transaction[];
  wallets: Wallet[];
  hasWallets: boolean;
  onAddTransaction: () => void;
}

export function TransactionList({
  loading,
  transactions,
  filteredTransactions,
  wallets,
  hasWallets,
  onAddTransaction,
}: TransactionListProps) {
  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 gap-2">
        <Loader2 className="w-9 h-9 text-primary animate-spin select-none" />
        <p className="text-[14px] text-on-surface-variant font-medium">
          Loading transactions...
        </p>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
        <ReceiptText className="w-12 h-12 text-outline mb-4" />
        <h3 className="text-[16px] font-bold text-on-surface mb-2">
          No Transactions Yet
        </h3>
        <p className="text-[14px] text-on-surface-variant max-w-sm mb-6 leading-relaxed">
          You haven&apos;t recorded any transactions. Add your first transaction
          or register wallets to get started.
        </p>
        {hasWallets ? (
          <button
            onClick={onAddTransaction}
            className="bg-primary hover:bg-primary-active text-white px-6 py-2.5 rounded-full font-sans text-[14px] font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
          >
            Add Transaction
          </button>
        ) : (
          <p className="text-[13px] text-primary font-semibold">
            Create a wallet in the Dashboard to begin adding transactions.
          </p>
        )}
      </div>
    );
  }

  if (filteredTransactions.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
        <ReceiptText className="w-12 h-12 text-outline mb-4" />
        <h3 className="text-[16px] font-bold text-on-surface mb-2">
          No Matching Transactions
        </h3>
        <p className="text-[14px] text-on-surface-variant">
          We couldn&apos;t find any transactions matching your filters.
        </p>
      </div>
    );
  }

  const groups: { label: string; items: Transaction[] }[] = [];
  const groupMap: Record<string, Transaction[]> = {};
  filteredTransactions.forEach((tx) => {
    const label = getGroupLabel(tx.date);
    if (!groupMap[label]) {
      groupMap[label] = [];
      groups.push({ label, items: groupMap[label] });
    }
    groupMap[label].push(tx);
  });

  return (
    <div className="space-y-10">
      {groups.map((group) => (
        <div key={group.label} className="mb-stack-md">
          <h3 className="text-[12px] font-bold uppercase tracking-wider text-outline mb-4">
            {group.label}
          </h3>
          <div className="space-y-0">
            {group.items.map((tx) => {
              const walletName =
                wallets.find((w) => w.id === tx.walletId)?.name || "Wallet";
              return (
                <TransactionRow key={tx.id} tx={tx} walletName={walletName} />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
