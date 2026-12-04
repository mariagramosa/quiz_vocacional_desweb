import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'admin@exemplo.com' })
  @IsEmail()
  @MaxLength(180)
  email: string;

  @ApiProperty({ example: 'uma-senha-forte' })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  senha: string;
}

export class TokenDto {
  @ApiProperty({ description: 'JWT para o cabeçalho Authorization: Bearer <token>' })
  accessToken: string;

  @ApiProperty({ example: 3600, description: 'Validade do token em segundos' })
  expiresIn: number;
}

export class AdminDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Administrador' })
  nome: string;

  @ApiProperty({ example: 'admin@exemplo.com' })
  email: string;
}
