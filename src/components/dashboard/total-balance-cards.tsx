import { formatCurrency } from "@/lib/utils";
import { Currency, Wallet } from "@/types";

interface TotalBalanceCardsProps {
  wallets: Wallet[];
}

export function TotalBalanceCards({ wallets }: TotalBalanceCardsProps) {
  if (wallets.length === 0) return null;

  const currencyTotals = wallets.reduce<Record<string, number>>(
    (totals, wallet) => {
      const currency = wallet.currency || Currency.EUR;
      const balance = Number(wallet.balance) || 0;
      totals[currency] = (totals[currency] || 0) + balance;
      return totals;
    },
    {},
  );

  const activeBalances = Object.entries(currencyTotals).filter(
    ([, total]) => total !== 0,
  );

  return (
    <section className="space-y-4">
      <h2 className="text-[12px] font-bold text-on-surface-variant/70 uppercase tracking-widest">
        Total Combined Balance
      </h2>
      <div className="flex flex-col md:flex-row flex-wrap gap-6">
        {activeBalances.map(([currency, total]) => (
          <div
            key={currency}
            className="flex-1 min-w-[240px] bg-surface-container-lowest border border-outline-variant rounded-[24px] p-8 flex flex-col justify-between group hover:border-primary transition-all duration-300"
          >
            <span className="text-[12px] font-bold text-on-surface-variant/70 mb-2">
              {currency}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-[44px] font-normal leading-tight tracking-tight text-on-surface select-all">
                {formatCurrency(total, currency)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
