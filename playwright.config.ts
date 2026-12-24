import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/** Runs against the production build: `npm run build` first. */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}`, locale: "nl-BE" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: `npm start -- --port ${PORT}`,
    port: PORT,
    reuseExistingServer: false,
  },
});
