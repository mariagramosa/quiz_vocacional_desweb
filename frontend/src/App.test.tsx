import { render, screen } from '@testing-library/react'
import App from './App'

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('mostra o título e o status online quando a API responde', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })))
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: /descubra o curso do ceub/i }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Servidor e banco de dados online')).toBeInTheDocument()
  })

  it('mostra o status offline quando a API falha', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('falha de rede')))
    render(<App />)

    expect(await screen.findByText('Servidor indisponível no momento')).toBeInTheDocument()
  })
})
