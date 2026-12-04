import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CursoDto } from './curso.dto.js';

/** Campos do curso enviados ao público (nunca a linha inteira do banco). */
export const SELECAO_CURSO = {
  nome: true,
  slug: true,
  descricao: true,
  grau: true,
  duracaoSemestres: true,
  turnos: true,
  campus: true,
  modalidade: true,
  linkOficial: true,
  areas: {
    select: { peso: true, area: { select: { codigo: true, nome: true } } },
    orderBy: [{ peso: 'desc' }, { areaId: 'asc' }],
  },
} satisfies Prisma.CursoSelect;

type CursoSelecionado = {
  nome: string;
  slug: string;
  descricao: string;
  grau: string;
  duracaoSemestres: number;
  turnos: string;
  campus: string;
  modalidade: string;
  linkOficial: string | null;
  areas: { peso: number; area: { codigo: string; nome: string } }[];
};

export function paraCursoDto({ areas, ...curso }: CursoSelecionado): CursoDto {
  return {
    ...curso,
    areas: areas.map(({ peso, area }) => ({ codigo: area.codigo, nome: area.nome, peso })),
  };
}

@Injectable()
export class CursosService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(): Promise<CursoDto[]> {
    const cursos = await this.prisma.curso.findMany({
      where: { ativo: true },
      select: SELECAO_CURSO,
      orderBy: { nome: 'asc' },
    });
    return cursos.map(paraCursoDto);
  }

  async buscar(slug: string): Promise<CursoDto> {
    const curso = await this.prisma.curso.findFirst({
      where: { slug, ativo: true },
      select: SELECAO_CURSO,
    });
    if (!curso) throw new NotFoundException('Curso não encontrado');
    return paraCursoDto(curso);
  }
}
