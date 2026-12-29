import { defineConfig, devices } from "@playwright/test";

// Started through `npm run test:e2e`, which builds the site and serves it with
// the Firebase emulators.
export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:5000",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  projects: [
    { name: "e2e", testIgnore: "screenshots.spec.ts" },
    {
      name: "screenshots",
      testMatch: "screenshots.spec.ts",
      use: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 },
    },
  ],
});
