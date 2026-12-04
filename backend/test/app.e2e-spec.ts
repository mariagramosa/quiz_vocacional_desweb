import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configurarApp } from './../src/main.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

// Hasher barato só para testes (o padrão leva ~0,3 s por hash).
const hasher = new PasswordHasher({ logN: 10 });
const SENHA = 'senha-de-teste-123';

type Onde = { where: { id?: number; email?: string } };

describe('API (e2e)', () => {
  let app: INestApplication<App>;
  let senhaHash: string;

  beforeAll(async () => {
    senhaHash = await hasher.hash(SENHA);
  });

  beforeEach(async () => {
    const admin = { id: 1, nome: 'Admin', email: 'admin@quiz.test', senhaHash };
    const prismaFalso = {
      $queryRaw: vi.fn().mockResolvedValue([1]),
      administrador: {
        // Devolve só os campos pedidos no select, como o Prisma.
        findUnique: vi.fn(({ where, select }: Onde & { select: Record<string, boolean> }) => {
          const achou = where.id === admin.id || where.email === admin.email;
          if (!achou) return Promise.resolve(null);
          return Promise.resolve(
            Object.fromEntries(Object.keys(select).map((campo) => [campo, admin[campo as keyof typeof admin]])),
          );
        }),
        update: vi.fn(),
      },
      resultado: { count: vi.fn().mockResolvedValue(3), groupBy: vi.fn().mockResolvedValue([]) },
      curso: { count: vi.fn().mockResolvedValue(24) },
      pergunta: { count: vi.fn().mockResolvedValue(12) },
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaFalso)
      .overrideProvider(PasswordHasher)
      .useValue(hasher)
      .compile();

    app = moduleFixture.createNestApplication();
    configurarApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/health responde 200 sem login', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ status: 'ok', banco: 'ok' });
  });

  it('GET /api/health/ping responde 200 sem login', () => {
    return request(app.getHttpServer()).get('/api/health/ping').expect(200).expect({ status: 'ok' });
  });

  it('envia cabeçalhos de segurança do helmet', async () => {
    const resposta = await request(app.getHttpServer()).get('/api/health');
    expect(resposta.headers['x-content-type-options']).toBe('nosniff');
  });

  it('POST /api/resultados rejeita corpo inválido com 400', async () => {
    const servidor = app.getHttpServer();
    await request(servidor).post('/api/resultados').send({}).expect(400);
    await request(servidor)
      .post('/api/resultados')
      .send({ respostas: [{ perguntaId: 'um', alternativaId: 2 }] })
      .expect(400);
    // Campo não previsto no DTO é recusado (proteção contra mass assignment).
    await request(servidor)
      .post('/api/resultados')
      .send({ respostas: [{ perguntaId: 1, alternativaId: 2 }], codigoPerfil: 'RRR' })
      .expect(400);
  });

  it('GET /api/resultados/:id exige UUID', () => {
    return request(app.getHttpServer()).get('/api/resultados/123').expect(400);
  });

  describe('administrador', () => {
    it('rotas de admin exigem token (401)', async () => {
      const servidor = app.getHttpServer();
      await request(servidor).get('/api/admin/resumo').expect(401);
      await request(servidor).get('/api/admin/cursos').expect(401);
      await request(servidor)
        .get('/api/admin/resumo')
        .set('Authorization', 'Bearer token-falso')
        .expect(401);
    });

    it('login errado responde 401 com a mesma mensagem para e-mail e senha', async () => {
      const servidor = app.getHttpServer();
      const senhaErrada = await request(servidor)
        .post('/api/auth/login')
        .send({ email: 'admin@quiz.test', senha: 'errada' })
        .expect(401);
      const emailErrado = await request(servidor)
        .post('/api/auth/login')
        .send({ email: 'ninguem@quiz.test', senha: SENHA })
        .expect(401);
      expect(senhaErrada.body.message).toBe(emailErrado.body.message);
    });

    it('login certo devolve um JWT que abre as rotas de admin', async () => {
      const servidor = app.getHttpServer();
      const login = await request(servidor)
        .post('/api/auth/login')
        .send({ email: 'ADMIN@quiz.test', senha: SENHA })
        .expect(200);
      expect(login.body.accessToken).toEqual(expect.any(String));
      expect(login.body.expiresIn).toBe(3600);

      const autorizacao = `Bearer ${login.body.accessToken}`;
      const eu = await request(servidor).get('/api/auth/eu').set('Authorization', autorizacao).expect(200);
      expect(eu.body).toEqual({ id: 1, nome: 'Admin', email: 'admin@quiz.test' });
      expect(eu.body).not.toHaveProperty('senhaHash');

      const resumo = await request(servidor)
        .get('/api/admin/resumo')
        .set('Authorization', autorizacao)
        .expect(200);
      expect(resumo.body).toMatchObject({ totalResultados: 3, cursosAtivos: 24, perguntasAtivas: 12 });
    });

    it('valida o corpo do login', () => {
      return request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'nao-e-email', senha: '' })
        .expect(400);
    });
  });
});
