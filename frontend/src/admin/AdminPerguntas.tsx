import { useId, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiAdmin, ErroApi, type DadosPergunta, type PerguntaAdmin } from '../api'
import { Carregando, MensagemErro } from '../componentes/Estado'
import { useTitulo } from '../componentes/useTitulo'
import { PERFIS } from '../perfis'

export function AdminPerguntas() {
  useTitulo('Painel: perguntas')
  const perguntas = useQuery({ queryKey: ['admin', 'perguntas'], queryFn: apiAdmin.perguntas })
  const [editando, setEditando] = useState<PerguntaAdmin | 'nova' | null>(null)
  const [aviso, setAviso] = useState('')

  if (perguntas.isPending) return <Carregando texto="Carregando perguntas…" />
  if (perguntas.isError) {
    return <MensagemErro titulo="Erro ao carregar" mensagem={perguntas.error.message} tentarDeNovo={() => void perguntas.refetch()} />
  }

  if (editando) {
    const proximaOrdem = Math.max(0, ...perguntas.data.map((p) => p.ordem)) + 1
    return (
      <FormPergunta
        pergunta={editando === 'nova' ? null : editando}
        ordemSugerida={proximaOrdem}
        aoTerminar={(mensagem) => {
          setEditando(null)
          setAviso(mensagem)
        }}
      />
    )
  }

  const ativas = perguntas.data.filter((p) => p.ativa).length

  return (
    <section aria-labelledby="titulo-perguntas-admin">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-perguntas-admin" className="text-lg font-semibold text-marca">
          {perguntas.data.length} perguntas ({ativas} ativas no quiz)
        </h2>
        <button type="button" className="botao-primario min-h-11 py-2" onClick={() => setEditando('nova')}>
          Nova pergunta
        </button>
      </div>
      <p role="status" className="mt-2 text-sm text-green-800">
        {aviso}
      </p>
      <ol className="mt-3 divide-y divide-borda rounded-2xl border border-borda bg-white">
        {perguntas.data.map((pergunta) => (
          <li key={pergunta.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {pergunta.ordem}. {pergunta.enunciado}
                {!pergunta.ativa && (
                  <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs font-semibold text-gray-800">
                    inativa
                  </span>
                )}
              </p>
              <p className="text-sm text-texto-suave">
                {pergunta.vezesRespondida === 0
                  ? 'Ainda não respondida'
                  : `Respondida ${pergunta.vezesRespondida} ${pergunta.vezesRespondida === 1 ? 'vez' : 'vezes'}`}
              </p>
            </div>
            <button
              type="button"
              className="botao-secundario min-h-10 py-2"
              onClick={() => {
                setAviso('')
                setEditando(pergunta)
              }}
            >
              Editar <span className="sr-only">pergunta {pergunta.ordem}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}

function FormPergunta({
  pergunta,
  ordemSugerida,
  aoTerminar,
}: {
  pergunta: PerguntaAdmin | null
  ordemSugerida: number
  aoTerminar: (mensagem: string) => void
}) {
  const clienteConsultas = useQueryClient()
  const id = useId()
  const [dados, setDados] = useState<DadosPergunta>(() => ({
    enunciado: pergunta?.enunciado ?? '',
    ordem: pergunta?.ordem ?? ordemSugerida,
    ativa: pergunta?.ativa ?? true,
    alternativas: PERFIS.map(({ codigo }) => ({
      codigo,
      texto: pergunta?.alternativas.find((a) => a.codigo === codigo)?.texto ?? '',
    })),
  }))

  const atualizarListas = () =>
    Promise.all([
      clienteConsultas.invalidateQueries({ queryKey: ['admin'] }),
      clienteConsultas.invalidateQueries({ queryKey: ['perguntas'] }),
    ])
  const salvar = useMutation({
    mutationFn: () =>
      pergunta ? apiAdmin.atualizarPergunta(pergunta.id, dados) : apiAdmin.criarPergunta(dados),
    onSuccess: async () => {
      await atualizarListas()
      aoTerminar(pergunta ? 'Pergunta atualizada.' : 'Pergunta cadastrada.')
    },
  })
  const excluir = useMutation({
    mutationFn: () => apiAdmin.excluirPergunta(pergunta!.id),
    onSuccess: async () => {
      await atualizarListas()
      aoTerminar('Pergunta excluída.')
    },
  })

  function textoAlternativa(codigo: string, texto: string) {
    setDados((atual) => ({
      ...atual,
      alternativas: atual.alternativas.map((a) => (a.codigo === codigo ? { ...a, texto } : a)),
    }))
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    salvar.mutate()
  }

  const erro = salvar.error ?? excluir.error
  const ocupado = salvar.isPending || excluir.isPending

  return (
    <form onSubmit={enviar} className="space-y-4 rounded-2xl border border-borda bg-white p-5">
      <h2 className="text-lg font-semibold text-marca">
        {pergunta ? `Editar pergunta ${pergunta.ordem}` : 'Nova pergunta'}
      </h2>

      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <div>
          <label htmlFor={`${id}-enunciado`} className="rotulo">
            Enunciado
          </label>
          <input
            id={`${id}-enunciado`}
            required
            minLength={5}
            maxLength={300}
            value={dados.enunciado}
            onChange={(e) => setDados((atual) => ({ ...atual, enunciado: e.target.value }))}
            className="campo"
          />
        </div>
        <div>
          <label htmlFor={`${id}-ordem`} className="rotulo">
            Ordem
          </label>
          <input
            id={`${id}-ordem`}
            type="number"
            required
            min={1}
            max={1000}
            value={dados.ordem}
            onChange={(e) => setDados((atual) => ({ ...atual, ordem: Number(e.target.value) }))}
            className="campo"
          />
        </div>
      </div>

      <fieldset>
        <legend className="rotulo">Alternativas (uma para cada perfil RIASEC)</legend>
        {pergunta && pergunta.vezesRespondida > 0 && (
          <p className="mt-1 text-sm text-texto-suave">
            Esta pergunta já foi respondida: ajuste só a redação, sem mudar o sentido de cada
            alternativa, para não distorcer resultados já salvos.
          </p>
        )}
        <div className="mt-2 space-y-3">
          {PERFIS.map((perfil) => (
            <div key={perfil.codigo}>
              <label htmlFor={`${id}-alt-${perfil.codigo}`} className="text-sm">
                {perfil.nome} ({perfil.codigo})
              </label>
              <input
                id={`${id}-alt-${perfil.codigo}`}
                required
                minLength={2}
                maxLength={200}
                value={dados.alternativas.find((a) => a.codigo === perfil.codigo)?.texto ?? ''}
                onChange={(e) => textoAlternativa(perfil.codigo, e.target.value)}
                className="campo"
              />
            </div>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={dados.ativa}
          onChange={(e) => setDados((atual) => ({ ...atual, ativa: e.target.checked }))}
          className="size-5 accent-destaque"
        />
        Ativa (aparece no quiz)
      </label>

      {erro && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">
          {erro instanceof ErroApi ? erro.message : 'Não foi possível salvar.'}
        </p>
      )}

      <div className="flex flex-wrap justify-between gap-3">
        <div className="flex gap-3">
          <button type="submit" className="botao-primario min-h-11 py-2" disabled={ocupado}>
            {salvar.isPending ? 'Salvando…' : 'Salvar'}
          </button>
          <button type="button" className="botao-secundario min-h-11 py-2" onClick={() => aoTerminar('')} disabled={ocupado}>
            Cancelar
          </button>
        </div>
        {pergunta && (
          <button
            type="button"
            className="botao-perigo"
            disabled={ocupado}
            onClick={() => {
              if (window.confirm('Excluir esta pergunta? Perguntas já respondidas só podem ser desativadas.')) {
                excluir.mutate()
              }
            }}
          >
            Excluir pergunta
          </button>
        )}
      </div>
    </form>
  )
}
