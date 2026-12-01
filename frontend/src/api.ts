// Chamadas à API. Em produção, /api é repassado pela Vercel para o Render (mesma origem).

export type AreaDoCurso = { codigo: string; nome: string; peso: number }

export type Curso = {
  nome: string
  slug: string
  descricao: string
  grau: string
  duracaoSemestres: number
  turnos: string
  campus: string
  modalidade: string
  linkOficial: string | null
  areas: AreaDoCurso[]
}

export type Pergunta = {
  id: number
  ordem: number
  enunciado: string
  alternativas: { id: number; texto: string }[]
}

export type Resposta = { perguntaId: number; alternativaId: number }

export type PerfilPontuado = { codigo: string; nome: string; descricao: string; pontos: number }

export type Resultado = {
  id: string
  codigoPerfil: string
  criadoEm: string
  totalPerguntas: number
  perfis: PerfilPontuado[]
  cursos: (Curso & { afinidade: number })[]
}

export class ErroApi extends Error {
  readonly status: number

  constructor(status: number, mensagem: string) {
    super(mensagem)
    this.status = status
  }
}

async function chamar<T>(caminho: string, opcoes?: RequestInit): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(`/api${caminho}`, {
      ...opcoes,
      headers: { 'Content-Type': 'application/json', ...opcoes?.headers },
    })
  } catch {
    throw new ErroApi(0, 'Não foi possível conectar ao servidor. Verifique sua internet.')
  }
  if (!resposta.ok) {
    const mensagens: Record<number, string> = {
      404: 'Não encontramos o que você procurou.',
      429: 'Muitas tentativas em pouco tempo. Aguarde um minuto e tente de novo.',
    }
    throw new ErroApi(
      resposta.status,
      mensagens[resposta.status] ?? 'O servidor não conseguiu responder agora. Tente novamente.',
    )
  }
  return (await resposta.json()) as T
}

export const api = {
  cursos: () => chamar<Curso[]>('/cursos'),
  perguntas: () => chamar<Pergunta[]>('/quiz/perguntas'),
  enviarRespostas: (respostas: Resposta[]) =>
    chamar<{ id: string; codigoPerfil: string }>('/resultados', {
      method: 'POST',
      body: JSON.stringify({ respostas }),
    }),
  resultado: (id: string) => chamar<Resultado>(`/resultados/${encodeURIComponent(id)}`),
}

/** 8 semestres → "4 anos"; 5 → "2,5 anos". */
export function formatarDuracao(semestres: number): string {
  const anos = semestres / 2
  return `${anos.toLocaleString('pt-BR')} ${anos === 1 ? 'ano' : 'anos'}`
}
