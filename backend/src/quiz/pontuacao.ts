// Regras do modelo RIASEC, sem acesso a banco nem HTTP (fáceis de testar).

export const CODIGOS_RIASEC = ['R', 'I', 'A', 'S', 'E', 'C'] as const;
export type CodigoArea = (typeof CODIGOS_RIASEC)[number];
export type Pontuacao = Record<CodigoArea, number>;

export type PontoArea = { codigo: string; peso: number };

export function pontuacaoZerada(): Pontuacao {
  return { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
}

function ehCodigo(codigo: string): codigo is CodigoArea {
  return (CODIGOS_RIASEC as readonly string[]).includes(codigo);
}

/** Soma os pontos das alternativas escolhidas em cada perfil. */
export function somarPontos(escolhas: PontoArea[]): Pontuacao {
  const total = pontuacaoZerada();
  for (const { codigo, peso } of escolhas) {
    if (ehCodigo(codigo)) total[codigo] += peso;
  }
  return total;
}

/** Perfis em ordem decrescente de pontos; empate segue a ordem R-I-A-S-E-C. */
export function ordenarPerfis(pontuacao: Pontuacao): CodigoArea[] {
  return [...CODIGOS_RIASEC].sort(
    (a, b) => pontuacao[b] - pontuacao[a] || CODIGOS_RIASEC.indexOf(a) - CODIGOS_RIASEC.indexOf(b),
  );
}

/** Código do perfil (ex.: "ISA"): os até 3 perfis com mais pontos, ignorando os zerados. */
export function codigoPerfil(pontuacao: Pontuacao, tamanho = 3): string {
  return ordenarPerfis(pontuacao)
    .filter((codigo) => pontuacao[codigo] > 0)
    .slice(0, tamanho)
    .join('');
}

/**
 * Afinidade (0 a 100) de um curso com a pontuação do estudante:
 * média dos pontos nos perfis do curso, ponderada pelo peso de cada perfil,
 * em relação ao perfil mais forte do estudante.
 */
export function afinidade(pontuacao: Pontuacao, areasDoCurso: PontoArea[]): number {
  const maior = Math.max(...CODIGOS_RIASEC.map((codigo) => pontuacao[codigo]));
  const somaPesos = areasDoCurso.reduce((soma, area) => soma + area.peso, 0);
  if (maior <= 0 || somaPesos <= 0) return 0;
  const pontos = areasDoCurso.reduce(
    (soma, { codigo, peso }) => soma + (ehCodigo(codigo) ? pontuacao[codigo] * peso : 0),
    0,
  );
  return Math.round((pontos / (somaPesos * maior)) * 100);
}
