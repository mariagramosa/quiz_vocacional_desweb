import { fireEvent, screen, waitFor } from '@testing-library/react'
import { sessaoAdmin, type CursoAdmin } from '../api'
import { renderizarEm, simularApi } from '../test/renderizar'

const ADMIN = { id: 1, nome: 'Admin Teste', email: 'admin@quiz.test' }
const RESUMO = {
  totalResultados: 10,
  resultadosUltimos7Dias: 4,
  cursosAtivos: 24,
  perguntasAtivas: 12,
  perfisMaisComuns: [{ codigoPerfil: 'ISA', total: 3 }],
}
const CURSO: CursoAdmin = {
  id: 7,
  nome: 'Psicologia',
  slug: 'psicologia',
  descricao: 'Comportamento humano.',
  grau: 'Bacharelado',
  duracaoSemestres: 10,
  turnos: 'Noturno',
  campus: 'Asa Norte',
  modalidade: 'Presencial',
  linkOficial: null,
  ativo: true,
  areas: [{ codigo: 'S', peso: 3 }],
}

beforeEach(() => sessionStorage.clear())
afterEach(() => vi.unstubAllGlobals())

it('sem login, o painel manda para a tela de entrar', async () => {
  simularApi({})
  const roteador = renderizarEm('/admin')
  await waitFor(() => expect(roteador.state.location.pathname).toBe('/admin/login'))
  expect(await screen.findByRole('heading', { name: 'Painel do administrador' })).toBeInTheDocument()
})

it('login errado mostra a mensagem do servidor', async () => {
  simularApi({
    'POST /api/auth/login': () => ({ status: 401, corpo: { message: 'E-mail ou senha inválidos' } }),
  })
  renderizarEm('/admin/login')
  fireEvent.change(await screen.findByLabelText('E-mail'), { target: { value: 'a@b.com' } })
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'x' } })
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos')
  expect(sessaoAdmin.token()).toBeNull()
})

it('login certo guarda o token e abre o resumo com o cabeçalho Authorization', async () => {
  const fetchFalso = simularApi({
    'POST /api/auth/login': () => ({ corpo: { accessToken: 'jwt-teste', expiresIn: 3600 } }),
    'GET /api/auth/eu': () => ({ corpo: ADMIN }),
    'GET /api/admin/resumo': () => ({ corpo: RESUMO }),
  })
  const roteador = renderizarEm('/admin/login')
  fireEvent.change(await screen.findByLabelText('E-mail'), { target: { value: ADMIN.email } })
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha-certa' } })
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))

  expect(await screen.findByText('Conectado como Admin Teste')).toBeInTheDocument()
  expect(roteador.state.location.pathname).toBe('/admin')
  expect(await screen.findByText('Quizzes respondidos')).toBeInTheDocument()
  expect(screen.getByText('ISA')).toBeInTheDocument()

  const chamadaResumo = fetchFalso.mock.calls.find(([url]) => String(url) === '/api/admin/resumo')
  expect(new Headers(chamadaResumo?.[1]?.headers).get('Authorization')).toBe('Bearer jwt-teste')
})

it('token recusado pelo servidor encerra a sessão', async () => {
  sessaoAdmin.salvar('expirado', 3600)
  simularApi({ 'GET /api/auth/eu': () => ({ status: 401 }) })
  const roteador = renderizarEm('/admin')
  await waitFor(() => expect(roteador.state.location.pathname).toBe('/admin/login'))
  expect(sessaoAdmin.token()).toBeNull()
})

it('edita um curso e envia os dados com PUT', async () => {
  sessaoAdmin.salvar('jwt-teste', 3600)
  let enviado: unknown
  simularApi({
    'GET /api/auth/eu': () => ({ corpo: ADMIN }),
    'GET /api/admin/cursos': () => ({ corpo: [CURSO] }),
    'PUT /api/admin/cursos/7': (init) => {
      enviado = JSON.parse(String(init?.body))
      return { corpo: CURSO }
    },
  })
  renderizarEm('/admin/cursos')

  fireEvent.click(await screen.findByRole('button', { name: 'Editar Psicologia' }))
  fireEvent.change(screen.getByLabelText('Turnos'), { target: { value: 'Matutino e Noturno' } })
  fireEvent.change(screen.getByLabelText('Investigativo (I)'), { target: { value: '2' } })
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  expect(await screen.findByText('Curso atualizado.')).toBeInTheDocument()
  expect(enviado).toMatchObject({
    turnos: 'Matutino e Noturno',
    areas: [
      { codigo: 'S', peso: 3 },
      { codigo: 'I', peso: 2 },
    ],
  })
  expect(enviado).not.toHaveProperty('id')
})
