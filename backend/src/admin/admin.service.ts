import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CODIGOS_RIASEC } from '../quiz/pontuacao.js';
import type {
  CursoAdminDto,
  PerguntaAdminDto,
  ResumoDto,
  SalvarCursoDto,
  SalvarPerguntaDto,
} from './admin.dto.js';

const SELECAO_CURSO_ADMIN = {
  id: true,
  nome: true,
  slug: true,
  descricao: true,
  grau: true,
  duracaoSemestres: true,
  turnos: true,
  campus: true,
  modalidade: true,
  linkOficial: true,
  ativo: true,
  areas: {
    select: { peso: true, area: { select: { codigo: true } } },
    orderBy: [{ peso: 'desc' }, { areaId: 'asc' }],
  },
} satisfies Prisma.CursoSelect;

const SELECAO_PERGUNTA_ADMIN = {
  id: true,
  enunciado: true,
  ordem: true,
  ativa: true,
  _count: { select: { respostas: true } },
  alternativas: {
    select: { id: true, texto: true, area: { select: { codigo: true } } },
    orderBy: { id: 'asc' },
  },
} satisfies Prisma.PerguntaSelect;

type CursoLido = Prisma.CursoGetPayload<{ select: typeof SELECAO_CURSO_ADMIN }>;
type PerguntaLida = Prisma.PerguntaGetPayload<{ select: typeof SELECAO_PERGUNTA_ADMIN }>;

function paraCursoAdmin({ areas, ...curso }: CursoLido): CursoAdminDto {
  return { ...curso, areas: areas.map(({ peso, area }) => ({ codigo: area.codigo, peso })) };
}

function paraPerguntaAdmin({ _count, alternativas, ...pergunta }: PerguntaLida): PerguntaAdminDto {
  return {
    ...pergunta,
    vezesRespondida: _count.respostas,
    alternativas: alternativas.map(({ id, texto, area }) => ({ id, texto, codigo: area.codigo })),
  };
}

function erroDeChaveDuplicada(erro: unknown): boolean {
  return erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === 'P2002';
}

