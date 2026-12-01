import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { AdminService } from './admin.service.js';

const AREAS = ['R', 'I', 'A', 'S', 'E', 'C'].map((codigo, i) => ({ id: i + 1, codigo }));

function erroPrisma(code: string) {
  return new Prisma.PrismaClientKnownRequestError('erro', { code, clientVersion: 'teste' });
}

function criarPrisma() {
  return {
    area: { findMany: vi.fn().mockResolvedValue(AREAS) },
    curso: { create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    pergunta: { findUnique: vi.fn(), update: vi.fn(), create: vi.fn(), delete: vi.fn() },
  };
}

// Objetos simples (não instâncias dos DTOs), como os que chegam no corpo da requisição.
const CURSO = {
  nome: 'Teste',
  slug: 'teste',
  descricao: 'Um curso de teste qualquer.',
  grau: 'Bacharelado',
  duracaoSemestres: 8,
  turnos: 'Noturno',
  campus: 'Asa Norte',
  modalidade: 'Presencial',
  linkOficial: null as string | null,
  ativo: true,
  areas: [
    { codigo: 'I', peso: 3 },
    { codigo: 'C', peso: 1 },
  ],
};

const PERGUNTA = {
  enunciado: 'Pergunta de teste?',
  ordem: 1,
  ativa: true,
  alternativas: ['R', 'I', 'A', 'S', 'E', 'C'].map((codigo) => ({ codigo, texto: `Opção ${codigo}` })),
};

describe('AdminService', () => {
  let prisma: ReturnType<typeof criarPrisma>;
  let service: AdminService;

  beforeEach(() => {
    prisma = criarPrisma();
    service = new AdminService(prisma as unknown as PrismaService);
  });

  describe('cursos', () => {
    it('cria o curso convertendo os códigos RIASEC em ids', async () => {
      prisma.curso.create.mockResolvedValue({ ...CURSO, id: 9, areas: [] });
      await service.criarCurso(CURSO);
      const { data } = prisma.curso.create.mock.calls[0][0];
      expect(data.areas.create).toEqual([
        { areaId: 2, peso: 3 },
        { areaId: 6, peso: 1 },
      ]);
      expect(data).not.toHaveProperty('id');
    });

    it('recusa perfil repetido no mesmo curso', async () => {
      await expect(
        service.criarCurso({ ...CURSO, areas: [{ codigo: 'I', peso: 3 }, { codigo: 'I', peso: 1 }] }),
      ).rejects.toThrow(BadRequestException);
    });

    it('slug duplicado vira 409 e curso inexistente vira 404', async () => {
      prisma.curso.create.mockRejectedValue(erroPrisma('P2002'));
      await expect(service.criarCurso(CURSO)).rejects.toThrow(ConflictException);

      prisma.curso.update.mockRejectedValue(erroPrisma('P2025'));
      await expect(service.atualizarCurso(99, CURSO)).rejects.toThrow(NotFoundException);

      prisma.curso.delete.mockRejectedValue(erroPrisma('P2025'));
      await expect(service.excluirCurso(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('perguntas', () => {
    it('exige uma alternativa para cada perfil', async () => {
      const semSocial = {
        ...PERGUNTA,
        alternativas: PERGUNTA.alternativas.map((a) => (a.codigo === 'S' ? { ...a, codigo: 'R' } : a)),
      };
      await expect(service.criarPergunta(semSocial)).rejects.toThrow(BadRequestException);
      expect(prisma.pergunta.create).not.toHaveBeenCalled();
    });

    it('edita só o texto das alternativas, mantendo o perfil de cada uma', async () => {
      prisma.pergunta.findUnique.mockResolvedValue({
        alternativas: AREAS.map((a) => ({ id: a.id * 10, area: { codigo: a.codigo } })),
      });
      prisma.pergunta.update.mockResolvedValue({
        id: 1, enunciado: '', ordem: 1, ativa: true, _count: { respostas: 0 }, alternativas: [],
      });
      await service.atualizarPergunta(1, PERGUNTA);
      const { data } = prisma.pergunta.update.mock.calls[0][0];
      expect(data.alternativas.update).toContainEqual({ where: { id: 40 }, data: { texto: 'Opção S' } });
      expect(data.alternativas.update).toHaveLength(6);
    });

    it('não exclui pergunta já respondida (409)', async () => {
      prisma.pergunta.findUnique.mockResolvedValue({ _count: { respostas: 5 } });
      await expect(service.excluirPergunta(1)).rejects.toThrow(ConflictException);
      expect(prisma.pergunta.delete).not.toHaveBeenCalled();
    });

    it('pergunta inexistente responde 404', async () => {
      prisma.pergunta.findUnique.mockResolvedValue(null);
      await expect(service.excluirPergunta(1)).rejects.toThrow(NotFoundException);
      await expect(service.atualizarPergunta(1, PERGUNTA)).rejects.toThrow(NotFoundException);
    });
  });
});
