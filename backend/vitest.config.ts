import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    // Chave só para testes (o app exige no mínimo 32 bytes).
    env: { NODE_ENV: 'test', JWT_SECRET: 'chave-de-teste-com-mais-de-32-bytes-0123456789' },
    root: './',
    include: ['**/*.spec.ts'],
  },
});
