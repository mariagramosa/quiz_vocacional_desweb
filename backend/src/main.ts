import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

/** Configurações comuns à aplicação real e aos testes e2e. */
export function configurarApp(app: INestApplication) {
  // Todas as rotas ficam em /api (a Vercel repassa /api/* para esta API).
  app.setGlobalPrefix('api');

  // Cabeçalhos de segurança HTTP (OWASP).
  app.use(helmet());

  // Validação de entrada: descarta campos não declarados nos DTOs e rejeita campos extras.
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configurarApp(app);

  // CORS: só é necessário se o front chamar a API direto (sem o proxy da Vercel).
  const origens = process.env.CORS_ORIGINS?.split(',').filter(Boolean) ?? [];
  if (origens.length > 0) app.enableCors({ origin: origens });

  // Documentação Swagger em /api/docs.
  const config = new DocumentBuilder()
    .setTitle('Quiz Vocacional CEUB — API')
    .setDescription('API REST do Quiz Vocacional CEUB (NestJS + Prisma + PostgreSQL).')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, () => SwaggerModule.createDocument(app, config));

  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}

// Não sobe o servidor quando o arquivo é importado pelos testes.
if (process.env.NODE_ENV !== 'test') {
  await bootstrap();
}
