import { expect, Page, test } from "@playwright/test";

import { register } from "./helpers";

async function createWallet(page: Page, name: string, balance: string) {
  await page.goto("/wallets");
  await page
    .getByRole("button", { name: /^(Get Started|Add New Account)$/ })
    .click();
  const dialog = page.getByRole("dialog", { name: "Create Wallet" });
  await dialog.getByLabel("Wallet Name").fill(name);
  await dialog.getByLabel("Currency").selectOption("CHF");
  await dialog.getByLabel("Starting Balance").fill(balance);
  await dialog.getByRole("button", { name: "Save Wallet" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(name, { exact: true })).toBeVisible();
}

test("a new user can record an expense and move money", async ({ page }) => {
  await register(page);
  await createWallet(page, "Everyday", "1000");
  await createWallet(page, "Holiday fund", "0");

  await page.goto("/transactions");
  await page.getByRole("button", { name: "Add Transaction" }).first().click();
  const add = page.getByRole("dialog", { name: "Add Transaction" });
  await add.getByLabel("Target Wallet").selectOption({ label: "Everyday (CHF)" });
  await add.getByLabel("Amount").fill("250");
  await add.getByLabel("Description (Optional)").fill("Train pass");
  await add.getByRole("button", { name: "Save Transaction" }).click();
  await expect(add).toBeHidden();
  await expect(page.getByText("Train pass")).toBeVisible();

  await page.getByRole("button", { name: "Transfer" }).first().click();
  const transfer = page.getByRole("dialog", { name: "Transfer Funds" });
  await transfer
    .getByLabel("Source Wallet")
    .selectOption({ label: "Everyday (750.00 CHF)" });
  await transfer.getByLabel("Amount").fill("100");
  await transfer.getByRole("button", { name: "Transfer Funds" }).click();
  await expect(transfer).toBeHidden();

  await page.goto("/wallets");
  await expect(page.getByText(/650\sCHF/)).toBeVisible();
  await expect(page.getByText(/100\sCHF/)).toBeVisible();
});

test("a spending category opens its transactions", async ({ page }) => {
  await register(page);
  await createWallet(page, "Everyday", "1000");

  for (const [category, note] of [
    ["Groceries", "Weekly shop"],
    ["Shopping", "Winter boots"],
  ]) {
    await page.goto("/transactions");
    await page.getByRole("button", { name: "Add Transaction" }).first().click();
    const dialog = page.getByRole("dialog", { name: "Add Transaction" });
    await dialog.getByLabel("Category").selectOption(category);
    await dialog.getByLabel("Amount").fill("50");
    await dialog.getByLabel("Description (Optional)").fill(note);
    await dialog.getByRole("button", { name: "Save Transaction" }).click();
    await expect(dialog).toBeHidden();
  }

  await page.goto("/");
  await page.getByRole("link", { name: /Groceries/ }).click();
  await expect(page).toHaveURL(/category=Groceries&month=\d{4}-\d{2}$/);
  await expect(page.getByText("Weekly shop")).toBeVisible();
  await expect(page.getByText("Winter boots")).toBeHidden();

  await page.getByRole("button", { name: "Clear category filter" }).click();
  await expect(page.getByText("Winter boots")).toBeVisible();
});

test("signed-out visitors are sent to the login page", async ({ page }) => {
  await page.goto("/transactions");
  await expect(page).toHaveURL(/\/login$/);
});

test("each address serves its own page", async ({ request }) => {
  const login = await (await request.get("/login")).text();
  const home = await (await request.get("/")).text();
  expect(login).not.toBe(home);
});

test("a user can ask for a password reset", async ({ page }) => {
  const email = await register(page);
  await page.getByRole("button", { name: "Sign Out" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Forgot password?" }).click();
  await expect(page.getByRole("status")).toContainText("is on its way");
});
