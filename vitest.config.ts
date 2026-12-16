import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    include: ['packages/**/*.test.ts', 'cli/**/*.test.ts', 'scripts/**/*.test.mjs'],
    environment: 'node',
    // The suite runs every package file in parallel, so a test that resolves
    // modules dynamically can exceed the default budget on a loaded machine
    // without being slow on its own.
    testTimeout: 15000,
    hookTimeout: 15000,
  },
  resolve: {
    alias: {
      '@moon/orm': path.resolve(__dirname, 'packages/moon-orm/src/index.ts'),
      '@moon/base': path.resolve(__dirname, 'packages/moon-base/src/index.ts'),
      '@moon/mail': path.resolve(__dirname, 'packages/moon-mail/src/index.ts'),
      '@moon/product': path.resolve(__dirname, 'packages/moon-product/src/index.ts'),
      '@moon/account': path.resolve(__dirname, 'packages/moon-account/src/index.ts'),
      '@moon/stock': path.resolve(__dirname, 'packages/moon-stock/src/index.ts'),
      '@moon/crm': path.resolve(__dirname, 'packages/moon-crm/src/index.ts'),
      '@moon/geo': path.resolve(__dirname, 'packages/moon-geo/src/index.ts'),
      '@moon/server': path.resolve(__dirname, 'packages/moon-server/src/index.ts'),
      '@moon/protocol': path.resolve(__dirname, 'packages/moon-protocol/src/index.ts'),
      '@moon/compute': path.resolve(__dirname, 'packages/moon-compute/src/index.ts'),
      '@workspace/error': path.resolve(__dirname, 'packages/error/src/index.ts'),
      '@workspace/types': path.resolve(__dirname, 'packages/types/src/index.ts'),
    }
  }
})
