import React, { useEffect, useState } from "react";
import { z } from "zod";

import { useAuth } from "@/hooks";
import { addTransaction } from "@/lib/db";
import { TransactionCategory, TransactionType, Wallet } from "@/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { TabToggle } from "@/components/ui/tab-toggle";

const TX_CATEGORY_OPTIONS = Object.values(TransactionCategory);

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  wallets: Wallet[];
}

const transactionSchema = z.object({
  type: z.enum(TransactionType),
  walletId: z.string().min(1, "Target wallet is required"),
  amount: z
    .string()
    .min(1, "Amount is required")
    .refine(
      (val) => {
        const num = Number(val);
        return !isNaN(num) && num > 0;
      },
      {
        message: "Amount must be a number greater than 0",
      },
    ),
  category: z.enum(TransactionCategory),
  date: z.string().min(1, "Date is required"),
  description: z.string().optional(),
});

const INITIAL_FORM_STATE = {
  type: TransactionType.EXPENSE,
  walletId: "",
  amount: "",
  category: TX_CATEGORY_OPTIONS[0],
  date: new Date().toISOString().split("T")[0],
  description: "",
};

export function AddTransactionModal({
  isOpen,
  onClose,
  onSuccess,
  wallets,
}: AddTransactionModalProps) {
  const { user } = useAuth();

  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<{
    walletId?: string;
    amount?: string;
    date?: string;
    category?: string;
    general?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set default wallet ID when modal opens or wallets list changes
  useEffect(() => {
    if (wallets.length > 0 && !formData.walletId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData((prev) => ({ ...prev, walletId: wallets[0].id }));
    }
  }, [wallets, formData.walletId]);

  const handleChange = (
    field: keyof typeof INITIAL_FORM_STATE,
    value: string,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (errors.general) {
      setErrors((prev) => ({ ...prev, general: undefined }));
    }
  };

  const handleAddTransaction = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setErrors({});

    if (!user) {
      setErrors({ general: "You must be logged in to add a transaction." });
      return;
    }

    const validation = transactionSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: typeof errors = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path[0] as keyof typeof errors;
        if (path) {
          fieldErrors[path] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    const parsedData = validation.data;

    const selectedWallet = wallets.find((w) => w.id === parsedData.walletId);
    if (!selectedWallet) {
      setErrors({ general: "Selected wallet not found." });
      setIsSubmitting(false);
      return;
    }

    try {
      const amountNum = Number(parsedData.amount);
      await addTransaction(user.uid, {
        category: parsedData.category,
        note:
          parsedData.description?.trim() ||
          `${parsedData.category} transaction`,
        amount: amountNum,
        currency: selectedWallet.currency,
        date: new Date(parsedData.date + "T00:00:00").getTime(),
        walletId: parsedData.walletId,
        type: parsedData.type,
      });

      // Reset form (we preserve the walletId to the currently selected one for better UX)
      setFormData({ ...INITIAL_FORM_STATE, walletId: parsedData.walletId });
      onSuccess("Transaction added successfully!");
      onClose();
    } catch (error) {
      console.error("Failed to add transaction:", error);
      const message =
        error instanceof Error
          ? error.message
          : "Failed to add transaction. Please try again.";
      setErrors({ general: message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Transaction">
      <form onSubmit={handleAddTransaction} className="space-y-5">
        {errors.general && (
          <div className="p-3.5 rounded-[12px] bg-semantic-down/10 border border-semantic-down/20 text-semantic-down text-body-sm font-medium">
            {errors.general}
          </div>
        )}

        <TabToggle
          options={[
            { value: TransactionType.EXPENSE, label: "Expense" },
            { value: TransactionType.INCOME, label: "Income" },
          ]}
          value={formData.type}
          onChange={(value) => handleChange("type", value)}
          disabled={isSubmitting}
        />

        <Select
          label="Target Wallet"
          value={formData.walletId}
          onChange={(e) => handleChange("walletId", e.target.value)}
          options={wallets.map((w) => ({
            value: w.id,
            label: `${w.name} (${w.currency})`,
          }))}
          disabled={isSubmitting}
          error={errors.walletId}
          required
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Category"
            value={formData.category}
            onChange={(e) => handleChange("category", e.target.value)}
            options={TX_CATEGORY_OPTIONS}
            disabled={isSubmitting}
            error={errors.category}
          />

          <Input
            label="Date"
            type="date"
            value={formData.date}
            onChange={(e) => handleChange("date", e.target.value)}
            error={errors.date}
            required
            disabled={isSubmitting}
          />
        </div>

        <Input
          label="Amount"
          type="number"
          step="0.01"
          value={formData.amount}
          onChange={(e) => handleChange("amount", e.target.value)}
          placeholder="0.00"
          className="font-mono"
          error={errors.amount}
          required
          disabled={isSubmitting}
        />

        <Input
          label="Description (Optional)"
          type="text"
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          placeholder="e.g. Weekly Groceries"
          disabled={isSubmitting}
        />

        <div className="flex gap-4 pt-4 border-t border-outline-variant mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            fullWidth
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            fullWidth
          >
            Save Transaction
          </Button>
        </div>
      </form>
    </Modal>
  );
}
