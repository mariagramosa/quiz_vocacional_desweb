import { useId, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiAdmin, ErroApi, formatarDuracao, type CursoAdmin, type DadosCurso } from '../api'
import { Carregando, MensagemErro } from '../componentes/Estado'
import { useTitulo } from '../componentes/useTitulo'
import { PERFIS } from '../perfis'

const CURSO_VAZIO: DadosCurso = {
  nome: '',
  slug: '',
  descricao: '',
  grau: 'Bacharelado',
  duracaoSemestres: 8,
  turnos: '',
  campus: '',
  modalidade: 'Presencial',
  linkOficial: null,
  ativo: true,
  areas: [],
}

/** "Ciência da Computação" → "ciencia-da-computacao". */
function gerarSlug(nome: string) {
  return nome
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function AdminCursos() {
  useTitulo('Painel: cursos')
  const cursos = useQuery({ queryKey: ['admin', 'cursos'], queryFn: apiAdmin.cursos })
  const [editando, setEditando] = useState<CursoAdmin | 'novo' | null>(null)
  const [aviso, setAviso] = useState('')

  if (cursos.isPending) return <Carregando texto="Carregando cursos…" />
  if (cursos.isError) {
    return <MensagemErro titulo="Erro ao carregar" mensagem={cursos.error.message} tentarDeNovo={() => void cursos.refetch()} />
  }

  if (editando) {
    return (
      <FormCurso
        curso={editando === 'novo' ? null : editando}
        aoTerminar={(mensagem) => {
          setEditando(null)
          setAviso(mensagem)
        }}
      />
    )
  }

  return (
    <section aria-labelledby="titulo-cursos-admin">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-cursos-admin" className="text-lg font-semibold text-marca">
          {cursos.data.length} cursos
        </h2>
        <button type="button" className="botao-primario min-h-11 py-2" onClick={() => setEditando('novo')}>
          Novo curso
        </button>
      </div>
      <p role="status" className="mt-2 text-sm text-green-800">
        {aviso}
      </p>
      <ul className="mt-3 divide-y divide-borda rounded-2xl border border-borda bg-white">
        {cursos.data.map((curso) => (
          <li key={curso.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">
                {curso.nome}
                {!curso.ativo && (
                  <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs font-semibold text-gray-800">
                    inativo
                  </span>
                )}
              </p>
              <p className="text-sm text-texto-suave">
                {curso.grau} · {formatarDuracao(curso.duracaoSemestres)} · perfis{' '}
                {curso.areas.map((a) => `${a.codigo}${a.peso}`).join(' ')}
              </p>
            </div>
            <button
              type="button"
              className="botao-secundario min-h-10 py-2"
              onClick={() => {
                setAviso('')
                setEditando(curso)
              }}
            >
              Editar <span className="sr-only">{curso.nome}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function FormCurso({ curso, aoTerminar }: { curso: CursoAdmin | null; aoTerminar: (mensagem: string) => void }) {
  const clienteConsultas = useQueryClient()
  const [dados, setDados] = useState<DadosCurso>(() => {
    if (!curso) return CURSO_VAZIO
    const { id: _, ...resto } = curso
    return resto
  })
  const id = useId()

  const atualizarLista = () => clienteConsultas.invalidateQueries({ queryKey: ['admin'] })
  const salvar = useMutation({
    mutationFn: () => (curso ? apiAdmin.atualizarCurso(curso.id, dados) : apiAdmin.criarCurso(dados)),
    onSuccess: async () => {
      await atualizarLista()
      aoTerminar(curso ? 'Curso atualizado.' : 'Curso cadastrado.')
    },
  })
  const excluir = useMutation({
    mutationFn: () => apiAdmin.excluirCurso(curso!.id),
    onSuccess: async () => {
      await atualizarLista()
      aoTerminar('Curso excluído.')
    },
  })

  function campo<K extends keyof DadosCurso>(chave: K, valor: DadosCurso[K]) {
    setDados((atual) => ({ ...atual, [chave]: valor }))
  }

  function pesoDe(codigo: string) {
    return dados.areas.find((a) => a.codigo === codigo)?.peso ?? 0
  }

  function definirPeso(codigo: string, peso: number) {
    setDados((atual) => ({
      ...atual,
      areas: [
        ...atual.areas.filter((a) => a.codigo !== codigo),
        ...(peso > 0 ? [{ codigo, peso }] : []),
      ].sort((a, b) => b.peso - a.peso),
    }))
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    salvar.mutate()
  }

  const erro = salvar.error ?? excluir.error
  const ocupado = salvar.isPending || excluir.isPending
  const textos: [keyof DadosCurso, string, number][] = [
    ['grau', 'Grau', 40],
    ['turnos', 'Turnos', 80],
    ['campus', 'Campus', 80],
    ['modalidade', 'Modalidade', 40],
  ]

  return (
    <form onSubmit={enviar} className="space-y-4 rounded-2xl border border-borda bg-white p-5">
      <h2 className="text-lg font-semibold text-marca">{curso ? `Editar: ${curso.nome}` : 'Novo curso'}</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-nome`} className="rotulo">
            Nome
          </label>
          <input
            id={`${id}-nome`}
            required
            maxLength={150}
            value={dados.nome}
            onChange={(e) => {
              const nome = e.target.value
              setDados((atual) => ({
                ...atual,
                nome,
                // No cadastro, o slug acompanha o nome até ser editado à mão.
                slug: !curso && atual.slug === gerarSlug(atual.nome) ? gerarSlug(nome) : atual.slug,
              }))
            }}
            className="campo"
          />
        </div>
        <div>
          <label htmlFor={`${id}-slug`} className="rotulo">
            Slug (endereço)
          </label>
          <input
            id={`${id}-slug`}
            required
            maxLength={160}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            value={dados.slug}
            onChange={(e) => campo('slug', e.target.value)}
            className="campo font-mono"
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-descricao`} className="rotulo">
          Descrição
        </label>
        <textarea
          id={`${id}-descricao`}
          required
          minLength={10}
          maxLength={1000}
          rows={3}
          value={dados.descricao}
          onChange={(e) => campo('descricao', e.target.value)}
          className="campo"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor={`${id}-duracao`} className="rotulo">
            Duração (semestres)
          </label>
          <input
            id={`${id}-duracao`}
            type="number"
            required
            min={1}
            max={16}
            value={dados.duracaoSemestres}
            onChange={(e) => campo('duracaoSemestres', Number(e.target.value))}
            className="campo"
          />
        </div>
        {textos.map(([chave, rotulo, maximo]) => (
          <div key={chave}>
            <label htmlFor={`${id}-${chave}`} className="rotulo">
              {rotulo}
            </label>
            <input
              id={`${id}-${chave}`}
              required
              maxLength={maximo}
              value={dados[chave] as string}
              onChange={(e) => campo(chave, e.target.value)}
              className="campo"
            />
          </div>
        ))}
      </div>

      <div>
        <label htmlFor={`${id}-link`} className="rotulo">
          Página oficial (https://…, opcional)
        </label>
        <input
          id={`${id}-link`}
          type="url"
          maxLength={300}
          value={dados.linkOficial ?? ''}
          onChange={(e) => campo('linkOficial', e.target.value.trim() || null)}
          className="campo"
        />
      </div>

      <fieldset>
        <legend className="rotulo">Afinidade com cada perfil RIASEC (0 = nenhuma, 3 = muita)</legend>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PERFIS.map((perfil) => (
            <div key={perfil.codigo}>
              <label htmlFor={`${id}-peso-${perfil.codigo}`} className="text-sm">
                {perfil.nome} ({perfil.codigo})
              </label>
              <select
                id={`${id}-peso-${perfil.codigo}`}
                value={pesoDe(perfil.codigo)}
                onChange={(e) => definirPeso(perfil.codigo, Number(e.target.value))}
                className="campo"
              >
                {[0, 1, 2, 3].map((peso) => (
                  <option key={peso} value={peso}>
                    {peso}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={dados.ativo}
          onChange={(e) => campo('ativo', e.target.checked)}
          className="size-5 accent-destaque"
        />
        Ativo (aparece no site e no resultado do quiz)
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
        {curso && (
          <button
            type="button"
            className="botao-perigo"
            disabled={ocupado}
            onClick={() => {
              if (window.confirm(`Excluir "${curso.nome}"? Para só esconder do site, desmarque "Ativo".`)) {
                excluir.mutate()
              }
            }}
          >
            Excluir curso
          </button>
        )}
      </div>
    </form>
  )
}
