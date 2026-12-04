import { useEffect } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { apiAdmin, ErroApi, sessaoAdmin } from '../api'
import { Carregando } from '../componentes/Estado'

const aba = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${
    isActive ? 'border-destaque text-marca' : 'border-transparent text-texto-suave hover:text-marca'
  }`

/** Protege as páginas do painel: sem sessão válida, volta para o login. */
export function AdminLayout() {
  const navegar = useNavigate()
  const clienteConsultas = useQueryClient()
  const temToken = sessaoAdmin.token() !== null
  const eu = useQuery({ queryKey: ['admin', 'eu'], queryFn: apiAdmin.eu, enabled: temToken, retry: false })

  const sessaoExpirou = eu.error instanceof ErroApi && eu.error.status === 401
  useEffect(() => {
    if (sessaoExpirou) void navegar('/admin/login', { replace: true })
  }, [sessaoExpirou, navegar])

  if (!temToken) return <Navigate to="/admin/login" replace />
  if (eu.isPending) return <Carregando texto="Verificando acesso…" />

  function sair() {
    sessaoAdmin.sair()
    clienteConsultas.removeQueries({ queryKey: ['admin'] })
    void navegar('/admin/login', { replace: true })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-marca">Painel do administrador</h1>
          {eu.data && <p className="text-sm text-texto-suave">Conectado como {eu.data.nome}</p>}
        </div>
        <button type="button" onClick={sair} className="botao-secundario min-h-10 py-2">
          Sair
        </button>
      </div>
      <nav aria-label="Seções do painel" className="mt-6 flex gap-1 overflow-x-auto border-b border-borda">
        <NavLink to="/admin" end className={aba}>
          Resumo
        </NavLink>
        <NavLink to="/admin/cursos" className={aba}>
          Cursos
        </NavLink>
        <NavLink to="/admin/perguntas" className={aba}>
          Perguntas
        </NavLink>
      </nav>
      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  )
}
