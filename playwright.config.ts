import { defineConfig, devices } from "@playwright/test";
const executablePath = process.env.CHROME_PATH || undefined;
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 120000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: process.env.BASE_URL || "http://127.0.0.1:3100", trace: "retain-on-failure", launchOptions: executablePath ? { executablePath, args: ["--no-sandbox"] } : {} },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 5"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: process.env.BASE_URL ? undefined : {
    command: "npm run start",
    url: "http://127.0.0.1:3100/api/health",
    reuseExistingServer: true,
    timeout: 120000,
    env: { PORT: "3100" },
  },
});
