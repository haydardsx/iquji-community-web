import { defineConfig } from "@playwright/test";

const origin = "http://127.0.0.1:4389";

export default defineConfig({
  testDir: "./qa",
  outputDir: ".cache/qa-results",
  snapshotPathTemplate: "{testDir}/snapshots/{arg}{ext}",
  workers: 2,
  forbidOnly: true,
  updateSnapshots: "none",
  use: {
    baseURL: origin,
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: "en-US",
    timezoneId: "UTC",
    colorScheme: "light",
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      scale: "css",
    },
  },
  webServer: {
    command: "node qa/serve.mjs",
    url: origin,
    reuseExistingServer: false,
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    {
      name: "firefox",
      use: { browserName: "firefox" },
      grepInvert: /@visual|@a11y/,
    },
    {
      name: "webkit",
      use: { browserName: "webkit" },
      grepInvert: /@visual|@a11y/,
    },
  ],
});
