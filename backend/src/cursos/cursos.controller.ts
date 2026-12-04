import { Public } from '@nestjs/authentication';
import { Controller, Get, Param } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CursoDto } from './curso.dto.js';
import { CursosService } from './cursos.service.js';

@ApiTags('cursos')
@Public() // rota aberta: o quiz é anônimo
@Controller('cursos')
export class CursosController {
  constructor(private readonly cursos: CursosService) {}

  @Get()
  @ApiOperation({ summary: 'Lista os cursos de graduação ativos, com os perfis RIASEC de cada um' })
  @ApiOkResponse({ type: [CursoDto] })
  listar(): Promise<CursoDto[]> {
    return this.cursos.listar();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Detalhes de um curso pelo slug' })
  @ApiOkResponse({ type: CursoDto })
  @ApiNotFoundResponse({ description: 'Curso não encontrado' })
  buscar(@Param('slug') slug: string): Promise<CursoDto> {
    return this.cursos.buscar(slug);
  }
}
