import { Body, Controller, Get, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { CurrentUser, Public, TokenService } from '@nestjs/authentication';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AdminAutenticado } from './auth.types.js';
import { AdminDto, LoginDto, TokenDto } from './auth.dto.js';
import { CredenciaisService } from './credenciais.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly credenciais: CredenciaisService,
    private readonly tokens: TokenService,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  // Contra força bruta: no máximo 5 tentativas por minuto por IP.
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Login do administrador: devolve um JWT' })
  @ApiOkResponse({ type: TokenDto })
  @ApiUnauthorizedResponse({ description: 'E-mail ou senha inválidos' })
  @ApiTooManyRequestsResponse({ description: 'Muitas tentativas; aguarde um minuto' })
  async login(@Body() { email, senha }: LoginDto): Promise<TokenDto> {
    const admin = await this.credenciais.verificar(email, senha);
    // Mesma resposta para e-mail inexistente e senha errada.
    if (!admin) throw new UnauthorizedException('E-mail ou senha inválidos');
    const { accessToken, expiresIn } = await this.tokens.issue(String(admin.id), {
      method: 'password',
    });
    return { accessToken, expiresIn };
  }

  @Get('eu')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Dados do administrador logado (confere se o token ainda vale)' })
  @ApiOkResponse({ type: AdminDto })
  @ApiUnauthorizedResponse({ description: 'Sem token ou token inválido/expirado' })
  eu(@CurrentUser() admin: AdminAutenticado): AdminDto {
    return admin;
  }
}
