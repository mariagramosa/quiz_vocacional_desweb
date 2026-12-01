import { NavLink, Outlet, useLocation } from 'react-router'
import { useEffect, useRef } from 'react'

const linkMenu = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'bg-white/15 text-white' : 'text-white/85 hover:bg-white/10 hover:text-white'
  }`

export function Layout() {
  const { pathname } = useLocation()
  const principal = useRef<HTMLElement>(null)
  const enderecoAnterior = useRef(pathname)

  // Ao trocar de página, leva o foco ao conteúdo (leitores de tela anunciam a nova página).
  useEffect(() => {
    if (enderecoAnterior.current === pathname) return
    enderecoAnterior.current = pathname
    window.scrollTo(0, 0)
    principal.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col bg-fundo text-texto">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-marca"
      >
        Pular para o conteúdo
      </a>

      <header className="bg-marca print:hidden">
        <nav
          aria-label="Principal"
          className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3"
        >
          <NavLink to="/" className="flex items-center gap-2 font-bold text-white">
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-lg bg-destaque text-sm font-black"
            >
              QV
            </span>
            Quiz Vocacional
          </NavLink>
          <div className="flex gap-1">
            <NavLink to="/" end className={linkMenu}>
              Início
            </NavLink>
            <NavLink to="/quiz" className={linkMenu}>
              Quiz
            </NavLink>
            <NavLink to="/cursos" className={linkMenu}>
              Cursos
            </NavLink>
          </div>
        </nav>
      </header>

      <main id="conteudo" ref={principal} tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>

      <footer className="border-t border-borda bg-white print:hidden">
        <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-texto-suave">
          <p>
            Projeto acadêmico da disciplina Desenvolvimento Web (CEUB). Não é um site oficial do
            CEUB: confirme turnos, campus e formas de ingresso na página oficial de cada curso.
          </p>
          <p className="mt-1">
            Quiz anônimo: nenhum dado pessoal é coletado. ·{' '}
            <NavLink to="/admin/login" className="underline-offset-4 hover:underline">
              Área do administrador
            </NavLink>
          </p>
        </div>
      </footer>
    </div>
  )
}
