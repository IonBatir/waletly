import { TransactionCategory, TransactionType } from "@/types";
import Icon from "@/components/ui/Icon";
import {
  getCategoryIcon,
  getCategoryColorClass,
  formatCurrency,
} from "@/lib/utils";

interface CategoryBarProps {
  category: string;
  amount: number;
  percentage: number;
  currency: string;
}

function getCategoryBarColor(category: string): string {
  switch (category) {
    case TransactionCategory.GROCERIES:
      return "bg-sky-500";
    case TransactionCategory.FOOD_DRINK:
      return "bg-orange-500";
    case TransactionCategory.SHOPPING:
      return "bg-primary";
    case TransactionCategory.TRANSPORTATION:
      return "bg-purple-500";
    case TransactionCategory.HOUSING_UTILITIES:
      return "bg-teal-500";
    case TransactionCategory.ENTERTAINMENT_LEISURE:
      return "bg-pink-500";
    case TransactionCategory.HEALTH_WELLNESS:
      return "bg-red-500";
    case TransactionCategory.TRAVEL_LODGING:
      return "bg-indigo-500";
    case TransactionCategory.OTHERS:
      return "bg-amber-500";
    case TransactionCategory.TRANSFER:
      return "bg-blue-500";
    default:
      return "bg-outline";
  }
}

export function CategoryBar({
  category,
  amount,
  percentage,
  currency,
}: CategoryBarProps) {
  const colorClasses = getCategoryColorClass(category, TransactionType.EXPENSE);
  const barFillClass = getCategoryBarColor(category);

  return (
    <div className="flex gap-4 items-center group/item py-1">
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${colorClasses} transition-transform duration-300 group-hover/item:scale-105`}
      >
        <Icon icon={getCategoryIcon(category)} className="w-5 h-5" />
      </div>

      <div className="flex-grow space-y-1">
        <div className="flex justify-between items-baseline text-[14px]">
          <span className="font-semibold text-on-surface group-hover/item:text-primary transition-colors duration-200">
            {category}
          </span>
          <span className="font-mono text-on-surface-variant/80 text-[13px]">
            {formatCurrency(amount, currency)}{" "}
            <span className="text-[12px] font-normal text-outline">
              ({percentage}%)
            </span>
          </span>
        </div>
        <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${barFillClass}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}
