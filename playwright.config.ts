import { defineConfig, devices } from "@playwright/test";

/**
 * E2E tests against the production build: `npm run build && npm run test:e2e`.
 * E2E_PORT picks the port (default 3123, where a running server is reused). The server Playwright starts itself runs
 * WITHOUT Frappe (local content), so form tests never create real inquiries, and with a high form limit per IP.
 */
const port = process.env.E2E_PORT ?? "3123";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  fullyParallel: true,
  // WebGL (hero shader, 3D planer) renders in software in headless browsers: more workers time out
  workers: 2,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${port}`,
    locale: "de-DE",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /site\.spec/ },
  ],
  webServer: {
    command: `npm run start -- -p ${port}`,
    url: `http://localhost:${port}`,
    env: { FRAPPE_URL: "", FORM_LIMIT_PRO_STUNDE: "1000" },
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
