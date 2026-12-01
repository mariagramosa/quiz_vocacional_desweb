import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { paraCursoDto, SELECAO_CURSO } from '../cursos/cursos.service.js';
import type {
  EnviarRespostasDto,
  PerguntaDto,
  ResultadoCriadoDto,
  ResultadoDto,
} from './quiz.dto.js';
import {
  afinidade,
  CODIGOS_RIASEC,
  codigoPerfil,
  ordenarPerfis,
  pontuacaoZerada,
  somarPontos,
  type Pontuacao,
} from './pontuacao.js';

/** Quantos cursos aparecem no resultado. */
export const CURSOS_NO_RESULTADO = 6;

@Injectable()
export class QuizService {
  constructor(private readonly prisma: PrismaService) {}

  async listarPerguntas(): Promise<PerguntaDto[]> {
    return this.prisma.pergunta.findMany({
      where: { ativa: true },
      orderBy: { ordem: 'asc' },
      // O perfil de cada alternativa não é enviado ao navegador.
      select: {
        id: true,
        ordem: true,
        enunciado: true,
        alternativas: { select: { id: true, texto: true }, orderBy: { id: 'asc' } },
      },
    });
  }

  async registrar({ respostas }: EnviarRespostasDto): Promise<ResultadoCriadoDto> {
    const perguntas = await this.prisma.pergunta.findMany({
      where: { ativa: true },
      select: {
        id: true,
        alternativas: { select: { id: true, peso: true, area: { select: { codigo: true } } } },
      },
    });

    const respondidas = new Set<number>();
    const escolhas: { codigo: string; peso: number }[] = [];
    for (const { perguntaId, alternativaId } of respostas) {
      const pergunta = perguntas.find((p) => p.id === perguntaId);
      if (!pergunta) throw new BadRequestException(`Pergunta ${perguntaId} não existe ou está inativa`);
      if (respondidas.has(perguntaId)) {
        throw new BadRequestException(`Pergunta ${perguntaId} respondida mais de uma vez`);
      }
      const alternativa = pergunta.alternativas.find((a) => a.id === alternativaId);
      if (!alternativa) {
        throw new BadRequestException(
          `Alternativa ${alternativaId} não pertence à pergunta ${perguntaId}`,
        );
      }
      respondidas.add(perguntaId);
      escolhas.push({ codigo: alternativa.area.codigo, peso: alternativa.peso });
    }
    if (respondidas.size !== perguntas.length) {
      throw new BadRequestException('Responda todas as perguntas do quiz');
    }

    const pontuacao = somarPontos(escolhas);
    const resultado = await this.prisma.resultado.create({
      data: {
        codigoPerfil: codigoPerfil(pontuacao),
        pontuacao,
        respostas: { create: respostas.map(({ perguntaId, alternativaId }) => ({ perguntaId, alternativaId })) },
      },
      select: { id: true, codigoPerfil: true },
    });
    return resultado;
  }

  async buscarResultado(id: string): Promise<ResultadoDto> {
    const resultado = await this.prisma.resultado.findUnique({
      where: { id },
      select: {
        id: true,
        codigoPerfil: true,
        pontuacao: true,
        criadoEm: true,
        _count: { select: { respostas: true } },
      },
    });
    if (!resultado) throw new NotFoundException('Resultado não encontrado');

    const pontuacao = lerPontuacao(resultado.pontuacao);
    const [areas, cursos] = await Promise.all([
      this.prisma.area.findMany({ select: { codigo: true, nome: true, descricao: true } }),
      this.prisma.curso.findMany({ where: { ativo: true }, select: SELECAO_CURSO }),
    ]);

    const perfis = ordenarPerfis(pontuacao).map((codigo) => {
      const area = areas.find((a) => a.codigo === codigo);
      return { codigo, nome: area?.nome ?? codigo, descricao: area?.descricao ?? '', pontos: pontuacao[codigo] };
    });

    const recomendados = cursos
      .map((curso) =>
        Object.assign(paraCursoDto(curso), {
          afinidade: afinidade(
            pontuacao,
            curso.areas.map(({ peso, area }) => ({ codigo: area.codigo, peso })),
          ),
        }),
      )
      .sort((a, b) => b.afinidade - a.afinidade || a.nome.localeCompare(b.nome, 'pt-BR'))
      .slice(0, CURSOS_NO_RESULTADO);

    return {
      id: resultado.id,
      codigoPerfil: resultado.codigoPerfil,
      criadoEm: resultado.criadoEm,
      totalPerguntas: resultado._count.respostas,
      perfis,
      cursos: recomendados,
    };
  }
}

/** Lê o JSON salvo no banco aceitando só números nos 6 perfis. */
function lerPontuacao(valor: unknown): Pontuacao {
  const pontuacao = pontuacaoZerada();
  if (valor && typeof valor === 'object') {
    for (const codigo of CODIGOS_RIASEC) {
      const pontos = (valor as Record<string, unknown>)[codigo];
      if (typeof pontos === 'number') pontuacao[codigo] = pontos;
    }
  }
  return pontuacao;
}
