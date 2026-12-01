import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AreaDoCursoDto {
  @ApiProperty({ example: 'I', description: 'Código RIASEC' })
  codigo: string;

  @ApiProperty({ example: 'Investigativo' })
  nome: string;

  @ApiProperty({ example: 3, description: 'Afinidade do curso com o perfil (1 a 3)' })
  peso: number;
}

export class CursoDto {
  @ApiProperty({ example: 'Ciência da Computação' })
  nome: string;

  @ApiProperty({ example: 'ciencia-da-computacao' })
  slug: string;

  @ApiProperty()
  descricao: string;

  @ApiProperty({ example: 'Bacharelado' })
  grau: string;

  @ApiProperty({ example: 8 })
  duracaoSemestres: number;

  @ApiProperty({ example: 'Matutino, Vespertino e Noturno' })
  turnos: string;

  @ApiProperty({ example: 'Asa Norte e Taguatinga' })
  campus: string;

  @ApiProperty({ example: 'Presencial' })
  modalidade: string;

  @ApiPropertyOptional({ nullable: true, type: String })
  linkOficial: string | null;

  @ApiProperty({ type: [AreaDoCursoDto] })
  areas: AreaDoCursoDto[];
}
