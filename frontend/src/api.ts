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
    // Erros de validação e conflito trazem a explicação do servidor (útil no painel do admin).
    const doServidor = [400, 401, 409].includes(resposta.status)
      ? await lerMensagem(resposta)
      : undefined
    throw new ErroApi(
      resposta.status,
      doServidor ??
        mensagens[resposta.status] ??
        'O servidor não conseguiu responder agora. Tente novamente.',
    )
  }
  if (resposta.status === 204) return undefined as T
  return (await resposta.json()) as T
}

async function lerMensagem(resposta: Response): Promise<string | undefined> {
  try {
    const corpo = (await resposta.json()) as { message?: string | string[] }
    return Array.isArray(corpo.message) ? corpo.message.join('; ') : corpo.message
  } catch {
    return undefined
  }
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

// ---------- Administrador ----------

export type Admin = { id: number; nome: string; email: string }

export type PesoArea = { codigo: string; peso: number }

export type CursoAdmin = Omit<Curso, 'areas'> & { id: number; ativo: boolean; areas: PesoArea[] }
export type DadosCurso = Omit<CursoAdmin, 'id'>

export type PerguntaAdmin = {
  id: number
  enunciado: string
  ordem: number
  ativa: boolean
  vezesRespondida: number
  alternativas: { id: number; codigo: string; texto: string }[]
}
export type DadosPergunta = {
  enunciado: string
  ordem: number
  ativa: boolean
  alternativas: { codigo: string; texto: string }[]
}

export type Resumo = {
  totalResultados: number
  resultadosUltimos7Dias: number
  cursosAtivos: number
  perguntasAtivas: number
  perfisMaisComuns: { codigoPerfil: string; total: number }[]
}

const CHAVE_SESSAO = 'quiz-vocacional:admin'

type Sessao = { token: string; expiraEm: number }

/** O token fica só nesta aba (sessionStorage) e some ao fechar o navegador. */
export const sessaoAdmin = {
  salvar(token: string, expiresIn: number) {
    const sessao: Sessao = { token, expiraEm: Date.now() + expiresIn * 1000 }
    sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao))
  },
  token(): string | null {
    try {
      const sessao = JSON.parse(sessionStorage.getItem(CHAVE_SESSAO) ?? '') as Sessao
      if (sessao.token && sessao.expiraEm > Date.now()) return sessao.token
    } catch {
      // sem sessão
    }
    sessionStorage.removeItem(CHAVE_SESSAO)
    return null
  },
  sair() {
    sessionStorage.removeItem(CHAVE_SESSAO)
  },
}

/** Chamada autenticada: envia o JWT e encerra a sessão se o servidor recusar (401). */
async function chamarAdmin<T>(caminho: string, opcoes?: RequestInit): Promise<T> {
  const token = sessaoAdmin.token()
  if (!token) throw new ErroApi(401, 'Sua sessão terminou. Entre novamente.')
  try {
    return await chamar<T>(caminho, {
      ...opcoes,
      headers: { ...opcoes?.headers, Authorization: `Bearer ${token}` },
    })
  } catch (erro) {
    if (erro instanceof ErroApi && erro.status === 401) {
      sessaoAdmin.sair()
      throw new ErroApi(401, 'Sua sessão terminou. Entre novamente.')
    }
    throw erro
  }
}

function enviar(metodo: 'POST' | 'PUT', dados: unknown): RequestInit {
  return { method: metodo, body: JSON.stringify(dados) }
}

export const apiAdmin = {
  login: (email: string, senha: string) =>
    chamar<{ accessToken: string; expiresIn: number }>('/auth/login', enviar('POST', { email, senha })),
  eu: () => chamarAdmin<Admin>('/auth/eu'),
  resumo: () => chamarAdmin<Resumo>('/admin/resumo'),
  cursos: () => chamarAdmin<CursoAdmin[]>('/admin/cursos'),
  criarCurso: (dados: DadosCurso) => chamarAdmin<CursoAdmin>('/admin/cursos', enviar('POST', dados)),
  atualizarCurso: (id: number, dados: DadosCurso) =>
    chamarAdmin<CursoAdmin>(`/admin/cursos/${id}`, enviar('PUT', dados)),
  excluirCurso: (id: number) => chamarAdmin<void>(`/admin/cursos/${id}`, { method: 'DELETE' }),
  perguntas: () => chamarAdmin<PerguntaAdmin[]>('/admin/perguntas'),
  criarPergunta: (dados: DadosPergunta) =>
    chamarAdmin<PerguntaAdmin>('/admin/perguntas', enviar('POST', dados)),
  atualizarPergunta: (id: number, dados: DadosPergunta) =>
    chamarAdmin<PerguntaAdmin>(`/admin/perguntas/${id}`, enviar('PUT', dados)),
  excluirPergunta: (id: number) => chamarAdmin<void>(`/admin/perguntas/${id}`, { method: 'DELETE' }),
}

/** 8 semestres → "4 anos"; 5 → "2,5 anos". */
export function formatarDuracao(semestres: number): string {
  const anos = semestres / 2
  return `${anos.toLocaleString('pt-BR')} ${anos === 1 ? 'ano' : 'anos'}`
}
