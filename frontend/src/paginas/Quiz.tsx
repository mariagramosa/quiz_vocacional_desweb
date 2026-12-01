import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useMutation, useQuery } from '@tanstack/react-query'
import { api, ErroApi, type Pergunta } from '../api'
import { Carregando, MensagemErro } from '../componentes/Estado'
import { useTitulo } from '../componentes/useTitulo'

const CHAVE = 'quiz-vocacional:andamento'

type Andamento = { indice: number; respostas: Record<number, number> }

function lerAndamento(): Andamento {
  try {
    const salvo = JSON.parse(sessionStorage.getItem(CHAVE) ?? '') as Andamento
    if (typeof salvo.indice === 'number' && salvo.respostas) return salvo
  } catch {
    // sem andamento salvo
  }
  return { indice: 0, respostas: {} }
}

export function Quiz() {
  useTitulo('Quiz')
  const perguntas = useQuery({ queryKey: ['perguntas'], queryFn: api.perguntas, staleTime: Infinity })

  if (perguntas.isPending) return <Carregando texto="Carregando perguntas…" />
  if (perguntas.isError || perguntas.data.length === 0) {
    return (
      <div className="px-4 py-12">
        <MensagemErro
          titulo="Não foi possível carregar o quiz"
          mensagem={
            perguntas.error instanceof ErroApi
              ? perguntas.error.message
              : 'O quiz ainda não tem perguntas cadastradas.'
          }
          tentarDeNovo={() => void perguntas.refetch()}
        />
      </div>
    )
  }
  return <Questionario perguntas={perguntas.data} />
}

function Questionario({ perguntas }: { perguntas: Pergunta[] }) {
  const navegar = useNavigate()
  const [andamento, setAndamento] = useState<Andamento>(() => {
    const salvo = lerAndamento()
    return { ...salvo, indice: Math.min(salvo.indice, perguntas.length - 1) }
  })
  const titulo = useRef<HTMLHeadingElement>(null)
  const { indice, respostas } = andamento
  const indiceAnterior = useRef(indice)
  const pergunta = perguntas[indice]
  const escolhida = respostas[pergunta.id]
  const ultima = indice === perguntas.length - 1
  const respondidas = perguntas.filter((p) => respostas[p.id] !== undefined).length

  useEffect(() => {
    sessionStorage.setItem(CHAVE, JSON.stringify(andamento))
  }, [andamento])

  // Ao mudar de pergunta, o foco vai para o enunciado (teclado e leitor de tela).
  useEffect(() => {
    if (indiceAnterior.current === indice) return
    indiceAnterior.current = indice
    titulo.current?.focus()
  }, [indice])

  const envio = useMutation({
    mutationFn: api.enviarRespostas,
    onSuccess: ({ id }) => {
      sessionStorage.removeItem(CHAVE)
      void navegar(`/resultado/${id}`)
    },
  })

  function escolher(alternativaId: number) {
    setAndamento((atual) => ({
      ...atual,
      respostas: { ...atual.respostas, [pergunta.id]: alternativaId },
    }))
  }

  function avancar(evento: FormEvent) {
    evento.preventDefault()
    if (escolhida === undefined) return
    if (!ultima) {
      setAndamento((atual) => ({ ...atual, indice: atual.indice + 1 }))
      return
    }
    envio.mutate(perguntas.map((p) => ({ perguntaId: p.id, alternativaId: respostas[p.id] })))
  }

  const progresso = Math.round((respondidas / perguntas.length) * 100)

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <div className="flex items-center justify-between text-sm font-medium text-texto-suave">
        <span>
          Pergunta {indice + 1} de {perguntas.length}
        </span>
        <span>{progresso}% respondido</span>
      </div>
      <div
        role="progressbar"
        aria-label="Progresso do quiz"
        aria-valuemin={0}
        aria-valuemax={perguntas.length}
        aria-valuenow={respondidas}
        aria-valuetext={`${respondidas} de ${perguntas.length} perguntas respondidas`}
        className="mt-2 h-2 overflow-hidden rounded-full bg-borda"
      >
        <div className="h-full rounded-full bg-destaque transition-all" style={{ width: `${progresso}%` }} />
      </div>

      <form onSubmit={avancar} className="mt-8">
        <fieldset>
          <legend className="contents">
            <h1
              ref={titulo}
              tabIndex={-1}
              className="text-2xl font-bold leading-snug text-marca outline-none sm:text-3xl"
            >
              {pergunta.enunciado}
            </h1>
          </legend>
          <p className="mt-2 text-texto-suave">Escolha a opção que mais tem a ver com você.</p>

          <div className="mt-6 grid gap-3">
            {pergunta.alternativas.map((alternativa) => (
              <label
                key={alternativa.id}
                className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-borda bg-white p-4 transition-colors hover:border-marca/40 has-checked:border-destaque has-checked:bg-marca-clara has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-destaque"
              >
                <input
                  type="radio"
                  name={`pergunta-${pergunta.id}`}
                  value={alternativa.id}
                  checked={escolhida === alternativa.id}
                  onChange={() => escolher(alternativa.id)}
                  className="size-5 shrink-0 accent-destaque focus-visible:outline-none"
                />
                <span>{alternativa.texto}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {envio.isError && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-red-900">
            {envio.error instanceof ErroApi ? envio.error.message : 'Não foi possível enviar.'}
          </p>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button
            type="button"
            className="botao-secundario"
            disabled={indice === 0 || envio.isPending}
            onClick={() => setAndamento((atual) => ({ ...atual, indice: atual.indice - 1 }))}
          >
            <span aria-hidden="true">←</span> Voltar
          </button>
          <button
            type="submit"
            className="botao-primario"
            disabled={escolhida === undefined || envio.isPending}
          >
            {envio.isPending ? 'Calculando…' : ultima ? 'Ver meu resultado' : 'Próxima'}
            {!envio.isPending && <span aria-hidden="true">→</span>}
          </button>
        </div>
      </form>
    </div>
  )
}
