import { formatarDuracao, type Curso } from '../api'

export function CartaoCurso({ curso, afinidade }: { curso: Curso; afinidade?: number }) {
  return (
    <article className="cartao-impressao flex flex-col rounded-2xl border border-borda bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold leading-snug text-marca">{curso.nome}</h3>
        {afinidade !== undefined && (
          <span className="shrink-0 rounded-full bg-marca-clara px-3 py-1 text-sm font-bold text-marca">
            {afinidade}%<span className="sr-only">{' de afinidade'}</span>
          </span>
        )}
      </div>
      {afinidade !== undefined && (
        <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-borda">
          <div className="h-full rounded-full bg-destaque" style={{ width: `${afinidade}%` }} />
        </div>
      )}
      <p className="mt-3 text-texto-suave">{curso.descricao}</p>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="font-semibold">Grau</dt>
        <dd>{curso.grau}</dd>
        <dt className="font-semibold">Duração</dt>
        <dd>{formatarDuracao(curso.duracaoSemestres)}</dd>
        <dt className="font-semibold">Turnos</dt>
        <dd>{curso.turnos}</dd>
        <dt className="font-semibold">Campus</dt>
        <dd>{curso.campus}</dd>
        <dt className="font-semibold">Perfis</dt>
        <dd>{curso.areas.map((area) => area.nome).join(', ')}</dd>
      </dl>
      {curso.linkOficial && (
        <a
          href={curso.linkOficial}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 self-start font-semibold text-destaque underline-offset-4 hover:underline print:hidden"
        >
          Página oficial do curso <span className="sr-only">{curso.nome} (abre em nova aba)</span>
          <span aria-hidden="true"> ↗</span>
        </a>
      )}
    </article>
  )
}
