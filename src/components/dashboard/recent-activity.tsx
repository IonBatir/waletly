import { ArrowLeftRight, Plus, ReceiptText } from "lucide-react";

import {
  formatCurrency,
  formatTransactionDate,
  getCategoryIcon,
} from "@/lib/utils";
import { Transaction, TransactionType, Wallet } from "@/types";

import Icon from "../ui/Icon";

const CategoryIcon = ({ category }: { category: string }) => {
  return <Icon icon={getCategoryIcon(category)} className="w-5 h-5" />;
};

interface RecentActivityProps {
  transactions: Transaction[];
  wallets: Wallet[];
  onOpenTransactionModal: () => void;
  onOpenTransferModal: () => void;
}

export function RecentActivity({
  transactions,
  wallets,
  onOpenTransactionModal,
  onOpenTransferModal,
}: RecentActivityProps) {
  return (
    <section className="bg-surface-container-lowest border border-outline-variant rounded-[24px] overflow-hidden">
      <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-lowest">
        <div>
          <h3 className="text-[16px] font-bold text-on-surface">
            Recent Activity
          </h3>
          <p className="text-[12px] text-on-surface-variant mt-0.5">
            Your latest wallet logs.
          </p>
        </div>
        <div className="flex gap-2">
          {wallets.length > 0 && (
            <>
              {wallets.length > 1 && (
                <button
                  onClick={onOpenTransferModal}
                  className="bg-surface-container hover:bg-surface-container-high text-on-surface h-10 px-4 rounded-full font-sans text-[12px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                  title="Transfer Funds"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  <span className="hidden sm:inline">Transfer</span>
                </button>
              )}
              <button
                onClick={onOpenTransactionModal}
                className="bg-surface-container hover:bg-surface-container-high text-on-surface h-10 px-4 rounded-full font-sans text-[12px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                title="Add Transaction"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Transaction</span>
              </button>
            </>
          )}
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="py-16 text-center flex flex-col items-center">
          <ReceiptText className="w-9 h-9 text-outline mb-2" />
          <p className="text-[14px] text-on-surface-variant">
            No transaction records found.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-outline-variant">
          {transactions.slice(0, 5).map((tx) => (
            <div
              key={tx.id}
              className="px-6 py-4 flex items-center justify-between hover:bg-surface-container-low transition-all group duration-200"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center group-hover:bg-white transition-colors ${
                    tx.type === TransactionType.INCOME
                      ? "bg-semantic-up/10 text-semantic-up"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  <CategoryIcon category={tx.category} />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-on-surface leading-tight">
                    {tx.note}
                  </p>
                  <p className="text-[12px] text-on-surface-variant mt-1.5 font-medium capitalize">
                    {tx.category} •{" "}
                    {wallets.find((w) => w.id === tx.walletId)?.name ||
                      "Wallet"}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[12px] text-on-surface-variant font-medium mb-1">
                  {formatTransactionDate(tx.date)}
                </p>
                <span
                  className={`font-mono text-[14px] font-bold leading-none ${
                    tx.type === TransactionType.INCOME
                      ? "text-semantic-up"
                      : "text-semantic-down"
                  }`}
                >
                  {tx.type === TransactionType.INCOME ? "+" : "-"}
                  {formatCurrency(tx.amount, tx.currency)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
