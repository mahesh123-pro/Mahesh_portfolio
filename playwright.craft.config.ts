import { readFileSync, existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: [
    "craft.spec.ts",
    "connections.spec.ts",
    "discovery-tools.spec.ts",
    "preloader.spec.ts",
    "transitions.spec.ts",
    "comparison-feed.spec.ts",
    "portfolio-utilities.spec.ts",
    "saved-reading.spec.ts",
    "project-pages.spec.ts",
    "footer.spec.ts",
  ],
  workers: 1,
  timeout: 90000,
  use: {
    extraHTTPHeaders:
      process.env.CRAFT_TEST_URL?.endsWith(".vercel.app") &&
      existsSync(".local/craft-protection.json")
        ? {
            "x-vercel-protection-bypass": Object.keys(
              JSON.parse(readFileSync(".local/craft-protection.json", "utf8")),
            )[0],
          }
        : undefined,
    baseURL: process.env.CRAFT_TEST_URL || "http://localhost:3400",
    channel: "msedge",
    headless: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  reporter: [["list"], ["html", { open: "never" }]],
});
