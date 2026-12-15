import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
const useProdServer = process.env.PLAYWRIGHT_WEB_SERVER !== "dev";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    // Локально — установленный Chrome: у Playwright Chromium на next dev ломается HMR.
    // В CI поднимается next start, там достаточно bundled Chromium.
    ...(process.env.CI ? {} : { channel: "chrome" as const }),
    baseURL,
    locale: "ru-RU",
    timezoneId: "Europe/Moscow",
    trace: "on-first-retry",
  },
  webServer: {
    command: useProdServer
      ? "npx next start --hostname 127.0.0.1 --port 3000"
      : "npm run dev -- --hostname 127.0.0.1 --port 3000",
    url: baseURL,
    reuseExistingServer: !useProdServer && !process.env.CI,
    timeout: 120_000,
  },
});
