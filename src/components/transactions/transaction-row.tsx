import {
  formatCurrency,
  formatTransactionDate,
  getCategoryColorClass,
  getCategoryIcon,
} from "@/lib/utils";
import { Transaction, TransactionType } from "@/types";

import Icon from "../ui/Icon";

interface TransactionRowProps {
  tx: Transaction;
  walletName: string;
}

export function TransactionRow({ tx, walletName }: TransactionRowProps) {
  const colorClass = getCategoryColorClass(tx.category, tx.type);

  return (
    <div className="flex items-center py-4 border-b border-outline-variant last:border-0 hover:translate-x-1 transition-transform duration-200 ease-out">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center mr-4 flex-shrink-0 ${colorClass}`}
      >
        <Icon
          icon={getCategoryIcon(tx.category)}
          className="w-[18px] h-[18px]"
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-on-surface font-medium text-[16px] truncate leading-snug">
          {tx.category}
        </div>
        <div className="text-outline text-[14px] truncate leading-normal">
          {tx.note}
        </div>
      </div>

      <div className="mx-8 hidden sm:block flex-shrink-0">
        <span className="bg-surface-container-high text-on-surface-variant text-[11px] font-bold px-2 py-1 rounded-full uppercase tracking-wider select-none">
          {walletName}
        </span>
      </div>

      <div className="text-right flex-shrink-0">
        <div className="text-outline text-[12px] mb-1 select-none">
          {formatTransactionDate(tx.date)}
        </div>
        <div
          className={`font-mono font-medium text-[16px] leading-none ${
            tx.type === TransactionType.INCOME
              ? "text-semantic-up"
              : "text-semantic-down"
          }`}
        >
          {tx.type === TransactionType.INCOME ? "+" : "-"}
          {formatCurrency(tx.amount, tx.currency)}
        </div>
      </div>
    </div>
  );
}
