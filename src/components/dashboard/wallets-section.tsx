import { Plus, Wallet as WalletIcon } from "lucide-react";
import { useRouter } from "next/navigation";

import { AppRoutes } from "@/lib/routes";
import { formatCurrency } from "@/lib/utils";
import { Wallet } from "@/types";

interface WalletsSectionProps {
  wallets: Wallet[];
  onOpenWalletModal: () => void;
}

export function WalletsSection({
  wallets,
  onOpenWalletModal,
}: WalletsSectionProps) {
  const router = useRouter();

  return (
    <section className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-[24px] font-bold tracking-tight text-on-surface">
            Your Wallets
          </h2>
          <p className="text-[14px] text-on-surface-variant">
            Manage your assets across active accounts.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onOpenWalletModal}
            className="bg-primary hover:bg-primary-active text-white h-12 px-6 rounded-full font-sans text-[14px] font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-sm active:scale-95"
          >
            <Plus className="w-4.5 h-4.5" />
            Create Wallet
          </button>
        </div>
      </div>

      {wallets.length === 0 ? (
        /* Wallets Empty State */
        <div className="border-2 border-dashed border-outline-variant rounded-[24px] py-16 px-6 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4">
            <WalletIcon className="w-8 h-8 text-on-surface-variant" />
          </div>
          <h3 className="font-sans text-[18px] font-semibold text-on-surface">
            No wallets yet
          </h3>
          <p className="text-[14px] text-on-surface-variant max-w-[320px] mt-1 mb-6">
            Create your first wallet to start tracking assets and adding
            transactions.
          </p>
          <button
            onClick={onOpenWalletModal}
            className="bg-primary hover:bg-primary-active text-white h-11 px-6 rounded-full font-sans text-[14px] font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Get Started
          </button>
        </div>
      ) : (
        /* Wallets Grid */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {wallets.map((wallet) => (
            <div
              key={wallet.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-[24px] relative overflow-hidden transition-all hover:scale-[1.01] hover:border-primary duration-300 cursor-pointer"
              onClick={() => {
                router.push(`${AppRoutes.TRANSACTIONS}?wallet=${wallet.id}`);
              }}
            >
              <div
                className="h-1.5 w-full absolute top-0 left-0"
                style={{ backgroundColor: wallet.color }}
              ></div>
              <div className="p-6 flex flex-col h-full justify-between">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="font-bold text-[18px] text-on-surface">
                      {wallet.name}
                    </h3>
                    <p className="text-[12px] text-on-surface-variant font-medium capitalize mt-0.5">
                      {wallet.type}
                    </p>
                  </div>
                  <span className="bg-surface-container px-3 py-1 rounded-full text-[12px] font-bold text-on-surface-variant">
                    {wallet.currency}
                  </span>
                </div>
                <div>
                  <span className="text-on-surface-variant/70 text-[12px] font-medium block mb-1">
                    Available Balance
                  </span>
                  <span className="font-mono text-[26px] font-semibold text-on-surface">
                    {formatCurrency(wallet.balance, wallet.currency)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
