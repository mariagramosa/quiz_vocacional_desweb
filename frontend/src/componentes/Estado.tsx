import { Link } from 'react-router'

export function Carregando({ texto }: { texto: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-texto-suave">
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-borda border-t-marca"
      />
      {texto}
    </div>
  )
}

export function MensagemErro({
  titulo,
  mensagem,
  tentarDeNovo,
}: {
  titulo: string
  mensagem: string
  tentarDeNovo?: () => void
}) {
  return (
    <div role="alert" className="mx-auto max-w-lg rounded-xl border border-red-200 bg-red-50 p-5">
      <p className="font-semibold text-red-900">{titulo}</p>
      <p className="mt-1 text-red-900">{mensagem}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {tentarDeNovo && (
          <button type="button" onClick={tentarDeNovo} className="botao-secundario">
            Tentar de novo
          </button>
        )}
        <Link to="/" className="botao-secundario">
          Voltar ao início
        </Link>
      </div>
    </div>
  )
}
