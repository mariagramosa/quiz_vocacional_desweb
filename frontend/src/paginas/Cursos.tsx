import { useId, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api'
import { CartaoCurso } from '../componentes/CartaoCurso'
import { Carregando, MensagemErro } from '../componentes/Estado'
import { useTitulo } from '../componentes/useTitulo'
import { PERFIS } from '../perfis'

/** Ignora maiúsculas e acentos na busca ("ciencia" encontra "Ciência"). */
function normalizar(texto: string) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

export function Cursos() {
  useTitulo('Cursos')
  const cursos = useQuery({ queryKey: ['cursos'], queryFn: api.cursos, staleTime: 5 * 60_000 })
  const [busca, setBusca] = useState('')
  const [perfil, setPerfil] = useState('')
  const idBusca = useId()
  const idPerfil = useId()

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim())
    return (cursos.data ?? []).filter(
      (curso) =>
        (!termo || normalizar(`${curso.nome} ${curso.descricao}`).includes(termo)) &&
        (!perfil || curso.areas.some((area) => area.codigo === perfil && area.peso >= 2)),
    )
  }, [cursos.data, busca, perfil])

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <h1 className="text-3xl font-bold text-marca">Cursos de graduação</h1>
      <p className="mt-2 max-w-2xl text-texto-suave">
        Cursos presenciais do CEUB e os perfis RIASEC com que cada um mais combina.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
        <div>
          <label htmlFor={idBusca} className="block text-sm font-semibold">
            Buscar curso
          </label>
          <input
            id={idBusca}
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Ex.: computação, saúde, direito"
            className="mt-1 min-h-12 w-full rounded-xl border border-borda bg-white px-4"
          />
        </div>
        <div>
          <label htmlFor={idPerfil} className="block text-sm font-semibold">
            Perfil
          </label>
          <select
            id={idPerfil}
            value={perfil}
            onChange={(evento) => setPerfil(evento.target.value)}
            className="mt-1 min-h-12 w-full rounded-xl border border-borda bg-white px-4"
          >
            <option value="">Todos os perfis</option>
            {PERFIS.map((p) => (
              <option key={p.codigo} value={p.codigo}>
                {p.nome} ({p.codigo})
              </option>
            ))}
          </select>
        </div>
      </div>

      {cursos.isPending && <Carregando texto="Carregando cursos…" />}
      {cursos.isError && (
        <div className="mt-8">
          <MensagemErro
            titulo="Não foi possível carregar os cursos"
            mensagem={cursos.error.message}
            tentarDeNovo={() => void cursos.refetch()}
          />
        </div>
      )}
      {cursos.isSuccess && (
        <>
          <p role="status" className="mt-6 text-sm text-texto-suave">
            {filtrados.length === 1 ? '1 curso encontrado' : `${filtrados.length} cursos encontrados`}
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtrados.map((curso) => (
              <CartaoCurso key={curso.slug} curso={curso} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
