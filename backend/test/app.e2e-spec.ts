import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configurarApp } from './../src/main.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({ $queryRaw: vi.fn().mockResolvedValue([1]) })
      .compile();

    app = moduleFixture.createNestApplication();
    configurarApp(app);
    await app.init();
  });

  it('GET /api/health responde 200', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ status: 'ok', banco: 'ok' });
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

  afterEach(async () => {
    await app.close();
  });
});
