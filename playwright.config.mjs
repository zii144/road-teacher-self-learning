import { defineConfig } from '@playwright/test';

const recordVideo = process.env.RECORD_VIDEO === '1';

function withVideo(size) {
  return recordVideo ? { video: { mode: 'on', size } } : {};
}

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [['list']],
  timeout: recordVideo ? 90_000 : 30_000,
  use: {
    baseURL: 'http://127.0.0.1:8765',
    trace: 'on-first-retry',
    locale: 'zh-TW',
    reducedMotion: 'no-preference',
    video: recordVideo ? { mode: 'on' } : 'off',
    launchOptions: recordVideo ? { slowMo: 220 } : undefined,
  },
  webServer: {
    command: 'python3 -m http.server 8765',
    url: 'http://127.0.0.1:8765',
    reuseExistingServer: true,
    timeout: 10_000,
  },
  projects: [
    {
      name: 'mobile',
      use: {
        browserName: 'chromium',
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
        ...withVideo({ width: 390, height: 844 }),
      },
    },
    {
      name: 'tablet',
      use: {
        browserName: 'chromium',
        viewport: { width: 768, height: 1024 },
        isMobile: true,
        hasTouch: true,
        userAgent:
          'Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
        ...withVideo({ width: 768, height: 1024 }),
      },
    },
    {
      name: 'tablet-landscape',
      use: {
        browserName: 'chromium',
        // Typical iPad landscape — previously lost the tab bar at 900px.
        viewport: { width: 1024, height: 768 },
        isMobile: true,
        hasTouch: true,
        userAgent:
          'Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
      },
    },
    {
      name: 'desktop',
      use: {
        browserName: 'chromium',
        viewport: { width: 1280, height: 800 },
        isMobile: false,
        hasTouch: false,
        ...withVideo({ width: 1280, height: 800 }),
      },
    },
  ],
});
