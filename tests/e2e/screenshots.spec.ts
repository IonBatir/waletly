import { APIRequestContext, expect, test } from "@playwright/test";

import { register } from "./helpers";

// Writes the README images from invented data: npm run screenshots

const PROJECT = "demo-waletly";
const DAY = 24 * 60 * 60 * 1000;
const at = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * DAY).setHours(0, 0, 0, 0);

const WALLETS = {
  everyday: ["Everyday", "Bank", "CHF", 4820.35, "#2563eb"],
  savings: ["Rainy day", "Savings", "CHF", 12400, "#f59e0b"],
  euros: ["Travel", "Bank", "EUR", 1360.8, "#10b981"],
} as const;

const TRANSACTIONS = [
  ["expense", "Groceries", 64.2, "CHF", "everyday", "Weekly shop", 0],
  ["expense", "Food & Drink", 9.5, "CHF", "everyday", "Coffee and cake", 0],
  ["expense", "Transportation", 42, "CHF", "everyday", "Train to Zürich", 1],
  ["expense", "Travel & Lodging", 218, "EUR", "euros", "Hotel in Vienna", 2],
  ["income", "Salary & Income", 5200, "CHF", "everyday", "Salary", 4],
  ["expense", "Housing & Utilities", 1450, "CHF", "everyday", "Rent", 5],
  ["expense", "Groceries", 112.4, "CHF", "everyday", "Dinner with friends", 7],
  ["expense", "Health & Wellness", 79, "CHF", "everyday", "Gym", 9],
  ["expense", "Entertainment & Leisure", 34, "CHF", "everyday", "Cinema", 11],
  ["expense", "Shopping", 129.9, "CHF", "everyday", "Winter boots", 13],
] as const;

async function seed(request: APIRequestContext, email: string) {
  // The emulators accept "Bearer owner" as an administrator
  const headers = { Authorization: "Bearer owner" };
  const accounts = await request.post(
    `http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:lookup`,
    { headers, data: { email: [email] } },
  );
  const uid = (await accounts.json()).users[0].localId;

  const save = async (path: string, data: Record<string, string | number>) => {
    const fields = Object.fromEntries(
      Object.entries(data).map(([key, value]) => [
        key,
        typeof value === "number"
          ? { doubleValue: value }
          : { stringValue: value },
      ]),
    );
    const response = await request.patch(
      `http://127.0.0.1:8080/v1/projects/${PROJECT}/databases/(default)/documents/users/${uid}/${path}`,
      { headers, data: { fields } },
    );
    expect(response.ok()).toBe(true);
  };

  for (const [id, wallet] of Object.entries(WALLETS)) {
    const [name, type, currency, balance, color] = wallet;
    await save(`wallets/${id}`, { name, type, currency, balance, color });
  }
  for (const [index, transaction] of TRANSACTIONS.entries()) {
    const [type, category, amount, currency, walletId, note, daysAgo] =
      transaction;
    await save(`transactions/t${index}`, {
      type,
      category,
      amount,
      currency,
      walletId,
      note,
      date: at(daysAgo),
    });
  }
}

test("README screenshots", async ({ page, request }) => {
  const email = await register(page);
  await seed(request, email);

  const shoot = (name: string) =>
    page.screenshot({ path: `docs/screenshots/${name}.png` });

  // Show the example address instead of the generated one
  const hideEmail = () =>
    page.getByText(email).evaluate((el) => (el.textContent = "ana@example.com"));

  // Tall enough to include the spending breakdown
  await page.setViewportSize({ width: 1280, height: 1130 });
  await page.goto("/");
  await expect(page.getByText("Monthly Spending")).toBeVisible();
  await expect(page.getByText("Weekly shop")).toBeAttached();
  await hideEmail();
  await shoot("dashboard");

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/transactions");
  await expect(page.getByText("Weekly shop")).toBeVisible();
  await hideEmail();
  await shoot("transactions");

  await page.getByRole("button", { name: "Transfer" }).click();
  await page
    .getByLabel("Source Wallet")
    .selectOption({ label: "Everyday (4820.35 CHF)" });
  await page.getByLabel("Amount").fill("250");
  await shoot("transfer");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByText("Weekly shop")).toBeAttached();
  await shoot("mobile");
});
