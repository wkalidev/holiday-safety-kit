import { defineConfig, devices } from "@playwright/test";

const port = 3211;
/** Set LIVE_URL to run the same tests against a deployed site, at 390px. */
const live = process.env.LIVE_URL;
const phone = devices["Pixel 7"];

export default defineConfig({
  testDir: "tests/e2e",
  // One worker keeps memory use low.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  // A dropped download on the way to a live site is not a bug in it.
  retries: live ? 2 : process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: live ?? `http://localhost:${port}`, trace: "retain-on-failure" },
  projects: live
    ? [{ name: "live", use: { ...phone, viewport: { width: 390, height: 844 } } }]
    : [
        { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
        { name: "mobile", use: { ...phone, viewport: { width: 360, height: 740 } } },
      ],
  webServer: live
    ? undefined
    : {
        command: `npm run start -- -p ${port}`,
        url: `http://localhost:${port}/en`,
        reuseExistingServer: !process.env.CI,
      },
});
