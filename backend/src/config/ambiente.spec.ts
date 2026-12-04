import { validarAmbiente } from './ambiente.js';

const SEGREDO = 'segredo-de-teste-com-mais-de-32-bytes-123';

describe('validarAmbiente', () => {
  it('aceita a configuração de produção completa', () => {
    const variaveis = {
      NODE_ENV: 'production',
      JWT_SECRET: SEGREDO,
      DATABASE_URL: 'postgresql://usuario:senha@host/banco?sslmode=require',
      PORT: '10000',
    };
    expect(validarAmbiente(variaveis)).toBe(variaveis);
  });

  it('recusa JWT_SECRET curto ou ausente, sem mostrar o valor', () => {
    expect(() => validarAmbiente({ JWT_SECRET: 'curto-demais' })).toThrow(/JWT_SECRET/);
    expect(() => validarAmbiente({ JWT_SECRET: 'curto-demais' })).not.toThrow(/curto-demais/);
    expect(() => validarAmbiente({})).toThrow(/JWT_SECRET/);
  });

  it('exige DATABASE_URL postgresql:// só em produção', () => {
    expect(() => validarAmbiente({ NODE_ENV: 'production', JWT_SECRET: SEGREDO })).toThrow(/DATABASE_URL/);
    expect(() =>
      validarAmbiente({ NODE_ENV: 'production', JWT_SECRET: SEGREDO, DATABASE_URL: 'mysql://x' }),
    ).toThrow(/DATABASE_URL/);
    expect(() => validarAmbiente({ NODE_ENV: 'test', JWT_SECRET: SEGREDO })).not.toThrow();
  });

  it('recusa PORT que não é número', () => {
    expect(() => validarAmbiente({ JWT_SECRET: SEGREDO, PORT: 'abc' })).toThrow(/PORT/);
  });
});
