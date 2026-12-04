import { Public } from '@nestjs/authentication';
import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service.js';

@ApiTags('health')
@SkipThrottle() // acessada pelos monitores de keep-alive
@Public() // rota aberta para o site e os monitores
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  // Não consulta o banco: os monitores de keep-alive mantêm a API acordada sem impedir
  // que o banco (Neon, plano gratuito) suspenda e economize horas de computação.
  @Get('ping')
  @ApiOperation({ summary: 'Verifica só se a API está no ar (sem consultar o banco)' })
  @ApiOkResponse({ description: 'API online', schema: { example: { status: 'ok' } } })
  ping() {
    return { status: 'ok' };
  }

  @Get()
  @ApiOperation({ summary: 'Verifica se a API e o banco de dados estão funcionando' })
  @ApiOkResponse({
    description: 'API e banco online',
    schema: { example: { status: 'ok', banco: 'ok' } },
  })
  @ApiServiceUnavailableResponse({ description: 'Banco de dados indisponível' })
  async verificar() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', banco: 'ok' };
    } catch {
      // Não expõe detalhes do erro (OWASP: evitar vazamento de informação).
      throw new ServiceUnavailableException({ status: 'erro', banco: 'indisponivel' });
    }
  }
}
