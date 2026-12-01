import { render } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { rotas } from '../rotas'

/** Renderiza o app inteiro a partir de um endereço, como no navegador. */
export function renderizarEm(endereco: string) {
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter(rotas, { initialEntries: [endereco] })
  render(
    <QueryClientProvider client={cliente}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
  return roteador
}

type Rota = (init?: RequestInit) => { status?: number; corpo?: unknown }

/** Substitui o fetch global por respostas falsas por caminho ("GET /api/cursos"). */
export function simularApi(rotasFalsas: Record<string, Rota>) {
  const fetchFalso = vi.fn(async (entrada: RequestInfo | URL, init?: RequestInit) => {
    const chave = `${init?.method ?? 'GET'} ${String(entrada)}`
    const rota = rotasFalsas[chave]
    if (!rota) return new Response('{}', { status: 404 })
    const { status = 200, corpo = {} } = rota(init)
    return new Response(JSON.stringify(corpo), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchFalso)
  return fetchFalso
}
