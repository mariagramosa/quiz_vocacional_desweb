import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { api, ErroApi } from '../api'
import { CartaoCurso } from '../componentes/CartaoCurso'
import { Carregando, MensagemErro } from '../componentes/Estado'
import { useTitulo } from '../componentes/useTitulo'
import { nomeDoPerfil } from '../perfis'

export function Resultado() {
  useTitulo('Seu resultado')
  const { id = '' } = useParams()
  const resultado = useQuery({ queryKey: ['resultado', id], queryFn: () => api.resultado(id) })
  const [avisoLink, setAvisoLink] = useState('')

  if (resultado.isPending) return <Carregando texto="Carregando resultado…" />
  if (resultado.isError) {
    const naoExiste = resultado.error instanceof ErroApi && [400, 404].includes(resultado.error.status)
    return (
      <div className="px-4 py-12">
        <MensagemErro
          titulo={naoExiste ? 'Resultado não encontrado' : 'Não foi possível carregar o resultado'}
          mensagem={
            naoExiste
              ? 'Confira se o link está completo ou faça o quiz novamente.'
              : resultado.error.message
          }
          tentarDeNovo={naoExiste ? undefined : () => void resultado.refetch()}
        />
      </div>
    )
  }

  const { codigoPerfil, perfis, cursos, totalPerguntas, criadoEm } = resultado.data
  const principais = perfis.filter((perfil) => codigoPerfil.includes(perfil.codigo))
  const link = window.location.href

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(link)
      setAvisoLink('Link copiado! Guarde-o para ver este resultado depois.')
    } catch {
      setAvisoLink(`Copie o link: ${link}`)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <header className="rounded-3xl bg-marca p-6 text-white sm:p-10 print:bg-white print:p-0 print:text-texto">
        <p className="text-sm font-semibold uppercase tracking-wider text-white/80 print:text-texto-suave">
          Quiz Vocacional CEUB · seu resultado
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Seu perfil é <span className="text-[#ffb3dc] print:text-destaque">{codigoPerfil || '—'}</span>
        </h1>
        <p className="mt-2 text-lg text-white/90 print:text-texto">
          {principais.map((perfil) => perfil.nome).join(' · ')}
        </p>
        <p className="mt-1 text-sm text-white/70 print:text-texto-suave">
          Feito em {new Date(criadoEm).toLocaleDateString('pt-BR')}
          <span className="hidden print:inline"> · {link}</span>
        </p>

        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          <button type="button" onClick={() => window.print()} className="botao-primario">
            Salvar em PDF
          </button>
          <button
            type="button"
            onClick={() => void copiarLink()}
            className="botao-secundario border-white/40"
          >
            Copiar link do resultado
          </button>
          <Link
            to="/quiz"
            className="inline-flex min-h-12 items-center rounded-xl px-4 font-semibold text-white underline-offset-4 hover:underline"
          >
            Refazer o quiz
          </Link>
        </div>
        <p role="status" className="mt-3 text-sm text-white/90 print:hidden">
          {avisoLink}
        </p>
      </header>

      <section aria-labelledby="titulo-pontuacao" className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="cartao-impressao">
          <h2 id="titulo-pontuacao" className="text-2xl font-bold text-marca">
            Sua pontuação
          </h2>
          <ul className="mt-4 space-y-3">
            {perfis.map((perfil) => (
              <li key={perfil.codigo}>
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">
                    {perfil.nome} ({perfil.codigo})
                  </span>
                  <span className="text-texto-suave">
                    {perfil.pontos} de {totalPerguntas}
                  </span>
                </div>
                <div aria-hidden="true" className="mt-1 h-3 overflow-hidden rounded-full bg-borda">
                  <div
                    className="h-full rounded-full bg-marca"
                    style={{ width: `${totalPerguntas ? (perfil.pontos / totalPerguntas) * 100 : 0}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="cartao-impressao">
          <h2 className="text-2xl font-bold text-marca">O que isso quer dizer</h2>
          <ul className="mt-4 space-y-4">
            {principais.map((perfil) => (
              <li key={perfil.codigo} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-xl bg-marca-clara text-lg font-bold text-marca"
                >
                  {perfil.codigo}
                </span>
                <div>
                  <h3 className="font-semibold">{nomeDoPerfil(perfil.codigo)}</h3>
                  <p className="text-texto-suave">{perfil.descricao}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="titulo-cursos" className="mt-12">
        <h2 id="titulo-cursos" className="text-2xl font-bold text-marca">
          Cursos com mais afinidade
        </h2>
        <p className="mt-1 text-texto-suave">
          A porcentagem mostra o quanto os perfis de cada curso batem com os seus.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cursos.map((curso) => (
            <CartaoCurso key={curso.slug} curso={curso} afinidade={curso.afinidade} />
          ))}
        </div>
        <p className="mt-8 text-sm text-texto-suave">
          O quiz é uma ferramenta de autoconhecimento, não um teste definitivo. Converse com
          pessoas da área e conheça a grade de cada curso antes de decidir.{' '}
          <Link to="/cursos" className="font-semibold text-destaque underline-offset-4 hover:underline print:hidden">
            Ver todos os cursos
          </Link>
        </p>
      </section>
    </div>
  )
}
