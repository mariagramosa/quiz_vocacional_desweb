import { Public } from '@nestjs/authentication';
import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  EnviarRespostasDto,
  PerguntaDto,
  ResultadoCriadoDto,
  ResultadoDto,
} from './quiz.dto.js';
import { QuizService } from './quiz.service.js';

@ApiTags('quiz')
@Public() // rota aberta: o quiz é anônimo
@Controller()
export class QuizController {
  constructor(private readonly quiz: QuizService) {}

  @Get('quiz/perguntas')
  @ApiOperation({ summary: 'Perguntas ativas do quiz, na ordem, com as alternativas' })
  @ApiOkResponse({ type: [PerguntaDto] })
  listarPerguntas(): Promise<PerguntaDto[]> {
    return this.quiz.listarPerguntas();
  }

  @Post('resultados')
  // Limite mais rígido para gravações anônimas (proteção contra abuso/spam).
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Envia as respostas, calcula o perfil RIASEC e salva o resultado (anônimo)' })
  @ApiCreatedResponse({ type: ResultadoCriadoDto })
  @ApiBadRequestResponse({ description: 'Respostas inválidas ou incompletas' })
  @ApiTooManyRequestsResponse({ description: 'Muitas requisições; tente de novo em instantes' })
  registrar(@Body() corpo: EnviarRespostasDto): Promise<ResultadoCriadoDto> {
    return this.quiz.registrar(corpo);
  }

  @Get('resultados/:id')
  @ApiOperation({ summary: 'Resultado salvo: perfis RIASEC e cursos recomendados (link compartilhável)' })
  @ApiOkResponse({ type: ResultadoDto })
  @ApiBadRequestResponse({ description: 'ID não é um UUID' })
  @ApiNotFoundResponse({ description: 'Resultado não encontrado' })
  buscarResultado(@Param('id', new ParseUUIDPipe()) id: string): Promise<ResultadoDto> {
    return this.quiz.buscarResultado(id);
  }
}
