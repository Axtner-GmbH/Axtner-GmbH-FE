import { defineConfig, devices } from "@playwright/test";

/** E2E tests against the production build: `npm run build && npm run test:e2e`. */
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  fullyParallel: true,
  // WebGL (hero shader, 3D planer) renders in software in headless browsers: more workers time out
  workers: 2,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3123",
    locale: "de-DE",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /site\.spec/ },
  ],
  webServer: {
    command: "npm run start -- -p 3123",
    url: "http://localhost:3123",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
