import { Plus, Wallet as WalletIcon } from "lucide-react";

import { Wallet } from "@/types";
import { WalletCard } from "./wallet-card";

interface WalletCardGridProps {
  wallets: Wallet[];
  onAddWallet: () => void;
}

export function WalletCardGrid({ wallets, onAddWallet }: WalletCardGridProps) {
  if (wallets.length === 0) {
    return (
      <div className="border-2 border-dashed border-outline-variant rounded-[24px] py-20 px-6 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4">
          <WalletIcon className="w-8 h-8 text-on-surface-variant" />
        </div>
        <h3 className="font-sans text-[18px] font-semibold text-on-surface">
          No wallets yet
        </h3>
        <p className="text-[14px] text-on-surface-variant max-w-[360px] mt-1 mb-6 leading-relaxed">
          Create your first wallet to start tracking your finances across
          multiple accounts and currencies.
        </p>
        <button
          onClick={onAddWallet}
          className="bg-primary hover:bg-primary-active text-white h-12 px-8 rounded-full font-sans text-[14px] font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-sm active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Get Started
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
      {wallets.map((wallet) => (
        <WalletCard key={wallet.id} wallet={wallet} />
      ))}

      <button
        onClick={onAddWallet}
        className="bg-transparent border-2 border-dashed border-outline-variant rounded-[24px] p-8 flex flex-col items-center justify-center group hover:border-primary hover:bg-surface-container-lowest transition-all cursor-pointer min-h-[280px]"
      >
        <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center mb-4 group-hover:bg-primary-container group-hover:text-white transition-colors">
          <Plus className="w-5 h-5" />
        </div>
        <span className="font-sans text-[14px] font-medium leading-[20px] text-on-surface-variant group-hover:text-primary transition-colors">
          Add New Account
        </span>
      </button>
    </div>
  );
}
