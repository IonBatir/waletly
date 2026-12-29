import React, { useState } from "react";
import { z } from "zod";

import { useAuth } from "@/hooks";
import { addWallet } from "@/lib/db";
import { generateRandomColor } from "@/lib/utils";
import { Currency, WalletType } from "@/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";

const WALLET_TYPE_OPTIONS = Object.values(WalletType);
const CURRENCY_OPTIONS = Object.values(Currency);
const WALLET_COLOR_OPTIONS = Array(5)
  .fill(null)
  .map(() => generateRandomColor());

interface CreateWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

const walletSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Wallet name is required")
    .max(50, "Wallet name cannot exceed 50 characters"),
  type: z.enum(WalletType),
  currency: z.enum(Currency),
  balance: z
    .string()
    .min(1, "Starting balance is required")
    // Empty wallets start at 0 and credit cards can start below it
    .refine((val) => Number.isFinite(Number(val)), {
      message: "Starting balance must be a number",
    }),
  color: z.string(),
});

const INITIAL_FORM_STATE = {
  name: "",
  type: WALLET_TYPE_OPTIONS[0],
  currency: CURRENCY_OPTIONS[0],
  balance: "",
  color: WALLET_COLOR_OPTIONS[0],
};

export function CreateWalletModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateWalletModalProps) {
  const { user } = useAuth();

  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<{
    name?: string;
    balance?: string;
    general?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleCreateWallet = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setErrors({});

    if (!user) {
      setErrors({ general: "You must be logged in to create a wallet." });
      return;
    }

    const validation = walletSchema.safeParse(formData);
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

    try {
      await addWallet(user.uid, {
        name: parsedData.name,
        type: parsedData.type,
        currency: parsedData.currency,
        balance: Number(parsedData.balance),
        color: parsedData.color,
      });

      setFormData(INITIAL_FORM_STATE);
      onSuccess(`Wallet "${parsedData.name}" created successfully!`);
      onClose();
    } catch (error) {
      console.error("Failed to create wallet:", error);
      const message =
        error instanceof Error
          ? error.message
          : "Failed to create wallet. Please try again.";
      setErrors({ general: message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Wallet">
      <form onSubmit={handleCreateWallet} className="space-y-5">
        {errors.general && (
          <div className="p-3.5 rounded-[12px] bg-semantic-down/10 border border-semantic-down/20 text-semantic-down text-body-sm font-medium">
            {errors.general}
          </div>
        )}

        <Input
          label="Wallet Name"
          type="text"
          value={formData.name}
          onChange={(e) => handleChange("name", e.target.value)}
          placeholder="e.g. Daily Expenses"
          error={errors.name}
          required
          disabled={isSubmitting}
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Wallet Type"
            value={formData.type}
            onChange={(e) => handleChange("type", e.target.value)}
            options={WALLET_TYPE_OPTIONS}
            disabled={isSubmitting}
          />

          <Select
            label="Currency"
            value={formData.currency}
            onChange={(e) => handleChange("currency", e.target.value)}
            options={CURRENCY_OPTIONS}
            disabled={isSubmitting}
          />
        </div>

        <Input
          label="Starting Balance"
          type="number"
          step="0.01"
          value={formData.balance}
          onChange={(e) => handleChange("balance", e.target.value)}
          placeholder="0.00"
          className="font-mono"
          error={errors.balance}
          required
          disabled={isSubmitting}
        />

        <div>
          <span className="block text-[12px] font-semibold text-on-surface-variant mb-2">
            Top Stripe Color
          </span>
          <div className="flex gap-4 mt-2.5">
            {WALLET_COLOR_OPTIONS.map((colorHex, index) => (
              <button
                key={colorHex}
                type="button"
                aria-label={`Color ${index + 1}`}
                aria-pressed={formData.color === colorHex}
                onClick={() => handleChange("color", colorHex)}
                disabled={isSubmitting}
                className={`w-8 h-8 rounded-full cursor-pointer transition-all ${
                  formData.color === colorHex
                    ? "ring-2 ring-offset-2 ring-primary scale-110"
                    : "hover:scale-105"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                style={{ backgroundColor: colorHex }}
              ></button>
            ))}
          </div>
        </div>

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
            Save Wallet
          </Button>
        </div>
      </form>
    </Modal>
  );
}
