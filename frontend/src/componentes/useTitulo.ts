import { useEffect } from 'react'

/** Define o título da aba do navegador para cada página. */
export function useTitulo(titulo: string) {
  useEffect(() => {
    document.title = `${titulo} | Quiz Vocacional CEUB`
  }, [titulo])
}
