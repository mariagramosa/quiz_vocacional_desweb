import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AdminAutenticado } from './auth.types.js';

/**
 * Lê o cabeçalho "Authorization: Bearer <JWT>", confere assinatura e validade
 * e carrega o administrador do banco a cada requisição (se ele for removido,
 * o token deixa de valer na hora).
 */
@Injectable()
export class JwtAdminProvider extends JwtBearerProvider<AdminAutenticado> {
  constructor(
    private readonly prisma: PrismaService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate({ sub }: JwtClaims): Promise<AdminAutenticado | null> {
    const id = Number(sub);
    if (!Number.isInteger(id) || id <= 0) return null;
    return this.prisma.administrador.findUnique({
      where: { id },
      select: { id: true, nome: true, email: true },
    });
  }
}
