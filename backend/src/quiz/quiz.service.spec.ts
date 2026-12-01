import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { QuizService } from './quiz.service.js';

// Duas perguntas: a 1 tem alternativas 11 (I) e 12 (S); a 2 tem 21 (I) e 22 (A).
const PERGUNTAS = [
  {
    id: 1,
    alternativas: [
      { id: 11, peso: 1, area: { codigo: 'I' } },
      { id: 12, peso: 1, area: { codigo: 'S' } },
    ],
  },
  {
    id: 2,
    alternativas: [
      { id: 21, peso: 1, area: { codigo: 'I' } },
      { id: 22, peso: 1, area: { codigo: 'A' } },
    ],
  },
];

function criarPrisma() {
  return {
    pergunta: { findMany: vi.fn().mockResolvedValue(PERGUNTAS) },
    resultado: {
      create: vi.fn().mockImplementation(({ data }) =>
        Promise.resolve({ id: 'uuid-1', codigoPerfil: data.codigoPerfil }),
      ),
      findUnique: vi.fn(),
    },
    area: { findMany: vi.fn() },
    curso: { findMany: vi.fn() },
  };
}

describe('QuizService', () => {
  let prisma: ReturnType<typeof criarPrisma>;
  let service: QuizService;

  beforeEach(() => {
    prisma = criarPrisma();
    service = new QuizService(prisma as unknown as PrismaService);
  });

  describe('registrar', () => {
    it('calcula o perfil e salva o resultado com as respostas', async () => {
      const criado = await service.registrar({
        respostas: [
          { perguntaId: 1, alternativaId: 11 },
          { perguntaId: 2, alternativaId: 21 },
        ],
      });

      expect(criado).toEqual({ id: 'uuid-1', codigoPerfil: 'I' });
      const { data } = prisma.resultado.create.mock.calls[0][0];
      expect(data.pontuacao).toEqual({ R: 0, I: 2, A: 0, S: 0, E: 0, C: 0 });
      expect(data.respostas.create).toHaveLength(2);
    });

    it('rejeita quando falta responder alguma pergunta', async () => {
      await expect(
        service.registrar({ respostas: [{ perguntaId: 1, alternativaId: 11 }] }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.resultado.create).not.toHaveBeenCalled();
    });

    it('rejeita alternativa de outra pergunta', async () => {
      await expect(
        service.registrar({
          respostas: [
            { perguntaId: 1, alternativaId: 21 },
            { perguntaId: 2, alternativaId: 22 },
          ],
        }),
      ).rejects.toThrow(/não pertence/);
    });

    it('rejeita pergunta repetida ou inexistente', async () => {
      await expect(
        service.registrar({
          respostas: [
            { perguntaId: 1, alternativaId: 11 },
            { perguntaId: 1, alternativaId: 12 },
          ],
        }),
      ).rejects.toThrow(/mais de uma vez/);
      await expect(
        service.registrar({ respostas: [{ perguntaId: 99, alternativaId: 11 }] }),
      ).rejects.toThrow(/não existe/);
    });
  });

  describe('buscarResultado', () => {
    it('responde 404 para resultado inexistente', async () => {
      prisma.resultado.findUnique.mockResolvedValue(null);
      await expect(service.buscarResultado('x')).rejects.toThrow(NotFoundException);
    });

    it('ordena perfis e cursos pela afinidade', async () => {
      prisma.resultado.findUnique.mockResolvedValue({
        id: 'uuid-1',
        codigoPerfil: 'IS',
        pontuacao: { R: 0, I: 2, A: 0, S: 1, E: 0, C: 0 },
        criadoEm: new Date('2026-11-30T12:00:00Z'),
        _count: { respostas: 3 },
      });
      prisma.area.findMany.mockResolvedValue([
        { codigo: 'I', nome: 'Investigativo', descricao: 'd' },
        { codigo: 'S', nome: 'Social', descricao: 'd' },
      ]);
      const curso = (nome: string, codigo: string) => ({
        nome,
        slug: nome.toLowerCase(),
        descricao: '',
        grau: 'Bacharelado',
        duracaoSemestres: 8,
        turnos: 'Noturno',
        campus: 'Asa Norte',
        modalidade: 'Presencial',
        linkOficial: null,
        areas: [{ peso: 3, area: { codigo, nome: codigo } }],
      });
      prisma.curso.findMany.mockResolvedValue([
        curso('Artes', 'A'),
        curso('Psicologia', 'S'),
        curso('Computacao', 'I'),
      ]);

      const resultado = await service.buscarResultado('uuid-1');

      expect(resultado.totalPerguntas).toBe(3);
      expect(resultado.perfis.map((p) => p.codigo)).toEqual(['I', 'S', 'R', 'A', 'E', 'C']);
      expect(resultado.perfis[0]).toMatchObject({ nome: 'Investigativo', pontos: 2 });
      expect(resultado.cursos.map((c) => [c.nome, c.afinidade])).toEqual([
        ['Computacao', 100],
        ['Psicologia', 50],
        ['Artes', 0],
      ]);
      expect(resultado.cursos[0].areas).toEqual([{ codigo: 'I', nome: 'I', peso: 3 }]);
    });
  });
});
