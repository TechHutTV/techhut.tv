import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:34949'

export default defineConfig({
  testDir: './tests/browser',
  use: { baseURL, browserName: 'chromium', contextOptions: { reducedMotion: 'reduce' } },
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1 --port 34949',
    url: baseURL,
    reuseExistingServer: false,
  },
})
