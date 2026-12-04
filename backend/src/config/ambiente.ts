/**
 * Confere as variáveis de ambiente quando a API inicia (gestão de segredos, OWASP).
 * Se faltar algo, a API nem sobe e a mensagem diz o que corrigir, em vez de falhar
 * mais tarde, na primeira requisição. As mensagens nunca mostram o valor dos segredos.
 */
export function validarAmbiente(variaveis: Record<string, unknown>): Record<string, unknown> {
  const erros: string[] = [];
  const producao = variaveis.NODE_ENV === 'production';

  const segredo = variaveis.JWT_SECRET;
  if (typeof segredo !== 'string' || Buffer.byteLength(segredo, 'utf8') < 32) {
    erros.push('JWT_SECRET deve ter pelo menos 32 bytes (ex.: openssl rand -base64 32)');
  }

  const banco = variaveis.DATABASE_URL;
  if (producao && (typeof banco !== 'string' || !/^postgres(ql)?:\/\//.test(banco))) {
    erros.push('DATABASE_URL deve ser uma string de conexão postgresql://');
  }

  const porta = variaveis.PORT;
  if (porta !== undefined && !(typeof porta === 'string' && /^\d{1,5}$/.test(porta))) {
    erros.push('PORT deve ser um número');
  }

  if (erros.length > 0) {
    throw new Error(`Configuração inválida:\n- ${erros.join('\n- ')}`);
  }
  return variaveis;
}
