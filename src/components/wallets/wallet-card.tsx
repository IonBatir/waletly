import { useRouter } from "next/navigation";

import { AppRoutes } from "@/lib/routes";
import { formatCurrency, getTypeBadgeClasses } from "@/lib/utils";
import { Wallet } from "@/types";

interface WalletCardProps {
  wallet: Wallet;
}

export function WalletCard({ wallet }: WalletCardProps) {
  const router = useRouter();

  return (
    <div className="bg-surface-container-lowest rounded-[24px] border border-outline-variant overflow-hidden group hover:border-primary transition-all duration-300">
      <div
        className="h-2"
        style={wallet.color ? { backgroundColor: wallet.color } : undefined}
      />

      <div className="p-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span
              className={`${getTypeBadgeClasses(wallet.type)} px-3 py-1 rounded-full text-[12px] font-medium leading-[16px] tracking-[0.02em]`}
            >
              {wallet.type}
            </span>
            <h3 className="font-sans text-[24px] font-medium tracking-[-0.01em] leading-[32px] text-on-surface mt-3">
              {wallet.name}
            </h3>
          </div>
          <span className="text-on-surface-variant font-mono text-[14px] font-medium leading-[20px] bg-surface-container px-2 py-1 rounded">
            {wallet.currency}
          </span>
        </div>

        <div className="mt-8">
          <p className="text-[12px] font-medium leading-[16px] tracking-[0.02em] text-on-surface-variant uppercase">
            Available Balance
          </p>
          <p className="text-[32px] font-mono mt-1 leading-tight">
            {formatCurrency(wallet.balance, wallet.currency)}
          </p>
        </div>

        <div className="mt-8 flex gap-2">
          <button
            onClick={() =>
              router.push(`${AppRoutes.TRANSACTIONS}?wallet=${wallet.id}`)
            }
            className="flex-1 border border-outline-variant rounded-full py-2 text-[14px] font-medium leading-[20px] hover:bg-surface-container transition-colors cursor-pointer"
          >
            Transactions
          </button>
        </div>
      </div>
    </div>
  );
}
