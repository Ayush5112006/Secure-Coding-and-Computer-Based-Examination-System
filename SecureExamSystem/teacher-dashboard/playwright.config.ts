import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  timeout: 30000,
  expect: { timeout: 3500 },
  use: {
    channel: "chrome",
    baseURL: "http://127.0.0.1:5187",
    viewport: { width: 1440, height: 960 },
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 5187 --strictPort",
    url: "http://127.0.0.1:5187",
    reuseExistingServer: true,
  },
});
