import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import type { PrismaService } from '../prisma/prisma.service.js';

describe('HealthController', () => {
  it('retorna ok quando o banco responde', async () => {
    const prisma = { $queryRaw: vi.fn().mockResolvedValue([1]) };
    const controller = new HealthController(prisma as unknown as PrismaService);
    await expect(controller.verificar()).resolves.toEqual({ status: 'ok', banco: 'ok' });
  });

  it('ping responde ok sem consultar o banco', () => {
    const prisma = { $queryRaw: vi.fn() };
    const controller = new HealthController(prisma as unknown as PrismaService);
    expect(controller.ping()).toEqual({ status: 'ok' });
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
  });

  it('retorna 503 quando o banco está indisponível', async () => {
    const prisma = { $queryRaw: vi.fn().mockRejectedValue(new Error('sem conexão')) };
    const controller = new HealthController(prisma as unknown as PrismaService);
    await expect(controller.verificar()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
