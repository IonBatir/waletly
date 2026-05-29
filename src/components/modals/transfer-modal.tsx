import React, { useMemo, useState } from "react";
import { z } from "zod";

import { useAuth } from "@/hooks";
import { transferFunds } from "@/lib/db";
import { Wallet } from "@/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  wallets: Wallet[];
}

const transferSchema = z.object({
  sourceWalletId: z.string().min(1, "Source wallet is required"),
  destinationWalletId: z.string().min(1, "Destination wallet is required"),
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
  date: z.string().min(1, "Date is required"),
  note: z.string().optional(),
});

const INITIAL_FORM_STATE = {
  sourceWalletId: "",
  destinationWalletId: "",
  amount: "",
  date: new Date().toISOString().split("T")[0],
  note: "",
};

export function TransferModal({
  isOpen,
  onClose,
  onSuccess,
  wallets,
}: TransferModalProps) {
  const { user } = useAuth();

  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<{
    sourceWalletId?: string;
    destinationWalletId?: string;
    amount?: string;
    date?: string;
    general?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaultSource = wallets[0];
  const sourceWalletId = formData.sourceWalletId || defaultSource?.id || "";

  const sourceWallet = useMemo(() => {
    return wallets.find((w) => w.id === sourceWalletId) || defaultSource;
  }, [wallets, sourceWalletId, defaultSource]);

  const destinationWallets = useMemo(() => {
    if (!sourceWallet) return [];
    return wallets.filter(
      (w) => w.id !== sourceWallet.id && w.currency === sourceWallet.currency,
    );
  }, [wallets, sourceWallet]);

  const destinationWalletId =
    formData.destinationWalletId || destinationWallets[0]?.id || "";

  const handleSourceWalletChange = (id: string) => {
    const nextSource = wallets.find((w) => w.id === id);
    const nextDestinations = wallets.filter(
      (w) => w.id !== id && w.currency === nextSource?.currency,
    );
    setFormData((prev) => ({
      ...prev,
      sourceWalletId: id,
      destinationWalletId: nextDestinations[0]?.id || "",
    }));
    setErrors((prev) => ({
      ...prev,
      sourceWalletId: undefined,
      destinationWalletId: undefined,
      general: undefined,
    }));
  };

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

  const handleClose = () => {
    setFormData({
      sourceWalletId: "",
      destinationWalletId: "",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      note: "",
    });
    setErrors({});
    onClose();
  };

  const handleTransfer = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setErrors({});

    if (!user) {
      setErrors({ general: "You must be logged in to transfer funds." });
      return;
    }

    const validation = transferSchema.safeParse({
      ...formData,
      sourceWalletId,
      destinationWalletId,
    });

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

    const parsedData = validation.data;
    const source = wallets.find((w) => w.id === parsedData.sourceWalletId);
    const dest = wallets.find((w) => w.id === parsedData.destinationWalletId);

    if (!source) {
      setErrors({ general: "Source wallet not found." });
      return;
    }
    if (!dest) {
      setErrors({ general: "Destination wallet not found." });
      return;
    }
    if (source.currency !== dest.currency) {
      setErrors({ general: "Wallets must have the same currency." });
      return;
    }

    const amountNum = Number(parsedData.amount);
    if (source.balance < amountNum) {
      setErrors({
        amount: `Insufficient funds. Available: ${source.balance.toFixed(2)} ${source.currency}`,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await transferFunds(
        user.uid,
        parsedData.sourceWalletId,
        parsedData.destinationWalletId,
        amountNum,
        parsedData.note?.trim(),
        new Date(parsedData.date + "T00:00:00").getTime(),
      );

      onSuccess("Transfer completed successfully!");
      handleClose();
    } catch (error) {
      console.error("Failed to complete transfer:", error);
      const message =
        error instanceof Error
          ? error.message
          : "Failed to complete transfer. Please try again.";
      setErrors({ general: message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Transfer Funds">
      <form onSubmit={handleTransfer} className="space-y-5">
        {errors.general && (
          <div className="p-3.5 rounded-[12px] bg-semantic-down/10 border border-semantic-down/20 text-semantic-down text-body-sm font-medium">
            {errors.general}
          </div>
        )}

        <Select
          label="Source Wallet"
          value={sourceWalletId}
          onChange={(e) => handleSourceWalletChange(e.target.value)}
          options={wallets.map((w) => ({
            value: w.id,
            label: `${w.name} (${w.balance.toFixed(2)} ${w.currency})`,
          }))}
          disabled={isSubmitting}
          error={errors.sourceWalletId}
          required
        />

        {destinationWallets.length === 0 ? (
          <div className="p-3.5 rounded-[12px] bg-surface-container border border-outline-variant text-on-surface-variant text-[13px] font-medium animate-fade-in">
            No other wallets found with currency:{" "}
            <strong className="text-on-surface">
              {sourceWallet?.currency}
            </strong>
            .
          </div>
        ) : (
          <Select
            label="Destination Wallet"
            value={destinationWalletId}
            onChange={(e) =>
              handleChange("destinationWalletId", e.target.value)
            }
            options={destinationWallets.map((w) => ({
              value: w.id,
              label: `${w.name} (${w.balance.toFixed(2)} ${w.currency})`,
            }))}
            disabled={isSubmitting}
            error={errors.destinationWalletId}
            required
          />
        )}

        <div className="grid grid-cols-2 gap-4">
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
            disabled={isSubmitting || destinationWallets.length === 0}
          />

          <Input
            label="Date"
            type="date"
            value={formData.date}
            onChange={(e) => handleChange("date", e.target.value)}
            error={errors.date}
            required
            disabled={isSubmitting || destinationWallets.length === 0}
          />
        </div>

        <Input
          label="Note (Optional)"
          type="text"
          value={formData.note}
          onChange={(e) => handleChange("note", e.target.value)}
          placeholder={`e.g. Transfer to ${sourceWallet?.type === "Savings" ? "checking" : "savings"}`}
          disabled={isSubmitting || destinationWallets.length === 0}
        />

        <div className="flex gap-4 pt-4 border-t border-outline-variant mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            fullWidth
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            disabled={destinationWallets.length === 0}
            fullWidth
          >
            Transfer Funds
          </Button>
        </div>
      </form>
    </Modal>
  );
}
