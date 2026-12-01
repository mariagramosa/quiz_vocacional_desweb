import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsPositive,
  ValidateNested,
} from 'class-validator';
import { CursoDto } from '../cursos/curso.dto.js';

// ---------- Perguntas ----------

export class AlternativaDto {
  @ApiProperty({ example: 12 })
  id: number;

  @ApiProperty({ example: 'Fazer um experimento científico' })
  texto: string;
}

export class PerguntaDto {
  @ApiProperty({ example: 3 })
  id: number;

  @ApiProperty({ example: 1 })
  ordem: number;

  @ApiProperty({ example: 'Se pudesse escolher um projeto na escola, qual seria?' })
  enunciado: string;

  @ApiProperty({ type: [AlternativaDto] })
  alternativas: AlternativaDto[];
}

// ---------- Envio das respostas ----------

export class RespostaDto {
  @ApiProperty({ example: 3 })
  @IsInt()
  @IsPositive()
  perguntaId: number;

  @ApiProperty({ example: 12 })
  @IsInt()
  @IsPositive()
  alternativaId: number;
}

export class EnviarRespostasDto {
  @ApiProperty({ type: [RespostaDto], description: 'Uma resposta para cada pergunta ativa' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => RespostaDto)
  respostas: RespostaDto[];
}

export class ResultadoCriadoDto {
  @ApiProperty({ format: 'uuid', description: 'Usado no link compartilhável /resultado/{id}' })
  id: string;

  @ApiProperty({ example: 'ISA' })
  codigoPerfil: string;
}

// ---------- Resultado ----------

export class PerfilPontuadoDto {
  @ApiProperty({ example: 'I' })
  codigo: string;

  @ApiProperty({ example: 'Investigativo' })
  nome: string;

  @ApiProperty()
  descricao: string;

  @ApiProperty({ example: 7 })
  pontos: number;
}

export class CursoRecomendadoDto extends CursoDto {
  @ApiProperty({ example: 86, description: 'Afinidade de 0 a 100' })
  afinidade: number;
}

export class ResultadoDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'ISA' })
  codigoPerfil: string;

  @ApiProperty()
  criadoEm: Date;

  @ApiProperty({ example: 12, description: 'Pontuação máxima possível em um perfil' })
  totalPerguntas: number;

  @ApiProperty({ type: [PerfilPontuadoDto], description: 'Os 6 perfis, do mais forte ao mais fraco' })
  perfis: PerfilPontuadoDto[];

  @ApiProperty({ type: [CursoRecomendadoDto], description: 'Cursos com maior afinidade' })
  cursos: CursoRecomendadoDto[];
}
