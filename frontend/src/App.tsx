import { useEffect, useState } from 'react'

type StatusApi = 'verificando' | 'online' | 'offline'

function App() {
  const [status, setStatus] = useState<StatusApi>('verificando')

  useEffect(() => {
    const controle = new AbortController()
    fetch('/api/health', { signal: controle.signal })
      .then((resposta) => setStatus(resposta.ok ? 'online' : 'offline'))
      .catch((erro: unknown) => {
        if (erro instanceof DOMException && erro.name === 'AbortError') return
        setStatus('offline')
      })
    return () => controle.abort()
  }, [])

  const textoStatus = {
    verificando: 'Verificando conexão com o servidor…',
    online: 'Servidor e banco de dados online',
    offline: 'Servidor indisponível no momento',
  }[status]

  const corStatus = {
    verificando: 'bg-gray-400',
    online: 'bg-green-600',
    offline: 'bg-red-600',
  }[status]

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-5 py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-destaque">
        Quiz Vocacional CEUB
      </p>
      <h1 className="text-3xl font-bold leading-tight text-marca sm:text-4xl">
        Descubra o curso do CEUB que combina com você
      </h1>
      <p className="text-lg text-gray-700">
        Responda a algumas perguntas sobre seus interesses e veja quais cursos de graduação
        têm mais a ver com o seu perfil. Gratuito e sem cadastro.
      </p>
      <p className="rounded-lg bg-gray-100 px-4 py-3 text-gray-800">
        Em construção: o quiz estará disponível em breve.
      </p>
      <p role="status" className="flex items-center gap-2 text-sm text-gray-700">
        <span aria-hidden="true" className={`inline-block size-2.5 rounded-full ${corStatus}`} />
        {textoStatus}
      </p>
    </main>
  )
}

export default App