function erroDeRegistroInexistente(erro: unknown): boolean {
  return erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === 'P2025';
}

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  // ---------- Resumo ----------

  async resumo(): Promise<ResumoDto> {
    const seteDiasAtras = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [totalResultados, resultadosUltimos7Dias, cursosAtivos, perguntasAtivas, grupos] =
      await Promise.all([
        this.prisma.resultado.count(),
        this.prisma.resultado.count({ where: { criadoEm: { gte: seteDiasAtras } } }),
        this.prisma.curso.count({ where: { ativo: true } }),
        this.prisma.pergunta.count({ where: { ativa: true } }),
        this.prisma.resultado.groupBy({
          by: ['codigoPerfil'],
          _count: { _all: true },
          orderBy: { _count: { codigoPerfil: 'desc' } },
          take: 5,
        }),
      ]);
    return {
      totalResultados,
      resultadosUltimos7Dias,
      cursosAtivos,
      perguntasAtivas,
      perfisMaisComuns: grupos.map((g) => ({ codigoPerfil: g.codigoPerfil, total: g._count._all })),
    };
  }

  // ---------- Cursos ----------

  async listarCursos(): Promise<CursoAdminDto[]> {
    const cursos = await this.prisma.curso.findMany({
      select: SELECAO_CURSO_ADMIN,
      orderBy: { nome: 'asc' },
    });
    return cursos.map(paraCursoAdmin);
  }

  async criarCurso(dados: SalvarCursoDto): Promise<CursoAdminDto> {
    const areas = await this.areasDoCurso(dados.areas);
    const { areas: _, ...campos } = dados;
    try {
      const curso = await this.prisma.curso.create({
        data: { ...campos, areas: { create: areas } },
        select: SELECAO_CURSO_ADMIN,
      });
      return paraCursoAdmin(curso);
    } catch (erro) {
      if (erroDeChaveDuplicada(erro)) throw new ConflictException('Já existe um curso com esse slug');
      throw erro;
    }
  }

  async atualizarCurso(id: number, dados: SalvarCursoDto): Promise<CursoAdminDto> {
    const areas = await this.areasDoCurso(dados.areas);
    const { areas: _, ...campos } = dados;
    try {
      // Substitui os campos e a lista de perfis numa única transação.
      const curso = await this.prisma.curso.update({
        where: { id },
        data: { ...campos, areas: { deleteMany: {}, create: areas } },
        select: SELECAO_CURSO_ADMIN,
      });
      return paraCursoAdmin(curso);
    } catch (erro) {
      if (erroDeRegistroInexistente(erro)) throw new NotFoundException('Curso não encontrado');
      if (erroDeChaveDuplicada(erro)) throw new ConflictException('Já existe um curso com esse slug');
      throw erro;
    }
  }

  async excluirCurso(id: number): Promise<void> {
    try {
      await this.prisma.curso.delete({ where: { id } });
    } catch (erro) {
      if (erroDeRegistroInexistente(erro)) throw new NotFoundException('Curso não encontrado');
      throw erro;
    }
  }

  /** Converte [{codigo, peso}] em [{areaId, peso}], recusando perfis repetidos. */
  private async areasDoCurso(areas: SalvarCursoDto['areas']) {
    const codigos = areas.map((a) => a.codigo);
    if (new Set(codigos).size !== codigos.length) {
      throw new BadRequestException('Cada perfil RIASEC pode aparecer só uma vez no curso');
    }
    const ids = await this.idsDasAreas();
    return areas.map(({ codigo, peso }) => ({ areaId: ids.get(codigo)!, peso }));
  }

  // ---------- Perguntas ----------

  async listarPerguntas(): Promise<PerguntaAdminDto[]> {
    const perguntas = await this.prisma.pergunta.findMany({
      select: SELECAO_PERGUNTA_ADMIN,
      orderBy: [{ ordem: 'asc' }, { id: 'asc' }],
    });
    return perguntas.map(paraPerguntaAdmin);
  }

  async criarPergunta(dados: SalvarPerguntaDto): Promise<PerguntaAdminDto> {
    this.conferirUmaPorPerfil(dados.alternativas);
    const ids = await this.idsDasAreas();
    const pergunta = await this.prisma.pergunta.create({
      data: {
        enunciado: dados.enunciado,
        ordem: dados.ordem,
        ativa: dados.ativa,
        alternativas: {
          create: dados.alternativas.map(({ codigo, texto }) => ({ texto, areaId: ids.get(codigo)! })),
        },
      },
      select: SELECAO_PERGUNTA_ADMIN,
    });
    return paraPerguntaAdmin(pergunta);
  }

  /**
   * Edita enunciado, ordem, situação e o texto das alternativas (cada uma
   * continua pontuando o mesmo perfil, para não alterar resultados já salvos).
   */
  async atualizarPergunta(id: number, dados: SalvarPerguntaDto): Promise<PerguntaAdminDto> {
    this.conferirUmaPorPerfil(dados.alternativas);
    const atual = await this.prisma.pergunta.findUnique({
      where: { id },
      select: { alternativas: { select: { id: true, area: { select: { codigo: true } } } } },
    });
    if (!atual) throw new NotFoundException('Pergunta não encontrada');

    const idPorCodigo = new Map(atual.alternativas.map((a) => [a.area.codigo, a.id]));
    const pergunta = await this.prisma.pergunta.update({
      where: { id },
      data: {
        enunciado: dados.enunciado,
        ordem: dados.ordem,
        ativa: dados.ativa,
        alternativas: {
          update: dados.alternativas
            .filter(({ codigo }) => idPorCodigo.has(codigo))
            .map(({ codigo, texto }) => ({ where: { id: idPorCodigo.get(codigo)! }, data: { texto } })),
        },
      },
      select: SELECAO_PERGUNTA_ADMIN,
    });
    return paraPerguntaAdmin(pergunta);
  }

  /** Só exclui pergunta nunca respondida; as já usadas devem ser desativadas. */
  async excluirPergunta(id: number): Promise<void> {
    const pergunta = await this.prisma.pergunta.findUnique({
      where: { id },
      select: { _count: { select: { respostas: true } } },
    });
    if (!pergunta) throw new NotFoundException('Pergunta não encontrada');
    if (pergunta._count.respostas > 0) {
      throw new ConflictException(
        'Esta pergunta já foi respondida e faz parte de resultados salvos: desative-a em vez de excluir',
      );
    }
    await this.prisma.pergunta.delete({ where: { id } });
  }

  private conferirUmaPorPerfil(alternativas: SalvarPerguntaDto['alternativas']) {
    const codigos = new Set(alternativas.map((a) => a.codigo));
    if (codigos.size !== CODIGOS_RIASEC.length) {
      throw new BadRequestException('A pergunta precisa de exatamente uma alternativa para cada perfil RIASEC');
    }
  }

  private async idsDasAreas(): Promise<Map<string, number>> {
    const areas = await this.prisma.area.findMany({ select: { id: true, codigo: true } });
    return new Map(areas.map((a) => [a.codigo, a.id]));
  }
}
