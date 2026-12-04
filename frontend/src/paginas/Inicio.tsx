import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { useTitulo } from '../componentes/useTitulo'
import { PERFIS } from '../perfis'

const PASSOS = [
  { titulo: 'Responda', texto: '12 perguntas rápidas sobre o que você gosta de fazer. Leva uns 3 minutos.' },
  { titulo: 'Descubra seu perfil', texto: 'Calculamos seu código RIASEC, como ISA ou ESC, com os seus 3 perfis mais fortes.' },
  { titulo: 'Veja os cursos', texto: 'Mostramos os cursos do CEUB com mais afinidade. Salve em PDF ou guarde o link.' },
]

function StatusServidor() {
  const { isPending, isSuccess } = useQuery({
    queryKey: ['health'],
    queryFn: async ({ signal }) => {
      const resposta = await fetch('/api/health', { signal })
      if (!resposta.ok) throw new Error('offline')
      return true
    },
    retry: false,
  })
  const [texto, cor] = isPending
    ? ['Verificando conexão com o servidor…', 'bg-gray-400']
    : isSuccess
      ? ['Servidor e banco de dados online', 'bg-green-600']
      : ['Servidor indisponível no momento', 'bg-red-600']
  return (
    <p role="status" className="flex items-center gap-2 text-sm text-texto-suave">
      <span aria-hidden="true" className={`inline-block size-2.5 rounded-full ${cor}`} />
      {texto}
    </p>
  )
}

export function Inicio() {
  useTitulo('Início')
  return (
    <>
      <section className="bg-gradient-to-b from-marca to-[#6b1a70] text-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pb-14 pt-10 sm:pt-16 md:pb-20">
          <p className="text-sm font-semibold uppercase tracking-wider text-white/80">
            Quiz Vocacional CEUB
          </p>
          <h1 className="max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">
            Descubra o curso do CEUB que combina com você
          </h1>
          <p className="max-w-xl text-lg text-white/90">
            Responda a algumas perguntas sobre seus interesses e veja quais cursos de graduação têm
            mais a ver com o seu perfil. Gratuito, rápido e sem cadastro.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/quiz" className="botao-primario text-lg">
              Começar o quiz
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              to="/cursos"
              className="inline-flex min-h-12 items-center rounded-xl px-4 font-semibold text-white underline-offset-4 hover:underline"
            >
              Ver todos os cursos
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="como-funciona" className="mx-auto max-w-5xl px-4 py-12">
        <h2 id="como-funciona" className="text-2xl font-bold text-marca">
          Como funciona
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {PASSOS.map((passo, indice) => (
            <li key={passo.titulo} className="rounded-2xl border border-borda bg-white p-5">
              <span
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-full bg-marca-clara font-bold text-marca"
              >
                {indice + 1}
              </span>
              <h3 className="mt-3 font-semibold">{passo.titulo}</h3>
              <p className="mt-1 text-texto-suave">{passo.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="perfis" className="mx-auto max-w-5xl px-4 pb-12">
        <h2 id="perfis" className="text-2xl font-bold text-marca">
          Os 6 perfis do modelo RIASEC
        </h2>
        <p className="mt-2 max-w-2xl text-texto-suave">
          O quiz usa o modelo do psicólogo John Holland, muito usado em orientação profissional.
          Todo mundo tem um pouco de cada perfil; o que muda é a combinação.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PERFIS.map((perfil) => (
            <li key={perfil.codigo} className="flex gap-3 rounded-2xl border border-borda bg-white p-4">
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-xl bg-marca text-lg font-bold text-white"
              >
                {perfil.codigo}
              </span>
              <div>
                <h3 className="font-semibold">{perfil.nome}</h3>
                <p className="text-sm text-texto-suave">{perfil.resumo}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <StatusServidor />
        </div>
      </section>
    </>
  )
}
