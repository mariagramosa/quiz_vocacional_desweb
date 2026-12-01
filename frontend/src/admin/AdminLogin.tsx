import { useId, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useMutation } from '@tanstack/react-query'
import { apiAdmin, ErroApi, sessaoAdmin } from '../api'
import { useTitulo } from '../componentes/useTitulo'

export function AdminLogin() {
  useTitulo('Entrar no painel')
  const navegar = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const idEmail = useId()
  const idSenha = useId()

  const login = useMutation({
    mutationFn: () => apiAdmin.login(email, senha),
    onSuccess: ({ accessToken, expiresIn }) => {
      sessaoAdmin.salvar(accessToken, expiresIn)
      void navegar('/admin', { replace: true })
    },
  })

  if (sessaoAdmin.token()) return <Navigate to="/admin" replace />

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    login.mutate()
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-12">
      <h1 className="text-2xl font-bold text-marca">Painel do administrador</h1>
      <p className="mt-1 text-texto-suave">Acesso restrito à equipe do projeto.</p>

      <form onSubmit={enviar} className="mt-6 space-y-4 rounded-2xl border border-borda bg-white p-5">
        <div>
          <label htmlFor={idEmail} className="rotulo">
            E-mail
          </label>
          <input
            id={idEmail}
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="campo"
          />
        </div>
        <div>
          <label htmlFor={idSenha} className="rotulo">
            Senha
          </label>
          <input
            id={idSenha}
            type="password"
            autoComplete="current-password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="campo"
          />
        </div>
        {login.isError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">
            {login.error instanceof ErroApi ? login.error.message : 'Não foi possível entrar.'}
          </p>
        )}
        <button type="submit" className="botao-primario w-full" disabled={login.isPending}>
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
