import { Link } from 'react-router'
import { useTitulo } from '../componentes/useTitulo'

export function NaoEncontrado() {
  useTitulo('Página não encontrada')
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-marca">Página não encontrada</h1>
      <p className="mt-2 text-texto-suave">O endereço que você abriu não existe.</p>
      <Link to="/" className="botao-primario mt-6">
        Voltar ao início
      </Link>
    </div>
  )
}
