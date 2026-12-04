import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { CredenciaisService } from './credenciais.service.js';
import { JwtAdminProvider } from './jwt-admin.provider.js';

@Module({
  controllers: [AuthController],
  providers: [CredenciaisService, JwtAdminProvider],
})
export class AuthModule {}
