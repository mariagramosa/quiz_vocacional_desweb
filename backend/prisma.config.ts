import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Configuração do Prisma 7. A URL do banco vem da variável de ambiente DATABASE_URL
// (arquivo .env em desenvolvimento; painel do Render em produção).
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? '',
  },
});
