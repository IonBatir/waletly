import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TransferModal } from "@/components/modals/transfer-modal";
import { startOfDay, toDateInputValue } from "@/lib/dates";
import { transferFunds } from "@/lib/db";
import { Currency } from "@/types";
import { wallet } from "./fixtures";

vi.mock("@/lib/db", () => ({ transferFunds: vi.fn() }));
vi.mock("@/hooks", () => ({ useAuth: () => ({ user: { uid: "ana" } }) }));

const wallets = [
  wallet({ id: "bank", name: "Bank", balance: 100 }),
  wallet({ id: "savings", name: "Savings", balance: 500 }),
  wallet({ id: "euros", name: "Euros", currency: Currency.EUR }),
];

function setup(list = wallets) {
  const onClose = vi.fn();
  const onSuccess = vi.fn();
  render(
    <TransferModal
      isOpen
      onClose={onClose}
      onSuccess={onSuccess}
      wallets={list}
    />,
  );
  return { onClose, onSuccess, user: userEvent.setup() };
}

const submit = () => screen.getByRole("button", { name: "Transfer Funds" });

describe("TransferModal", () => {
  beforeEach(() => {
    vi.mocked(transferFunds).mockReset();
    vi.mocked(transferFunds).mockResolvedValue({ sourceTxId: "", destTxId: "" });
  });

  it("offers only destinations in the same currency", () => {
    setup();
    const options = within(
      screen.getByLabelText("Destination Wallet"),
    ).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["Savings (500.00 CHF)"]);
  });

  it("does not send more than the wallet holds", async () => {
    const { user, onSuccess } = setup();
    await user.type(screen.getByLabelText("Amount"), "100.01");
    await user.click(submit());

    expect(screen.getByLabelText("Amount")).toHaveAccessibleDescription(
      "Insufficient funds. Available: 100.00 CHF",
    );
    expect(transferFunds).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("sends the transfer, dated today, and closes", async () => {
    const { user, onClose, onSuccess } = setup();
    await user.type(screen.getByLabelText("Amount"), "40.5");
    await user.click(submit());

    expect(transferFunds).toHaveBeenCalledWith(
      "ana",
      "bank",
      "savings",
      40.5,
      "",
      startOfDay(toDateInputValue()),
    );
    expect(onSuccess).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it("stays open and shows the reason when the transfer fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(transferFunds).mockRejectedValue(new Error("You are offline"));
    const { user, onClose } = setup();
    await user.type(screen.getByLabelText("Amount"), "10");
    await user.click(submit());

    expect(await screen.findByText("You are offline")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("cannot be submitted when no other wallet shares the currency", () => {
    setup([wallets[2], wallets[0]]);
    expect(submit()).toBeDisabled();
  });

  it("closes with Escape", async () => {
    const { user, onClose } = setup();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });
});
