import { Search, X } from "lucide-react";

import { TransactionType } from "@/types";
import { TabToggle } from "@/components/ui/tab-toggle";

type FilterType = TransactionType | "all";

interface TransactionFiltersProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filterType: FilterType;
  onFilterTypeChange: (type: FilterType) => void;
}

const TYPE_OPTIONS: { value: FilterType; label: string }[] = [
  { value: "all", label: "All" },
  { value: TransactionType.EXPENSE, label: "Expense" },
  { value: TransactionType.INCOME, label: "Income" },
];

export function TransactionFilters({
  searchQuery,
  onSearchChange,
  filterType,
  onFilterTypeChange,
}: TransactionFiltersProps) {
  return (
    <div className="p-6 border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white flex-shrink-0">
      <div
        style={{
          position: "relative",
          flex: "1 1 0%",
          maxWidth: "22rem",
          width: "100%",
        }}
      >
        <Search
          className="w-4 h-4 text-muted"
          style={{
            position: "absolute",
            left: "1rem",
            top: "50%",
            transform: "translateY(-50%)",
            pointerEvents: "none",
          }}
        />
        <input
          type="text"
          placeholder="Search description, category, or wallet..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full h-11 rounded-full border border-outline-variant bg-white focus:border-primary focus:ring-1 focus:ring-primary/20 text-[14px] transition-all placeholder:text-muted"
          style={{
            paddingLeft: "2.75rem",
            paddingRight: "2.5rem",
            color: "#0a0b0d",
          }}
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange("")}
            className="text-muted hover:text-on-surface cursor-pointer"
            style={{
              position: "absolute",
              right: "1rem",
              top: "50%",
              transform: "translateY(-50%)",
            }}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="self-start md:self-auto">
        <TabToggle
          options={TYPE_OPTIONS}
          value={filterType}
          onChange={onFilterTypeChange}
        />
      </div>
    </div>
  );
}
