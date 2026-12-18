import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: [['list'], ['html', { open: 'never' }]],
  projects: [
    // 1. Consumer tests write the contract file.
    { name: 'consumer', testDir: './tests/consumer' },
    // 2. Provider verification reads it, so it runs after the consumer tests.
    { name: 'provider', testDir: './tests/provider', dependencies: ['consumer'] },
    // Bonus: schema validation against the running API.
    { name: 'schema', testDir: './tests/schema', use: { baseURL: 'http://localhost:3001' } },
  ],
  webServer: {
    command: 'npx tsx provider/server.ts',
    url: 'http://localhost:3001/products',
    reuseExistingServer: !process.env.CI,
  },
});
