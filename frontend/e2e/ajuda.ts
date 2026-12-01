import type { APIRequestContext } from '@playwright/test'

type Pergunta = { id: number; alternativas: { id: number }[] }

/** Responde o quiz direto pela API (escolhendo a alternativa `indice` de cada pergunta) e devolve o id do resultado. */
export async function criarResultadoPelaApi(request: APIRequestContext, indice = 0): Promise<string> {
  const perguntas = (await (await request.get('/api/quiz/perguntas')).json()) as Pergunta[]
  const resposta = await request.post('/api/resultados', {
    data: {
      respostas: perguntas.map((p) => ({
        perguntaId: p.id,
        alternativaId: p.alternativas[indice % p.alternativas.length].id,
      })),
    },
  })
  if (!resposta.ok()) throw new Error(`POST /api/resultados respondeu ${resposta.status()}`)
  return ((await resposta.json()) as { id: string }).id
}

/** Credenciais do administrador de teste (backend/.env localmente; segredos do workflow no CI). */
export const ADMIN = {
  email: process.env.ADMIN_EMAIL ?? '',
  senha: process.env.ADMIN_SENHA ?? '',
}
