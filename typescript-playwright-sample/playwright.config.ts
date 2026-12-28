import { PlaywrightTestConfig } from '@playwright/test';
const config: PlaywrightTestConfig = {
    // JUnit output is required to show results in Azure Pipelines' test view
    reporter: [['list'], ['junit', { outputFile: 'test-results/junit.xml' }]],
    retries: 3,
    use: {
        // Optionally run Chromium tests in an installed browser ("chrome" or "msedge") instead of
        // Playwright's downloaded Chromium. Only set this when running with --browser=chromium.
        channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL || undefined,
    },
};
export default config;