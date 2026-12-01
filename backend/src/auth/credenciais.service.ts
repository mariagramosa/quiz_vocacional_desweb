import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AdminAutenticado } from './auth.types.js';

@Injectable()
export class CredenciaisService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hasher: PasswordHasher,
  ) {}

  /** O administrador, ou null se o e-mail ou a senha estiverem errados. */
  async verificar(email: string, senha: string): Promise<AdminAutenticado | null> {
    const encontrado = await this.prisma.administrador.findUnique({
      where: { email: email.trim().toLowerCase() },
      select: { id: true, nome: true, email: true, senhaHash: true },
    });
    // Mesmo sem administrador, verify() compara com um hash falso: o tempo de resposta
    // não revela quais e-mails existem (proteção contra enumeração de usuários).
    const valida = await this.hasher.verify(senha, encontrado?.senhaHash);
    if (!valida || !encontrado) return null;

    if (this.hasher.needsRehash(encontrado.senhaHash)) {
      await this.prisma.administrador.update({
        where: { id: encontrado.id },
        data: { senhaHash: await this.hasher.hash(senha) },
      });
    }
    const { senhaHash: _, ...admin } = encontrado;
    return admin;
  }
}
