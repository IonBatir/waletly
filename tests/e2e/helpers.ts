import { expect, Page } from "@playwright/test";

export async function register(page: Page, name = "Ana Example") {
  const email = `${crypto.randomUUID()}@example.com`;
  await page.goto("/register");
  await page.getByLabel("Full Name").fill(name);
  await page.getByLabel("Email Address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("correct-horse");
  await page.getByRole("button", { name: "Create Account" }).click();
  await expect(page.getByText("Dashboard Overview")).toBeVisible();
  return email;
}
