import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // AI modules run in plain Node: no DOM, no SFCs, network optional.
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // A live model call can take a minute per attempt.
    testTimeout: 180_000,
    hookTimeout: 60_000,
    // Live models occasionally refuse the format on the first try; one retry
    // keeps the suite trustworthy without hiding genuine prompt regressions.
    retry: 1,
    // Serial: the endpoint rejects bursts and the assertions are not parallel-safe.
    fileParallelism: false,
  },
})