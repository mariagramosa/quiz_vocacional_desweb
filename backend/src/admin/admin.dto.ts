import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { CODIGOS_RIASEC } from '../quiz/pontuacao.js';

// ---------- Cursos ----------

export class PesoAreaDto {
  @ApiProperty({ enum: CODIGOS_RIASEC, example: 'I' })
  @IsIn(CODIGOS_RIASEC)
  codigo: string;

  @ApiProperty({ minimum: 1, maximum: 3, example: 3 })
  @IsInt()
  @Min(1)
  @Max(3)
  peso: number;
}

/** Usado para criar (POST) e para substituir (PUT) um curso. */
export class SalvarCursoDto {
  @ApiProperty({ example: 'Ciência da Computação' })
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  nome: string;

  @ApiProperty({ example: 'ciencia-da-computacao', description: 'Só letras minúsculas, números e hífen' })
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'slug: use só letras minúsculas, números e hífen' })
  @MaxLength(160)
  slug: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  descricao: string;

  @ApiProperty({ example: 'Bacharelado' })
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  grau: string;

  @ApiProperty({ example: 8 })
  @IsInt()
  @Min(1)
  @Max(16)
  duracaoSemestres: number;

  @ApiProperty({ example: 'Matutino, Vespertino e Noturno' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  turnos: string;

  @ApiProperty({ example: 'Asa Norte e Taguatinga' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  campus: string;

  @ApiProperty({ example: 'Presencial' })
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  modalidade: string;

  @ApiPropertyOptional({ nullable: true, type: String, example: 'https://www.uniceub.br/...' })
  @ValidateIf((_, valor) => valor !== null)
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(300)
  linkOficial: string | null;

  @ApiProperty()
  @IsBoolean()
  ativo: boolean;

  @ApiProperty({ type: [PesoAreaDto], description: '1 a 6 perfis RIASEC, sem repetir' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => PesoAreaDto)
  areas: PesoAreaDto[];
}

export class CursoAdminDto extends SalvarCursoDto {
  @ApiProperty({ example: 1 })
  id: number;
}

// ---------- Perguntas ----------

export class TextoAlternativaDto {
  @ApiProperty({ enum: CODIGOS_RIASEC, example: 'S', description: 'Perfil que a alternativa pontua' })
  @IsIn(CODIGOS_RIASEC)
  codigo: string;

  @ApiProperty({ example: 'Ajudar um amigo com um problema' })
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  texto: string;
}

/** Usado para criar (POST) e para editar (PUT) uma pergunta. */
export class SalvarPerguntaDto {
  @ApiProperty({ example: 'Qual destas tarefas você faria com mais prazer?' })
  @IsString()
  @MinLength(5)
  @MaxLength(300)
  enunciado: string;

  @ApiProperty({ example: 13, description: 'Posição no quiz' })
  @IsInt()
  @Min(1)
  @Max(1000)
  ordem: number;

  @ApiProperty()
  @IsBoolean()
  ativa: boolean;

  @ApiProperty({ type: [TextoAlternativaDto], description: 'Exatamente 6: uma por perfil RIASEC' })
  @IsArray()
  @ArrayMinSize(6)
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => TextoAlternativaDto)
  alternativas: TextoAlternativaDto[];
}

export class AlternativaAdminDto extends TextoAlternativaDto {
  @ApiProperty({ example: 7 })
  id: number;
}

export class PerguntaAdminDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty()
  enunciado: string;

  @ApiProperty({ example: 1 })
  ordem: number;

  @ApiProperty()
  ativa: boolean;

  @ApiProperty({ example: 42, description: 'Quantas vezes já foi respondida' })
  vezesRespondida: number;

  @ApiProperty({ type: [AlternativaAdminDto] })
  alternativas: AlternativaAdminDto[];
}

// ---------- Resumo ----------

export class ContagemPerfilDto {
  @ApiProperty({ example: 'ISA' })
  codigoPerfil: string;

  @ApiProperty({ example: 12 })
  total: number;
}

export class ResumoDto {
  @ApiProperty({ example: 130 })
  totalResultados: number;

  @ApiProperty({ example: 9 })
  resultadosUltimos7Dias: number;

  @ApiProperty({ example: 24 })
  cursosAtivos: number;

  @ApiProperty({ example: 12 })
  perguntasAtivas: number;

  @ApiProperty({ type: [ContagemPerfilDto], description: 'Perfis mais frequentes' })
  perfisMaisComuns: ContagemPerfilDto[];
}
