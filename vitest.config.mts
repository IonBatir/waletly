import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Fixed so that date tests mean the same thing on every machine
process.env.TZ = "Europe/Zurich";

// The "firestore" project needs the emulators: npm run test:firestore
const alias = { "@": path.resolve(import.meta.dirname, "src") };

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [react()],
        resolve: { alias },
        test: {
          name: "unit",
          environment: "jsdom",
          include: ["tests/unit/**/*.test.{ts,tsx}"],
          setupFiles: ["tests/unit/setup.ts"],
        },
      },
      {
        resolve: { alias },
        test: {
          name: "firestore",
          environment: "node",
          include: ["tests/firestore/**/*.test.ts"],
          fileParallelism: false,
          env: {
            NEXT_PUBLIC_FIREBASE_API_KEY: "demo",
            NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-waletly",
            NEXT_PUBLIC_USE_EMULATORS: "true",
          },
        },
      },
    ],
  },
});
