import { fireEvent, screen, waitFor } from '@testing-library/react'
import type { Curso, Pergunta, Resultado } from '../api'
import { renderizarEm, simularApi } from '../test/renderizar'

const PERGUNTAS: Pergunta[] = [
  {
    id: 1,
    ordem: 1,
    enunciado: 'Num sábado livre, o que você faria?',
    alternativas: [
      { id: 11, texto: 'Consertar algo' },
      { id: 12, texto: 'Ler sobre ciência' },
    ],
  },
  {
    id: 2,
    ordem: 2,
    enunciado: 'Qual elogio você prefere?',
    alternativas: [
      { id: 21, texto: 'Você é criativo' },
      { id: 22, texto: 'Você é organizado' },
    ],
  },
]

const CURSO: Curso = {
  nome: 'Ciência da Computação',
  slug: 'ciencia-da-computacao',
  descricao: 'Algoritmos e programação.',
  grau: 'Bacharelado',
  duracaoSemestres: 8,
  turnos: 'Noturno',
  campus: 'Asa Norte',
  modalidade: 'Presencial',
  linkOficial: 'https://www.uniceub.br/',
  areas: [{ codigo: 'I', nome: 'Investigativo', peso: 3 }],
}

const OUTRO_CURSO: Curso = {
  ...CURSO,
  nome: 'Psicologia',
  slug: 'psicologia',
  descricao: 'Comportamento humano.',
  areas: [{ codigo: 'S', nome: 'Social', peso: 3 }],
}

const ID = '0b7c1a52-8f3e-4b6a-9c1d-2e4f6a8b0c1d'

const RESULTADO: Resultado = {
  id: ID,
  codigoPerfil: 'IC',
  criadoEm: '2026-11-30T12:00:00Z',
  totalPerguntas: 2,
  perfis: [
    { codigo: 'I', nome: 'Investigativo', descricao: 'Curioso e analítico.', pontos: 1 },
    { codigo: 'C', nome: 'Convencional', descricao: 'Organizado.', pontos: 1 },
    { codigo: 'R', nome: 'Realista', descricao: '', pontos: 0 },
    { codigo: 'A', nome: 'Artístico', descricao: '', pontos: 0 },
    { codigo: 'S', nome: 'Social', descricao: '', pontos: 0 },
    { codigo: 'E', nome: 'Empreendedor', descricao: '', pontos: 0 },
  ],
  cursos: [{ ...CURSO, afinidade: 100 }],
}

beforeEach(() => sessionStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('Início', () => {
  it('mostra o título, o botão do quiz e o status do servidor', async () => {
    simularApi({ 'GET /api/health': () => ({ corpo: { status: 'ok' } }) })
    renderizarEm('/')

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/curso do CEUB/)
    expect(screen.getByRole('link', { name: /começar o quiz/i })).toHaveAttribute('href', '/quiz')
    expect(await screen.findByText('Servidor e banco de dados online')).toBeInTheDocument()
  })

  it('avisa quando o servidor está fora do ar', async () => {
    simularApi({ 'GET /api/health': () => ({ status: 503 }) })
    renderizarEm('/')
    expect(await screen.findByText('Servidor indisponível no momento')).toBeInTheDocument()
  })
})

describe('Quiz', () => {
  it('percorre as perguntas, envia as respostas e abre o resultado', async () => {
    let corpoEnviado: unknown
    simularApi({
      'GET /api/quiz/perguntas': () => ({ corpo: PERGUNTAS }),
      'POST /api/resultados': (init) => {
        corpoEnviado = JSON.parse(String(init?.body))
        return { status: 201, corpo: { id: ID, codigoPerfil: 'IC' } }
      },
      [`GET /api/resultados/${ID}`]: () => ({ corpo: RESULTADO }),
    })
    const roteador = renderizarEm('/quiz')

    expect(await screen.findByRole('heading', { name: PERGUNTAS[0].enunciado })).toBeInTheDocument()
    const proxima = screen.getByRole('button', { name: /próxima/i })
    expect(proxima).toBeDisabled()

    fireEvent.click(screen.getByLabelText('Ler sobre ciência'))
    fireEvent.click(proxima)

    expect(await screen.findByRole('heading', { name: PERGUNTAS[1].enunciado })).toBeInTheDocument()
    expect(screen.getByText('Pergunta 2 de 2')).toBeInTheDocument()

    // Voltar mantém a resposta já dada.
    fireEvent.click(screen.getByRole('button', { name: /voltar/i }))
    expect(await screen.findByLabelText('Ler sobre ciência')).toBeChecked()
    fireEvent.click(screen.getByRole('button', { name: /próxima/i }))

    fireEvent.click(await screen.findByLabelText('Você é organizado'))
    fireEvent.click(screen.getByRole('button', { name: /ver meu resultado/i }))

    await waitFor(() => expect(roteador.state.location.pathname).toBe(`/resultado/${ID}`))
    expect(corpoEnviado).toEqual({
      respostas: [
        { perguntaId: 1, alternativaId: 12 },
        { perguntaId: 2, alternativaId: 22 },
      ],
    })
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Seu perfil é IC')
  })

  it('mostra erro quando as perguntas não carregam', async () => {
    simularApi({ 'GET /api/quiz/perguntas': () => ({ status: 500 }) })
    renderizarEm('/quiz')
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar o quiz')
  })
})

describe('Resultado', () => {
  it('mostra o perfil, a pontuação e os cursos recomendados', async () => {
    simularApi({ [`GET /api/resultados/${ID}`]: () => ({ corpo: RESULTADO }) })
    renderizarEm(`/resultado/${ID}`)

    expect(await screen.findByText('Investigativo · Convencional')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Ciência da Computação' })).toBeInTheDocument()
    expect(screen.getByText(/100%/)).toBeInTheDocument()
    expect(screen.getByText('4 anos')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Salvar em PDF' })).toBeInTheDocument()
  })

  it('avisa quando o resultado não existe', async () => {
    simularApi({})
    renderizarEm(`/resultado/${ID}`)
    expect(await screen.findByRole('alert')).toHaveTextContent('Resultado não encontrado')
  })
})

describe('Cursos', () => {
  it('filtra por texto (sem acento) e por perfil', async () => {
    simularApi({ 'GET /api/cursos': () => ({ corpo: [CURSO, OUTRO_CURSO] }) })
    renderizarEm('/cursos')

    expect(await screen.findByText('2 cursos encontrados')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Buscar curso'), { target: { value: 'ciencia' } })
    expect(screen.getByText('1 curso encontrado')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Ciência da Computação' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Buscar curso'), { target: { value: '' } })
    fireEvent.change(screen.getByLabelText('Perfil'), { target: { value: 'S' } })
    expect(screen.getByText('1 curso encontrado')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Psicologia' })).toBeInTheDocument()
  })
})

it('mostra página 404 para endereço inexistente', () => {
  simularApi({})
  renderizarEm('/nao-existe')
  expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
})
