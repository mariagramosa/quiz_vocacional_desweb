import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  CursoAdminDto,
  PerguntaAdminDto,
  ResumoDto,
  SalvarCursoDto,
  SalvarPerguntaDto,
} from './admin.dto.js';
import { AdminService } from './admin.service.js';

/** Painel do administrador: todas as rotas exigem JWT (guard global). */
@ApiTags('admin')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Sem token ou token inválido/expirado' })
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('resumo')
  @ApiOperation({ summary: 'Números gerais: resultados, cursos, perguntas e perfis mais comuns' })
  @ApiOkResponse({ type: ResumoDto })
  resumo(): Promise<ResumoDto> {
    return this.admin.resumo();
  }

  // ---------- Cursos ----------

  @Get('cursos')
  @ApiOperation({ summary: 'Todos os cursos, inclusive os inativos' })
  @ApiOkResponse({ type: [CursoAdminDto] })
  listarCursos(): Promise<CursoAdminDto[]> {
    return this.admin.listarCursos();
  }

  @Post('cursos')
  @ApiOperation({ summary: 'Cadastra um curso' })
  @ApiCreatedResponse({ type: CursoAdminDto })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiConflictResponse({ description: 'Slug já usado' })
  criarCurso(@Body() dados: SalvarCursoDto): Promise<CursoAdminDto> {
    return this.admin.criarCurso(dados);
  }

  @Put('cursos/:id')
  @ApiOperation({ summary: 'Substitui os dados de um curso' })
  @ApiOkResponse({ type: CursoAdminDto })
  @ApiNotFoundResponse({ description: 'Curso não encontrado' })
  @ApiConflictResponse({ description: 'Slug já usado' })
  atualizarCurso(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: SalvarCursoDto,
  ): Promise<CursoAdminDto> {
    return this.admin.atualizarCurso(id, dados);
  }

  @Delete('cursos/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Exclui um curso (para só esconder do site, marque como inativo)' })
  @ApiNoContentResponse({ description: 'Excluído' })
  @ApiNotFoundResponse({ description: 'Curso não encontrado' })
  excluirCurso(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.admin.excluirCurso(id);
  }

  // ---------- Perguntas ----------

  @Get('perguntas')
  @ApiOperation({ summary: 'Todas as perguntas, com o perfil de cada alternativa' })
  @ApiOkResponse({ type: [PerguntaAdminDto] })
  listarPerguntas(): Promise<PerguntaAdminDto[]> {
    return this.admin.listarPerguntas();
  }

  @Post('perguntas')
  @ApiOperation({ summary: 'Cadastra uma pergunta (6 alternativas, uma por perfil)' })
  @ApiCreatedResponse({ type: PerguntaAdminDto })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  criarPergunta(@Body() dados: SalvarPerguntaDto): Promise<PerguntaAdminDto> {
    return this.admin.criarPergunta(dados);
  }

  @Put('perguntas/:id')
  @ApiOperation({ summary: 'Edita uma pergunta e o texto das alternativas' })
  @ApiOkResponse({ type: PerguntaAdminDto })
  @ApiNotFoundResponse({ description: 'Pergunta não encontrada' })
  atualizarPergunta(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: SalvarPerguntaDto,
  ): Promise<PerguntaAdminDto> {
    return this.admin.atualizarPergunta(id, dados);
  }

  @Delete('perguntas/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Exclui uma pergunta nunca respondida' })
  @ApiNoContentResponse({ description: 'Excluída' })
  @ApiNotFoundResponse({ description: 'Pergunta não encontrada' })
  @ApiConflictResponse({ description: 'Já foi respondida: desative em vez de excluir' })
  excluirPergunta(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.admin.excluirPergunta(id);
  }
}
