import { afinidade, codigoPerfil, ordenarPerfis, somarPontos } from './pontuacao.js';

describe('pontuação RIASEC', () => {
  it('soma os pontos de cada perfil e ignora códigos desconhecidos', () => {
    const total = somarPontos([
      { codigo: 'I', peso: 1 },
      { codigo: 'I', peso: 1 },
      { codigo: 'S', peso: 2 },
      { codigo: 'X', peso: 5 },
    ]);
    expect(total).toEqual({ R: 0, I: 2, A: 0, S: 2, E: 0, C: 0 });
  });

  it('ordena por pontos e desempata pela ordem R-I-A-S-E-C', () => {
    expect(ordenarPerfis({ R: 1, I: 3, A: 3, S: 0, E: 5, C: 1 })).toEqual([
      'E',
      'I',
      'A',
      'R',
      'C',
      'S',
    ]);
  });

  it('gera o código com os 3 perfis mais fortes', () => {
    expect(codigoPerfil({ R: 0, I: 4, A: 3, S: 5, E: 1, C: 0 })).toBe('SIA');
  });

  it('não inclui perfis zerados no código', () => {
    expect(codigoPerfil({ R: 0, I: 0, A: 0, S: 0, E: 0, C: 12 })).toBe('C');
    expect(codigoPerfil({ R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 })).toBe('');
  });

  it('calcula a afinidade de 0 a 100 em relação ao perfil mais forte', () => {
    const pontuacao = { R: 0, I: 6, A: 0, S: 3, E: 0, C: 3 };
    expect(afinidade(pontuacao, [{ codigo: 'I', peso: 3 }])).toBe(100);
    // (6*3 + 3*2 + 0*1) / ((3+2+1) * 6) = 24/36
    expect(
      afinidade(pontuacao, [
        { codigo: 'I', peso: 3 },
        { codigo: 'C', peso: 2 },
        { codigo: 'R', peso: 1 },
      ]),
    ).toBe(67);
    expect(afinidade(pontuacao, [{ codigo: 'A', peso: 3 }])).toBe(0);
  });

  it('retorna 0 quando não há pontos ou o curso não tem perfis', () => {
    expect(afinidade({ R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 }, [{ codigo: 'I', peso: 3 }])).toBe(0);
    expect(afinidade({ R: 1, I: 0, A: 0, S: 0, E: 0, C: 0 }, [])).toBe(0);
  });
});
