import { useQuery } from '@tanstack/react-query'
import { apiAdmin } from '../api'
import { Carregando, MensagemErro } from '../componentes/Estado'
import { useTitulo } from '../componentes/useTitulo'

export function AdminResumo() {
  useTitulo('Painel: resumo')
  const resumo = useQuery({ queryKey: ['admin', 'resumo'], queryFn: apiAdmin.resumo })

  if (resumo.isPending) return <Carregando texto="Carregando resumo…" />
  if (resumo.isError) {
    return <MensagemErro titulo="Erro ao carregar" mensagem={resumo.error.message} tentarDeNovo={() => void resumo.refetch()} />
  }

  const { totalResultados, resultadosUltimos7Dias, cursosAtivos, perguntasAtivas, perfisMaisComuns } =
    resumo.data
  const numeros = [
    ['Quizzes respondidos', totalResultados],
    ['Nos últimos 7 dias', resultadosUltimos7Dias],
    ['Cursos ativos', cursosAtivos],
    ['Perguntas ativas', perguntasAtivas],
  ] as const

  return (
    <>
      <h2 className="sr-only">Resumo</h2>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {numeros.map(([rotulo, valor]) => (
          <div key={rotulo} className="rounded-2xl border border-borda bg-white p-4">
            <dt className="text-sm text-texto-suave">{rotulo}</dt>
            <dd className="mt-1 text-3xl font-bold text-marca">{valor.toLocaleString('pt-BR')}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="perfis-comuns" className="mt-8">
        <h3 id="perfis-comuns" className="text-lg font-semibold text-marca">
          Perfis mais comuns
        </h3>
        {perfisMaisComuns.length === 0 ? (
          <p className="mt-2 text-texto-suave">Ninguém respondeu o quiz ainda.</p>
        ) : (
          <ol className="mt-3 space-y-2">
            {perfisMaisComuns.map(({ codigoPerfil, total }) => (
              <li key={codigoPerfil} className="flex items-center gap-3">
                <span className="w-14 font-mono font-bold">{codigoPerfil || '—'}</span>
                <span aria-hidden="true" className="h-3 flex-1 overflow-hidden rounded-full bg-borda">
                  <span
                    className="block h-full rounded-full bg-marca"
                    style={{ width: `${(total / Math.max(totalResultados, 1)) * 100}%` }}
                  />
                </span>
                <span className="w-24 text-right text-sm text-texto-suave">
                  {total} {total === 1 ? 'pessoa' : 'pessoas'}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  )
}
