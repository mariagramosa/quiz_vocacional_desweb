/** Administrador autenticado (nunca inclui o hash da senha). */
export type AdminAutenticado = { id: number; nome: string; email: string };

// Informa ao @nestjs/authentication o tipo do usuário e que não usamos refresh token.
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AdminAutenticado;
    refreshTokens: false;
  }
}
