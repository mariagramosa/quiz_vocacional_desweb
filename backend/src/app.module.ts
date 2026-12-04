import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AuthenticationModule } from '@nestjs/authentication';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { validarAmbiente } from './config/ambiente.js';
import { CursosModule } from './cursos/cursos.module.js';
import { HealthController } from './health/health.controller.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { QuizModule } from './quiz/quiz.module.js';

@Module({
  imports: [
    // Confere as variáveis de ambiente ao iniciar (ver config/ambiente.ts).
    ConfigModule.forRoot({ isGlobal: true, validate: validarAmbiente }),
    // Limite padrão por IP: 120 requisições por minuto (rotas podem apertar com @Throttle).
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    // Guard global: toda rota exige JWT, exceto as marcadas com @Public().
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        // JWT_SECRET: no mínimo 32 bytes aleatórios (o app não sobe com menos).
        accessToken: { key: config.getOrThrow<string>('JWT_SECRET'), ttl: '1h' },
        // Só administradores fazem login; sem refresh token: após 1 h, novo login.
        refreshToken: false,
      }),
    }),
    PrismaModule,
    AuthModule,
    CursosModule,
    QuizModule,
    AdminModule,
  ],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
